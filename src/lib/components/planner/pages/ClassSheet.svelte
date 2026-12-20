<script lang="ts">
	import Modal from '#lib/components/ui/Modal.svelte';
	import { t } from '#lib/i18n/index.js';
	import { classSummary } from '#lib/planner/labels.js';
	import type { WeekClass } from '#lib/planner/week.js';
	import ClassActions from '../ClassActions.svelte';
	import ClassMeetings from '../ClassMeetings.svelte';

	let {
		open = $bindable(false),
		item,
		onBlock
	}: { open?: boolean; item: WeekClass; onBlock: () => void } = $props();
</script>

<Modal bind:open size="sm" title={item.course}>
	<div class="flex flex-col gap-0.5">
		{#if item.title}<p class="text-md font-semibold">{item.title}</p>{/if}
		<p class="text-base font-regular text-ink-muted">{classSummary(item)}</p>
	</div>
	<ClassMeetings meetings={item.meetings} />
	<div>
		<ClassActions
			source={item.source}
			onBlock={() => {
				open = false;
				onBlock();
			}}
		/>
	</div>
	{#snippet actions()}
		<button type="button" class="btn btn-primary" onclick={() => (open = false)}>
			{t('planner.groups.done')}
		</button>
	{/snippet}
</Modal>
