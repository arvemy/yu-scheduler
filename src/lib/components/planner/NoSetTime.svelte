<script lang="ts">
	import { Clock } from '@lucide/svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import { courseColorStyle, sectionLabel } from '#lib/planner/labels.js';
	import { courseTitle } from '#lib/planner/titles.js';
	import type { UntimedSection } from '#lib/planner/week.js';
	import type { CourseMeta } from '#lib/types/index.js';
	import type { CourseColor } from '#lib/utils/colors.js';

	let {
		untimed,
		meta,
		colors,
		full = false,
		stacked = false
	}: {
		untimed: UntimedSection[];
		meta: Record<string, CourseMeta>;
		colors: Record<string, CourseColor>;
		/** Grow to show every course, instead of scrolling a long list */
		full?: boolean;
		/** Phones: the label above the courses, without a border */
		stacked?: boolean;
	} = $props();
</script>

<div
	class={[
		'flex shrink-0 text-sm whitespace-nowrap',
		stacked ? 'flex-col gap-1.5' : 'gap-3 rounded-lg border border-border p-1.5 pl-3'
	]}
>
	<p class={['flex shrink-0 items-center gap-2 font-[560] text-ink-muted', !stacked && 'h-8']}>
		<Clock size={16} aria-hidden="true" />
		{t('planner.noSetTime')}
	</p>
	<ul
		class={[
			'flex min-w-0 flex-wrap gap-1.5',
			!stacked && 'flex-1',
			!full && 'max-h-27 overflow-y-auto'
		]}
	>
		{#each untimed as { course, section } (course)}
			<li
				class={[
					stacked ? 'h-touch w-full' : 'h-8 min-w-60 flex-1',
					'flex items-center gap-2.5 rounded-sm border-l-4 border-(--accent) bg-(--soft) px-3 text-(--ink)'
				]}
				style={courseColorStyle(colors[course])}
			>
				<span class="font-bold">{course}</span>
				<span class="min-w-0 flex-1 truncate font-medium">
					{courseTitle(meta[course], i18n.locale)}
				</span>
				<span class="font-[560]">
					{section ? sectionLabel(section) : t('planner.list.anySection')}
				</span>
			</li>
		{/each}
	</ul>
</div>
