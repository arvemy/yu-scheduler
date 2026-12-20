import {
	normalizeCode,
	orConnectionsFromGroups,
	sectionChoicesFromSchedule,
	type SectionChoices
} from '#lib/scheduler/selection.js';
import type {
	BlockedHour,
	CatalogData,
	CourseMeta,
	SavedSchedule,
	Schedule
} from '#lib/types/index.js';
import type { CourseColor } from '#lib/utils/colors.js';
import { meetingRows, mergeMeetings, slotKey, WEEKDAYS } from './meetings.js';
import { assignUnitColors, toUnits, type Unit } from './units.js';

export const savedPlan = ({ scheduleData, activeScheduleIndex }: SavedSchedule): Schedule | null =>
	scheduleData.schedules[activeScheduleIndex] ?? scheduleData.schedules[0] ?? null;

/** The same sections have the same key, in whatever order they are listed. */
export const scheduleKey = (schedule: Schedule | null | undefined): string =>
	(schedule?.sections ?? [])
		.map(({ course, section }) => `${course}|${section}`)
		.sort()
		.join('::');

const savedUnits = ({ selectedCourses, courseOptionGroups }: SavedSchedule): Unit[] =>
	toUnits(selectedCourses, orConnectionsFromGroups(courseOptionGroups));

/**
 * The sections to ask for when a saved schedule is loaded. Older ones don't say
 * which were chosen, so the saved sections are. With alternatives that could leave
 * no room for the ones that were not picked, so then nothing is chosen.
 */
export const savedChoices = (saved: SavedSchedule): SectionChoices => {
	if (saved.sectionChoices) return saved.sectionChoices;
	if (saved.courseOptionGroups?.length) return {};
	const schedule = savedPlan(saved);
	return schedule
		? sectionChoicesFromSchedule({ ...saved.scheduleData, schedules: [schedule] }, 0)
		: {};
};

const choicesKey = (choices: SectionChoices): string =>
	JSON.stringify(
		Object.entries(choices)
			.filter(([, section]) => section)
			.sort(([a], [b]) => (a < b ? -1 : 1))
	);

const planKey = (
	schedule: Schedule | null,
	units: readonly Unit[],
	blocked: readonly BlockedHour[]
): string =>
	JSON.stringify([
		scheduleKey(schedule),
		units.map((unit) => [...unit].sort().join('|')).sort(),
		[...new Set(blocked.map(slotKey))].sort()
	]);

/** Whether loading the saved schedule would bring back what is on screen: the same
 * sections, courses and alternatives, section choices and blocked hours. */
export const isSavedCopy = (
	saved: SavedSchedule,
	now: {
		term: string | null;
		schedule: Schedule | null;
		units: readonly Unit[];
		choices: SectionChoices;
		blocked: readonly BlockedHour[];
	}
): boolean =>
	saved.term === now.term &&
	(!saved.sectionChoices || choicesKey(saved.sectionChoices) === choicesKey(now.choices)) &&
	planKey(savedPlan(saved), savedUnits(saved), saved.blockedHours) ===
		planKey(now.schedule, now.units, now.blocked);

/** The colours a saved schedule gets when it is loaded, given the term's current ones. */
export const savedColors = (
	saved: SavedSchedule,
	current: Readonly<Record<string, CourseColor>>
): Record<string, CourseColor> => assignUnitColors(savedUnits(saved), current);

export const courseMetaOf = (catalog: CatalogData): Record<string, CourseMeta> =>
	Object.fromEntries(
		Object.entries(catalog.courses).map(([code, meta]) => [normalizeCode(code), meta])
	);

export interface WeekFacts {
	/** Days from Monday to Friday without a class */
	daysOff: number;
	/** Minutes after midnight, of the earliest class in the week */
	earliest: number;
	/** Free hours between classes, over the whole week */
	gaps: number;
}

/** What sets a week apart from others, or null when nothing in it has a set time. */
export const weekFacts = (schedule: Schedule | null): WeekFacts | null => {
	const byDay = new Map<string, ReturnType<typeof mergeMeetings>>();
	const all = mergeMeetings((schedule?.sections ?? []).flatMap(({ sessions }) => sessions));
	if (all.length === 0) return null;
	for (const meeting of all) {
		byDay.set(meeting.day, [...(byDay.get(meeting.day) ?? []), meeting]);
	}

	let gaps = 0;
	for (const day of byDay.values()) {
		const rows = day.map(meetingRows).sort((a, b) => a.top - b.top);
		let end = rows[0].top;
		for (const { top, span } of rows) {
			gaps += Math.max(0, Math.round(top - end));
			end = Math.max(end, top + span);
		}
	}
	const weekdays = [...byDay.keys()].filter((day) => day !== 'Saturday' && day !== 'Sunday');
	return {
		daysOff: WEEKDAYS - weekdays.length,
		earliest: Math.min(...all.map(({ start }) => start)),
		gaps
	};
};

/** "Balanced week.png", without the characters file names can't have. */
export const pngName = (name: string): string =>
	// eslint-disable-next-line no-control-regex -- control characters aren't allowed either
	`${name.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').trim() || 'schedule'}.png`;
