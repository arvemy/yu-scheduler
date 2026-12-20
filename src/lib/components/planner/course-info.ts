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
