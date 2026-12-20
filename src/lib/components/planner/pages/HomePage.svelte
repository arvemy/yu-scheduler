<script lang="ts">
	import {
		Bookmark,
		Check,
		ChevronDown,
		ChevronLeft,
		ChevronRight,
		Download,
		LoaderCircle,
		Menu
	} from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import { slotsOf } from '#lib/planner/meetings.js';
	import type { WeekClass } from '#lib/planner/week.js';
	import type { Workspace } from '#lib/planner/workspace.svelte.js';
	import LogoMark from '../LogoMark.svelte';
	import NoSetTime from '../NoSetTime.svelte';
	import SavedIcon from '../SavedIcon.svelte';
	import UnavailableNotice from '../UnavailableNotice.svelte';
	import WeekGrid from '../WeekGrid.svelte';
	import WeekMessage from '../WeekMessage.svelte';
	import ClassSheet from './ClassSheet.svelte';
	import DayTabs from './DayTabs.svelte';
	import SettingsSheet from './SettingsSheet.svelte';
	import TermSheet from './TermSheet.svelte';
	import WeekActions from './WeekActions.svelte';

	let {
		workspace,
		day = $bindable(),
		preparing,
		onDownload,
		onSave,
		onOpenAbout,
		onOpenPage
	}: {
		workspace: Workspace;
		/** The day on screen: 0 is Monday */
		day: number;
		/** An image is being made */
		preparing: boolean;
		onDownload: () => void;
		onSave: () => void;
		onOpenAbout: () => void;
		onOpenPage: (view: 'courses' | 'block' | 'saved') => void;
	} = $props();

	const { planner } = $derived(workspace);
	const total = $derived(planner.schedules.length);
	const disabled = $derived(!planner.schedule || planner.updating);
	const saved = $derived(workspace.savedCopy !== null);

	let sheet = $state<'term' | 'settings' | 'class' | null>(null);
	let shown = $state.raw<WeekClass | null>(null);
	const opened = (name: typeof sheet) => ({
		get: () => sheet === name,
		set: (open: boolean) => {
			if (open) sheet = name;
			else if (sheet === name) sheet = null;
		}
	});
	const [term, settings, details] = [opened('term'), opened('settings'), opened('class')];
</script>

<div class="flex h-dvh flex-col bg-surface">
	<header class="flex h-14 shrink-0 items-center justify-between border-b border-border pr-2 pl-5">
		<h1 class="sr-only">{t('app.title')}</h1>
		<button
			type="button"
			class="flex h-touch cursor-pointer items-center gap-3 rounded-md text-[1rem] font-[630] tracking-snug focus-visible:shadow-focus focus-visible:outline-none"
			disabled={planner.terms.length === 0}
			aria-label={t('planner.header.term', {
				term: workspace.termName || t('planner.header.chooseTerm')
			})}
			aria-haspopup="dialog"
			onclick={() => (sheet = 'term')}
		>
			<LogoMark size={28} />
			{workspace.termName || t('planner.header.chooseTerm')}
			<ChevronDown size={15} class="text-ink-muted" aria-hidden="true" />
		</button>
		<div class="flex">
			<button
				type="button"
				class="icon-btn icon-btn-touch hover:bg-canvas"
				aria-label={t('planner.header.saved')}
				onclick={() => onOpenPage('saved')}
			>
				<SavedIcon size={20} />
			</button>
			<button
				type="button"
				class="icon-btn icon-btn-touch hover:bg-canvas"
				aria-label={t('planner.settings.title')}
				aria-haspopup="dialog"
				onclick={() => (sheet = 'settings')}
			>
				<Menu size={20} aria-hidden="true" />
			</button>
		</div>
	</header>

	<main class="flex min-h-0 flex-1 flex-col">
		<div class="flex h-16 shrink-0 items-center justify-between px-4">
			<div class="flex items-center gap-2">
				<button
					type="button"
					class="icon-btn icon-btn-touch icon-btn-outline"
					aria-label={t('planner.toolbar.previous')}
					disabled={total < 2}
					onclick={() => planner.step(-1)}
				>
					<ChevronLeft size={20} aria-hidden="true" />
				</button>
				<p
					class="min-w-23 text-center text-[1rem] font-[630] tracking-snug whitespace-nowrap tabular-nums"
					role="status"
				>
					{total > 0
						? `${planner.index + 1} ${t('planner.toolbar.of')} ${total}`
						: t('planner.toolbar.none')}
				</p>
				<button
					type="button"
					class="icon-btn icon-btn-touch icon-btn-outline"
					aria-label={t('planner.toolbar.next')}
					disabled={total < 2}
					onclick={() => planner.step(1)}
				>
					<ChevronRight size={20} aria-hidden="true" />
				</button>
			</div>
			<div class="flex items-center gap-2">
				<button
					type="button"
					class="icon-btn icon-btn-touch icon-btn-outline"
					aria-label={t(preparing ? 'planner.toolbar.preparing' : 'planner.toolbar.download')}
					disabled={disabled || preparing}
					onclick={onDownload}
				>
					{#if preparing}
						<LoaderCircle size={20} class="animate-spin" aria-hidden="true" />
					{:else}
						<Download size={20} aria-hidden="true" />
					{/if}
				</button>
				<button
					type="button"
					class={['icon-btn icon-btn-touch', saved ? 'icon-btn-outline' : 'icon-btn-primary']}
					aria-label={t(saved ? 'planner.toolbar.saved' : 'planner.toolbar.save')}
					{disabled}
					onclick={() => (saved ? onOpenPage('saved') : onSave())}
				>
					{#if saved}
						<Check size={20} aria-hidden="true" />
					{:else}
						<Bookmark size={20} aria-hidden="true" />
					{/if}
				</button>
			</div>
		</div>

		<DayTabs bind:day days={workspace.days} classes={workspace.classes} colors={planner.colors} />

		{#if planner.status === 'error'}
			<div class="flex min-h-0 flex-1 overflow-y-auto border-t border-border">
				<UnavailableNotice onReload={() => planner.start()} />
			</div>
		{:else}
			<WeekGrid
				{planner}
				classes={workspace.classes}
				mode="view"
				from={day}
				days={1}
				rows={workspace.rows}
				marked={workspace.marked}
				markedAs={planner.issue?.kind === 'overlap' ? 'overlap' : 'conflict'}
				onOpenClass={(item) => {
					shown = item;
					sheet = 'class';
				}}
			>
				<WeekMessage {planner} start={t('planner.start.messageShort')} />
			</WeekGrid>
			{#if planner.untimed.length > 0}
				<div class="shrink-0 border-t border-border px-4 py-3">
					<NoSetTime
						stacked
						untimed={planner.untimed}
						meta={planner.meta}
						colors={planner.colors}
					/>
				</div>
			{/if}
		{/if}
	</main>

	<WeekActions
		count={planner.courses.length}
		disabled={planner.status !== 'ready'}
		onBlock={() => onOpenPage('block')}
		onCourses={() => onOpenPage('courses')}
	/>
</div>

<TermSheet
	bind:open={term.get, term.set}
	terms={planner.terms}
	term={planner.term}
	onChange={(value) => planner.selectTerm(value)}
/>
<SettingsSheet bind:open={settings.get, settings.set} {workspace} {onOpenAbout} />
{#if shown}
	{const item = $derived(shown)}
	<ClassSheet
		bind:open={details.get, details.set}
		{item}
		onBlock={() => planner.setBlocked(slotsOf(item.meeting), true)}
	/>
{/if}
