<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import { Check, Download, Ellipsis, Pencil, Trash2 } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import { creditsLabel } from '#lib/planner/labels.js';
	import { formatMinutes } from '#lib/planner/meetings.js';
	import { savedPlan, weekFacts } from '#lib/planner/saved.js';
	import type { CourseMeta, SavedSchedule } from '#lib/types/index.js';
	import { computeAktsTotals } from '#lib/utils/akts.js';
	import type { CourseColor } from '#lib/utils/colors.js';
	import SchedulePreview from './SchedulePreview.svelte';

	let {
		saved,
		meta,
		colors,
		current,
		offered,
		downloading,
		touch = false,
		onOptions,
		onLoad,
		onDownload,
		onRename,
		onDelete
	}: {
		saved: SavedSchedule;
		/** Null until the term's catalog is there */
		meta: Record<string, CourseMeta> | null;
		colors: Record<string, CourseColor>;
		/** This is the schedule on screen */
		current: boolean;
		/** The term can still be opened */
		offered: boolean;
		downloading: boolean;
		/** Larger buttons */
		touch?: boolean;
		/** Show the options elsewhere, instead of in a menu */
		onOptions?: () => void;
		onLoad: () => void;
		onDownload: () => void;
		onRename: () => void;
		onDelete: () => void;
	} = $props();

	const plan = $derived(savedPlan(saved));
	const courses = $derived((plan?.sections ?? []).map(({ course }) => course));
	const facts = $derived.by(() => {
		const week = weekFacts(plan);
		if (!week) return [t('planner.noSetTime')];
		return [
			week.daysOff
				? t('planner.saved.daysOff', { count: week.daysOff })
				: t('planner.saved.noDaysOff'),
			t('planner.saved.starts', { time: formatMinutes(week.earliest) }),
			week.gaps ? t('planner.saved.gaps', { count: week.gaps }) : t('planner.saved.noGaps')
		];
	});

	// The menu hands over to another view of the dialog, which takes the focus.
	let leaving = false;
	const leave = (to: () => void) => () => {
		leaving = true;
		to();
	};
</script>

<li
	class="flex min-w-0 flex-col gap-3 rounded-xl border border-border bg-surface p-4"
	aria-labelledby={`saved-${saved.id}`}
>
	<div class="flex items-center justify-between gap-2">
		<div class="flex min-w-0 flex-col gap-0.5">
			<h3
				id={`saved-${saved.id}`}
				class="truncate text-lg font-[660] tracking-snug"
				title={saved.name}
			>
				{saved.name}
			</h3>
			<p class="text-sm font-medium text-ink-muted">
				{t('planner.courseCount', { count: courses.length })}{meta
					? ` · ${creditsLabel(computeAktsTotals(courses, {}, meta))}`
					: ''}
			</p>
		</div>
		{#if onOptions}
			<button
				type="button"
				class="icon-btn icon-btn-plain icon-btn-touch"
				aria-label={t('planner.saved.more', { name: saved.name })}
				aria-haspopup="dialog"
				data-saved-menu={saved.id}
				onclick={onOptions}
			>
				<Ellipsis size={20} aria-hidden="true" />
			</button>
		{:else}
			<DropdownMenu.Root>
				<DropdownMenu.Trigger
					class="icon-btn icon-btn-plain"
					aria-label={t('planner.saved.more', { name: saved.name })}
					data-saved-menu={saved.id}
				>
					<Ellipsis size={18} aria-hidden="true" />
				</DropdownMenu.Trigger>
				<DropdownMenu.Portal>
					<DropdownMenu.Content
						class="menu w-48"
						align="end"
						sideOffset={4}
						onCloseAutoFocus={(event) => leaving && event.preventDefault()}
					>
						<DropdownMenu.Item class="menu-item" onSelect={leave(onRename)}>
							<Pencil size={17} aria-hidden="true" />
							{t('planner.saved.rename')}
						</DropdownMenu.Item>
						<DropdownMenu.Item class="menu-item menu-item-danger" onSelect={leave(onDelete)}>
							<Trash2 size={17} aria-hidden="true" />
							{t('common.delete')}
						</DropdownMenu.Item>
					</DropdownMenu.Content>
				</DropdownMenu.Portal>
			</DropdownMenu.Root>
		{/if}
	</div>

	<SchedulePreview schedule={plan} blocked={saved.blockedHours} {colors} />

	<ul class="flex flex-wrap gap-1.5">
		{#each facts as fact (fact)}
			<li class="rounded-sm bg-canvas px-2 py-0.5 text-xs font-medium whitespace-nowrap">{fact}</li>
		{/each}
	</ul>

	<div class="mt-auto flex items-center justify-between gap-2">
		{#if current}
			<p class="flex items-center gap-2 text-sm font-semibold text-success">
				<Check size={17} aria-hidden="true" />
				{t('planner.saved.current')}
			</p>
		{:else if offered}
			<button
				type="button"
				class={['btn btn-primary', touch && 'btn-lg']}
				aria-describedby={`saved-${saved.id}`}
				onclick={onLoad}
			>
				{t('planner.saved.load')}
			</button>
		{:else}
			<p class="text-sm text-ink-muted">{t('planner.saved.termGone')}</p>
		{/if}
		<button
			type="button"
			class={['btn btn-secondary', touch && 'btn-lg']}
			aria-describedby={`saved-${saved.id}`}
			disabled={downloading || !plan || !meta}
			onclick={onDownload}
		>
			<Download size={17} aria-hidden="true" />
			{t('planner.toolbar.download')}
		</button>
	</div>
</li>
