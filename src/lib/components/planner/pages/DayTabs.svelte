<script lang="ts">
	import { t } from '#lib/i18n/index.js';
	import { courseColorStyle } from '#lib/planner/labels.js';
	import type { WeekClass } from '#lib/planner/week.js';
	import { DAYS_OF_WEEK } from '#lib/scheduler/constants.js';
	import type { CourseColor } from '#lib/utils/colors.js';

	let {
		day = $bindable(),
		days,
		classes,
		colors
	}: {
		/** 0 is Monday */
		day: number;
		/** 5, or 7 with the weekend */
		days: number;
		classes: WeekClass[];
		colors: Record<string, CourseColor>;
	} = $props();

	const tabs = $derived(
		DAYS_OF_WEEK.slice(0, days).map((name, i) => ({
			name,
			courses: [...new Set(classes.filter((item) => item.day === i).map(({ course }) => course))]
		}))
	);
</script>

<div role="group" aria-label={t('planner.grid.days')} class="flex shrink-0 gap-1.5 px-4 pb-3">
	{#each tabs as { name, courses }, i (name)}
		{const active = $derived(i === day)}
		<button
			type="button"
			class={[
				'flex h-12.5 min-w-0 flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg focus-visible:shadow-focus focus-visible:outline-none',
				active ? 'bg-primary text-on-primary' : 'bg-canvas'
			]}
			aria-pressed={active}
			onclick={() => (day = i)}
		>
			<span class="sr-only">
				{t(`timetable.days.${name}`)}, {t('planner.courseCount', { count: courses.length })}
			</span>
			<span class="text-base font-semibold tracking-snug" aria-hidden="true">
				{t(`planner.days.${name}`)}
			</span>
			<span class="flex h-1.5 gap-1" aria-hidden="true">
				{#each courses.slice(0, 5) as course (course)}
					<span
						class={['size-1.5 rounded-full', active ? 'bg-(--mid)' : 'bg-(--accent)']}
						style={courseColorStyle(colors[course])}
					></span>
				{/each}
			</span>
		</button>
	{/each}
</div>
