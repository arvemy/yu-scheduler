<script lang="ts">
	import { Command } from 'bits-ui';
	import { ChevronRight } from '@lucide/svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { t } from '#lib/i18n/index.js';
	import { normalizeForSearch } from '#lib/utils/search.js';
	import type { CourseGroup, CourseInfo } from './course-info.js';
	import CourseResult from './CourseResult.svelte';

	let {
		courses,
		groups,
		selected,
		programName,
		termName,
		disabled = false,
		showGroups = true,
		onToggle,
		onOpenGroup,
		onAllPrograms
	}: {
		/** Courses to search in: the program's, or every course of the term */
		courses: CourseInfo[];
		groups: CourseGroup[];
		selected: string[];
		/** Empty when all programs are searched */
		programName: string;
		termName: string;
		disabled?: boolean;
		/** Offer the groups before anything is typed */
		showGroups?: boolean;
		onToggle: (course: string) => void;
		onOpenGroup: (group: string) => void;
		onAllPrograms: () => void;
	} = $props();

	/** Enough to choose from, and few enough to draw without a delay */
	const MAX_RESULTS = 60;

	let root = $state<HTMLElement | null>(null);
	let input = $state<HTMLInputElement | null>(null);
	let query = $state('');
	let active = $state(false);

	const needle = $derived(normalizeForSearch(query));
	const results = $derived.by(() => {
		if (!needle) return [];
		// "comp3327" finds COMP 3327 too.
		const compact = needle.replaceAll(' ', '');
		const words = needle.split(' ');
		const rank = ({ searchText, code }: CourseInfo) => {
			const compactCode = code.replaceAll(' ', '').toLowerCase();
			if (compactCode.startsWith(compact)) return 0;
			return words.every((word) => searchText.includes(word)) ? 1 : 2;
		};
		return courses
			.map((course) => ({ course, rank: rank(course) }))
			.filter((match) => match.rank < 2)
			.sort((a, b) => a.rank - b.rank)
			.map((match) => match.course);
	});
	const open = $derived(
		active && !disabled && (needle !== '' || (showGroups && groups.length > 0))
	);

	const close = () => (active = false);

	const onWindowKeydown = (event: KeyboardEvent) => {
		const target = event.target as HTMLElement | null;
		const typing = target?.closest('input, textarea, select, [contenteditable], [role="dialog"]');
		if (event.key !== '/' || event.ctrlKey || event.metaKey || event.altKey || typing) return;
		event.preventDefault();
		input?.focus();
	};

	const onRootKeydown = (event: KeyboardEvent) => {
		if (event.key !== 'Escape' || !open) return;
		event.stopPropagation();
		event.preventDefault();
		close();
	};
</script>

<svelte:window onkeydown={onWindowKeydown} />
<svelte:document
	onpointerdown={(event) => {
		if (active && !root?.contains(event.target as Node)) close();
	}}
/>

<Command.Root
	bind:ref={root}
	shouldFilter={false}
	label={t('planner.search.label')}
	class="relative"
	onkeydowncapture={onRootKeydown}
	onfocusin={() => (active = true)}
	onfocusout={(event: FocusEvent) => {
		if (event.relatedTarget && !root?.contains(event.relatedTarget as Node)) close();
	}}
>
	<Command.Input bind:value={query}>
		{#snippet child({ props })}
			<TextField
				{...props}
				type="search"
				shortcut="/"
				bind:value={query}
				bind:ref={input}
				{disabled}
				aria-expanded={open}
				aria-label={t('planner.search.label')}
				placeholder={t('planner.search.label')}
				onclick={() => (active = true)}
				oninput={() => (active = true)}
			/>
		{/snippet}
	</Command.Input>

	{#if open}
		<div class="menu absolute top-full left-0 mt-2 w-[calc(100%+3.25rem)] p-2">
			{#if needle && results.length === 0}
				<div class="flex flex-col items-start gap-1 px-3 py-2.5" role="status">
					<p class="text-base font-semibold">{t('planner.search.emptyTitle')}</p>
					<p class="text-sm font-regular break-words text-ink-muted">
						{programName
							? t('planner.search.emptyProgram', { program: programName, query: query.trim() })
							: t('planner.search.emptyAll', { term: termName, query: query.trim() })}
					</p>
					{#if programName}
						<button type="button" class="btn btn-quiet -ml-1" onclick={onAllPrograms}>
							{t('planner.search.allPrograms')}
						</button>
					{/if}
				</div>
			{:else}
				<p class="menu-heading" role="status">
					{needle ? t('planner.courseCount', { count: results.length }) : t('planner.groups.title')}
				</p>
				<Command.List
					class="max-h-[min(32rem,calc(100dvh-20rem))] overflow-y-auto"
					aria-label={t(needle ? 'planner.search.results' : 'planner.groups.title')}
				>
					<Command.Viewport>
						{#if needle}
							{#each results.slice(0, MAX_RESULTS) as course (course.code)}
								{@const added = selected.includes(course.code)}
								<Command.Item
									value={course.code}
									class="flex h-15 cursor-pointer items-center gap-3 rounded-md px-3 data-selected:bg-primary-soft"
									onSelect={() => onToggle(course.code)}
								>
									<CourseResult {course} {added} />
								</Command.Item>
							{/each}
						{:else}
							{#each groups as group (group.name)}
								<Command.Item
									value={group.name}
									class="menu-item"
									onSelect={() => {
										close();
										onOpenGroup(group.name);
									}}
								>
									<span class="flex-1">{group.name}</span>
									<span class="text-sm font-regular text-ink-muted">
										{t('planner.courseCount', { count: group.courses.length })}
									</span>
									<ChevronRight size={16} class="text-ink-muted" aria-hidden="true" />
								</Command.Item>
							{/each}
						{/if}
					</Command.Viewport>
				</Command.List>
				{#if results.length > MAX_RESULTS}
					<p class="px-3 pt-2 pb-1 text-sm font-regular text-ink-muted">
						{t('planner.search.limited', { count: MAX_RESULTS })}
					</p>
				{/if}
			{/if}
		</div>
	{/if}
</Command.Root>
