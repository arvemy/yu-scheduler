<script lang="ts">
	import { Clock } from '@lucide/svelte';
	import type { Snippet } from 'svelte';
	import { t } from '#lib/i18n/index.js';
	import {
		blockedAreas,
		meetingRows,
		slotKey,
		slotsOf,
		type Meeting
	} from '#lib/planner/meetings.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { placeBlock, type WeekClass } from '#lib/planner/week.js';
	import { DAYS_OF_WEEK, TIME_SLOTS } from '#lib/scheduler/constants.js';
	import type { BlockedHour } from '#lib/types/index.js';
	import ClassBlock from './ClassBlock.svelte';
	import TimeArea from './TimeArea.svelte';

	let {
		planner,
		classes: allClasses,
		blocked = planner.blocked,
		from = 0,
		days,
		rows,
		mode = 'select',
		dense: small = false,
		marked = [],
		markedAs = 'conflict',
		onBlock = (slots, block) => planner.setBlocked(slots, block),
		onOpenClass,
		children
	}: {
		planner: Planner;
		classes: WeekClass[];
		blocked?: BlockedHour[];
		/** First column: 0 is Monday */
		from?: number;
		/** 5, or 7 with the weekend. 1 shows a day on its own, without a heading. */
		days: number;
		/** 10, or 15 with evenings */
		rows: number;
		/** `select` blocks with a click, or by dragging the mouse. `draw` is for a page
		 * with nothing else to do: touch drags too, and classes don't get in the way.
		 * `view` only shows the week. */
		mode?: 'select' | 'draw' | 'view';
		/** Small text, for narrow columns */
		dense?: boolean;
		/** Hours that keep a schedule from fitting */
		marked?: Meeting[];
		markedAs?: 'conflict' | 'overlap';
		/** The student blocks these slots, or frees them */
		onBlock?: (slots: BlockedHour[], blocked: boolean) => void;
		/** Show the details of a class elsewhere, instead of in a popover */
		onOpenClass?: (item: WeekClass) => void;
		/** A message over the week */
		children?: Snippet;
	} = $props();

	const shownDays = $derived(
		DAYS_OF_WEEK.slice(from, from + days).map((day, i) => ({ day, d: from + i }))
	);
	const shownSlots = $derived(TIME_SLOTS.slice(0, rows));
	const single = $derived(days === 1);
	const dense = $derived(small || days > 5 || rows > 10);
	const blockedKeys = $derived(new Set(blocked.map(slotKey)));
	/** Until the term has loaded, its blocked hours aren't known and can't be changed. */
	const ready = $derived(planner.status === 'ready');

	/** A block that goes on into the hidden evening ends at the last row shown. */
	const place = (day: number, top: number, span: number, columns = 1): string =>
		placeBlock({ days, rows }, { day: day - from, top, span: Math.min(span, rows - top), columns });

	const inView = ({ day, top }: { day: number; top: number }) =>
		day >= from && day < from + days && top < rows;

	const classes = $derived(allClasses.filter(inView));

	const areas = $derived.by(() => {
		const markedKeys = new Set(markedAs === 'conflict' ? marked.flatMap(slotsOf).map(slotKey) : []);
		return blockedAreas(blocked.filter((slot) => !markedKeys.has(slotKey(slot))))
			.map(({ day, start, span }) => ({ day: DAYS_OF_WEEK.indexOf(day), top: start, span }))
			.filter(inView);
	});
	const markedAreas = $derived(
		marked
			.map((meeting) => ({ day: DAYS_OF_WEEK.indexOf(meeting.day), ...meetingRows(meeting) }))
			.filter(inView)
	);

	// Blocking. A range is a rectangle of slots, from where it starts to where the
	// pointer is; a single click is a range of one slot.
	interface Range {
		day: number;
		row: number;
		toDay: number;
		toRow: number;
	}
	let hovered = $state.raw<Range | null>(null);
	let drag = $state.raw<Range | null>(null);

	const slotAt = (day: number, row: number): BlockedHour => ({
		day: DAYS_OF_WEEK[day],
		slot: TIME_SLOTS[row]
	});
	const isBlocked = (day: number, row: number) => blockedKeys.has(slotKey(slotAt(day, row)));
	const slotsIn = ({ day, row, toDay, toRow }: Range): BlockedHour[] => {
		const slots: BlockedHour[] = [];
		for (let d = Math.min(day, toDay); d <= Math.max(day, toDay); d += 1) {
			for (let r = Math.min(row, toRow); r <= Math.max(row, toRow); r += 1)
				slots.push(slotAt(d, r));
		}
		return slots;
	};

	/** Block the slots, or free them if they are all blocked already. */
	const toggle = (slots: BlockedHour[]) => {
		if (ready) onBlock(slots, !slots.every((slot) => blockedKeys.has(slotKey(slot))));
	};

	// A heading covers the whole day or week, hidden evenings and weekend included.
	const columnRange = (day: number): Range => ({
		day,
		row: 0,
		toDay: day,
		toRow: TIME_SLOTS.length - 1
	});
	const rowRange = (row: number): Range => ({
		day: 0,
		row,
		toDay: DAYS_OF_WEEK.length - 1,
		toRow: row
	});

	const preview = $derived.by(() => {
		const range = drag ?? hovered;
		if (!range || !ready) return null;
		const [left, right] = [
			Math.max(from, Math.min(range.day, range.toDay)),
			Math.min(from + days - 1, Math.max(range.day, range.toDay))
		];
		const [top, bottom] = [
			Math.min(range.row, range.toRow),
			Math.min(rows - 1, Math.max(range.row, range.toRow))
		];
		if (left > right || top >= rows) return null;
		const freeing = drag
			? isBlocked(drag.day, drag.row)
			: slotsIn(range).every((slot) => blockedKeys.has(slotKey(slot)));
		return {
			state: freeing ? ('unblock' as const) : ('preview' as const),
			position: place(left, top, bottom - top + 1, right - left + 1)
		};
	});

	const slotFromPoint = (event: PointerEvent): { day: number; row: number } | null => {
		for (const element of document.elementsFromPoint(event.clientX, event.clientY)) {
			const { day, row } = (element as HTMLElement).dataset;
			if (day !== undefined && row !== undefined) return { day: Number(day), row: Number(row) };
		}
		return null;
	};

	const startDrag = (event: PointerEvent, day: number, row: number) => {
		if (!ready) return;
		// Outside `draw`, touch keeps scrolling the page and blocks one slot at a time.
		if (event.button !== 0 || (event.pointerType === 'touch' && mode !== 'draw')) return;
		drag = { day, row, toDay: day, toRow: row };
	};
	const moveDrag = (event: PointerEvent) => {
		if (!drag) return;
		const over = slotFromPoint(event);
		if (over && (over.day !== drag.toDay || over.row !== drag.toRow)) {
			drag = { ...drag, toDay: over.day, toRow: over.row };
		}
	};
	const endDrag = () => {
		if (!drag) return;
		const range = drag;
		drag = null;
		if (!ready) return;
		if (range.day === range.toDay && range.row === range.toRow) return; // A click follows.
		hovered = null;
		onBlock(slotsIn(range), !isBlocked(range.day, range.row));
	};
	// One tab stop for all slots; the arrow keys move between them.
	let focused = $state.raw({ day: 0, row: 0 });
	const tabStop = $derived({
		day: Math.min(Math.max(focused.day, from), from + days - 1),
		row: Math.min(focused.row, rows - 1)
	});
	let body = $state<HTMLElement | null>(null);
	const moveFocus = (event: KeyboardEvent, day: number, row: number) => {
		const step = {
			ArrowLeft: [-1, 0],
			ArrowRight: [1, 0],
			ArrowUp: [0, -1],
			ArrowDown: [0, 1],
			Home: [from - day, 0],
			End: [from + days - 1 - day, 0]
		}[event.key];
		if (!step) return;
		event.preventDefault();
		const next = {
			day: Math.min(from + days - 1, Math.max(from, day + step[0])),
			row: Math.min(rows - 1, Math.max(0, row + step[1]))
		};
		body?.querySelector<HTMLElement>(`[data-day="${next.day}"][data-row="${next.row}"]`)?.focus();
	};

	const hover = (range: Range | null) => (event: PointerEvent) => {
		if (event.pointerType !== 'touch') hovered = range;
	};
	const view = $derived(mode === 'view');
	const heading =
		'flex cursor-pointer items-center justify-center hover:text-primary focus-visible:shadow-focus focus-visible:outline-none relative focus-visible:z-10';
</script>

{#snippet blockedTime()}
	{#each areas as { day, top, span } (`${day}|${top}`)}
		<TimeArea state="blocked" position={place(day, top, span)} />
	{/each}
{/snippet}

<svelte:window
	onpointermove={moveDrag}
	onpointerup={endDrag}
	onpointercancel={() => (drag = null)}
/>

<div
	class={[
		'relative flex min-h-0 flex-1 flex-col overflow-hidden bg-surface',
		!single && 'rounded-xl border border-border'
	]}
>
	<div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
		<div class={['relative flex flex-1 shrink-0 flex-col select-none', drag && 'cursor-cell']}>
			<div
				role={view ? 'table' : 'grid'}
				aria-label={view
					? t(`timetable.days.${shownDays[0].day}`)
					: single
						? t('planner.grid.dayLabel', { day: t(`timetable.days.${shownDays[0].day}`) })
						: t('planner.grid.label')}
				aria-busy={planner.updating || planner.status === 'loading'}
				class="flex flex-1 flex-col"
			>
				{#if !single}
					<div role="row" class="sticky top-0 z-20 flex h-11 shrink-0 bg-canvas">
						<div
							role="columnheader"
							class="flex w-18 shrink-0 items-center justify-center text-ink-muted"
						>
							<Clock size={17} aria-hidden="true" />
							<span class="sr-only">{t('planner.grid.time')}</span>
						</div>
						{#each shownDays as { day, d } (day)}
							<div
								role="columnheader"
								class={['flex min-w-0 flex-1 border-l border-border', d > 4 && 'bg-weekend']}
							>
								<button
									type="button"
									class={[heading, 'w-full text-base font-semibold tracking-snug']}
									aria-label={t('planner.grid.column', { day: t(`timetable.days.${day}`) })}
									aria-disabled={!ready}
									onpointerenter={hover(columnRange(d))}
									onpointerleave={hover(null)}
									onclick={() => toggle(slotsIn(columnRange(d)))}
								>
									<span class="truncate">{t(`timetable.days.${day}`)}</span>
								</button>
							</div>
						{/each}
					</div>
				{/if}

				<div class="relative flex flex-1 flex-col" role="rowgroup" bind:this={body}>
					{#each shownSlots as slot, r (slot)}
						{const time = $derived(slot.slice(0, 5))}
						<div role="row" class="flex min-h-8.5 flex-1 border-t border-border">
							<div
								role="rowheader"
								class={['flex w-18 shrink-0', (single || r > 9) && 'bg-canvas']}
							>
								{#if single}
									<span class="m-auto text-sm font-medium text-ink-muted">{time}</span>
								{:else}
									<button
										type="button"
										class={[heading, 'w-full text-sm font-medium text-ink-muted']}
										aria-label={t('planner.grid.row', { time })}
										aria-disabled={!ready}
										onpointerenter={hover(rowRange(r))}
										onpointerleave={hover(null)}
										onclick={() => toggle(slotsIn(rowRange(r)))}
									>
										{time}
									</button>
								{/if}
							</div>
							{#each shownDays as { day, d } (day)}
								<div
									role={view ? 'cell' : 'gridcell'}
									class={[
										'flex min-w-0 flex-1 border-l border-border',
										((d > 4 && !single) || r > 9) && 'bg-canvas'
									]}
								>
									{#if !view}
										<button
											type="button"
											data-day={d}
											data-row={r}
											class={[
												'w-full cursor-pointer focus-visible:relative focus-visible:z-10 focus-visible:rounded-sm focus-visible:shadow-focus focus-visible:outline-none',
												mode === 'draw' && 'touch-none'
											]}
											tabindex={tabStop.day === d && tabStop.row === r ? 0 : -1}
											aria-pressed={isBlocked(d, r)}
											aria-disabled={!ready}
											aria-label={t('planner.grid.slot', { day: t(`timetable.days.${day}`), time })}
											onpointerdown={(event) => startDrag(event, d, r)}
											onpointerenter={hover({ day: d, row: r, toDay: d, toRow: r })}
											onpointerleave={hover(null)}
											onfocus={() => (focused = { day: d, row: r })}
											onkeydown={(event) => moveFocus(event, d, r)}
											onclick={() => toggle([slotAt(d, r)])}
										></button>
									{/if}
								</div>
							{/each}
						</div>
					{/each}
				</div>
			</div>

			<!-- Over the slots, which stay clickable around the classes. -->
			<div class={['pointer-events-none absolute inset-x-0 bottom-0', single ? 'top-0' : 'top-11']}>
				{#if mode !== 'draw'}{@render blockedTime()}{/if}
				{#if preview && mode !== 'draw'}<TimeArea
						state={preview.state}
						position={preview.position}
					/>{/if}
				{#each markedAreas as { day, top, span } (`${day}|${top}`)}
					<TimeArea state={markedAs} position={place(day, top, span)} />
				{/each}
				<div class={['transition-opacity', planner.updating && 'opacity-35']}>
					{#each classes as item (item.key)}
						<ClassBlock
							course={item.course}
							title={item.title}
							section={item.section}
							akts={item.akts}
							source={item.source}
							meeting={item.meeting}
							meetings={item.meetings}
							rows={item.span}
							{dense}
							wide={single}
							still={mode === 'draw'}
							color={planner.colors[item.course]}
							position={place(item.day, item.top, item.span)}
							onBlock={() => onBlock(slotsOf(item.meeting), true)}
							onOpen={onOpenClass && (() => onOpenClass(item))}
						/>
					{/each}
				</div>
				<!-- While drawing, what is blocked matters more than the classes there now. -->
				{#if mode === 'draw'}
					{@render blockedTime()}
					{#if preview}<TimeArea state={preview.state} position={preview.position} />{/if}
				{/if}
			</div>
		</div>
	</div>

	{#if children}
		<div
			class={[
				'pointer-events-none absolute inset-x-0 bottom-0 z-30 flex overflow-y-auto p-4',
				single ? 'top-0' : 'top-11'
			]}
		>
			<div class="m-auto flex w-full justify-center">{@render children()}</div>
		</div>
	{/if}
</div>
