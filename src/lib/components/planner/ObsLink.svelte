<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';

	let { href }: { href?: string | null } = $props();
</script>

{#if href}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external -->
	<a
		{href}
		target="_blank"
		rel="noopener noreferrer"
		class="menu-item text-primary hover:bg-canvas hover:no-underline focus-visible:shadow-focus max-md:min-h-12"
	>
		<span class="flex-1">{t('planner.viewOnObs')}</span>
		<ExternalLink size={16} aria-hidden="true" />
	</a>
{/if}
