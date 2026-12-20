<script lang="ts">
	import { Clock } from '@lucide/svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import { courseColorStyle, creditsLabel } from '#lib/planner/labels.js';
	import { gridSize, placeBlock, untimedSections, weekClasses } from '#lib/planner/week.js';
	import { DAYS_OF_WEEK, TIME_SLOTS } from '#lib/scheduler/constants.js';
	import type { CourseMeta, Schedule } from '#lib/types/index.js';
	import { computeAktsTotals } from '#lib/utils/akts.js';
	import type { CourseColor } from '#lib/utils/colors.js';
	import { translateTerm } from '#lib/utils/term.js';
	import ClassText from './ClassText.svelte';
	import Logo from './Logo.svelte';
	import NoSetTime from './NoSetTime.svelte';

	// The downloaded image: the finished timetable only. Blocked hours are a
	// planning aid and stay out of it.
	let {
		title,
		term,
		schedule,
		meta,
		colors
	}: {
		title: string;
		term: string;
		schedule: Schedule;
		meta: Record<string, CourseMeta>;
		colors: Record<string, CourseColor>;
	} = $props();

	const courses = $derived(schedule.sections.map(({ course }) => course));
	const classes = $derived(weekClasses(schedule, meta, i18n.locale));
	const size = $derived(gridSize(classes.map(({ meeting }) => meeting)));
	const dense = $derived(size.days > 5 || size.rows > 10);
	const untimed = $derived(untimedSections(schedule));
	const termName = $derived(translateTerm(term, t));
	const details = $derived(
		[
			termName,
			t('planner.courseCount', { count: courses.length }),
			creditsLabel(computeAktsTotals(courses, {}, meta))
		].join(' · ')
	);
	const date = new Date().toLocaleString(i18n.locale === 'tr' ? 'tr-TR' : 'en-GB', {
		dateStyle: 'medium',
		timeStyle: 'short'
	});
</script>

<!-- 1200 × 900, drawn at twice that size. It only gets taller for a long list
     of courses without a set time. -->
<div
	class="flex min-h-[900px] w-[1200px] flex-col gap-5 bg-surface px-24 py-12 text-base font-medium text-ink-muted"
>
	<div class="flex shrink-0 items-center justify-between gap-6 text-ink">
		<div class="flex min-w-0 flex-col gap-1.5">
			<p class="truncate text-2xl font-bold tracking-tight">{title}</p>
			<p class="whitespace-nowrap text-ink-muted">{details}</p>
		</div>
		<Logo />
	</div>

	<div
		class="flex min-h-[580px] flex-1 flex-col overflow-hidden rounded-xl border border-border bg-surface"
	>
		<div class="flex h-11 shrink-0 bg-canvas">
			<div class="flex w-18 shrink-0 items-center justify-center"><Clock size={17} /></div>
			{#each DAYS_OF_WEEK.slice(0, size.days) as day, d (day)}
				<div
					class={[
						'flex flex-1 items-center justify-center border-l border-border font-semibold tracking-snug text-ink',
						d > 4 && 'bg-weekend'
					]}
				>
					{t(`timetable.days.${day}`)}
				</div>
			{/each}
		</div>
		<div class="relative flex flex-1 flex-col">
			{#each TIME_SLOTS.slice(0, size.rows) as slot, r (slot)}
				<div class="flex flex-1 border-t border-border">
					<div
						class={['flex w-18 shrink-0 items-center justify-center text-sm', r > 9 && 'bg-canvas']}
					>
						{slot.slice(0, 5)}
					</div>
					{#each { length: size.days }, d (d)}
						<div class={['flex-1 border-l border-border', (d > 4 || r > 9) && 'bg-canvas']}></div>
					{/each}
				</div>
			{/each}
			{#each classes as item (item.key)}
				<div
					class="absolute"
					style={`${placeBlock(size, item)} ${courseColorStyle(colors[item.course])}`}
				>
					<ClassText
						course={item.course}
						title={item.title}
						section={item.section}
						meeting={item.meeting}
						rows={item.span}
						{dense}
					/>
				</div>
			{/each}
		</div>
	</div>

	{#if untimed.length > 0}<NoSetTime {untimed} {meta} {colors} full />{/if}

	<div class="flex shrink-0 justify-between whitespace-nowrap">
		<span>{[t('planner.university'), termName].join(' · ')}</span>
		<span>{date}</span>
	</div>
</div>
