<script lang="ts">
	import { t } from '#lib/i18n/index.js';
	import { timeLabel } from '#lib/planner/labels.js';
	import type { Meeting } from '#lib/planner/meetings.js';

	let { meetings }: { meetings: Meeting[] } = $props();
</script>

<ul class="flex flex-col gap-1.5 rounded-md bg-canvas p-3 text-base">
	{#each meetings as item (`${item.day}${item.start}`)}
		<li class="flex justify-between gap-3">
			<span class="font-semibold">{t(`timetable.days.${item.day}`)}</span>
			<span class="text-right font-regular text-ink-muted">
				{[timeLabel(item), ...item.rooms].join(' · ')}
			</span>
		</li>
	{/each}
</ul>
