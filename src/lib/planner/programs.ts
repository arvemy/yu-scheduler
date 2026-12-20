import type { Locale } from '#lib/i18n/index.js';
import type { ProgramMeta } from '#lib/types/index.js';
import { normalizeForSearch } from '#lib/utils/search.js';
import { localizedTitle } from './titles.js';

const DEGREES = ['bachelor', 'associate', 'master', 'doctorate', 'arts'] as const;

export interface ProgramGroup {
	degree: (typeof DEGREES)[number];
	items: { id: string; label: string }[];
}

/** Programs whose name or faculty matches the query, by degree. */
export const searchPrograms = (
	programs: readonly ProgramMeta[],
	query: string,
	locale: Locale
): ProgramGroup[] => {
	const needle = normalizeForSearch(query);
	const matches = programs
		.filter(({ name: { en, tr }, faculty }) =>
			normalizeForSearch([en, tr, faculty?.en, faculty?.tr].join(' ')).includes(needle)
		)
		.map(({ id, degree, name }) => ({ id, degree, label: localizedTitle(name, locale) }))
		.sort((a, b) => a.label.localeCompare(b.label, locale));
	return DEGREES.map((degree) => ({
		degree,
		items: matches.filter((item) => item.degree === degree)
	})).filter(({ items }) => items.length > 0);
};
