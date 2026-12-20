<script lang="ts">
	import { Search } from '@lucide/svelte';
	import { onMount, untrack } from 'svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { t } from '#lib/i18n/index.js';
	import { MAX_RESULTS, searchCourses } from '#lib/planner/catalogue.js';
	import type { Workspace } from '#lib/planner/workspace.svelte.js';
	import CourseResult from '../CourseResult.svelte';
	import GroupList from '../GroupList.svelte';
	import PageLayout from './PageLayout.svelte';

	let {
		workspace,
		start = '',
		onBack
	}: {
		workspace: Workspace;
		/** What to search for at first */
		start?: string;
		onBack: () => void;
	} = $props();

	const { planner, programName } = $derived(workspace);
	const count = $derived(planner.courses.length);

	let query = $state(untrack(() => start));
	let input = $state<HTMLInputElement | null>(null);
	const results = $derived(searchCourses(workspace.courses, query));
	const found = $derived(t('planner.courseCount', { count: results.length }));

	// Ready to type, unless there are results to look at first.
	onMount(() => {
		if (!start) input?.focus();
	});
</script>

<PageLayout title={t('planner.page.add')} focusTitle={start !== ''} {onBack}>
	<div class="shrink-0 px-5 pt-1 pb-3">
		<TextField
			type="search"
			bind:value={query}
			bind:ref={input}
			aria-label={t('planner.search.label')}
			placeholder={t('planner.search.label')}
			autocomplete="off"
			enterkeyhint="search"
		/>
	</div>
	<div class="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 pb-4">
		{#if !query.trim()}
			<GroupList groups={workspace.groups} onOpen={(name) => (query = `${name} `)} />
		{:else if results.length === 0}
			<div class="m-auto flex flex-col items-center gap-3 text-center" role="status">
				<Search size={28} class="text-ink-muted" aria-hidden="true" />
				<p class="text-lg font-semibold">{t('planner.search.emptyTitle')}</p>
				<p class="text-base font-regular text-ink-muted">
					{t(programName ? 'planner.search.emptyHintProgram' : 'planner.search.emptyHint')}
				</p>
				{#if programName}
					<button
						type="button"
						class="btn btn-lg btn-secondary"
						onclick={() => planner.setProgram(null)}
					>
						{t('planner.search.allPrograms')}
					</button>
				{/if}
			</div>
		{:else}
			<p class="pb-3 text-base font-regular text-ink-muted" role="status">
				{programName ? t('planner.search.found', { courses: found, program: programName }) : found}
			</p>
			<ul aria-label={t('planner.search.results')}>
				{#each results.slice(0, MAX_RESULTS) as course (course.code)}
					{const added = $derived(planner.courses.includes(course.code))}
					<li class="border-t border-border">
						<button
							type="button"
							class="flex h-17 w-full cursor-pointer items-center gap-3 rounded-sm text-left focus-visible:shadow-focus focus-visible:outline-none"
							aria-pressed={added}
							onclick={() => planner.toggleCourse(course.code)}
						>
							<CourseResult {course} {added} touch />
						</button>
					</li>
				{/each}
			</ul>
			{#if results.length > MAX_RESULTS}
				<p class="border-t border-border pt-3 text-sm font-regular text-ink-muted">
					{t('planner.search.limited', { count: MAX_RESULTS })}
				</p>
			{/if}
		{/if}
	</div>
	{#snippet footer()}
		<button type="button" class="btn btn-lg btn-primary" onclick={onBack}>
			{count > 0 ? t('planner.page.done', { count }) : t('planner.groups.done')}
		</button>
	{/snippet}
</PageLayout>
