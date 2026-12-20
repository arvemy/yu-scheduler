import type { Locale } from '#lib/i18n/index.js';
import { DAYS_OF_WEEK } from '#lib/scheduler/constants.js';
import type { CourseMeta, Schedule } from '#lib/types/index.js';
import {
	ALL_ROWS,
	DAY_ROWS,
	meetingRows,
	mergeMeetings,
	needsEvening,
	needsWeekend,
	WEEKDAYS,
	type Meeting
} from './meetings.js';
import { courseLink, type CourseLink } from './courseLink.js';
import { courseTitle } from './titles.js';

/** A class drawn on the week, on screen and in the downloaded image. */
export interface WeekClass {
	key: string;
	course: string;
	section: string;
	title: string;
	akts: number | null;
	source: CourseLink | null;
	/** The meeting this block stands for */
	meeting: Meeting;
	/** Every meeting of the section */
	meetings: Meeting[];
	/** Column, and the rows it starts at and covers */
	day: number;
	top: number;
	span: number;
}

export interface UntimedSection {
	course: string;
	/** `null` when any of the sections will do */
	section: string | null;
}

export const weekClasses = (
	schedule: Schedule | null,
	meta: Readonly<Record<string, CourseMeta>>,
	locale: Locale
): WeekClass[] =>
	(schedule?.sections ?? []).flatMap(({ course, section, sessions }) => {
		const info = meta[course];
		const meetings = mergeMeetings(sessions);
		return meetings.map((meeting) => ({
			key: `${course}|${meeting.day}|${meeting.start}`,
			course,
			section,
			title: courseTitle(info, locale),
			akts: info?.akts ?? null,
			source: courseLink(info, locale),
			meeting,
			meetings,
			day: DAYS_OF_WEEK.indexOf(meeting.day),
			...meetingRows(meeting)
		}));
	});

export const untimedSections = (schedule: Schedule | null): UntimedSection[] =>
	(schedule?.sections ?? [])
		.filter(({ sessions }) => mergeMeetings(sessions).length === 0)
		.map(({ course, section }) => ({ course, section: section || null }));

/** The smallest grid that shows all meetings. */
export const gridSize = (meetings: readonly Meeting[]): { days: number; rows: number } => ({
	days: meetings.some(needsWeekend) ? DAYS_OF_WEEK.length : WEEKDAYS,
	rows: meetings.some(needsEvening) ? ALL_ROWS : DAY_ROWS
});

/** Inline style that places a block on the week, inset from the grid lines. */
export const placeBlock = (
	{ days, rows }: { days: number; rows: number },
	{ day, top, span, columns = 1 }: { day: number; top: number; span: number; columns?: number }
): string =>
	`left: calc(72px + (100% - 72px) * ${day / days} + 4px);` +
	`top: calc(${(top / rows) * 100}% + 3px);` +
	`width: calc((100% - 72px) * ${columns / days} - 9px);` +
	`height: calc(${(span / rows) * 100}% - 7px);`;
