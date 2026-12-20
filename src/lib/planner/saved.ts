import { normalizeCode, orConnectionsFromGroups } from '#lib/scheduler/selection.js';
import type { CatalogData, CourseMeta, SavedSchedule, Schedule } from '#lib/types/index.js';
import type { CourseColor } from '#lib/utils/colors.js';
import { meetingRows, mergeMeetings, WEEKDAYS } from './meetings.js';
import { assignUnitColors, toUnits } from './units.js';

export const savedPlan = ({ scheduleData, activeScheduleIndex }: SavedSchedule): Schedule | null =>
	scheduleData.schedules[activeScheduleIndex] ?? scheduleData.schedules[0] ?? null;

/** The same sections have the same key, in whatever order they are listed. */
export const scheduleKey = (schedule: Schedule | null | undefined): string =>
	(schedule?.sections ?? [])
		.map(({ course, section }) => `${course}|${section}`)
		.sort()
		.join('::');

/** The colours a saved schedule gets when it is loaded, given the term's current ones. */
export const savedColors = (
	{ selectedCourses, courseOptionGroups }: SavedSchedule,
	current: Readonly<Record<string, CourseColor>>
): Record<string, CourseColor> =>
	assignUnitColors(toUnits(selectedCourses, orConnectionsFromGroups(courseOptionGroups)), current);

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
