<script lang="ts">
	import type { Component, Snippet } from 'svelte';
	import { X } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';

	let {
		title,
		message,
		icon: Icon,
		tone = 'info',
		layout = 'card',
		role,
		actions,
		onDismiss
	}: {
		title: string;
		message: string;
		/** A Lucide icon */
		icon: Component<{ size?: number; 'aria-hidden'?: 'true' }>;
		tone?: 'success' | 'info' | 'warning' | 'danger';
		/** `card` floats over the week; `page` is centred without a surface.
		 * One-row messages are toasts: use svelte-sonner. */
		layout?: 'card' | 'page';
		/** `alert` for failures that appear while the page is in use. */
		role?: 'alert' | 'status';
		actions?: Snippet;
		onDismiss?: () => void;
	} = $props();

	const tones = {
		success: 'bg-success-soft text-success',
		info: 'bg-primary-soft text-primary',
		warning: 'bg-warning-soft text-warning',
		danger: 'bg-danger-soft text-danger'
	};
	const page = $derived(layout === 'page');
</script>

<div
	{role}
	class={[
		'flex w-full flex-col gap-3 p-6',
		page ? 'items-center text-center' : 'rounded-xl border border-border bg-surface shadow-popover'
	]}
>
	<div class={['flex items-center', page ? 'flex-col gap-4' : 'gap-3']}>
		<span
			class={[
				'flex shrink-0 items-center justify-center rounded-lg',
				page ? 'size-13' : 'size-10',
				tones[tone]
			]}
		>
			<Icon size={21} aria-hidden="true" />
		</span>
		<h2 class={['min-w-0 font-bold tracking-tight', page ? 'text-xl' : 'flex-1 text-lg']}>
			{title}
		</h2>
		{#if onDismiss && !page}
			<button
				type="button"
				class="icon-btn icon-btn-plain -mr-2"
				aria-label={t('common.close')}
				onclick={onDismiss}
			>
				<X size={18} aria-hidden="true" />
			</button>
		{/if}
	</div>
	<p class="text-md font-regular tracking-snug text-ink-muted">{message}</p>
	{#if actions}
		<div
			class={[
				'flex flex-wrap items-center gap-2.5 pt-1.5 max-md:[&_.btn]:h-12',
				page && 'justify-center'
			]}
		>
			{@render actions()}
		</div>
	{/if}
</div>
