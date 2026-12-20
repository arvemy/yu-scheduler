import { describe, expect, it } from 'vitest';
import type { Schedule, SessionData } from '#lib/types/index.js';
import { gridSize, untimedSections, weekClasses } from './week';

const session = (Day: string | null, start: string | null, end: string | null): SessionData => ({
	Day,
	'Start Time': start,
	'End Time': end,
	Section: '1'
});

const schedule: Schedule = {
	sections: [
		{
			course: 'A 1',
			section: '1',
			sessions: [session('Monday', '08:40', '09:30'), session('Monday', '09:40', '10:30')]
		},
		{ course: 'B 1', section: '2', sessions: [session(null, null, null)] },
		{ course: 'C 1', section: '', sessions: [] }
	]
};

describe('a schedule on the week', () => {
	it('draws classes with a time and lists the others', () => {
		const meta = { 'A 1': { title: { en: 'DATA MINING', tr: null }, akts: 6 } };
		expect(weekClasses(schedule, meta, 'en')).toMatchObject([
			{ course: 'A 1', title: 'Data Mining', akts: 6, day: 0, top: 0, span: 2 }
		]);
		expect(untimedSections(schedule)).toEqual([
			{ course: 'B 1', section: '2' },
			{ course: 'C 1', section: null }
		]);
		expect(untimedSections(null)).toEqual([]);
	});

	it('only grows for evening and weekend classes', () => {
		const at = (day: string, end: number) => ({ day, start: end - 50, end, rooms: [] });
		expect(gridSize([at('Monday', 1110)])).toEqual({ days: 5, rows: 10 });
		expect(gridSize([at('Monday', 1170)])).toEqual({ days: 5, rows: 15 });
		expect(gridSize([at('Saturday', 600)])).toEqual({ days: 7, rows: 10 });
	});
});
