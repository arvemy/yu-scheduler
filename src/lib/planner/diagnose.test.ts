import { describe, expect, it } from 'vitest';
import { diagnose, findMissing, type DiagnoseInput } from './diagnose';
import type { Section } from './meetings';

const section = (id: string, ...times: [day: string, start: number, end: number][]): Section => ({
	id,
	sessions: [],
	meetings: times.map(([day, start, end]) => ({ day, start, end, rooms: [] }))
});

const input = (overrides: Partial<DiagnoseInput>): DiagnoseInput => ({
	units: [['A'], ['B']],
	choices: {},
	blocked: [],
	sections: {
		A: [section('1', ['Monday', 520, 570]), section('2', ['Tuesday', 520, 570])],
		B: [section('1', ['Monday', 520, 630])]
	},
	...overrides
});

describe('diagnose', () => {
	it('reports a section that is gone, and finds nothing missing otherwise', () => {
		expect(findMissing(input({}))).toBeNull();
		expect(diagnose(input({ choices: { A: '4' } }))).toEqual({
			kind: 'section-gone',
			course: 'A',
			section: '4',
			available: ['1', '2']
		});
	});

	it('reports a course that is gone', () => {
		expect(diagnose(input({ units: [['Z']] }))).toEqual({ kind: 'course-gone', course: 'Z' });
	});

	it('reports the blocked hours to free for a course with one possible time', () => {
		const issue = diagnose(input({ blocked: [{ day: 'Monday', slot: '09:40-10:30' }] }));
		expect(issue).toMatchObject({
			kind: 'blocked',
			course: 'B',
			slots: [{ day: 'Monday', slot: '09:40-10:30' }],
			only: [{ day: 'Monday', start: 520, end: 630 }]
		});
	});

	it('reports two courses that always overlap', () => {
		expect(diagnose(input({ choices: { A: '1' } }))).toMatchObject({
			kind: 'overlap',
			courses: ['A', 'B'],
			time: [{ day: 'Monday', start: 520, end: 570 }],
			exact: true,
			dueToBlocked: false,
			canBeAlternatives: true
		});
	});

	it('tells when blocked hours leave only overlapping sections', () => {
		const issue = diagnose(input({ blocked: [{ day: 'Tuesday', slot: '08:40-09:30' }] }));
		expect(issue).toMatchObject({ kind: 'overlap', dueToBlocked: true });
	});

	it('ignores overlaps inside an OR group', () => {
		expect(diagnose(input({ units: [['A', 'B']], choices: { A: '1' } })).kind).toBe('general');
	});

	it('never blames a course that has a section without a set time', () => {
		const sections = { A: [section('1', ['Monday', 520, 570]), section('2')], B: [section('1')] };
		const blocked = [{ day: 'Monday', slot: '08:40-09:30' }];
		expect(diagnose(input({ sections, blocked })).kind).toBe('general');
	});

	it('falls back to a general reason', () => {
		expect(diagnose(input({}))).toEqual({ kind: 'general', hasBlocked: false });
	});
});
