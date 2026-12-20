<script lang="ts">
	import { BookOpen, TriangleAlert } from '@lucide/svelte';
	import Notice from '#lib/components/ui/Notice.svelte';
	import { t } from '#lib/i18n/index.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import IssueNotice from './IssueNotice.svelte';

	let {
		planner,
		start
	}: {
		planner: Planner;
		/** What to say before any course is chosen. Left out, nothing is said. */
		start?: string;
	} = $props();
</script>

<!-- Why the week has no schedule, shown over it. -->
{#if planner.issue}
	<IssueNotice {planner} issue={planner.issue} />
{:else if planner.failed}
	<div class="pointer-events-auto w-full max-w-130">
		<Notice
			role="alert"
			tone="danger"
			icon={TriangleAlert}
			title={t('planner.failed.title')}
			message={t('planner.failed.message')}
		>
			{#snippet actions()}
				<button type="button" class="btn btn-primary" onclick={() => planner.retry()}>
					{t('planner.failed.action')}
				</button>
			{/snippet}
		</Notice>
	</div>
{:else if start && planner.status === 'ready' && planner.courses.length === 0}
	<div class="w-full max-w-100 max-md:ml-15 max-md:max-w-[298px]">
		<Notice icon={BookOpen} title={t('planner.start.title')} message={start} />
	</div>
{/if}
