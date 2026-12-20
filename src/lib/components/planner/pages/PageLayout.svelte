<script lang="ts">
	import { ArrowLeft } from '@lucide/svelte';
	import { onMount, type Snippet } from 'svelte';
	import { t } from '#lib/i18n/index.js';
	import PageActions from './PageActions.svelte';

	let {
		title,
		count = 0,
		tone = 'surface',
		wide = false,
		focusTitle = true,
		action,
		onBack,
		children,
		footer
	}: {
		title: string;
		/** 0 hides the badge */
		count?: number;
		tone?: 'surface' | 'canvas';
		/** Use the full width of a tablet */
		wide?: boolean;
		/** Turn off when the page moves the focus to a field of its own */
		focusTitle?: boolean;
		/** Text button at the end of the header */
		action?: { label: string; disabled?: boolean; run: () => void };
		onBack: () => void;
		children: Snippet;
		/** Buttons fixed to the bottom. They share the width equally. */
		footer?: Snippet;
	} = $props();

	// A new page starts at its title, for the keyboard and screen readers.
	let heading = $state<HTMLElement | null>(null);
	onMount(() => {
		if (focusTitle) heading?.focus();
	});

	const width = $derived(['mx-auto w-full', !wide && 'max-w-160']);
</script>

<main
	class={['flex h-dvh flex-col', tone === 'canvas' ? 'bg-canvas' : 'bg-surface']}
	aria-labelledby="page-title"
>
	<header class={[width, 'flex h-14 shrink-0 items-center gap-1 pr-5 pl-2']}>
		<button
			type="button"
			class="icon-btn icon-btn-touch hover:bg-track"
			aria-label={t('planner.page.back')}
			onclick={onBack}
		>
			<ArrowLeft size={20} aria-hidden="true" />
		</button>
		<h1
			bind:this={heading}
			id="page-title"
			tabindex="-1"
			class="truncate text-xl font-bold tracking-tight outline-none"
		>
			{title}
		</h1>
		{#if count > 0}
			<span
				class="ml-1 flex h-6 min-w-6.25 shrink-0 items-center justify-center rounded-sm bg-badge px-1.5 text-base font-[640] text-ink-muted"
			>
				{count}
			</span>
		{/if}
		{#if action}
			<button
				type="button"
				class="-mr-2 ml-auto h-touch shrink-0 cursor-pointer rounded-md px-2 text-md font-semibold tracking-snug text-primary focus-visible:shadow-focus focus-visible:outline-none disabled:pointer-events-none disabled:opacity-45"
				disabled={action.disabled}
				onclick={action.run}
			>
				{action.label}
			</button>
		{/if}
	</header>
	<div class={[width, 'flex min-h-0 flex-1 flex-col']}>{@render children()}</div>
	{#if footer}<PageActions>{@render footer()}</PageActions>{/if}
</main>
