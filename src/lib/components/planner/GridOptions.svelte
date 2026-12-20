<script lang="ts">
	import { Calendar, Clock, MousePointer } from '@lucide/svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { t } from '#lib/i18n/index.js';

	let {
		evenings = $bindable(false),
		weekends = $bindable(false),
		eveningCourse,
		weekendCourse
	}: {
		evenings?: boolean;
		weekends?: boolean;
		/** Course that needs the evening rows, which then can't be hidden */
		eveningCourse: string | null;
		weekendCourse: string | null;
	} = $props();

	const uid = $props.id();
</script>

{#snippet auto(Icon: typeof Clock, label: string)}
	<span
		class="flex h-7 items-center gap-2 rounded-full bg-primary-soft px-2.5 font-medium text-primary"
	>
		<Icon size={15} aria-hidden="true" />
		{label}
	</span>
{/snippet}

<div
	class="flex h-7 shrink-0 items-center justify-between gap-4 text-sm font-medium whitespace-nowrap text-ink-muted"
>
	<p class="flex min-w-0 items-center gap-2">
		<MousePointer size={17} class="shrink-0" aria-hidden="true" />
		<span class="truncate">{t('planner.grid.hint')}</span>
	</p>
	<div class="flex items-center gap-4">
		{#if eveningCourse}
			{@render auto(Clock, t('planner.grid.eveningsFor', { course: eveningCourse }))}
		{:else}
			<span class="flex items-center gap-2">
				<Switch id={`${uid}-evenings`} bind:checked={evenings} />
				<label for={`${uid}-evenings`} class={['cursor-pointer', evenings && 'text-ink']}>
					{t('planner.grid.evenings')}
				</label>
			</span>
		{/if}
		{#if weekendCourse}
			{@render auto(Calendar, t('planner.grid.weekendFor', { course: weekendCourse }))}
		{:else}
			<span class="flex items-center gap-2">
				<Switch id={`${uid}-weekends`} bind:checked={weekends} />
				<label for={`${uid}-weekends`} class={['cursor-pointer', weekends && 'text-ink']}>
					{t('planner.grid.weekends')}
				</label>
			</span>
		{/if}
	</div>
</div>
