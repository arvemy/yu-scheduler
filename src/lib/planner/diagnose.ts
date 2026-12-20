import type { SectionChoices } from '#lib/scheduler/selection.js';
import type { BlockedHour } from '#lib/types/index.js';
import { sharedTime, slotKey, slotsOf, type Meeting, type Section } from './meetings.js';
import type { Unit } from './units.js';

/** Why no schedule fits, in terms of something the student can change. */
export type Issue =
	| { kind: 'course-gone'; course: string }
	| { kind: 'section-gone'; course: string; section: string; available: string[] }
	| {
			kind: 'blocked';
			course: string;
			/** Blocked hours to free so that the course fits again */
			slots: BlockedHour[];
			/** When the course meets, if it can only meet at one time */
			only: Meeting[] | null;
	  }
	| {
			kind: 'overlap';
			courses: [string, string];
			/** Where they overlap, for the sections that overlap least */
			time: Meeting[];
			/** Every section overlaps at the same time, so `time` tells the whole story */
			exact: boolean;
			/** They only overlap because other sections fall in blocked hours */
			dueToBlocked: boolean;
			/** Both are required, so one could become an alternative to the other */
			canBeAlternatives: boolean;
	  }
	| { kind: 'general'; hasBlocked: boolean };

export interface DiagnoseInput {
	units: readonly Unit[];
	choices: SectionChoices;
	blocked: readonly BlockedHour[];
	sections: Readonly<Record<string, Section[]>>;
}

const minutes = (meetings: readonly Meeting[]): number =>
	meetings.reduce((sum, meeting) => sum + meeting.end - meeting.start, 0);

const timeKey = (meetings: readonly Meeting[]): string =>
	meetings.map(({ day, start, end }) => `${day}${start}-${end}`).join();

/** A chosen course or section that the term no longer has. */
export const findMissing = ({ units, choices, sections }: DiagnoseInput): Issue | null => {
	for (const course of units.flat()) {
		const offered = sections[course];
		if (!offered?.length) return { kind: 'course-gone', course };
		const section = choices[course];
		if (section && !offered.some(({ id }) => id === section)) {
			return { kind: 'section-gone', course, section, available: offered.map(({ id }) => id) };
		}
	}
	return null;
};

/** Find the reason to show when the engine returned no schedule. */
export const diagnose = (input: DiagnoseInput): Issue => {
	const missing = findMissing(input);
	if (missing) return missing;

	const { units, choices, blocked, sections } = input;
	const blockedKeys = new Set(blocked.map(slotKey));
	const blockedSlots = (section: Section) =>
		section.meetings.flatMap(slotsOf).filter((slot) => blockedKeys.has(slotKey(slot)));

	const candidates = new Map<string, Section[]>();
	const open = new Map<string, Section[]>();
	for (const course of units.flat()) {
		const own = sections[course].filter(
			({ id, meetings }) => meetings.length > 0 && (!choices[course] || choices[course] === id)
		);
		if (own.length === 0) continue; // No set time: nothing to conflict with.
		const free = own.filter((section) => blockedSlots(section).length === 0);
		if (free.length === 0) {
			const slots = own
				.map(blockedSlots)
				.reduce((best, next) => (next.length < best.length ? next : best));
			const times = new Set(own.map(({ meetings }) => timeKey(meetings)));
			return { kind: 'blocked', course, slots, only: times.size === 1 ? own[0].meetings : null };
		}
		candidates.set(course, own);
		open.set(course, free);
	}

	for (const pool of [candidates, open]) {
		for (let i = 0; i < units.length; i += 1) {
			for (let j = i + 1; j < units.length; j += 1) {
				for (const a of units[i]) {
					for (const b of units[j]) {
						const shared = (pool.get(a) ?? []).flatMap((first) =>
							(pool.get(b) ?? []).map((second) => sharedTime(first.meetings, second.meetings))
						);
						if (shared.length === 0 || shared.some((time) => time.length === 0)) continue;
						return {
							kind: 'overlap',
							courses: [a, b],
							time: shared.reduce((best, next) => (minutes(next) < minutes(best) ? next : best)),
							exact: new Set(shared.map(timeKey)).size === 1,
							dueToBlocked: pool === open,
							canBeAlternatives: units[i].length === 1 && units[j].length === 1
						};
					}
				}
			}
		}
	}

	return { kind: 'general', hasBlocked: blocked.length > 0 };
};

/** Courses to point out in the list. */
export const issueCourses = (issue: Issue | null): string[] => {
	if (!issue || issue.kind === 'general') return [];
	return issue.kind === 'overlap' ? issue.courses : [issue.course];
};
