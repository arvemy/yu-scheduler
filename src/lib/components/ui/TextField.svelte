<script lang="ts">
	import { Search, X } from '@lucide/svelte';
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { t } from '#lib/i18n/index.js';

	let {
		value = $bindable(''),
		ref = $bindable(null),
		type = 'text',
		shortcut,
		invalid = false,
		...rest
	}: {
		value?: string;
		ref?: HTMLInputElement | null;
		/** `search` adds the magnifier and a clear button. */
		type?: 'text' | 'search';
		/** Key hint shown while a search field is empty, e.g. "/". */
		shortcut?: string;
		invalid?: boolean;
	} & Omit<HTMLInputAttributes, 'value' | 'type' | 'class'> = $props();

	const clear = () => {
		value = '';
		ref?.focus();
	};
</script>

<div
	class={[
		'group flex h-11 w-full items-center gap-2 rounded-md border bg-surface px-3 transition-shadow',
		'focus-within:ring-3',
		invalid
			? 'border-danger focus-within:ring-danger-soft'
			: 'border-border focus-within:border-primary focus-within:ring-primary-ring'
	]}
>
	{#if type === 'search'}
		<Search size={18} class="shrink-0 text-ink-muted" aria-hidden="true" />
	{/if}
	<!-- 16px on touch screens: iOS zooms the page when a smaller field is focused. -->
	<input
		bind:this={ref}
		bind:value
		{...rest}
		{type}
		aria-invalid={invalid || undefined}
		class="h-full min-w-0 flex-1 bg-transparent text-base font-regular tracking-snug text-ellipsis text-ink outline-none placeholder:text-ink-muted pointer-coarse:text-[1rem] [&::-webkit-search-cancel-button]:hidden"
	/>
	{#if type === 'search' && value}
		<button
			type="button"
			class="icon-btn icon-btn-plain -mr-2"
			aria-label={t('common.clear')}
			onclick={clear}
		>
			<X size={16} aria-hidden="true" />
		</button>
	{:else if type === 'search' && shortcut}
		<kbd
			class="-mr-1 flex h-5.5 min-w-5.5 shrink-0 items-center justify-center rounded-xs border border-border px-1 font-sans text-xs text-ink-muted group-focus-within:hidden pointer-coarse:hidden"
			aria-hidden="true"
		>
			{shortcut}
		</kbd>
	{/if}
</div>
