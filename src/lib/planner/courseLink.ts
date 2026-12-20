import type { Locale } from '#lib/i18n/index.js';
import type { CourseMeta } from '#lib/types/index.js';

export type CourseLink = { href: string; kind: 'obs' | 'curriculum'; year?: string };

export function courseLink(meta: CourseMeta | undefined, locale: Locale): CourseLink | null {
	const obs = meta?.obs;
	const href = obs?.[locale] || obs?.en || obs?.tr;
	if (href) return { href, kind: 'obs' };
	const curriculum = meta?.curriculum;
	if (!curriculum) return null;
	if (typeof curriculum === 'string') return { href: curriculum, kind: 'curriculum' };
	return { href: curriculum[locale], kind: 'curriculum', year: curriculum.year };
}
