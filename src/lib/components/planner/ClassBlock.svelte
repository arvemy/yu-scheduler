<script lang="ts">
	import { Popover } from 'bits-ui';
	import { Ban, ExternalLink, X } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import { courseColorStyle, sectionLabel, timeLabel } from '#lib/planner/labels.js';
	import { formatMinutes, formatSection, type Meeting } from '#lib/planner/meetings.js';
	import type { CourseColor } from '#lib/utils/colors.js';

	let {
		course,
		title,
		section,
		akts,
		obsUrl,
		color,
		meeting,
		meetings,
		rows,
		dense,
		position,
		onBlock
	}: {
		course: string;
		title: string;
		section: string;
		akts: number | null;
		obsUrl?: string | null;
		color: CourseColor | undefined;
		/** The meeting this block stands for */
		meeting: Meeting;
		/** Every meeting of the section, for the details */
		meetings: Meeting[];
		/** Height in grid rows, which decides how much text fits */
		rows: number;
		/** Small text for narrow columns or low rows */
		dense: boolean;
		/** Inline style that places the block */
		position: string;
		onBlock: () => void;
	} = $props();

	let open = $state(false);

	const single = $derived(rows < 1.75);
	const shortSection = $derived(t('planner.sectionShort', { section: formatSection(section) }));
	const sectionText = 'text-xs font-[560] whitespace-nowrap';
</script>

<Popover.Root bind:open>
	<Popover.Trigger
		class={[
			'@container pointer-events-auto absolute flex cursor-pointer flex-col justify-between gap-0.5 overflow-hidden rounded-md border-l-4 border-(--accent) bg-(--soft) text-left text-(--ink) transition-shadow hover:shadow-popover focus-visible:shadow-focus focus-visible:outline-none data-[state=open]:shadow-popover',
			dense ? 'px-2' : 'px-3',
			dense || single ? 'py-1.5' : 'py-2'
		]}
		style={`${position} ${courseColorStyle(color)}`}
	>
		<span class="flex w-full min-w-0 flex-col gap-0.5">
			<span class="flex items-center justify-between gap-1">
				<span class={['truncate font-bold tracking-snug', dense ? 'text-sm' : 'text-md leading-5']}>
					{course}
				</span>
				{#if dense || single}
					<span class={[sectionText, !single && 'hidden @min-[6rem]:inline']}>{shortSection}</span>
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
				{#if dense}
					<!-- A narrow column has no room for the section beside the code. The rows
					     show where the class ends, so the end time makes way for it. -->
					<span class={[sectionText, 'hidden @min-[6rem]:inline']}>{timeLabel(meeting)}</span>
					<span class={[sectionText, '@min-[6rem]:hidden']}>{formatMinutes(meeting.start)}</span>
					<span class={[sectionText, '@min-[6rem]:hidden']}>{shortSection}</span>
				{:else}
					<span class={sectionText}>{timeLabel(meeting)}</span>
					<span class={sectionText}>{shortSection}</span>
				{/if}
			</span>
		{/if}
		<span class="sr-only">{t(`timetable.days.${meeting.day}`)}</span>
	</Popover.Trigger>
	<Popover.Portal>
		<Popover.Content
			class="menu w-85 max-w-[calc(100vw-2rem)]"
			side="right"
			align="start"
			sideOffset={8}
			collisionPadding={16}
			aria-label={course}
		>
			<div class="flex flex-col gap-3 p-3">
				<div class="flex items-start justify-between gap-3">
					<div class="flex min-w-0 flex-col gap-0.5">
						<p class="flex items-center gap-2 text-lg font-semibold">
							<span
								class="size-[9px] shrink-0 rounded-full bg-(--accent)"
								style={courseColorStyle(color)}
							></span>
							{course}
						</p>
						{#if title}<p class="text-base font-semibold">{title}</p>{/if}
						<p class="text-base font-regular text-ink-muted">
							{[sectionLabel(section), akts !== null && t('planner.akts', { count: akts })]
								.filter(Boolean)
								.join(' · ')}
						</p>
					</div>
					<Popover.Close
						class="icon-btn icon-btn-plain -mt-1 -mr-1.5"
						aria-label={t('common.close')}
					>
						<X size={18} aria-hidden="true" />
					</Popover.Close>
				</div>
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
			</div>
			<button
				type="button"
				class="menu-item hover:bg-canvas focus-visible:shadow-focus"
				onclick={() => {
					open = false;
					onBlock();
				}}
			>
				<span class="flex-1">{t('planner.grid.blockThese')}</span>
				<Ban size={16} aria-hidden="true" />
			</button>
			{#if obsUrl}
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external -->
				<a
					href={obsUrl}
					target="_blank"
					rel="noopener noreferrer"
					class="menu-item text-primary hover:bg-canvas hover:no-underline focus-visible:shadow-focus"
				>
					<span class="flex-1">{t('planner.viewOnObs')}</span>
					<ExternalLink size={16} aria-hidden="true" />
				</a>
			{/if}
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>
