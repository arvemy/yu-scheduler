/* eslint-disable svelte/prefer-svelte-reactivity -- the sets here are replaced, never changed */
import { listTerms, loadCatalog, loadTermData } from '#lib/scheduler/api.js';
import {
	buildGenerateRequest,
	loadTermSelection,
	orConnectionsFromGroups,
	type SectionChoices
} from '#lib/scheduler/selection.js';
import { generateSchedule, type CancelablePromise } from '#lib/scheduler/workerClient.js';
import { loadCourseColors } from '#lib/storage/courseColors.js';
import { getTermKey } from '#lib/storage/keys.js';
import type {
	BlockedHour,
	CourseMeta,
	ProgramMeta,
	SavedSchedule,
	Schedule,
	ScheduleData
} from '#lib/types/index.js';
import { computeAktsTotals } from '#lib/utils/akts.js';
import type { CourseColor } from '#lib/utils/colors.js';
import { devWarn } from '#lib/utils/logger.js';
import { storeJson } from '#lib/utils/storage.js';
import { getLatestTerm } from '#lib/utils/term.js';
import { diagnose, findMissing, issueCourses, type Issue } from './diagnose.js';
import { buildSections, slotKey, type Section } from './meetings.js';
import { courseMetaOf, savedChoices, savedPlan, scheduleKey } from './saved.js';
import { untimedSections } from './week.js';
import { assignUnitColors, fromUnits, joinUnits, regroup, toUnits, type Unit } from './units.js';

/** Everything the student chose for a term. Replaced as a whole, never mutated. */
interface Selection {
	units: Unit[];
	choices: SectionChoices;
	blocked: BlockedHour[];
}

type Colors = Record<string, CourseColor>;

/** A saved schedule to show once its term has loaded, and who to tell when it is shown */
interface Opening {
	saved: SavedSchedule;
	onOpened: (undo: () => void) => void;
	/** The term to go back to */
	from: string | null;
}

const EMPTY: Selection = { units: [], choices: {}, blocked: [] };
/** Lets quick changes, such as blocking several hours, settle into one request. */
const GENERATE_DELAY_MS = 150;

/** What is stored for the selection of a term */
const SELECTION_KEYS = [
	'selectedCourses',
	'orConnections',
	'sectionChoices',
	'blockedHours',
	'courseColors',
	'activeTab'
] as const;

const readText = (key: string): string | null => {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
};

const storeText = (key: string, value: string | null): void => {
	try {
		if (value === null) localStorage.removeItem(key);
		else localStorage.setItem(key, value);
	} catch (err) {
		devWarn('Failed to persist', err);
	}
};

/**
 * State of the planner page: the term's data, the student's selection and the
 * schedules generated from it. Every change to the selection goes through
 * `#change`, which stores it and generates again.
 */
export class Planner {
	status = $state<'loading' | 'ready' | 'error'>('loading');
	terms = $state.raw<string[]>([]);
	term = $state<string | null>(null);

	/** Courses may come with the term that is loading: stored ones, or a saved schedule's */
	expecting = $state(true);

	/** Sections by course code, for the courses offered this term */
	sections = $state.raw<Record<string, Section[]>>({});
	meta = $state.raw<Record<string, CourseMeta>>({});
	programs = $state.raw<ProgramMeta[]>([]);
	programId = $state<string | null>(null);

	#selection = $state.raw<Selection>(EMPTY);
	colors = $state.raw<Colors>({});

	#result = $state.raw<ScheduleData | null>(null);
	#index = $state(0);
	issue = $state.raw<Issue | null>(null);
	/** A new result is on its way. The old one stays on screen, faded. */
	updating = $state(false);
	/** Generating failed for a technical reason, not because nothing fits. */
	failed = $state(false);

	units = $derived(this.#selection.units);
	courses = $derived(this.units.flat());
	choices = $derived(this.#selection.choices);
	blocked = $derived(this.#selection.blocked);
	blockedKeys = $derived(new Set(this.blocked.map(slotKey)));

	program = $derived(this.programs.find(({ id }) => id === this.programId) ?? null);
	schedules = $derived(this.#result?.schedules ?? []);
	index = $derived(Math.min(this.#index, Math.max(0, this.schedules.length - 1)));
	schedule = $derived<Schedule | null>(this.schedules[this.index] ?? null);
	conflicts = $derived(new Set(issueCourses(this.issue)));
	akts = $derived(computeAktsTotals(this.courses, fromUnits(this.units).or, this.meta));

	/** Courses of the schedule on screen that can't be drawn on the week. */
	untimed = $derived(untimedSections(this.schedule));

	/** Kept when its term fails to load, so that trying again still opens it. */
	#opening: Opening | null = null;
	#load = 0;
	#timer: ReturnType<typeof setTimeout> | undefined;
	#request: CancelablePromise<ScheduleData> | null = null;

	async start(): Promise<void> {
		this.status = 'loading';
		try {
			this.terms = await listTerms();
		} catch (err) {
			devWarn('Failed to load terms', err);
			this.status = 'error';
			return;
		}
		await this.selectTerm(this.term ?? getLatestTerm(this.terms), this.#opening);
	}

	destroy(): void {
		this.#load += 1;
		this.#cancel();
	}

	/** Open a term with the selection stored for it, or with a saved schedule. */
	async selectTerm(term: string | null, opening: Opening | null = null): Promise<void> {
		this.#opening = opening;
		this.#load += 1;
		const load = this.#load;
		this.#cancel();
		this.term = term;
		this.expecting = !term || opening !== null || !!loadTermSelection(term).selectedCourses?.length;
		this.status = 'loading';
		this.#selection = EMPTY;
		this.#result = null;
		this.issue = null;
		this.updating = false;
		this.sections = {};
		this.programs = [];
		this.programId = null;

		try {
			const [{ data }, catalog] = await Promise.all([loadTermData(term), loadCatalog(term)]);
			if (load !== this.#load) return;
			this.sections = buildSections(data);
			this.meta = courseMetaOf(catalog);
			this.programs = catalog.programs;
		} catch (err) {
			if (load !== this.#load) return;
			devWarn('Failed to load the term', err);
			this.status = 'error';
			return;
		}

		this.status = 'ready';
		this.colors = this.term ? loadCourseColors(this.term) : {};
		this.#restoreProgram();
		this.#opening = null;
		if (opening) {
			const undo = this.#rememberStored(opening);
			this.#applySaved(opening.saved);
			opening.onOpened(undo);
		} else this.#restoreSelection();
	}

	setProgram(id: string | null): void {
		this.programId = id;
		if (this.term) storeText(getTermKey(this.term, 'selectedProgram'), id);
	}

	toggleCourse(course: string): void {
		if (this.courses.includes(course)) this.removeCourse(course);
		else this.#change({ units: [...this.units, [course]] });
	}

	removeCourse(course: string): void {
		const { [course]: _, ...choices } = this.choices;
		const courses = this.courses.filter((code) => code !== course);
		this.#change({ units: regroup(courses, this.units), choices });
	}

	reorder(courses: string[], moved: string): void {
		if (courses.join() === this.courses.join()) return;
		this.#change({ units: regroup(courses, this.units, moved) });
	}

	chooseSection(course: string, section: string | null): void {
		this.#change({ choices: { ...this.choices, [course]: section } });
	}

	/** Connect a course to the one after it: both (AND) or one of them (OR). */
	setRule(course: string, rule: 'and' | 'or'): void {
		const { courses, or } = fromUnits(this.units);
		this.#change({ units: toUnits(courses, { ...or, [course]: rule === 'or' }) });
	}

	makeAlternatives(first: string, second: string): void {
		this.#change({ units: joinUnits(this.units, first, second) });
	}

	setBlocked(slots: readonly BlockedHour[], blocked: boolean): void {
		const changed = new Set(slots.map(slotKey));
		const rest = this.blocked.filter((slot) => !changed.has(slotKey(slot)));
		this.#change({ blocked: blocked ? [...rest, ...slots] : rest });
	}

	replaceBlocked(blocked: BlockedHour[]): void {
		this.#change({ blocked });
	}

	/** Remove all courses and blocked hours. Returns a function that undoes it. */
	clear(): () => void {
		const undo = this.#remember();
		this.#change(EMPTY);
		return undo;
	}

	/**
	 * Replace the selection with a saved schedule. `onOpened` gets a function that
	 * undoes it, once the schedule is shown: its term may have to load first.
	 */
	openSaved(saved: SavedSchedule, onOpened: Opening['onOpened']): void {
		if (saved.term === this.term && this.status === 'ready') {
			const undo = this.#remember();
			this.#applySaved(saved);
			onOpened(undo);
			return;
		}
		void this.selectTerm(saved.term, { saved, onOpened, from: this.term });
	}

	/** The term of the saved schedule has a selection of its own, which is replaced. */
	#rememberStored({ saved, from }: Opening): () => void {
		const stored = SELECTION_KEYS.map((suffix) => {
			const key = getTermKey(saved.term, suffix);
			return [key, readText(key)] as const;
		});
		return () => {
			if (this.term !== saved.term) return;
			for (const [key, value] of stored) storeText(key, value);
			void this.selectTerm(from);
		};
	}

	#remember(): () => void {
		const [term, selection, colors, index, result] = [
			this.term,
			this.#selection,
			this.colors,
			this.index,
			this.#result
		];
		return () => {
			if (this.term !== term || this.status !== 'ready') return;
			this.colors = colors;
			this.#result = result;
			this.#index = index;
			this.#change(selection);
		};
	}

	#applySaved(saved: SavedSchedule): void {
		const schedule = savedPlan(saved);
		// Shown right away, and kept selected among the schedules that are generated.
		this.#result = { ...saved.scheduleData, schedules: schedule ? [schedule] : [] };
		this.#index = 0;
		this.#change({
			units: toUnits(saved.selectedCourses, orConnectionsFromGroups(saved.courseOptionGroups)),
			choices: savedChoices(saved),
			blocked: saved.blockedHours ?? []
		});
	}

	step(by: 1 | -1): void {
		const count = this.schedules.length;
		if (count === 0) return;
		this.#index = (this.index + by + count) % count;
		this.#storeIndex();
	}

	/** The result as the save dialog and the download expect it. */
	get result(): ScheduleData | null {
		return this.#result;
	}

	retry(): void {
		this.#generateSoon();
	}

	#change(next: Partial<Selection>): void {
		// Until the term has loaded the selection is empty, and storing it would
		// overwrite the one that is about to be restored.
		if (this.status !== 'ready') return;
		this.#selection = { ...this.#selection, ...next };
		this.colors = assignUnitColors(this.units, this.colors);
		this.#store();
		this.#generateSoon();
	}

	#store(): void {
		if (!this.term) return;
		const { courses, or } = fromUnits(this.units);
		storeJson(getTermKey(this.term, 'selectedCourses'), courses);
		storeJson(getTermKey(this.term, 'orConnections'), or);
		storeJson(getTermKey(this.term, 'sectionChoices'), this.choices);
		storeJson(getTermKey(this.term, 'blockedHours'), this.blocked);
		storeJson(getTermKey(this.term, 'courseColors'), this.colors);
	}

	#storeIndex(): void {
		if (this.term) storeText(getTermKey(this.term, 'activeTab'), String(this.index));
	}

	#restoreProgram(): void {
		try {
			const id = localStorage.getItem(getTermKey(this.term, 'selectedProgram'));
			if (this.programs.some((program) => program.id === id)) this.programId = id;
		} catch (err) {
			devWarn('Failed to restore the program', err);
		}
	}

	#restoreSelection(): void {
		if (!this.term) return;
		const stored = loadTermSelection(this.term);
		this.#index = stored.activeScheduleIndex ?? 0;
		this.#change({
			units: toUnits([...new Set(stored.selectedCourses ?? [])], stored.orConnections ?? {}),
			choices: stored.sectionChoices ?? {},
			blocked: stored.blockedHours ?? []
		});
	}

	#cancel(): void {
		clearTimeout(this.#timer);
		this.#request?.cancel();
		this.#request = null;
	}

	#generateSoon(): void {
		this.#cancel();
		this.failed = false;

		const input = {
			units: this.units,
			choices: this.choices,
			blocked: this.blocked,
			sections: this.sections
		};
		const missing = findMissing(input);
		if (missing || this.courses.length === 0) {
			this.issue = missing;
			this.#result = null;
			this.#index = 0;
			this.updating = false;
			return;
		}

		this.updating = true;
		this.#timer = setTimeout(() => void this.#generate(), GENERATE_DELAY_MS);
	}

	async #generate(): Promise<void> {
		if (!this.term) return;
		const { courses, or } = fromUnits(this.units);
		const request = generateSchedule(
			buildGenerateRequest(this.term, courses, this.choices, this.blocked, or)
		);
		this.#request = request;

		try {
			const result = await request;
			if (this.#request !== request) return;
			const shown = scheduleKey(this.schedule);
			const same = shown
				? result.schedules.findIndex((schedule) => scheduleKey(schedule) === shown)
				: -1;
			// Stay on the schedule that was on screen if it is still possible. With
			// nothing on screen yet, keep the restored position.
			if (same >= 0) this.#index = same;
			else if (shown || result.schedules.length === 0) this.#index = 0;
			this.#result = result;
			this.issue =
				result.schedules.length > 0
					? null
					: diagnose({
							units: this.units,
							choices: this.choices,
							blocked: this.blocked,
							sections: this.sections
						});
			this.#storeIndex();
		} catch (err) {
			if (this.#request !== request) return;
			devWarn('Failed to generate schedules', err);
			this.failed = true;
			this.issue = null;
			this.#result = null;
		}
		this.#request = null;
		this.updating = false;
	}
}
