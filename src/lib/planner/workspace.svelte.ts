/* eslint-disable svelte/prefer-svelte-reactivity -- the set here is only read */
import { toast } from 'svelte-sonner';
import { i18n, t } from '#lib/i18n/index.js';
import { DAYS_OF_WEEK } from '#lib/scheduler/constants.js';
import { timeToMinutes } from '#lib/scheduler/helpers.js';
import { buildOptionGroups, normalizeCode } from '#lib/scheduler/selection.js';
import {
	addSavedSchedule,
	getSavedSchedules,
	removeSavedSchedules,
	renameSavedSchedule,
	restoreSavedSchedules
} from '#lib/storage/savedSchedules.js';
import { loadWeek, storeWeek } from '#lib/storage/week.js';
import type { SavedSchedule } from '#lib/types/index.js';
import { devWarn } from '#lib/utils/logger.js';
import { normalizeForSearch } from '#lib/utils/search.js';
import { translateTerm } from '#lib/utils/term.js';
import { groupCourses, type CourseInfo } from './catalogue.js';
import { issueCourses } from './diagnose.js';
import { listLabel } from './labels.js';
import {
	ALL_ROWS,
	DAY_ROWS,
	needsEvening,
	needsWeekend,
	WEEKDAYS,
	type Meeting
} from './meetings.js';
import type { Planner } from './planner.svelte.js';
import { isSavedCopy } from './saved.js';
import { courseTitle, localizedTitle } from './titles.js';
import { fromUnits } from './units.js';
import { weekClasses } from './week.js';

const undoable = (undo: () => void) => ({
	duration: 8000,
	action: { label: t('planner.undo'), onClick: undo }
});

/**
 * What the layouts for every screen size share on top of the planner: the
 * courses to choose from, the part of the week to show, and the saved schedules.
 */
export class Workspace {
	readonly planner: Planner;

	constructor(planner: Planner) {
		this.planner = planner;
		$effect(() => {
			if (!this.#settled) return;
			this.#needed = { evenings: !!this.eveningCourse, weekends: !!this.weekendCourse };
			storeWeek({
				shown: { evenings: this.evenings, weekends: this.weekends },
				needed: this.#needed
			});
		});
	}

	// Courses to choose from

	termName = $derived.by(() => (this.planner.term ? translateTerm(this.planner.term, t) : ''));
	/** Empty when the courses of all programs are offered */
	programName = $derived.by(() =>
		this.planner.program ? localizedTitle(this.planner.program.name, i18n.locale) : ''
	);

	#allCourses = $derived.by<CourseInfo[]>(() =>
		Object.entries(this.planner.sections)
			.map(([code, sections]) => {
				const meta = this.planner.meta[code];
				return {
					code,
					title: courseTitle(meta, i18n.locale),
					akts: meta?.akts ?? null,
					untimed: sections.every(({ meetings }) => meetings.length === 0),
					searchText: normalizeForSearch(
						[code, meta?.title.en, meta?.title.tr].filter(Boolean).join(' ')
					)
				};
			})
			.sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }))
	);
	/** The program's courses, or every course of the term */
	courses = $derived.by(() => {
		const { program } = this.planner;
		if (!program) return this.#allCourses;
		const own = new Set(program.courses.map(normalizeCode));
		return this.#allCourses.filter(({ code }) => own.has(code));
	});
	groups = $derived(groupCourses(this.courses));

	clearSelection(): void {
		const { planner } = this;
		const [courses, hours] = [planner.courses.length, planner.blocked.length];
		const removed = [
			courses > 0 && t('planner.courseCount', { count: courses }),
			hours > 0 && t('planner.blockedCount', { count: hours })
		].filter((part) => part !== false);
		const description = t('planner.clearedDetail', { removed: listLabel(removed) });
		toast.success(t('planner.cleared'), { description, ...undoable(planner.clear()) });
	}

	// The week. Evenings and weekends show when a class needs them, or when asked for.

	// Both are remembered.

	#stored = loadWeek();
	evenings = $state(this.#stored.shown.evenings);
	weekends = $state(this.#stored.shown.weekends);

	/** It is known what the classes need. Until then the week keeps its last size. */
	#settled = $derived.by(
		() =>
			this.planner.status === 'ready' && (!this.planner.updating || this.planner.schedule !== null)
	);
	/** What the classes needed when that was last known */
	#needed = this.#stored.needed;

	classes = $derived.by(() => weekClasses(this.planner.schedule, this.planner.meta, i18n.locale));
	/** The hours behind the current problem, pointed out on the week */
	marked = $derived.by<Meeting[]>(() => {
		const { issue } = this.planner;
		if (issue?.kind === 'overlap') return issue.time;
		if (issue?.kind !== 'blocked') return [];
		if (issue.only) return issue.only;
		return issue.slots.map(({ day, slot }) => {
			const [start, end] = slot.split('-').map(timeToMinutes);
			return { day, start, end, rooms: [] };
		});
	});
	/** The course that keeps the evening rows open, whether they were asked for or not */
	eveningCourse = $derived.by(() => this.#courseNeeding(needsEvening));
	weekendCourse = $derived.by(() => this.#courseNeeding(needsWeekend));
	rows = $derived(
		this.evenings || this.eveningCourse || (!this.#settled && this.#needed.evenings)
			? ALL_ROWS
			: DAY_ROWS
	);
	days = $derived(
		this.weekends || this.weekendCourse || (!this.#settled && this.#needed.weekends)
			? DAYS_OF_WEEK.length
			: WEEKDAYS
	);

	#courseNeeding(needs: (meeting: Meeting) => boolean): string | null {
		const drawn = this.classes.find(({ meeting }) => needs(meeting));
		if (drawn) return drawn.course;
		return this.marked.some(needs) ? (issueCourses(this.planner.issue)[0] ?? null) : null;
	}

	// Saved schedules live in localStorage, so they are read again after each change.

	saved = $state.raw(getSavedSchedules());

	/** The saved copy of the schedule and the choices on screen, if there is one */
	savedCopy = $derived.by(() => this.saved.find((item) => this.isOnScreen(item)) ?? null);

	/** Whether there is nothing a saved schedule would change when loaded */
	isOnScreen(item: SavedSchedule): boolean {
		return this.planner.schedule !== null && isSavedCopy(item, this.planner);
	}

	refreshSaved(): void {
		this.saved = getSavedSchedules();
	}

	/** Save the schedule on screen. `download` is offered when that fails. */
	save(name: string, replace: SavedSchedule | undefined, download: () => void): void {
		const { result, schedule, term, units, choices, blocked } = this.planner;
		if (!result || !schedule || !term) return;
		const { courses, or } = fromUnits(units);
		const groups = buildOptionGroups(courses, or);
		try {
			const added = addSavedSchedule(
				{
					name,
					term,
					selectedCourses: courses,
					...(groups.length > 0 && { courseOptionGroups: groups }),
					sectionChoices: choices,
					scheduleData: { ...result, schedules: [schedule] },
					blockedHours: blocked,
					activeScheduleIndex: 0
				},
				replace?.id
			);
			if (replace) {
				toast.success(t('planner.saved.done'), {
					description: t('planner.saved.doneReplaced', { name, replaced: replace.name }),
					...undoable(() => this.#changeSaved(() => restoreSavedSchedules([replace], added.id)))
				});
			} else {
				toast.success(t('planner.saved.done'), {
					description: t('planner.saved.doneDetail', { name })
				});
			}
		} catch (err) {
			devWarn('Failed to save the schedule', err);
			toast.error(t('planner.saved.failed'), {
				description: t('planner.saved.failedDetail'),
				duration: 8000,
				action: { label: t('planner.saved.downloadInstead'), onClick: download }
			});
		}
		this.refreshSaved();
	}

	load(item: SavedSchedule): void {
		this.planner.openSaved(item, (undo) =>
			toast.success(t('planner.saved.loaded'), {
				description: t('planner.saved.loadedDetail', { name: item.name }),
				...undoable(undo)
			})
		);
	}

	rename(item: SavedSchedule, name: string): void {
		this.#changeSaved(() => renameSavedSchedule(item.id, name));
	}

	remove(items: SavedSchedule[]): void {
		if (!this.#changeSaved(() => removeSavedSchedules(items.map(({ id }) => id)))) return;
		toast.success(t('planner.saved.deleted', { count: items.length }), {
			...(items.length === 1 && { description: items[0].name }),
			...undoable(() => this.#changeSaved(() => restoreSavedSchedules(items)))
		});
	}

	/** Change what is stored. Returns false, and says so, when that fails. */
	#changeSaved(action: () => void): boolean {
		try {
			action();
			return true;
		} catch (err) {
			devWarn('Failed to change the saved schedules', err);
			toast.error(t('planner.saved.changeFailed'), {
				description: t('planner.saved.failedDetail')
			});
			return false;
		} finally {
			this.refreshSaved();
		}
	}
}
