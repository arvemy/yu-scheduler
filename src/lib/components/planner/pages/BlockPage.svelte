<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { toast } from 'svelte-sonner';
	import { t } from '#lib/i18n/index.js';
	import { ALL_ROWS, DAY_ROWS, slotKey } from '#lib/planner/meetings.js';
	import type { Workspace } from '#lib/planner/workspace.svelte.js';
	import { DAYS_OF_WEEK, TIME_SLOTS } from '#lib/scheduler/constants.js';
	import type { BlockedHour } from '#lib/types/index.js';
	import WeekGrid from '../WeekGrid.svelte';
	import DayTabs from './DayTabs.svelte';
	import PageLayout from './PageLayout.svelte';

	let {
		workspace,
		day = $bindable(),
		week,
		onBack
	}: {
		workspace: Workspace;
		day: number;
		/** Show the whole week at once, on a tablet */
		week: boolean;
		onBack: () => void;
	} = $props();

	const { planner } = $derived(workspace);

	// Nothing changes until it is applied, so that the schedules are built once.
	const before = untrack(() => planner.blocked);
	const term = untrack(() => planner.term);
	let draft = $state.raw<BlockedHour[]>(before);

	// Blocked evenings are never left out of sight here. Once shown they stay, so
	// that the rows don't move while hours are being freed.
	const hasEvening = (slots: readonly BlockedHour[]) =>
		slots.some(({ slot }) => TIME_SLOTS.indexOf(slot) >= DAY_ROWS);
	let evenings = $state(hasEvening(before));

	const block = (slots: BlockedHour[], blocked: boolean) => {
		const changed = new Set(slots.map(slotKey));
		const rest = draft.filter((slot) => !changed.has(slotKey(slot)));
		draft = blocked ? [...rest, ...slots] : rest;
		evenings ||= hasEvening(draft);
	};

	/** The hours the two day buttons are about: one day, or the week on a tablet */
	const own = $derived(week ? draft : draft.filter((slot) => slot.day === DAYS_OF_WEEK[day]));
	const wholeDay = $derived(TIME_SLOTS.map((slot) => ({ day: DAYS_OF_WEEK[day], slot })));

	const keysOf = (slots: readonly BlockedHour[]) => slots.map(slotKey).sort().join();
	let applied = false;
	const apply = () => {
		applied = true;
		if (keysOf(draft) !== keysOf(before)) planner.replaceBlocked(draft);
		onBack();
	};

	// Leaving without applying is easily done by accident, with the back gesture.
	onDestroy(() => {
		const left = draft;
		if (applied || planner.term !== term || keysOf(left) === keysOf(before)) return;
		toast.info(t('planner.block.notApplied'), {
			duration: 8000,
			action: {
				label: t('planner.block.applyNow'),
				onClick: () => planner.term === term && planner.replaceBlocked(left)
			}
		});
	});
</script>

<PageLayout
	title={t('planner.block.title')}
	wide={week}
	action={{
		label: t(week ? 'planner.clearAll' : 'planner.block.clearDay'),
		disabled: own.length === 0,
		run: () => block(own, false)
	}}
	{onBack}
>
	<p class="shrink-0 px-5 pb-3 text-base font-regular text-ink-muted">{t('planner.block.hint')}</p>
	{#if !week}
		<DayTabs bind:day days={workspace.days} classes={workspace.classes} colors={planner.colors} />
	{/if}
	<div class={['flex min-h-0 flex-1 flex-col', week && 'px-5 pb-4']}>
		<WeekGrid
			{planner}
			classes={workspace.classes}
			blocked={draft}
			mode="draw"
			dense={week}
			from={week ? 0 : day}
			days={week ? workspace.days : 1}
			rows={evenings ? ALL_ROWS : workspace.rows}
			onBlock={block}
		/>
	</div>
	{#snippet footer()}
		{#if !week}
			<button
				type="button"
				class="btn btn-lg btn-secondary"
				disabled={planner.status !== 'ready' || own.length === TIME_SLOTS.length}
				onclick={() => block(wholeDay, true)}
			>
				{t('planner.block.allDay')}
			</button>
		{/if}
		<button type="button" class="btn btn-lg btn-primary" onclick={apply}>
			{t('planner.block.apply')}
		</button>
	{/snippet}
</PageLayout>
