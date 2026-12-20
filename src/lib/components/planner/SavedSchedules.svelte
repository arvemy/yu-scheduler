<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import { Bookmark, Calendar, Check, ChevronDown, Pencil, Trash2 } from '@lucide/svelte';
	import { tick, untrack } from 'svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { t } from '#lib/i18n/index.js';
	import type { Workspace } from '#lib/planner/workspace.svelte.js';
	import { courseMetaOf, savedColors } from '#lib/planner/saved.js';
	import { loadCatalog } from '#lib/scheduler/api.js';
	import { loadCourseColors } from '#lib/storage/courseColors.js';
	import type { CourseMeta, SavedSchedule } from '#lib/types/index.js';
	import type { CourseColor } from '#lib/utils/colors.js';
	import { translateTerm } from '#lib/utils/term.js';
	import PageLayout from './pages/PageLayout.svelte';
	import SavedCard from './SavedCard.svelte';

	let {
		open = $bindable(true),
		workspace,
		page = false,
		downloading,
		onLoad,
		onDownload,
		onSaveCurrent
	}: {
		open?: boolean;
		workspace: Workspace;
		/** Phones: the list is a page of its own, and only the rest are sheets */
		page?: boolean;
		downloading: boolean;
		onLoad: (schedule: SavedSchedule) => void;
		onDownload: (
			schedule: SavedSchedule,
			meta: Record<string, CourseMeta>,
			colors: Record<string, CourseColor>
		) => void;
		/** Left out when there is nothing new to save */
		onSaveCurrent?: () => void;
	} = $props();

	const { planner, saved } = $derived(workspace);
	const uid = $props.id();

	// Renaming and confirming take the place of the list, and lead back to it.
	type View =
		| { kind: 'list' }
		| { kind: 'options'; schedule: SavedSchedule }
		| { kind: 'rename'; schedule: SavedSchedule }
		| { kind: 'delete'; schedule: SavedSchedule }
		| { kind: 'deleteAll' };
	let view = $state.raw<View>({ kind: 'list' });

	let chosenTerm = $state(untrack(() => planner.term));
	const terms = $derived([
		...planner.terms.filter((option) => option === planner.term || hasSaved(option)),
		...new Set(saved.map((item) => item.term).filter((option) => !planner.terms.includes(option)))
	]);
	const hasSaved = (option: string) => saved.some((item) => item.term === option);
	/** Deleting the last schedule of a term can take the term out of the list. */
	const term = $derived(
		chosenTerm !== null && terms.includes(chosenTerm)
			? chosenTerm
			: (planner.term ?? saved[0]?.term ?? '')
	);
	const termName = $derived(term ? translateTerm(term, t) : '');
	const shown = $derived(saved.filter((item) => item.term === term));

	let meta = $state.raw<Record<string, CourseMeta> | null>(null);
	$effect(() => {
		const wanted = term;
		meta = null;
		void loadCatalog(wanted).then((catalog) => {
			if (wanted === term) meta = courseMetaOf(catalog);
		});
	});
	const termColors = $derived(term === planner.term ? planner.colors : loadCourseColors(term));

	const title = $derived(
		{
			list: t('planner.header.saved'),
			options: 'schedule' in view ? view.schedule.name : '',
			rename: t('planner.saved.renameTitle'),
			delete: t('planner.saved.deleteTitle'),
			deleteAll: t('planner.saved.deleteAllTitle', { count: shown.length })
		}[view.kind]
	);
	const confirming = $derived(view.kind === 'delete' || view.kind === 'deleteAll');

	let name = $state('');
	let nameless = $state(false);

	const focusSoon = async (selector: string) => {
		await tick();
		const target = document.querySelector<HTMLElement>(selector);
		target?.focus();
		if (target instanceof HTMLInputElement) target.select();
	};

	const show = (next: View) => {
		view = next;
		if (next.kind === 'rename') {
			name = next.schedule.name;
			nameless = false;
			void focusSoon(`[id="${uid}-name"]`);
		} else {
			void focusSoon(`[id="${uid}-cancel"]`);
		}
	};

	const back = () => {
		const id = 'schedule' in view ? view.schedule.id : null;
		view = { kind: 'list' };
		const menu = id !== null && saved.some((item) => item.id === id);
		void focusSoon(menu ? `[data-saved-menu="${id}"]` : `[id="${uid}-close"]`);
	};

	const setOpen = (value: boolean) => {
		if (value) return;
		if (view.kind === 'list') open = false;
		else back();
	};

	const submitName = (event: SubmitEvent) => {
		event.preventDefault();
		if (view.kind !== 'rename') return;
		nameless = !name.trim();
		if (nameless) {
			void focusSoon(`[id="${uid}-name"]`);
			return;
		}
		workspace.rename(view.schedule, name.trim());
		back();
	};

	const confirmDelete = () => {
		if (view.kind === 'delete') workspace.remove([view.schedule]);
		else workspace.remove(shown);
		back();
	};
</script>

{#snippet empty(heading: string)}
	<div class="flex flex-col items-center gap-3 py-7 text-center">
		<Bookmark size={28} class="text-primary" aria-hidden="true" />
		<p class="text-lg font-semibold">{heading}</p>
		<p class="text-base font-regular text-ink-muted">{t('planner.saved.emptyDetail')}</p>
	</div>
{/snippet}

{#snippet list()}
	{#if saved.length === 0}
		{@render empty(t('planner.saved.empty'))}
	{:else}
		{#if !page || terms.length > 1}
			<div class="flex shrink-0 items-center justify-between gap-4">
				<DropdownMenu.Root>
					<DropdownMenu.Trigger
						class={['btn btn-secondary', page && 'h-11']}
						aria-label={t('planner.header.term', { term: termName })}
					>
						<Calendar size={17} aria-hidden="true" />
						{termName}
						<ChevronDown size={15} class="text-ink-muted" aria-hidden="true" />
					</DropdownMenu.Trigger>
					<DropdownMenu.Portal>
						<DropdownMenu.Content class="menu w-64" align="start" sideOffset={8}>
							<DropdownMenu.RadioGroup bind:value={() => term, (value) => (chosenTerm = value)}>
								{#each terms as option (option)}
									<DropdownMenu.RadioItem
										value={option}
										class={['menu-item', page && 'menu-item-touch']}
									>
										{#snippet children({ checked })}
											<span class="flex-1">{translateTerm(option, t)}</span>
											{#if checked}<Check size={18} aria-hidden="true" />{/if}
										{/snippet}
									</DropdownMenu.RadioItem>
								{/each}
							</DropdownMenu.RadioGroup>
						</DropdownMenu.Content>
					</DropdownMenu.Portal>
				</DropdownMenu.Root>
				<p class="text-base font-regular text-ink-muted" role="status">
					{t('planner.saved.count', { count: shown.length })}
				</p>
			</div>
		{/if}
		{#if shown.length === 0}
			{@render empty(t('planner.saved.emptyTerm', { term: termName }))}
		{:else}
			<ul class={['grid', page ? 'gap-3' : 'grid-cols-2 gap-4']}>
				{#each shown as schedule (schedule.id)}
					{const colors = $derived(savedColors(schedule, termColors))}
					<SavedCard
						saved={schedule}
						{meta}
						{colors}
						current={workspace.isOnScreen(schedule)}
						offered={planner.terms.includes(schedule.term)}
						{downloading}
						touch={page}
						onOptions={page ? () => show({ kind: 'options', schedule }) : undefined}
						onLoad={() => onLoad(schedule)}
						onDownload={() => meta && onDownload(schedule, meta, colors)}
						onRename={() => show({ kind: 'rename', schedule })}
						onDelete={() => show({ kind: 'delete', schedule })}
					/>
				{/each}
			</ul>
		{/if}
	{/if}
{/snippet}

{#snippet deleteAll()}
	<button
		type="button"
		class={['btn btn-quiet-danger', page ? 'btn-lg' : 'mr-auto']}
		onclick={() => show({ kind: 'deleteAll' })}
	>
		<Trash2 size={17} aria-hidden="true" />
		{t('planner.saved.deleteAll')}
	</button>
{/snippet}

{#snippet saveCurrent()}
	<button
		type="button"
		class={['btn btn-primary', page && 'btn-lg self-center']}
		onclick={onSaveCurrent}
	>
		<Bookmark size={17} aria-hidden="true" />
		{t('planner.saved.saveCurrent')}
	</button>
{/snippet}

{#if page}
	<PageLayout
		title={t('planner.header.saved')}
		count={saved.length}
		tone="canvas"
		onBack={() => (open = false)}
	>
		<div class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto px-4 pt-1 pb-5">
			{@render list()}
			{#if shown.length > 1}{@render deleteAll()}{/if}
			{#if saved.length === 0 && onSaveCurrent}{@render saveCurrent()}{/if}
		</div>
	</PageLayout>
{/if}

<Modal
	bind:open={() => (page ? view.kind !== 'list' : open), setOpen}
	{title}
	size={view.kind === 'list' && saved.length > 0 ? 'lg' : 'sm'}
	role={confirming ? 'alertdialog' : 'dialog'}
>
	{#if view.kind === 'options'}
		{const { schedule } = $derived(view)}
		<div class="flex flex-col gap-0.5">
			<button
				type="button"
				class="menu-item menu-item-touch focus-visible:shadow-focus"
				onclick={() => show({ kind: 'rename', schedule })}
			>
				<Pencil size={17} aria-hidden="true" />
				{t('planner.saved.rename')}
			</button>
			<button
				type="button"
				class="menu-item menu-item-touch menu-item-danger focus-visible:shadow-focus"
				onclick={() => show({ kind: 'delete', schedule })}
			>
				<Trash2 size={17} aria-hidden="true" />
				{t('common.delete')}
			</button>
		</div>
	{:else if view.kind === 'rename'}
		<form id={`${uid}-form`} class="flex flex-col gap-2" novalidate onsubmit={submitName}>
			<label class="text-base font-semibold" for={`${uid}-name`}>{t('planner.saved.name')}</label>
			<TextField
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
		</form>
	{:else if confirming}
		<p id={`${uid}-message`} class="text-md font-regular wrap-anywhere text-ink-muted">
			{view.kind === 'delete'
				? t('planner.saved.deleteMessage', { name: view.schedule.name })
				: t('planner.saved.deleteAllMessage', { term: termName })}
		</p>
	{:else if !page}
		{@render list()}
	{/if}

	{#snippet actions()}
		{#if view.kind === 'list'}
			{#if shown.length > 0}{@render deleteAll()}{/if}
			<button
				type="button"
				id={`${uid}-close`}
				class="btn btn-secondary"
				onclick={() => (open = false)}
			>
				{t('common.close')}
			</button>
			{#if saved.length === 0 && onSaveCurrent}{@render saveCurrent()}{/if}
		{:else}
			<button
				type="button"
				id={`${uid}-cancel`}
				class="btn btn-secondary"
				aria-describedby={confirming ? `${uid}-message` : undefined}
				onclick={back}
			>
				{t('common.cancel')}
			</button>
			{#if view.kind === 'rename'}
				<button type="submit" form={`${uid}-form`} class="btn btn-primary">
					{t('planner.saved.saveChanges')}
				</button>
			{:else if confirming}
				<button type="button" class="btn btn-danger" onclick={confirmDelete}>
					{view.kind === 'delete'
						? t('planner.saved.deleteAction')
						: t('planner.saved.deleteCount', { count: shown.length })}
				</button>
			{/if}
		{/if}
	{/snippet}
</Modal>
