import { COURSE_COLORS, assignCourseColors, type CourseColor } from '#lib/utils/colors.js';
import { orConnectionsFromGroups, type OrConnections } from '#lib/scheduler/selection.js';

/**
 * The selection as units, in order. A unit is one course that must be taken, or
 * an OR group of alternatives of which one is taken.
 */
export type Unit = string[];

export const toUnits = (courses: readonly string[], or: OrConnections): Unit[] => {
	const units: Unit[] = [];
	courses.forEach((course, i) => {
		if (i > 0 && or[courses[i - 1]]) units[units.length - 1].push(course);
		else units.push([course]);
	});
	return units;
};

export const fromUnits = (units: readonly Unit[]): { courses: string[]; or: OrConnections } => {
	const filled = units.filter((unit) => unit.length > 0);
	return { courses: filled.flat(), or: orConnectionsFromGroups(filled) };
};

/**
 * Units for a new order of courses, after a row was removed or `moved` by
 * dragging. Courses stay alternatives while they are next to each other, and a
 * course dropped between two alternatives joins them.
 */
export const regroup = (
	courses: readonly string[],
	previous: readonly Unit[],
	moved?: string
): Unit[] => {
	const groupOf = new Map<string, number>();
	previous.forEach((unit, i) => unit.forEach((course) => groupOf.set(course, i)));
	const groups = courses.map((course) => groupOf.get(course) ?? -1);

	const at = moved === undefined ? -1 : courses.indexOf(moved);
	if (at > 0 && at < courses.length - 1 && groups[at - 1] === groups[at + 1]) {
		groups[at] = groups[at - 1];
	}

	const units: Unit[] = [];
	courses.forEach((course, i) => {
		const joins = i > 0 && groups[i] !== -1 && groups[i] === groups[i - 1];
		if (joins) units[units.length - 1].push(course);
		else units.push([course]);
	});
	return units;
};

/** Turn two separate courses into alternatives, at the place of the first one. */
export const joinUnits = (units: readonly Unit[], first: string, second: string): Unit[] => {
	const target = units.find((unit) => unit.includes(first));
	const moved = units.find((unit) => unit.includes(second));
	if (!target || !moved || target === moved) return [...units];
	return units
		.filter((unit) => unit !== moved)
		.map((unit) => (unit === target ? [...unit, ...moved] : unit));
};

/**
 * One colour per unit: only one of the alternatives in an OR group is ever on
 * the week. Units keep the colour they had, except that when a group is split
 * the part that comes later gets a new one while there are free colours.
 */
export const assignUnitColors = (
	units: readonly Unit[],
	previous: Readonly<Record<string, CourseColor>>
): Record<string, CourseColor> => {
	const canBeUnique = units.length <= COURSE_COLORS.length;
	const claimed = new Set<CourseColor>();
	const kept: Record<string, CourseColor> = {};

	for (const unit of units) {
		const course = unit.find((code) => Object.hasOwn(previous, code));
		if (!course) continue;
		const color = previous[course];
		if (canBeUnique && claimed.has(color)) continue;
		claimed.add(color);
		kept[unit[0]] = color;
	}

	const leaders = assignCourseColors(
		units.map((unit) => unit[0]),
		kept
	);
	return Object.fromEntries(
		units.flatMap((unit) => unit.map((course) => [course, leaders[unit[0]]]))
	);
};
