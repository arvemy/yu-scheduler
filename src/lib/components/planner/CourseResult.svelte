<script lang="ts">
	import { Check, Plus } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import type { CourseInfo } from '#lib/planner/catalogue.js';

	let {
		course,
		added,
		touch = false
	}: { course: CourseInfo; added: boolean; touch?: boolean } = $props();
</script>

<span class="flex min-w-0 flex-1 flex-col gap-0.5">
	<span
		class="flex items-center gap-2 text-xs leading-5 font-medium whitespace-nowrap text-ink-muted"
	>
		<span class="text-base font-[660] tracking-snug text-ink">{course.code}</span>
		{#if course.akts !== null}<span>{t('planner.akts', { count: course.akts })}</span>{/if}
		{#if course.untimed}<span class="text-warning">· {t('planner.noSetTime')}</span>{/if}
	</span>
	{#if course.title}
		<span class="truncate text-sm font-regular text-ink-muted">{course.title}</span>
	{/if}
</span>
<span
	class={[
		'flex shrink-0 items-center justify-center rounded-md',
		touch ? 'size-touch' : 'size-8',
		added ? 'bg-primary text-on-primary' : 'bg-primary-soft text-primary'
	]}
>
	{#if added}
		<Check size={17} aria-hidden="true" />
		<span class="sr-only">{t('planner.search.added')}</span>
	{:else}
		<Plus size={17} aria-hidden="true" />
	{/if}
</span>
