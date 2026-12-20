import { describe, expect, it } from 'vitest';
import type { SessionData } from '#lib/types/index.js';
import {
	compareCodes,
	blockedAreas,
	buildSections,
	formatSection,
	meetingRows,
	mergeMeetings,
	needsEvening,
	needsWeekend,
	sharedTime,
	slotsOf
} from './meetings';

const session = (
	Day: string | null,
	start: string | null,
	end: string | null,
	Section = '1',
	Classroom: string | null = null
): SessionData => ({ Day, 'Start Time': start, 'End Time': end, Section, Classroom });

const meeting = (day: string, start: number, end: number) => ({ day, start, end, rooms: [] });

describe('mergeMeetings', () => {
	it('joins back-to-back hours and keeps separate visits apart', () => {
		const merged = mergeMeetings([
			session('Monday', '10:40', '11:30', '1', 'B2'),
			session('Monday', '09:40', '10:30', '1', 'A1'),
			session('Monday', '13:40', '14:30'),
			session('Wednesday', '11:40', '12:30')
		]);
		expect(merged).toEqual([
			{ day: 'Monday', start: 580, end: 690, rooms: ['A1', 'B2'] },
			meeting('Monday', 820, 870),
			meeting('Wednesday', 700, 750)
		]);
	});
});

describe('buildSections', () => {
	it('sorts sections and leaves the ones without a set time empty', () => {
		const { X } = buildSections({
			X: [session('Monday', '08:40', '09:30', '10'), session(null, null, null, '2')]
		});
		expect(X.map(({ id, meetings }) => [id, meetings.length])).toEqual([
			['2', 0],
			['10', 1]
		]);
	});
});

describe('grid positions', () => {
	it('fills whole rows for teaching hours and places odd times between rows', () => {
		expect(meetingRows(meeting('Monday', 520, 690))).toEqual({ top: 0, span: 3 });
		expect(meetingRows(meeting('Monday', 550, 600))).toEqual({ top: 0.5, span: 1 });
		expect(meetingRows(meeting('Monday', 510, 560)).top).toBe(0);
	});

	it('orders codes and sections by their numbers', () => {
		expect(['10', '2', '1', '02'].sort(compareCodes)).toEqual(['1', '2', '02', '10']);
		expect(['SE 1101', 'MATH 1000', 'MATH 101', 'SE 99'].sort(compareCodes)).toEqual([
			'MATH 101',
			'MATH 1000',
			'SE 99',
			'SE 1101'
		]);
	});

	it('knows which meetings need the evening rows or the weekend', () => {
		expect(needsEvening(meeting('Monday', 1060, 1110))).toBe(false);
		expect(needsEvening(meeting('Monday', 1060, 1170))).toBe(true);
		expect(needsWeekend(meeting('Friday', 520, 570))).toBe(false);
		expect(needsWeekend(meeting('Saturday', 520, 570))).toBe(true);
	});

	it('joins blocked hours into areas', () => {
		const at = (slot: string) => ({ day: 'Friday', slot });
		expect(blockedAreas([at('09:40-10:30'), at('08:40-09:30'), at('12:40-13:30')])).toEqual([
			{ day: 'Friday', start: 0, span: 2 },
			{ day: 'Friday', start: 4, span: 1 }
		]);
	});

	it('lists every slot a meeting touches', () => {
		expect(slotsOf(meeting('Monday', 550, 600)).map(({ slot }) => slot)).toEqual([
			'08:40-09:30',
			'09:40-10:30'
		]);
	});
});

it('finds the time two courses share', () => {
	const a = [meeting('Friday', 880, 1050)];
	expect(sharedTime(a, [meeting('Friday', 940, 1110)])).toEqual([meeting('Friday', 940, 1050)]);
	expect(sharedTime(a, [meeting('Thursday', 880, 1050)])).toEqual([]);
});

it('pads single digit sections', () => {
	expect(['1', '12', 'A', '02'].map(formatSection)).toEqual(['01', '12', 'A', '02']);
});
