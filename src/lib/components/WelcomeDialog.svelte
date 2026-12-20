<script lang="ts">
	import { Checkbox } from 'bits-ui';
	import { Check, ChevronRight } from '@lucide/svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import WeekMini, { type MiniBlock } from '#lib/components/planner/WeekMini.svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import { t } from '#lib/i18n/index.js';
	import { BREAKPOINTS } from '#lib/utils/breakpoints.js';

	let {
		open = $bindable(false),
		onClose
	}: {
		open?: boolean;
		onClose: (dontShowAgain: boolean) => void;
	} = $props();

	const asks = new MediaQuery(`min-width: ${BREAKPOINTS.md}px`);
	let dontShowAgain = $state(false);
	const close = () => {
		open = false;
		// The mobile sheet doesn't ask: there, closing it is enough.
		onClose(dontShowAgain || !asks.current);
	};

	/** An example week */
	const blocks: MiniBlock[] = [
		{ day: 0, top: 1, span: 2, color: 'blue' },
		{ day: 0, top: 5, span: 3, color: 'purple' },
		{ day: 1, top: 0, span: 3, color: 'green' },
		{ day: 1, top: 3, span: 2, color: 'purple' },
		{ day: 2, top: 2, span: 2, color: 'green' },
		{ day: 2, top: 8, span: 2, color: 'blue' },
		{ day: 3, top: 4, span: 3, color: 'orange' },
		{ day: 4, top: 0, span: 3 },
		{ day: 4, top: 6, span: 3, color: 'pink' }
	];
</script>

<Modal bind:open={() => open, (value) => !value && close()} title={t('welcome.title')}>
	<WeekMini {blocks} days={5} rows={10} />
	{#each ['build', 'keep'] as const as part (part)}
		<div class="flex flex-col gap-1">
			<h3 class="text-md font-semibold">{t(`welcome.${part}Title`)}</h3>
			<p class="text-base font-regular text-ink-muted">{t(`welcome.${part}`)}</p>
		</div>
	{/each}
	{#if asks.current}
		<p class="rounded-md bg-canvas p-3 text-base font-regular text-ink-muted">
			{t('welcome.note')}
		</p>
	{:else}
		<p class="text-sm font-regular text-ink-muted">{t('welcome.noteShort')}</p>
	{/if}
	{#snippet actions()}
		{#if asks.current}
			<label class="mr-auto flex h-11 cursor-pointer items-center gap-2.5 text-base font-regular">
				<Checkbox.Root
					bind:checked={dontShowAgain}
					class="flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-xs border-[1.5px] border-control bg-surface text-on-primary focus-visible:shadow-focus focus-visible:outline-none data-[state=checked]:border-primary data-[state=checked]:bg-primary"
				>
					{#snippet children({ checked })}
						{#if checked}<Check size={14} strokeWidth={3} aria-hidden="true" />{/if}
					{/snippet}
				</Checkbox.Root>
				{t('welcome.dontShowAgain')}
			</label>
		{/if}
		<button type="button" class="btn btn-lg btn-primary" onclick={close}>
			{t('welcome.getStarted')}
			<ChevronRight size={17} class="max-md:hidden" aria-hidden="true" />
		</button>
	{/snippet}
</Modal>
