<script lang="ts">
	import { t } from '#lib/i18n/index.js';
	import LogoMark from './LogoMark.svelte';

	let { as = 'span' }: { as?: 'h1' | 'span' } = $props();
</script>

<div class="flex items-center gap-2.5">
	<LogoMark />
	<svelte:element
		this={as}
		class="text-[1.3125rem] leading-[1.6875rem] font-[740] tracking-[-0.045em] whitespace-nowrap"
	>
		{t('app.title')}
	</svelte:element>
</div>
