<script lang="ts">
	import type { CourseLink } from '#lib/planner/courseLink.js';
	import { Popover } from 'bits-ui';
	import { X } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import { classSummary, courseColorStyle } from '#lib/planner/labels.js';
	import type { Meeting } from '#lib/planner/meetings.js';
	import type { CourseColor } from '#lib/utils/colors.js';
	import ClassActions from './ClassActions.svelte';
	import ClassMeetings from './ClassMeetings.svelte';
	import ClassText from './ClassText.svelte';

	let {
		course,
		title,
		section,
		akts,
		source,
		color,
		meeting,
		meetings,
		rows,
		dense,
		wide = false,
		still = false,
		position,
		onBlock,
		onOpen
	}: {
		course: string;
		title: string;
		section: string;
		akts: number | null;
		source?: CourseLink | null;
		color: CourseColor | undefined;
		/** The meeting this block stands for */
		meeting: Meeting;
		/** Every meeting of the section, for the details */
		meetings: Meeting[];
		/** Height in grid rows, which decides how much text fits */
		rows: number;
		/** Small text for narrow columns or low rows */
		dense: boolean;
		wide?: boolean;
		/** Only show the class: the pointer goes to the slots below it */
		still?: boolean;
		/** Inline style that places the block */
		position: string;
		onBlock?: () => void;
		/** Show the details elsewhere, instead of in a popover */
		onOpen?: () => void;
	} = $props();

	let open = $state(false);

	const style = $derived(`${position} ${courseColorStyle(color)}`);
	const block =
		'pointer-events-auto absolute cursor-pointer rounded-md transition-shadow hover:shadow-popover focus-visible:shadow-focus focus-visible:outline-none';
</script>

{#snippet face()}
	<ClassText {course} {title} {section} {meeting} {rows} {dense} {wide} />
	<span class="sr-only">{t(`timetable.days.${meeting.day}`)}</span>
{/snippet}

{#if still}
	<div class="absolute" {style}>{@render face()}</div>
{:else if onOpen}
	<button type="button" class={block} {style} aria-haspopup="dialog" onclick={onOpen}>
		{@render face()}
	</button>
{:else}
	<Popover.Root bind:open>
		<Popover.Trigger class={[block, 'data-[state=open]:shadow-popover']} {style}>
			{@render face()}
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
								{classSummary({ section, akts })}
							</p>
						</div>
						<Popover.Close
							class="icon-btn icon-btn-plain -mt-1 -mr-1.5"
							aria-label={t('common.close')}
						>
							<X size={18} aria-hidden="true" />
						</Popover.Close>
					</div>
					<ClassMeetings {meetings} />
				</div>
				<ClassActions
					{source}
					onBlock={() => {
						open = false;
						onBlock?.();
					}}
				/>
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
{/if}
