<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import { toast } from 'svelte-sonner';
	import Skeleton from '#lib/components/ui/Skeleton.svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import { listLabel } from '#lib/planner/labels.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { courseTitle, localizedTitle } from '#lib/planner/titles.js';
	import { normalizeCode } from '#lib/scheduler/selection.js';
	import { normalizeForSearch } from '#lib/utils/search.js';
	import { translateTerm } from '#lib/utils/term.js';
	import type { CourseGroup, CourseInfo } from './course-info.js';
	import CourseGroupDialog from './CourseGroupDialog.svelte';
	import CourseList from './CourseList.svelte';
	import CourseSearch from './CourseSearch.svelte';
	import ProgramSelect from './ProgramSelect.svelte';
	import SelectionSummary from './SelectionSummary.svelte';

	let { planner }: { planner: Planner } = $props();

	const ready = $derived(planner.status === 'ready');
	const count = $derived(planner.courses.length);
	const termName = $derived(planner.term ? translateTerm(planner.term, t) : '');
	const programName = $derived(
		planner.program ? localizedTitle(planner.program.name, i18n.locale) : ''
	);

	const allCourses = $derived.by<CourseInfo[]>(() =>
		Object.entries(planner.sections)
			.map(([code, sections]) => {
				const meta = planner.meta[code];
				return {
					code,
					title: courseTitle(meta, i18n.locale),
					akts: meta?.akts ?? null,
					untimed: sections.every(({ meetings }) => meetings.length === 0),
					searchText: normalizeForSearch(
						[code, meta?.title.en, meta?.title.tr].filter(Boolean).join(' ')
					)
				};
			})
			.sort((a, b) => a.code.localeCompare(b.code, 'en', { numeric: true }))
	);
	const courses = $derived.by(() => {
		if (!planner.program) return allCourses;
		const own = new Set(planner.program.courses.map(normalizeCode));
		return allCourses.filter(({ code }) => own.has(code));
	});
	const groups = $derived.by<CourseGroup[]>(() => {
		const byName: Record<string, CourseInfo[]> = {};
		for (const course of courses) (byName[course.code.split(' ')[0]] ??= []).push(course);
		return Object.entries(byName).map(([name, own]) => ({ name, courses: own }));
	});

	let groupName = $state<string | null>(null);
	let groupOpen = $state(false);
	const group = $derived(groups.find(({ name }) => name === groupName) ?? null);
	const openGroup = (name: string) => {
		groupName = name;
		groupOpen = true;
	};

	const clearAll = () => {
		const removed = [
			count > 0 && t('planner.courseCount', { count }),
			planner.blocked.length > 0 && t('planner.blockedCount', { count: planner.blocked.length })
		].filter((part) => part !== false);
		const description = t('planner.clearedDetail', { removed: listLabel(removed) });
		const undo = planner.clear();
		toast.success(t('planner.cleared'), {
			description,
			duration: 8000,
			action: { label: t('planner.undo'), onClick: undo }
		});
	};

	// A fast load shouldn't flash the placeholder.
	let slow = $state(false);
	$effect(() => {
		if (planner.status !== 'loading') return;
		const timer = setTimeout(() => (slow = true), 300);
		return () => {
			clearTimeout(timer);
			slow = false;
		};
	});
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
				onclick={clearAll}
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
			{#if slow}<Skeleton rows={7} label={t('planner.loading', { term: termName })} />{/if}
		{:else if ready && count > 0}
			<CourseList {planner} />
		{:else if ready}
			<div class="flex items-center justify-between pb-1">
				<h3 class="text-base font-semibold">{t('planner.groups.title')}</h3>
				<span class="text-sm font-regular text-ink-muted">{groups.length}</span>
			</div>
			<ul>
				{#each groups as { name, courses: own } (name)}
					<li class="border-b border-border">
						<button
							type="button"
							class="flex h-13 w-full cursor-pointer items-center gap-2.5 rounded-sm text-left text-base font-semibold hover:text-primary focus-visible:shadow-focus focus-visible:outline-none"
							onclick={() => openGroup(name)}
						>
							<ChevronRight size={16} class="text-ink-muted" aria-hidden="true" />
							<span class="flex-1">{name}</span>
							<span class="text-sm font-regular text-ink-muted">
								{t('planner.courseCount', { count: own.length })}
							</span>
						</button>
					</li>
				{:else}
					<li class="py-2 text-base font-regular text-ink-muted">{t('planner.groups.none')}</li>
				{/each}
			</ul>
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
