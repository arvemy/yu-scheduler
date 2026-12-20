import { describe, expect, it } from 'vitest';
import { normalizeForSearch } from '#lib/utils/search.js';
import { groupCourses, searchCourses, type CourseInfo } from './catalogue.js';

const course = (code: string, title: string): CourseInfo => ({
	code,
	title,
	akts: 6,
	untimed: false,
	searchText: normalizeForSearch(`${code} ${title}`)
});
const courses = [
	course('BENG 5001', 'Computer Simulation'),
	course('COMP 3327', 'Computer Networks'),
	course('COMP 4444', 'Deep Learning')
];
const found = (query: string) => searchCourses(courses, query).map(({ code }) => code);

describe('searchCourses', () => {
	it('puts matching codes before matching titles', () => {
		expect(found('comp')).toEqual(['COMP 3327', 'COMP 4444', 'BENG 5001']);
	});
	it('ignores the space in a code and the order of words', () => {
		expect(found('comp3327')).toEqual(['COMP 3327']);
		expect(found('learning deep')).toEqual(['COMP 4444']);
	});
	it('finds nothing without a query', () => {
		expect(found('  ')).toEqual([]);
	});
});

it('groups courses by the letters of their code', () => {
	expect(groupCourses(courses).map(({ name, courses }) => [name, courses.length])).toEqual([
		['BENG', 1],
		['COMP', 2]
	]);
});
