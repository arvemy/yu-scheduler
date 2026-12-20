<script lang="ts">
	import Modal from '#lib/components/ui/Modal.svelte';
	import { t } from '#lib/i18n/index.js';
	import type { CourseGroup } from '#lib/planner/catalogue.js';
	import CourseResult from './CourseResult.svelte';

	let {
		open = $bindable(false),
		group,
		context,
		termName,
		selected,
		onToggle
	}: {
		open?: boolean;
		group: CourseGroup;
		/** The program the courses are limited to, if any */
		context: string;
		termName: string;
		selected: string[];
		onToggle: (course: string) => void;
	} = $props();

	const rows = $derived(Math.ceil(group.courses.length / 2));
</script>

<Modal bind:open size="xl" title={t('planner.groups.dialogTitle', { group: group.name })}>
	<p class="flex justify-between gap-4 text-base font-regular text-ink-muted">
		<span>
			{[context, t('planner.courseCount', { count: group.courses.length })]
				.filter(Boolean)
				.join(' · ')}
		</span>
		<span>{termName}</span>
	</p>
	<ul
		class="grid auto-cols-fr grid-flow-col gap-x-4"
		style:grid-template-rows={`repeat(${rows}, auto)`}
	>
		{#each group.courses as course (course.code)}
			{const added = $derived(selected.includes(course.code))}
			<li class="min-w-0">
				<button
					type="button"
					class="flex h-15 w-full cursor-pointer items-center gap-3 rounded-md px-3 text-left hover:bg-canvas focus-visible:shadow-focus focus-visible:outline-none"
					aria-pressed={added}
					onclick={() => onToggle(course.code)}
				>
					<CourseResult {course} {added} />
				</button>
			</li>
		{/each}
	</ul>
	{#snippet actions()}
		<p class="mr-auto text-base font-regular text-ink-muted">{t('planner.groups.hint')}</p>
		<button type="button" class="btn btn-primary" onclick={() => (open = false)}>
			{t('planner.groups.done')}
		</button>
	{/snippet}
</Modal>
