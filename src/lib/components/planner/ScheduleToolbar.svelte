<script lang="ts">
	import {
		Bookmark,
		Check,
		ChevronLeft,
		ChevronRight,
		Download,
		LoaderCircle
	} from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';

	let {
		index,
		total,
		saved,
		disabled,
		preparing,
		onStep,
		onDownload,
		onSave
	}: {
		index: number;
		total: number;
		/** The schedule on screen is already among the saved ones */
		saved: boolean;
		disabled: boolean;
		preparing: boolean;
		onStep: (by: 1 | -1) => void;
		onDownload: () => void;
		onSave: () => void;
	} = $props();
</script>

<div class="flex h-10 shrink-0 items-center justify-between gap-4">
	<div class="flex items-center gap-4 min-[1440px]:gap-6">
		<h2
			class="text-xl font-bold tracking-tight whitespace-nowrap min-[1440px]:text-2xl"
			id="schedule-heading"
		>
			{t('planner.toolbar.title')}
		</h2>
		{#if total > 0}
			<div class="flex items-center gap-3">
				<button
					type="button"
					class="icon-btn icon-btn-outline"
					aria-label={t('planner.toolbar.previous')}
					disabled={total < 2}
					onclick={() => onStep(-1)}
				>
					<ChevronLeft size={16} aria-hidden="true" />
				</button>
				<p
					class="text-base font-medium whitespace-nowrap text-ink-muted tabular-nums"
					role="status"
				>
					<span class="font-[660] text-ink">{index + 1}</span>
					{t('planner.toolbar.of')}
					{total}
				</p>
				<button
					type="button"
					class="icon-btn icon-btn-outline"
					aria-label={t('planner.toolbar.next')}
					disabled={total < 2}
					onclick={() => onStep(1)}
				>
					<ChevronRight size={16} aria-hidden="true" />
				</button>
			</div>
		{/if}
	</div>
	<div class="flex items-center gap-2.5">
		<button
			type="button"
			class="btn btn-secondary"
			disabled={disabled || preparing}
			onclick={onDownload}
		>
			{#if preparing}
				<LoaderCircle size={17} class="animate-spin" aria-hidden="true" />
				{t('planner.toolbar.preparing')}
			{:else}
				<Download size={17} aria-hidden="true" />
				{t('planner.toolbar.download')}
			{/if}
		</button>
		<button
			type="button"
			class={['btn', saved ? 'btn-secondary' : 'btn-primary']}
			{disabled}
			onclick={onSave}
		>
			{#if saved}
				<Check size={17} aria-hidden="true" />
				{t('planner.toolbar.saved')}
			{:else}
				<Bookmark size={17} aria-hidden="true" />
				{t('planner.toolbar.save')}
			{/if}
		</button>
	</div>
</div>
