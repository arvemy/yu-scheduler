<script lang="ts">
	import type { CourseLink } from '#lib/planner/courseLink.js';
	import { Command, Popover } from 'bits-ui';
	import { Check, ChevronDown } from '@lucide/svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import OptionList from '#lib/components/ui/OptionList.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { t } from '#lib/i18n/index.js';
	import { meetingsLabel, sectionLabel } from '#lib/planner/labels.js';
	import { formatSection, type Section } from '#lib/planner/meetings.js';
	import { normalizeForSearch } from '#lib/utils/search.js';
	import CourseSource from './CourseSource.svelte';

	let {
		course,
		sections,
		choice,
		source,
		touch = false,
		onChoose
	}: {
		course: string;
		sections: Section[];
		/** `null` lets the planner use any section */
		choice: string | null;
		source?: CourseLink | null;
		/** Choose from a sheet, with larger targets */
		touch?: boolean;
		onChoose: (section: string | null) => void;
	} = $props();

	const SEARCH_FROM = 9;
	/** Stands for `null`, as a list needs a value for each option */
	const ANY = 'any';

	const trigger = $derived([
		'flex min-w-16 shrink-0 cursor-pointer items-center justify-between gap-1.5 rounded-sm border border-border bg-surface px-2 text-sm font-medium hover:border-control',
		'focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none',
		'data-[state=open]:border-primary data-[state=open]:ring-3 data-[state=open]:ring-primary-ring',
		touch ? 'h-touch' : 'h-8'
	]);

	let open = $state(false);
	let query = $state('');

	const label = $derived(choice ? formatSection(choice) : t('planner.list.any'));
	const name = $derived(
		t('planner.list.chooseSection', {
			course,
			section: choice ? sectionLabel(choice) : t('planner.list.anySection')
		})
	);
	const options = $derived.by(() => {
		const needle = normalizeForSearch(query);
		return sections
			.map((section) => ({
				id: section.id,
				label: sectionLabel(section.id),
				detail: meetingsLabel(section.meetings),
				days: section.meetings.map(({ day }) => t(`timetable.days.${day}`)).join(' ')
			}))
			.filter((option) =>
				normalizeForSearch(`${option.label} ${option.detail} ${option.days}`).includes(needle)
			);
	});

	const choose = (section: string | null) => {
		open = false;
		if (section !== choice) onChoose(section);
	};
</script>

{#snippet item(value: string | null, title: string, detail: string)}
	<Command.Item
		value={value ?? 'any'}
		class="menu-item min-h-14"
		data-checked={value === choice ? '' : undefined}
		onSelect={() => choose(value)}
	>
		<span class="flex min-w-0 flex-1 flex-col gap-0.5">
			<span class="font-semibold">{title}</span>
			<span class="text-sm font-regular text-ink-muted">{detail}</span>
		</span>
		{#if value === choice}<Check size={18} class="shrink-0" aria-hidden="true" />{/if}
	</Command.Item>
{/snippet}

{#snippet value()}
	{label}
	<ChevronDown size={14} class="text-ink-muted" aria-hidden="true" />
{/snippet}

{#if touch}
	<button
		type="button"
		class={trigger}
		aria-label={name}
		aria-haspopup="dialog"
		onclick={() => (open = true)}
	>
		{@render value()}
	</button>
	<Modal bind:open size="sm" title={t('planner.list.sectionsTitle', { course })}>
		<OptionList
			label={t('planner.list.sectionsTitle', { course })}
			value={choice ?? ANY}
			options={[
				{
					value: ANY,
					label: t('planner.list.anySection'),
					detail: t('planner.list.anySectionDetail')
				},
				...options.map(({ id, label, detail }) => ({ value: id, label, detail }))
			]}
			onChange={(value) => onChoose(value === ANY ? null : value)}
		/>
		<CourseSource {source} />
		{#snippet actions()}
			<button type="button" class="btn btn-primary" onclick={() => (open = false)}>
				{t('planner.groups.done')}
			</button>
		{/snippet}
	</Modal>
{:else}
	<Popover.Root bind:open onOpenChangeComplete={(isOpen) => !isOpen && (query = '')}>
		<Popover.Trigger class={trigger} aria-label={name}>{@render value()}</Popover.Trigger>
		<Popover.Portal>
			<Popover.Content
				class="menu flex max-h-[min(30rem,var(--bits-popover-content-available-height))] w-86 flex-col"
				align="start"
				sideOffset={8}
				collisionPadding={16}
				aria-label={t('planner.list.sections', { course, count: sections.length })}
			>
				<Command.Root shouldFilter={false} class="contents">
					<p class="menu-heading shrink-0">
						{t('planner.list.sections', { course, count: sections.length })}
					</p>
					<!-- Always rendered, as the list takes its keyboard control from it. -->
					<div class={sections.length >= SEARCH_FROM ? 'shrink-0 p-1 pt-0' : 'sr-only'}>
						<Command.Input bind:value={query}>
							{#snippet child({ props })}
								<TextField
									{...props}
									type="search"
									bind:value={query}
									readonly={sections.length < SEARCH_FROM}
									placeholder={t('planner.list.searchSections')}
									aria-label={t('planner.list.searchSections')}
								/>
							{/snippet}
						</Command.Input>
					</div>
					<Command.List class="min-h-0 overflow-y-auto" aria-label={course}>
						<Command.Viewport>
							{#if !query.trim()}
								{@render item(
									null,
									t('planner.list.anySection'),
									t('planner.list.anySectionDetail')
								)}
							{/if}
							{#each options as option (option.id)}
								{@render item(option.id, option.label, option.detail)}
							{:else}
								<p class="px-3 py-4 text-base text-ink-muted" role="status">
									{t('planner.list.noSections')}
								</p>
							{/each}
						</Command.Viewport>
					</Command.List>
				</Command.Root>
				{#if source}
					<div class="mt-1 shrink-0 border-t border-border pt-1"><CourseSource {source} /></div>
				{/if}
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
{/if}
