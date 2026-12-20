<script lang="ts">
	import { Calendar, ChevronDown, GraduationCap, Search } from '@lucide/svelte';
	import Skeleton from '#lib/components/ui/Skeleton.svelte';
	import { t } from '#lib/i18n/index.js';
	import type { Workspace } from '#lib/planner/workspace.svelte.js';
	import CourseList from '../CourseList.svelte';
	import IssueNotice from '../IssueNotice.svelte';
	import SelectionSummary from '../SelectionSummary.svelte';
	import GroupList from '../GroupList.svelte';
	import PageLayout from './PageLayout.svelte';

	let {
		workspace,
		onBack,
		onOpenPrograms,
		onSearch
	}: {
		workspace: Workspace;
		onBack: () => void;
		onOpenPrograms: () => void;
		onSearch: (query?: string) => void;
	} = $props();

	const { planner } = $derived(workspace);
	const count = $derived(planner.courses.length);
	const ready = $derived(planner.status === 'ready');
	const total = $derived(planner.schedules.length);
	const empty = $derived(count === 0 && planner.blocked.length === 0);

	const field =
		'flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-md border border-border bg-surface px-3 text-left text-base tracking-snug focus-visible:shadow-focus focus-visible:outline-none disabled:cursor-default';
</script>

<PageLayout
	title={t('planner.myCourses')}
	{count}
	tone="canvas"
	action={empty
		? undefined
		: { label: t('planner.clearAll'), run: () => workspace.clearSelection() }}
	{onBack}
>
	<div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pt-1 pb-4">
		{#if planner.issue}
			<IssueNotice {planner} issue={planner.issue} />
		{:else}
			<div class="flex shrink-0 flex-col gap-2.5">
				<button
					type="button"
					class={field}
					disabled={!ready || planner.programs.length === 0}
					aria-label={t('planner.program.label', {
						program: workspace.programName || t('planner.program.all')
					})}
					onclick={onOpenPrograms}
				>
					<GraduationCap size={18} class="shrink-0 text-ink-muted" aria-hidden="true" />
					<span class="min-w-0 flex-1 truncate font-medium">
						{workspace.programName || t('planner.program.all')}
					</span>
					<ChevronDown size={16} class="shrink-0 text-ink-muted" aria-hidden="true" />
				</button>
				<button type="button" class={field} disabled={!ready} onclick={() => onSearch()}>
					<Search size={18} class="shrink-0 text-ink-muted" aria-hidden="true" />
					<span class="truncate font-regular text-ink-muted">{t('planner.search.label')}</span>
				</button>
			</div>
		{/if}

		{#if planner.status === 'loading'}
			<Skeleton rows={6} label={t('planner.loading', { term: workspace.termName })} />
		{:else if ready && count > 0}
			<CourseList {planner} touch />
		{:else if ready}
			<GroupList groups={workspace.groups} onOpen={(name) => onSearch(`${name} `)} />
		{/if}
	</div>

	<div class="flex shrink-0 px-5 pb-3"><SelectionSummary {planner} /></div>

	{#snippet footer()}
		<button type="button" class="btn btn-lg btn-primary" disabled={total === 0} onclick={onBack}>
			{#if total > 0}
				<Calendar size={17} aria-hidden="true" />
				{t('planner.page.view', { count: total })}
			{:else if planner.issue || planner.failed}
				{t('planner.page.viewNone')}
			{:else}
				{t('planner.page.viewSoon')}
			{/if}
		</button>
	{/snippet}
</PageLayout>
