import { describe, expect, it } from 'vitest';
import { COURSE_COLORS } from '#lib/utils/colors.js';
import { assignUnitColors, fromUnits, joinUnits, regroup, toUnits } from './units';

const split = (text: string) => text.split(' ').map((unit) => unit.split('|'));

describe('units', () => {
	it('converts to and from the stored selection', () => {
		const units = split('A B|C|D E');
		const stored = fromUnits(units);
		expect(stored).toEqual({ courses: ['A', 'B', 'C', 'D', 'E'], or: { B: true, C: true } });
		expect(toUnits(stored.courses, stored.or)).toEqual(units);
	});

	it.each([
		[
			'removing the last alternative leaves the next course alone',
			'A|B C',
			'A C',
			'A C',
			undefined
		],
		[
			'removing the middle alternative keeps the others together',
			'A|B|C D',
			'A C D',
			'A|C D',
			undefined
		],
		[
			'moving a course between two alternatives makes it one of them',
			'A|B C',
			'A C B',
			'A|C|B',
			'C'
		],
		['moving an alternative out of its group frees it', 'A|B|C D', 'A C D B', 'A|C D B', 'B'],
		['reordering inside a group keeps the group', 'A|B|C D', 'C A B D', 'C|A|B D', 'C'],
		['reordering single courses connects nothing', 'A B C', 'C A B', 'C A B', 'C'],
		['new courses stay separate', 'A|B', 'A B C D', 'A|B C D', undefined]
	])('%s', (_, before, courses, after, moved) => {
		expect(regroup(courses.split(' '), split(before), moved)).toEqual(split(after));
	});

	it('makes two courses alternatives at the place of the first', () => {
		expect(joinUnits(split('A B C D'), 'B', 'D')).toEqual(split('A B|D C'));
	});
});

describe('assignUnitColors', () => {
	it('shares one colour between alternatives', () => {
		const colors = assignUnitColors(split('A B|C D'), {});
		expect(colors).toEqual({ A: 'blue', B: 'green', C: 'green', D: 'purple' });
	});

	it('gives the split-off course a colour of its own', () => {
		const before = assignUnitColors(split('A|B C'), {});
		const after = assignUnitColors(split('A B C'), before);
		expect(after.A).toBe(before.A);
		expect(after.C).toBe(before.C);
		expect(new Set(Object.values(after)).size).toBe(3);
	});

	it('still colours every unit when there are more units than colours', () => {
		const units = Array.from({ length: COURSE_COLORS.length + 3 }, (_, i) => [`C${i}`]);
		expect(Object.values(assignUnitColors(units, {})).every(Boolean)).toBe(true);
	});
});
