/** Course colours in the design, in the order they are handed out. */
export const COURSE_COLORS = [
	'blue',
	'green',
	'purple',
	'orange',
	'pink',
	'cyan',
	'yellow',
	'lime',
	'indigo',
	'grass',
	'magenta',
	'amber',
	'teal',
	'coral',
	'slate',
	'brown'
] as const;

export type CourseColor = (typeof COURSE_COLORS)[number];

/**
 * Give each selected course a colour, unique for up to sixteen courses. After that
 * the least used colours repeat.
 *
 * Pass the last result as `previous`: courses that are still selected keep their
 * colour when others are added, removed or reordered.
 */
export const assignCourseColors = (
	courses: readonly string[],
	previous: Readonly<Record<string, CourseColor>> = {}
): Record<string, CourseColor> => {
	const uses = new Map<CourseColor, number>(COURSE_COLORS.map((color) => [color, 0]));
	const take = (color: CourseColor) => uses.set(color, (uses.get(color) ?? 0) + 1);
	const unique = [...new Set(courses)];

	// Reserve the kept colours first, so a new course can't take one of them.
	const kept = new Map<string, CourseColor>();
	for (const course of unique) {
		const color = Object.hasOwn(previous, course) ? previous[course] : undefined;
		if (color && uses.has(color)) {
			kept.set(course, color);
			take(color);
		}
	}

	return Object.fromEntries(
		unique.map((course) => {
			const color = kept.get(course);
			if (color) return [course, color];
			const next = COURSE_COLORS.reduce((best, candidate) =>
				uses.get(candidate)! < uses.get(best)! ? candidate : best
			);
			take(next);
			return [course, next];
		})
	);
};
