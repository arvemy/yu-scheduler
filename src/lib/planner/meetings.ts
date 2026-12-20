import { DAYS_OF_WEEK, TIME_SLOTS } from '#lib/scheduler/constants.js';
import { timeToMinutes } from '#lib/scheduler/helpers.js';
import type { BlockedHour, SessionData } from '#lib/types/index.js';

/** One visit to class: back-to-back teaching hours count as a single meeting. */
export interface Meeting {
	day: string;
	/** Minutes after midnight */
	start: number;
	end: number;
	rooms: string[];
}

export interface Section {
	id: string;
	sessions: SessionData[];
	/** Empty when the section has no set time. */
	meetings: Meeting[];
}

const sortKey = (code: string): string => code.replace(/\d+/g, (digits) => digits.padStart(6, '0'));

/**
 * Orders course codes and sections, with 2 before 10. Codes are plain ASCII, and the
 * first `localeCompare` is slow on a phone, so it is left out while the page loads.
 */
export const compareCodes = (a: string, b: string): number => {
	const [first, second] = [sortKey(a), sortKey(b)];
	return first < second ? -1 : first > second ? 1 : 0;
};

/** Teaching hours are 50 minutes with a 10 minute break. */
const BREAK_MINUTES = 10;

/** Rows on the week grid: 08:40–18:30, or until 23:30 with evenings. */
export const DAY_ROWS = 10;
export const ALL_ROWS = TIME_SLOTS.length;
export const WEEKDAYS = 5;

const SLOT_RANGES = TIME_SLOTS.map((slot) => {
	const [start, end] = slot.split('-').map(timeToMinutes);
	return { start, end };
});
const GRID_START = SLOT_RANGES[0].start;

const dayIndex = (day: string): number => DAYS_OF_WEEK.indexOf(day);

export const mergeMeetings = (sessions: readonly SessionData[]): Meeting[] => {
	const meetings: Meeting[] = [];
	const sorted = sessions
		.filter((session) => session.Day && session['Start Time'] && session['End Time'])
		.map((session) => ({
			day: session.Day!,
			start: timeToMinutes(session['Start Time']),
			end: timeToMinutes(session['End Time']),
			room: session.Classroom?.trim()
		}))
		.sort((a, b) => dayIndex(a.day) - dayIndex(b.day) || a.start - b.start);

	for (const { day, start, end, room } of sorted) {
		const last = meetings.at(-1);
		if (last && last.day === day && start - last.end <= BREAK_MINUTES) {
			last.end = Math.max(last.end, end);
			if (room && !last.rooms.includes(room)) last.rooms.push(room);
		} else {
			meetings.push({ day, start, end, rooms: room ? [room] : [] });
		}
	}
	return meetings;
};

/**
 * Sections of every course in order. One without any meeting has no set time.
 */
export const buildSections = (data: Record<string, SessionData[]>): Record<string, Section[]> => {
	const result: Record<string, Section[]> = {};
	for (const [course, sessions] of Object.entries(data)) {
		const byId = new Map<string, SessionData[]>();
		for (const session of sessions) {
			const list = byId.get(session.Section);
			if (list) list.push(session);
			else byId.set(session.Section, [session]);
		}
		result[course] = [...byId]
			.map(([id, own]) => ({
				id,
				sessions: own,
				meetings: mergeMeetings(own)
			}))
			.sort((a, b) => compareCodes(a.id, b.id));
	}
	return result;
};

export const formatMinutes = (minutes: number): string =>
	`${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** "1" → "01", so that sections line up the way the university prints them. */
export const formatSection = (id: string): string => (/^\d$/.test(id) ? `0${id}` : id);

/** Grid rows a meeting covers, as a position that may start or end mid-row. */
export const meetingRows = ({ start, end }: Pick<Meeting, 'start' | 'end'>) => {
	const top = Math.max(0, (start - GRID_START) / 60);
	// Count the break after the last hour, so 08:40–09:30 fills its whole row.
	const bottom = Math.min(ALL_ROWS, (end + BREAK_MINUTES - GRID_START) / 60);
	return { top, span: Math.max(0.5, bottom - top) };
};

export const needsEvening = (meeting: Meeting): boolean =>
	meeting.end > SLOT_RANGES[DAY_ROWS - 1].end;

export const needsWeekend = (meeting: Meeting): boolean => dayIndex(meeting.day) >= WEEKDAYS;

const overlaps = (a: { start: number; end: number }, b: { start: number; end: number }): boolean =>
	a.start < b.end && b.start < a.end;

/** The grid slots a meeting touches. */
export const slotsOf = (meeting: Meeting): BlockedHour[] =>
	TIME_SLOTS.filter((_, row) => overlaps(SLOT_RANGES[row], meeting)).map((slot) => ({
		day: meeting.day,
		slot
	}));

/** The time two sets of meetings share. */
export const sharedTime = (a: readonly Meeting[], b: readonly Meeting[]): Meeting[] =>
	a.flatMap((first) =>
		b
			.filter((second) => first.day === second.day && overlaps(first, second))
			.map((second) => ({
				day: first.day,
				start: Math.max(first.start, second.start),
				end: Math.min(first.end, second.end),
				rooms: []
			}))
	);

export const slotKey = ({ day, slot }: BlockedHour): string => `${day}|${slot}`;

/** Blocked hours joined into one area per uninterrupted run, as grid rows. */
export const blockedAreas = (
	blocked: readonly BlockedHour[]
): { day: string; start: number; span: number }[] => {
	const keys = new Set(blocked.map(slotKey));
	const areas: { day: string; start: number; span: number }[] = [];
	for (const day of DAYS_OF_WEEK) {
		let open: { day: string; start: number; span: number } | null = null;
		TIME_SLOTS.forEach((slot, row) => {
			if (!keys.has(`${day}|${slot}`)) {
				open = null;
			} else if (open) {
				open.span += 1;
			} else {
				open = { day, start: row, span: 1 };
				areas.push(open);
			}
		});
	}
	return areas;
};
