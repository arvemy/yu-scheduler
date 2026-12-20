<script lang="ts">
	import { t } from '#lib/i18n/index.js';
	import { timeLabel } from '#lib/planner/labels.js';
	import { formatMinutes, formatSection, type Meeting } from '#lib/planner/meetings.js';

	let {
		course,
		title,
		section,
		meeting,
		rows,
		dense,
		wide = false
	}: {
		course: string;
		title: string;
		section: string;
		meeting: Meeting;
		/** Height in grid rows, which decides how much text fits */
		rows: number;
		/** Small text for narrow columns or low rows */
		dense: boolean;
		/** A day on its own has room for "Section 01" */
		wide?: boolean;
	} = $props();

	const single = $derived(rows < 1.75);
	const sectionText = $derived(
		t(wide ? 'planner.section' : 'planner.sectionShort', { section: formatSection(section) })
	);
	const small = 'text-xs font-[560] whitespace-nowrap';
</script>

<!-- The face of a class: fills its parent, which sets the course's colours. -->
<span
	class={[
		'@container flex size-full flex-col justify-between gap-0.5 overflow-hidden rounded-md border-l-4 border-(--accent) bg-(--soft) text-left text-(--ink)',
		dense ? 'pr-1 pl-2' : 'px-3',
		dense || single ? 'py-1.5' : 'py-2'
	]}
>
	<span class="flex w-full min-w-0 flex-col gap-0.5">
		<span class="flex items-center justify-between gap-1">
			<span class={['truncate font-bold tracking-snug', dense ? 'text-sm' : 'text-md leading-5']}>
				{course}
			</span>
			{#if single || (dense && !wide)}
				<span class={[small, !single && 'hidden @min-[6rem]:inline']}>{sectionText}</span>
			{/if}
		</span>
		{#if !single && title}
			<span
				class={[
					'font-medium',
					dense ? 'text-xs' : 'text-sm',
					rows >= 2.75 ? 'line-clamp-2' : 'truncate'
				]}
			>
				{title}
			</span>
		{/if}
	</span>
	{#if !single}
		<span class="flex w-full items-center justify-between gap-1">
			{#if dense && !wide}
				<!-- A narrow column has no room for the section beside the code. The rows
				     show where the class ends, so the end time makes way for it. -->
				<span class={[small, 'hidden @min-[6rem]:inline']}>{timeLabel(meeting)}</span>
				<span class={[small, '@min-[6rem]:hidden']}>{formatMinutes(meeting.start)}</span>
				<span class={[small, '@min-[6rem]:hidden']}>{sectionText}</span>
			{:else}
				<span class={small}>{timeLabel(meeting)}</span>
				<span class={small}>{sectionText}</span>
			{/if}
		</span>
	{/if}
</span>
