import { normalizeForSearch } from '#lib/utils/search.js';

/** What lists and search results show about a course. */
export interface CourseInfo {
	code: string;
	/** Title in the active language, or an empty string */
	title: string;
	akts: number | null;
	/** No section has a set time */
	untimed: boolean;
	/** Normalized code and titles, for matching a query */
	searchText: string;
}

export interface CourseGroup {
	/** Letters before the number, e.g. COMP */
	name: string;
	courses: CourseInfo[];
}

/** Enough results to choose from, and few enough to draw without a delay */
export const MAX_RESULTS = 60;

export const groupCourses = (courses: readonly CourseInfo[]): CourseGroup[] => {
	const byName: Record<string, CourseInfo[]> = {};
	for (const course of courses) (byName[course.code.split(' ')[0]] ??= []).push(course);
	return Object.entries(byName).map(([name, own]) => ({ name, courses: own }));
};

/** Courses that match the query: those whose code starts with it come first. */
export const searchCourses = (courses: readonly CourseInfo[], query: string): CourseInfo[] => {
	const needle = normalizeForSearch(query);
	if (!needle) return [];
	// "comp3327" finds COMP 3327 too.
	const compact = needle.replaceAll(' ', '');
	const words = needle.split(' ');
	const rank = ({ searchText, code }: CourseInfo) => {
		if (code.replaceAll(' ', '').toLowerCase().startsWith(compact)) return 0;
		return words.every((word) => searchText.includes(word)) ? 1 : 2;
	};
	return courses
		.map((course) => ({ course, rank: rank(course) }))
		.filter((match) => match.rank < 2)
		.sort((a, b) => a.rank - b.rank)
		.map((match) => match.course);
};
