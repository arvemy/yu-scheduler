import { COURSE_COLORS, type CourseColor } from '#lib/utils/colors.js';
import { parseStoredJson } from '#lib/utils/storage.js';
import { getTermKey } from './keys.js';

/** The colours a term's courses were last shown in. */
export const loadCourseColors = (term: string): Record<string, CourseColor> => {
	const stored = parseStoredJson<Record<string, CourseColor>>(
		getTermKey(term, 'courseColors'),
		(value) =>
			typeof value === 'object' && value !== null
				? { success: true, data: value as Record<string, CourseColor> }
				: { success: false, error: 'Course colors must be an object' }
	);
	return Object.fromEntries(
		Object.entries(stored.data ?? {}).filter(([, color]) => COURSE_COLORS.includes(color))
	);
};
