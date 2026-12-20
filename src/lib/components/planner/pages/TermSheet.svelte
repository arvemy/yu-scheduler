<script lang="ts">
	import Modal from '#lib/components/ui/Modal.svelte';
	import OptionList from '#lib/components/ui/OptionList.svelte';
	import { t } from '#lib/i18n/index.js';
	import { translateTerm } from '#lib/utils/term.js';

	let {
		open = $bindable(false),
		terms,
		term,
		onChange
	}: {
		open?: boolean;
		terms: string[];
		term: string | null;
		onChange: (term: string) => void;
	} = $props();
</script>

<Modal bind:open size="sm" title={t('planner.page.term')}>
	<OptionList
		label={t('planner.page.term')}
		value={term ?? ''}
		options={terms.map((value) => ({ value, label: translateTerm(value, t) }))}
		{onChange}
	/>
	{#snippet actions()}
		<button type="button" class="btn btn-primary" onclick={() => (open = false)}>
			{t('planner.groups.done')}
		</button>
	{/snippet}
</Modal>
