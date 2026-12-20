<script lang="ts">
	import Skeleton from '#lib/components/ui/Skeleton.svelte';
	import { t } from '#lib/i18n/index.js';
	import type { Workspace } from '#lib/planner/workspace.svelte.js';
	import CourseGroupDialog from './CourseGroupDialog.svelte';
	import CourseList from './CourseList.svelte';
	import CourseSearch from './CourseSearch.svelte';
	import GroupList from './GroupList.svelte';
	import ProgramSelect from './ProgramSelect.svelte';
	import SelectionSummary from './SelectionSummary.svelte';

	let { workspace }: { workspace: Workspace } = $props();

	const { planner } = $derived(workspace);
	const { courses, groups, programName, termName } = $derived(workspace);
	const ready = $derived(planner.status === 'ready');
	const count = $derived(planner.courses.length);

	let groupName = $state<string | null>(null);
	let groupOpen = $state(false);
	const group = $derived(groups.find(({ name }) => name === groupName) ?? null);
	const openGroup = (name: string) => {
		groupName = name;
		groupOpen = true;
	};
</script>

<section
	class="flex h-full w-panel-compact shrink-0 flex-col gap-4 border-r border-border bg-canvas px-4 pt-5 pb-4 min-[1440px]:w-panel min-[1440px]:px-6 min-[1440px]:pt-7 min-[1440px]:pb-6"
	aria-labelledby="courses-heading"
>
	<div class="flex h-10 shrink-0 items-center justify-between">
		<div class="flex items-center gap-2.5">
			<h2 id="courses-heading" class="text-xl font-bold tracking-tight">
				{t('planner.myCourses')}
			</h2>
			<span
				class="flex h-6 min-w-6.25 items-center justify-center rounded-sm bg-badge px-1.5 text-base font-[640] text-ink-muted"
			>
				{count}
			</span>
		</div>
		{#if count > 0 || planner.blocked.length > 0}
			<button
				type="button"
				class="-mr-1 cursor-pointer rounded-sm px-1 py-1 text-sm font-[540] text-ink-muted hover:text-ink focus-visible:shadow-focus focus-visible:outline-none"
				onclick={() => workspace.clearSelection()}
			>
				{t('planner.clearAll')}
			</button>
		{/if}
	</div>

	<!-- Above the list, as the search results cover it. -->
	<div class="relative z-10 flex shrink-0 flex-col gap-2.5">
		<ProgramSelect
			programs={planner.programs}
			program={planner.program}
			disabled={!ready || planner.programs.length === 0}
			onChange={(id) => planner.setProgram(id)}
		/>
		<CourseSearch
			{courses}
			{groups}
			selected={planner.courses}
			{programName}
			{termName}
			disabled={!ready}
			showGroups={count > 0}
			onToggle={(course) => planner.toggleCourse(course)}
			onOpenGroup={openGroup}
			onAllPrograms={() => planner.setProgram(null)}
		/>
	</div>

	<!-- The negative margin leaves room for focus rings inside the scroll area. -->
	<div class="-m-1 min-h-0 flex-1 overflow-y-auto p-1">
		{#if planner.status === 'loading'}
			<Skeleton rows={7} label={t('planner.loading', { term: termName })} />
		{:else if ready && count > 0}
			<CourseList {planner} />
		{:else if ready}
			<GroupList {groups} onOpen={openGroup} />
		{/if}
	</div>

	<SelectionSummary {planner} />
</section>

{#if group}
	<CourseGroupDialog
		bind:open={groupOpen}
		{group}
		context={programName}
		{termName}
		selected={planner.courses}
		onToggle={(course) => planner.toggleCourse(course)}
	/>
{/if}
