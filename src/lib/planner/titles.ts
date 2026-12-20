import type { Locale } from '#lib/i18n/index.js';
import type { CourseMeta, LocalizedText } from '#lib/types/index.js';

/*
 * The OBS catalog writes course and program names in capitals. These helpers
 * turn them into title case for reading; search still uses the original text.
 */

const SMALL_WORDS: Record<Locale, ReadonlySet<string>> = {
	en: new Set(
		'a an and as at by for from in into of on or the to with vs via ve ile için'.split(' ')
	),
	tr: new Set('ve veya ile için ya da de and of the in for to on with'.split(' '))
};

const ACRONYMS: ReadonlySet<string> = new Set(
	(
		'AB AI APA BIM CAD CAM CBS CMR CNC DC ERP ESE EU GIS HVAC IOT İSG MBA MCDM MIS MSP OHS OOP ' +
		'QE RF SQL TV UI UN UX UYAP VLSI VR XML YBS YU'
	).split(' ')
);

const ROMAN = /^[IVX]+$/;
const WORD = /[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu;

const titleWord = (word: string, isFirst: boolean, casing: Locale): string => {
	// The catalog often types Roman numerals with a lowercase L ("ll" for II).
	if (/^l{1,3}$/.test(word)) return 'I'.repeat(word.length);
	if (ROMAN.test(word) || ACRONYMS.has(word) || /^(\d[A-Z]|[A-Z]\d)$/.test(word)) return word;

	// A dotted İ in an otherwise English word would lowercase to "i" plus a dot.
	const lower = (casing === 'en' ? word.replaceAll('İ', 'I') : word).toLocaleLowerCase(casing);
	if (!isFirst && SMALL_WORDS[casing].has(lower)) return lower;
	return lower.charAt(0).toLocaleUpperCase(casing) + lower.slice(1);
};

export const titleCase = (text: string, locale: Locale): string => {
	const clean = text.replace(/\s+/g, ' ').trim();
	// Names that were typed in mixed case are already readable. A stray small
	// word or "ll" in a capitals-only name doesn't count as mixed case.
	if (/\p{Lu}\p{Ll}/u.test(clean)) return clean;

	// Some names are in the other language, and Turkish lowercases I differently.
	const casing = /[İŞĞ]/.test(clean) ? 'tr' : locale;
	let afterBreak = true;
	let end = 0;
	return clean.replace(WORD, (word, offset: number) => {
		afterBreak = offset === 0 || /[:(–]\s*$/.test(clean.slice(end, offset));
		end = offset + word.length;
		return titleWord(word, afterBreak, casing);
	});
};

/** A catalog name in the active language, or in the other one if it is missing. */
export const localizedTitle = (text: LocalizedText | undefined, locale: Locale): string => {
	const value = text?.[locale] ?? text?.en ?? text?.tr;
	if (!value) return '';
	// The same name in both languages is an English one left untranslated.
	const language = text?.tr && text.tr === text.en ? 'en' : text?.[locale] ? locale : 'en';
	return titleCase(value, language);
};

export const courseTitle = (meta: CourseMeta | undefined, locale: Locale): string =>
	localizedTitle(meta?.title, locale);
