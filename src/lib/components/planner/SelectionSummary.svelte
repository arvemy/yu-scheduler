<script lang="ts">
	import { Check, LoaderCircle, TriangleAlert } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import { creditsLabel } from '#lib/planner/labels.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { translateTerm } from '#lib/utils/term.js';

	let { planner }: { planner: Planner } = $props();

	const total = $derived(creditsLabel(planner.akts));

	const result = $derived.by(() => {
		if (planner.updating) return { tone: 'updating', text: t('planner.summary.updating') };
		if (planner.failed) return { tone: 'conflict', text: t('planner.summary.failed') };
		if (planner.issue) return { tone: 'conflict', text: t('planner.summary.none') };
		return { tone: 'ready', text: t('planner.summary.fit', { count: planner.schedules.length }) };
	});

	const emptyText = $derived(
		planner.status === 'error'
			? t('planner.summary.unavailable')
			: planner.status === 'loading'
				? t('planner.loading', { term: planner.term ? translateTerm(planner.term, t) : '' })
				: t('planner.summary.empty')
	);
</script>

<div class="flex w-full shrink-0 flex-col gap-2 border-t border-border pt-3 text-base">
	{#if planner.courses.length === 0}
		<p class="font-regular text-ink-muted">{emptyText}</p>
	{:else}
		<p class="flex items-center justify-between gap-3">
			<span class="font-regular text-ink-muted">{t('planner.summary.total')}</span>
			<span class="text-md leading-5 font-[660] tracking-snug">{total}</span>
		</p>
		{#if planner.akts.partial}
			<p class="text-sm font-regular text-ink-muted">{t('planner.summary.partial')}</p>
		{/if}
		<p
			class={[
				'flex items-center gap-2 font-medium tracking-snug',
				result.tone === 'ready' && 'text-success',
				result.tone === 'conflict' && 'text-danger',
				result.tone === 'updating' && 'text-ink-muted'
			]}
			role="status"
		>
			{#if result.tone === 'ready'}
				<Check size={17} aria-hidden="true" />
			{:else if result.tone === 'updating'}
				<LoaderCircle size={17} class="animate-spin text-primary" aria-hidden="true" />
			{:else if result.tone === 'conflict'}
				<TriangleAlert size={17} aria-hidden="true" />
			{/if}
			{result.text}
		</p>
	{/if}
</div>
