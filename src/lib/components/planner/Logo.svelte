<script lang="ts">
	import { t } from '#lib/i18n/index.js';

	let { as = 'span' }: { as?: 'h1' | 'span' } = $props();
</script>

<div class="flex items-center gap-2.5">
	<svg width="32" height="32" viewBox="0 0 32 32" class="shrink-0" aria-hidden="true">
		<path d="M2 4Q2 2 4 2H10L18 15L13 23Z" fill="var(--color-primary-light)" />
		<path d="M22 2H30Q32 2 31 4L17 29Q16.5 30 15 30H7Z" fill="var(--color-primary)" />
		<path d="M25 20H30Q31 20 31 21V28Q31 30 29 30H19Z" fill="var(--color-primary)" />
	</svg>
	<svelte:element
		this={as}
		class="text-[1.3125rem] leading-[1.6875rem] font-[740] tracking-[-0.045em] whitespace-nowrap"
	>
		{t('app.title')}
	</svelte:element>
</div>
