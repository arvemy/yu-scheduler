<script lang="ts">
	import { i18n } from '#lib/i18n/index.js';
	import { blockedAreas } from '#lib/planner/meetings.js';
	import { gridSize, weekClasses } from '#lib/planner/week.js';
	import { DAYS_OF_WEEK } from '#lib/scheduler/constants.js';
	import type { BlockedHour, Schedule } from '#lib/types/index.js';
	import type { CourseColor } from '#lib/utils/colors.js';
	import WeekMini from './WeekMini.svelte';

	let {
		schedule,
		blocked,
		colors
	}: {
		schedule: Schedule | null;
		blocked: readonly BlockedHour[];
		colors: Record<string, CourseColor>;
	} = $props();

	const classes = $derived(weekClasses(schedule, {}, i18n.locale));
	const size = $derived(gridSize(classes.map(({ meeting }) => meeting)));
	const blocks = $derived([
		...blockedAreas(blocked).map(({ day, start, span }) => ({
			day: DAYS_OF_WEEK.indexOf(day),
			top: start,
			span
		})),
		...classes.map(({ course, day, top, span }) => ({
			day,
			top,
			span,
			color: colors[course] ?? ('blue' as const)
		}))
	]);
</script>

<WeekMini {blocks} {...size} />
