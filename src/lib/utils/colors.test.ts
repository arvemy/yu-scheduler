import { describe, it, expect } from 'vitest';
import { assignCourseColors, COURSE_COLORS } from './colors';

describe('assignCourseColors', () => {
	const codes = Array.from({ length: 18 }, (_, i) => `COMP ${i}`);

	it('gives sixteen courses sixteen different colours', () => {
		const colors = assignCourseColors(codes.slice(0, 16));
		expect(new Set(Object.values(colors)).size).toBe(COURSE_COLORS.length);
	});

	it('repeats the least used colours after the sixteenth course', () => {
		const colors = assignCourseColors(codes);
		expect([colors['COMP 16'], colors['COMP 17']]).toEqual(['blue', 'green']);
	});

	it('keeps colours when courses are added, removed or reordered', () => {
		const before = assignCourseColors(['A', 'B', 'C']);
		const after = assignCourseColors(['D', 'C', 'B'], before);
		expect(after).toEqual({ B: before.B, C: before.C, D: before.A });
	});
});
