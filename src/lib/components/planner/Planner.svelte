<script lang="ts">
	import { MousePointer } from '@lucide/svelte';
	import { onMount, tick, type ComponentProps } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { toast } from 'svelte-sonner';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Notice from '#lib/components/ui/Notice.svelte';
	import { t } from '#lib/i18n/index.js';
	import { Planner } from '#lib/planner/planner.svelte.js';
	import { pngName, savedPlan } from '#lib/planner/saved.js';
	import { Workspace } from '#lib/planner/workspace.svelte.js';
	import { STORAGE_KEYS } from '#lib/storage/keys.js';
	import { BREAKPOINTS } from '#lib/utils/breakpoints.js';
	import { devWarn } from '#lib/utils/logger.js';
	import { pngSize, savePng } from '#lib/utils/savePng.js';
	import CoursePanel from './CoursePanel.svelte';
	import type ExportSheetType from './ExportSheet.svelte';
	import GridOptions from './GridOptions.svelte';
	import NoSetTime from './NoSetTime.svelte';
	import AddCoursesPage from './pages/AddCoursesPage.svelte';
	import BlockPage from './pages/BlockPage.svelte';
	import CoursesPage from './pages/CoursesPage.svelte';
	import HomePage from './pages/HomePage.svelte';
	import ProgramPage from './pages/ProgramPage.svelte';
	import WeekActions from './pages/WeekActions.svelte';
	import PlannerHeader from './PlannerHeader.svelte';
	import SavedSchedules from './SavedSchedules.svelte';
	import ScheduleToolbar from './ScheduleToolbar.svelte';
	import UnavailableNotice from './UnavailableNotice.svelte';
	import WeekGrid from './WeekGrid.svelte';
	import WeekMessage from './WeekMessage.svelte';

	let { onOpenAbout }: { onOpenAbout: () => void } = $props();

	const planner = new Planner();
	const workspace = new Workspace(planner);
	onMount(() => {
		void planner.start();
		return () => planner.destroy();
	});

	// Phones show a day at a time. Below the desktop size, the courses and the hours
	// to block have pages of their own.
	const tablet = new MediaQuery(`min-width: ${BREAKPOINTS.md}px`);
	const desktop = new MediaQuery(`min-width: ${BREAKPOINTS.lg}px`);

	// A page is a history entry, so that the back button and gesture close it.
	const view = $derived(desktop.current ? undefined : page.state.view);
	const openPage = (name: NonNullable<typeof page.state.view>, query?: string) =>
		void goto(resolve('/'), { shallow: true, state: { view: name, query } });
	const closePage = () => {
		if (page.state.view) history.back();
	};

	/** The day on screen on a phone: 0 is Monday */
	let chosenDay = $state(0);
	const day = {
		get: () => Math.min(chosenDay, workspace.days - 1),
		set: (value: number) => (chosenDay = value)
	};

	let saveOpen = $state(false);
	let listOpen = $state(false);
	const openList = () => {
		workspace.refreshSaved();
		listOpen = true;
	};
	const openSave = () => {
		workspace.refreshSaved();
		listOpen = false;
		if (view === 'saved') closePage();
		saveOpen = true;
	};

	// The image is drawn from a sheet that is only mounted meanwhile.
	let exported = $state.raw<ComponentProps<typeof ExportSheetType> | null>(null);
	let sheet = $state<HTMLElement | null>(null);
	let ExportSheet = $state.raw<typeof ExportSheetType | null>(null);
	const download = async (content: ComponentProps<typeof ExportSheetType>, file: string) => {
		if (exported) return;
		exported = content;
		let id: string | number | undefined;
		try {
			ExportSheet = (await import('./ExportSheet.svelte')).default;
			await tick();
			if (!sheet) return;
			const description = t('planner.toolbar.imageDetail', { file, ...pngSize(sheet) });
			id = toast.loading(t('planner.toolbar.preparingImage'), { description });
			await savePng(sheet, file);
			toast.success(t('planner.toolbar.downloaded'), { id, description });
		} catch (err) {
			devWarn('Failed to download the schedule', err);
			toast.error(t('planner.toolbar.downloadFailed'), {
				id,
				description: t('planner.toolbar.downloadFailedDetail'),
				action: {
					label: t('planner.toolbar.retry'),
					onClick: () => void download(content, file)
				}
			});
		} finally {
			exported = null;
		}
	};
	const downloadShown = () => {
		const { schedule, term, meta, colors } = planner;
		if (!schedule || !term) return;
		const { savedCopy } = workspace;
		void download(
			{ title: savedCopy?.name ?? t('planner.toolbar.title'), term, schedule, meta, colors },
			savedCopy ? pngName(savedCopy.name) : `schedule-${planner.index + 1}.png`
		);
	};

	// Shown once, the first time some time is blocked.
	let tipOpen = $state(false);
	const offerTip = () => {
		try {
			if (localStorage.getItem(STORAGE_KEYS.BLOCK_TIP_DISMISSED) !== 'true') tipOpen = true;
		} catch {
			// Without storage it would come back every time, so leave it out.
		}
	};
	const dismissTip = () => {
		tipOpen = false;
		try {
			localStorage.setItem(STORAGE_KEYS.BLOCK_TIP_DISMISSED, 'true');
		} catch {
			// ignore
		}
	};
</script>

{#snippet savedSchedules(asPage: boolean, get: () => boolean, close: () => void)}
	<SavedSchedules
		bind:open={get, (open) => !open && close()}
		{workspace}
		page={asPage}
		downloading={exported !== null}
		onLoad={(item) => {
			close();
			workspace.load(item);
		}}
		onDownload={(item, meta, colors) => {
			const schedule = savedPlan(item);
			if (!schedule) return;
			void download(
				{ title: item.name, term: item.term, schedule, meta, colors },
				pngName(item.name)
			);
		}}
		onSaveCurrent={planner.schedule && !planner.updating ? openSave : undefined}
	/>
{/snippet}

{#if view === 'courses'}
	<CoursesPage
		{workspace}
		onBack={closePage}
		onOpenPrograms={() => openPage('program')}
		onSearch={(query) => openPage('add', query)}
	/>
{:else if view === 'add'}
	<AddCoursesPage {workspace} start={page.state.query} onBack={closePage} />
{:else if view === 'program'}
	<ProgramPage {planner} onBack={closePage} />
{:else if view === 'block'}
	<!-- It starts from the hours that are blocked, so it starts over when they load. -->
	{#key planner.status}
		<BlockPage {workspace} bind:day={day.get, day.set} week={tablet.current} onBack={closePage} />
	{/key}
{:else if view === 'saved' && !tablet.current}
	{@render savedSchedules(true, () => true, closePage)}
{:else if !tablet.current}
	<HomePage
		{workspace}
		bind:day={day.get, day.set}
		preparing={exported !== null}
		onDownload={downloadShown}
		onSave={openSave}
		{onOpenAbout}
		onOpenPage={(name) => {
			if (name === 'saved') workspace.refreshSaved();
			openPage(name);
		}}
	/>
{:else}
	<div class="flex h-dvh min-h-150 flex-col bg-surface">
		<PlannerHeader
			terms={planner.terms}
			term={planner.term}
			onChangeTerm={(term) => term !== planner.term && planner.selectTerm(term)}
			onOpenSaved={openList}
			{onOpenAbout}
		/>
		<main class="flex min-h-0 flex-1">
			{#if desktop.current}<CoursePanel {workspace} />{/if}
			<section
				class="relative flex min-w-0 flex-1 flex-col gap-3 px-6 pt-5 pb-4 max-lg:pb-3 min-[1440px]:gap-4 min-[1440px]:px-8 min-[1440px]:pt-7 min-[1440px]:pb-6"
				aria-labelledby="schedule-heading"
			>
				<ScheduleToolbar
					index={planner.index}
					total={planner.schedules.length}
					saved={workspace.savedCopy !== null}
					disabled={!planner.schedule || planner.updating}
					preparing={exported !== null}
					onStep={(by) => planner.step(by)}
					onDownload={downloadShown}
					onSave={workspace.savedCopy ? openList : openSave}
				/>

				{#if planner.status === 'error'}
					<div class="flex flex-1 rounded-xl border border-border bg-surface">
						<UnavailableNotice onReload={() => planner.start()} />
					</div>
				{:else}
					<WeekGrid
						{planner}
						classes={workspace.classes}
						days={workspace.days}
						rows={workspace.rows}
						dense={!desktop.current}
						marked={workspace.marked}
						markedAs={planner.issue?.kind === 'overlap' ? 'overlap' : 'conflict'}
						onBlock={(slots, blocked) => {
							planner.setBlocked(slots, blocked);
							if (blocked) offerTip();
						}}
					>
						<WeekMessage
							{planner}
							start={tipOpen
								? undefined
								: t(desktop.current ? 'planner.start.message' : 'planner.start.messageShort')}
						/>
					</WeekGrid>
					{#if planner.untimed.length > 0}
						<NoSetTime untimed={planner.untimed} meta={planner.meta} colors={planner.colors} />
					{/if}
					<GridOptions
						bind:evenings={workspace.evenings}
						bind:weekends={workspace.weekends}
						eveningCourse={workspace.eveningCourse}
						weekendCourse={workspace.weekendCourse}
					/>
				{/if}

				{#if tipOpen && !planner.issue}
					<div
						class="absolute bottom-4 left-6 z-40 w-100 min-[1440px]:bottom-6 min-[1440px]:left-8"
					>
						<Notice
							role="status"
							icon={MousePointer}
							title={t('planner.tip.title')}
							message={t('planner.tip.message')}
							onDismiss={dismissTip}
						>
							{#snippet actions()}
								<button type="button" class="btn btn-primary" onclick={dismissTip}>
									{t('planner.tip.action')}
								</button>
							{/snippet}
						</Notice>
					</div>
				{/if}
			</section>
		</main>
		{#if !desktop.current}
			<WeekActions
				count={planner.courses.length}
				disabled={planner.status !== 'ready'}
				onBlock={() => openPage('block')}
				onCourses={() => openPage('courses')}
			/>
		{/if}
	</div>
{/if}

{#if exported && ExportSheet}
	<div class="pointer-events-none fixed top-0 left-[-20000px]" aria-hidden="true" inert>
		<div bind:this={sheet} class="w-fit"><ExportSheet {...exported} /></div>
	</div>
{/if}

{#if listOpen}{@render savedSchedules(
		false,
		() => listOpen,
		() => (listOpen = false)
	)}{/if}
<!-- Loaded when first opened, to keep it out of the first download. -->
{#if saveOpen}
	{#await import('./SaveDialog.svelte') then { default: SaveDialog }}
		<SaveDialog
			bind:open={saveOpen}
			{planner}
			saved={workspace.saved}
			onSave={(name, replace) => {
				saveOpen = false;
				workspace.save(name, replace, downloadShown);
			}}
		/>
	{/await}
{/if}
