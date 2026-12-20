<script lang="ts" module>
	export interface MiniBlock {
		/** Column, and the rows it starts at and covers */
		day: number;
		top: number;
		span: number;
		/** Blocked hours have no colour */
		color?: CourseColor;
	}
</script>

<script lang="ts">
	import { t } from '#lib/i18n/index.js';
	import { DAYS_OF_WEEK } from '#lib/scheduler/constants.js';
	import type { CourseColor } from '#lib/utils/colors.js';

	let { blocks, days, rows }: { blocks: MiniBlock[]; days: number; rows: number } = $props();

	const inset = 'left-0 w-full rounded-xs absolute';
	const place = ({ top, span }: MiniBlock): string =>
		`top: calc(${(top / rows) * 100}% + 1px); height: calc(${(span / rows) * 100}% - 2px);`;
</script>

<!-- A picture of the week. What it shows is also given as text next to it. -->
<div class="flex w-full gap-1" aria-hidden="true">
	{#each DAYS_OF_WEEK.slice(0, days) as day, d (day)}
		<div class="flex min-w-0 flex-1 flex-col items-center gap-2">
			<span class="text-xs leading-[1.125rem] font-[560] text-ink-muted">
				{t(`planner.days.${day}`)}
			</span>
			<div class="relative h-[130px] w-full overflow-hidden rounded-xs bg-track">
				{#each blocks.filter((block) => block.day === d && block.top < rows) as block, i (i)}
					<div
						class={[inset, !block.color && 'bg-blocked-preview']}
						style={`${place(block)}${block.color ? ` background: var(--color-course-${block.color}-mid);` : ''}`}
					></div>
				{/each}
			</div>
		</div>
	{/each}
</div>
