import { i18n, t } from '#lib/i18n/index.js';
import type { AktsTotals } from '#lib/utils/akts.js';
import type { CourseColor } from '#lib/utils/colors.js';
import { formatMinutes, formatSection, type Meeting } from './meetings.js';

/** "09:40 – 11:30" */
export const timeLabel = ({ start, end }: Meeting): string =>
	`${formatMinutes(start)} – ${formatMinutes(end)}`;

/** "Mon 09:40–11:30 · Wed 16:40–18:30", or "No set time" */
export const meetingsLabel = (meetings: readonly Meeting[]): string =>
	meetings.length === 0
		? t('planner.noSetTime')
		: meetings
				.map(
					({ day, start, end }) =>
						`${t(`planner.days.${day}`)} ${formatMinutes(start)}–${formatMinutes(end)}`
				)
				.join(' · ');

/** "Monday 09:40–11:30 and Wednesday 16:40–18:30", for use in a sentence */
export const meetingsSentence = (meetings: readonly Meeting[]): string =>
	listLabel(
		meetings.map(
			({ day, start, end }) =>
				`${t(`timetable.days.${day}`)} ${formatMinutes(start)}–${formatMinutes(end)}`
		)
	);

/** "01, 02 and 03" */
export const listLabel = (items: readonly string[]): string =>
	new Intl.ListFormat(i18n.locale, { style: 'long', type: 'conjunction' }).format(items);

export const sectionLabel = (id: string): string =>
	t('planner.section', { section: formatSection(id) });

/** "Section 01 · 6 AKTS" */
export const classSummary = ({ section, akts }: { section: string; akts: number | null }): string =>
	[sectionLabel(section), akts !== null && t('planner.akts', { count: akts })]
		.filter(Boolean)
		.join(' · ');

/** Inline style that sets a course's colours as `--accent`, `--soft`, `--mid` and `--ink`. */
export const courseColorStyle = (color: CourseColor | undefined): string => {
	const name = `--color-course-${color ?? 'blue'}`;
	return `--accent: var(${name}); --soft: var(${name}-soft); --mid: var(${name}-mid); --ink: var(${name}-ink);`;
};

/** "24 or 25 AKTS" for every possible total, or "24+ AKTS" when some are unknown */
export const creditsLabel = ({ totals, partial }: AktsTotals): string => {
	if (partial) return t('planner.akts', { count: `${totals[0]}+` });
	const shown = totals.length > 3 ? [`${totals[0]}–${totals.at(-1)}`] : totals;
	return t('planner.akts', { count: shown.join(` ${t('planner.or')} `) });
};

/** "3 Oct 2025" */
export const dateLabel = (time: number): string =>
	new Date(time).toLocaleDateString(i18n.locale === 'tr' ? 'tr-TR' : 'en-GB', {
		dateStyle: 'medium'
	});
