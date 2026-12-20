import type { Locale } from '#lib/i18n/index.js';
import type { CourseMeta } from '#lib/types/index.js';

export type CourseLink = { href: string; kind: 'obs' | 'curriculum' };

export function courseLink(meta: CourseMeta | undefined, locale: Locale): CourseLink | null {
	const obs = meta?.obs;
	const href = obs?.[locale] || obs?.en || obs?.tr;
	if (href) return { href, kind: 'obs' };
	return meta?.curriculum ? { href: meta.curriculum, kind: 'curriculum' } : null;
}
