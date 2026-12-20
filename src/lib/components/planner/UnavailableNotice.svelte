<script lang="ts">
	import { Undo2, WifiOff } from '@lucide/svelte';
	import Notice from '#lib/components/ui/Notice.svelte';
	import { t } from '#lib/i18n/index.js';

	let { onReload }: { onReload: () => void } = $props();
</script>

<!-- Takes the place of the week when the term's courses couldn't be loaded. -->
<div class="m-auto w-full max-w-130">
	<Notice
		layout="page"
		role="alert"
		tone="danger"
		icon={WifiOff}
		title={t('planner.unavailable.title')}
		message={t('planner.unavailable.message')}
	>
		{#snippet actions()}
			<button type="button" class="btn btn-primary" onclick={onReload}>
				<Undo2 size={17} aria-hidden="true" />
				{t('planner.unavailable.action')}
			</button>
		{/snippet}
	</Notice>
</div>
