<script lang="ts">
	import { Ban, BookOpen, Plus } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import PageActions from './PageActions.svelte';

	let {
		count,
		disabled = false,
		onBlock,
		onCourses
	}: {
		/** Courses selected so far */
		count: number;
		disabled?: boolean;
		onBlock: () => void;
		onCourses: () => void;
	} = $props();
</script>

<PageActions>
	<button type="button" class="btn btn-lg btn-secondary" {disabled} onclick={onBlock}>
		<Ban size={17} aria-hidden="true" />
		{t('planner.block.title')}
	</button>
	<button type="button" class="btn btn-lg btn-primary" onclick={onCourses}>
		{#if count > 0}
			<BookOpen size={17} aria-hidden="true" />
			{t('planner.page.courses', { count })}
		{:else}
			<Plus size={17} aria-hidden="true" />
			{t('planner.page.add')}
		{/if}
	</button>
</PageActions>
