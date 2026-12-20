<script lang="ts">
	import { Bookmark, Check } from '@lucide/svelte';
	import { untrack } from 'svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { t } from '#lib/i18n/index.js';
	import { creditsLabel, dateLabel } from '#lib/planner/labels.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { MAX_SAVED_SCHEDULES } from '#lib/storage/savedSchedules.js';
	import type { SavedSchedule } from '#lib/types/index.js';
	import { computeAktsTotals } from '#lib/utils/akts.js';
	import { translateTerm } from '#lib/utils/term.js';
	import SchedulePreview from './SchedulePreview.svelte';

	let {
		open = $bindable(false),
		planner,
		saved,
		onSave
	}: {
		open?: boolean;
		planner: Planner;
		saved: SavedSchedule[];
		/** `replace` is set when the list is full */
		onSave: (name: string, replace: SavedSchedule | undefined) => void;
	} = $props();

	const uid = $props.id();

	/** "Schedule 3": the first number that isn't taken */
	const freeName = (): string => {
		const taken = new Set(saved.map(({ name }) => name));
		let number = 1;
		while (taken.has(t('planner.saved.defaultName', { number }))) number += 1;
		return t('planner.saved.defaultName', { number });
	};

	let name = $state(untrack(freeName));
	let nameless = $state(false);
	let field = $state<HTMLInputElement | null>(null);
	$effect(() => field?.select());

	// The oldest is the one least likely to be missed, so it comes first.
	const oldest = $derived([...saved].reverse());
	const full = $derived(saved.length >= MAX_SAVED_SCHEDULES);
	let replaceId = $state(untrack(() => saved.at(-1)?.id));
	const replace = $derived(full ? saved.find(({ id }) => id === replaceId) : undefined);

	const courses = $derived((planner.schedule?.sections ?? []).map(({ course }) => course));

	const submit = (event: SubmitEvent) => {
		event.preventDefault();
		nameless = !name.trim();
		if (nameless) field?.focus();
		else onSave(name.trim(), replace);
	};
</script>

<Modal bind:open size="sm" title={t('planner.saved.saveTitle')}>
	<form id={`${uid}-form`} class="flex flex-col gap-4" novalidate onsubmit={submit}>
		<div class="flex flex-col gap-2">
			<label class="text-base font-semibold" for={`${uid}-name`}>{t('planner.saved.name')}</label>
			<TextField
				bind:ref={field}
				bind:value={name}
				id={`${uid}-name`}
				maxlength={60}
				autocomplete="off"
				invalid={nameless}
				aria-describedby={nameless ? `${uid}-error` : undefined}
				oninput={() => (nameless = false)}
			/>
			{#if nameless}
				<p id={`${uid}-error`} class="text-sm text-danger" role="alert">
					{t('planner.saved.nameRequired')}
				</p>
			{/if}
		</div>

		{#if full}
			<fieldset class="flex min-w-0 flex-col" aria-describedby={`${uid}-limit`}>
				<legend class="text-base font-semibold">{t('planner.saved.full')}</legend>
				<p id={`${uid}-limit`} class="mt-0.5 mb-2 text-base font-regular text-ink-muted">
					{t('planner.saved.fullDetail', { count: MAX_SAVED_SCHEDULES })}
				</p>
				<div class="flex h-56 flex-col overflow-y-auto">
					{#each oldest as schedule (schedule.id)}
						{const chosen = $derived(schedule.id === replaceId)}
						<label
							class="menu-item relative min-h-14 shrink-0 hover:bg-canvas has-focus-visible:shadow-focus"
							data-checked={chosen ? '' : undefined}
						>
							<input
								type="radio"
								class="sr-only"
								name={`${uid}-replace`}
								value={schedule.id}
								bind:group={replaceId}
							/>
							<span class="flex min-w-0 flex-1 flex-col gap-0.5">
								<span class="truncate font-semibold">{schedule.name}</span>
								<span class="text-sm font-regular text-ink-muted">
									{t('planner.saved.savedOn', {
										term: translateTerm(schedule.term, t),
										date: dateLabel(schedule.savedAt)
									})}
								</span>
							</span>
							{#if chosen}<Check size={18} class="shrink-0" aria-hidden="true" />{/if}
						</label>
					{/each}
				</div>
			</fieldset>
			{#if replace}
				<p class="text-base font-regular text-ink-muted" role="status">
					{t('planner.saved.willDelete', { name: replace.name })}
				</p>
			{/if}
		{:else}
			<div class="max-md:hidden">
				<SchedulePreview
					schedule={planner.schedule}
					blocked={planner.blocked}
					colors={planner.colors}
				/>
			</div>
			<p class="flex justify-between gap-4 text-base">
				<span class="font-semibold">{planner.term ? translateTerm(planner.term, t) : ''}</span>
				<span class="font-regular text-ink-muted">
					{t('planner.courseCount', { count: courses.length })} ·
					{creditsLabel(computeAktsTotals(courses, {}, planner.meta))}
				</span>
			</p>
			<p class="text-base font-regular text-ink-muted">{t('planner.saved.where')}</p>
		{/if}
	</form>
	{#snippet actions()}
		<button type="button" class="btn btn-secondary max-md:hidden" onclick={() => (open = false)}>
			{t('common.cancel')}
		</button>
		<button type="submit" form={`${uid}-form`} class="btn btn-primary">
			{#if full}
				{t('planner.saved.replace')}
			{:else}
				<Bookmark size={17} aria-hidden="true" />
				{t('planner.saved.save')}
			{/if}
		</button>
	{/snippet}
</Modal>
