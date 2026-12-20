<script lang="ts">
	import { onMount } from 'svelte';

	// Placeholder rows while a term's courses load. They appear once loading has
	// taken a moment, so that a fast load doesn't flash.
	let { rows = 5, label }: { rows?: number; label: string } = $props();

	const DELAY_MS = 300;
	const widths = ['62%', '48%', '70%', '54%', '66%'];

	let shown = $state(false);
	onMount(() => {
		const timer = setTimeout(() => (shown = true), DELAY_MS);
		return () => clearTimeout(timer);
	});
</script>

<div role="status" class="flex w-full flex-col gap-3">
	{#if shown}
		<span class="sr-only">{label}</span>
		{#each { length: rows }, i (i)}
			<div
				class="flex h-16 animate-pulse flex-col justify-center gap-2 rounded-lg border border-border bg-surface px-3 md:h-14"
				aria-hidden="true"
			>
				<div class="h-2.5 w-21 rounded-full bg-badge"></div>
				<div class="h-2.5 rounded-full bg-track" style:width={widths[i % widths.length]}></div>
			</div>
		{/each}
	{/if}
</div>
