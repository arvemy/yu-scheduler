<script lang="ts">
	import { Clock } from '@lucide/svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import { courseColorStyle, sectionLabel } from '#lib/planner/labels.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { courseTitle } from '#lib/planner/titles.js';

	let {
		planner,
		full = false
	}: {
		planner: Planner;
		/** Grow to show every course, instead of scrolling a long list */
		full?: boolean;
	} = $props();
</script>

<div
	class="flex shrink-0 gap-3 rounded-lg border border-border p-1.5 pl-3 text-sm whitespace-nowrap"
>
	<p class="flex h-8 shrink-0 items-center gap-2 font-[560] text-ink-muted">
		<Clock size={16} aria-hidden="true" />
		{t('planner.noSetTime')}
	</p>
	<ul class={['flex min-w-0 flex-1 flex-wrap gap-1.5', !full && 'max-h-27 overflow-y-auto']}>
		{#each planner.untimed as { course, section } (course)}
			<li
				class="flex h-8 min-w-60 flex-1 items-center gap-2.5 rounded-sm border-l-4 border-(--accent) bg-(--soft) px-3 text-(--ink)"
				style={courseColorStyle(planner.colors[course])}
			>
				<span class="font-bold">{course}</span>
				<span class="min-w-0 flex-1 truncate font-medium">
					{courseTitle(planner.meta[course], i18n.locale)}
				</span>
				<span class="font-[560]">
					{section ? sectionLabel(section) : t('planner.list.anySection')}
				</span>
			</li>
		{/each}
	</ul>
</div>
