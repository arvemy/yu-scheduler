<script lang="ts">
	import { BookOpen, MousePointer, TriangleAlert, Undo2, WifiOff } from '@lucide/svelte';
	import { onMount, tick, type ComponentProps } from 'svelte';
	import { toast } from 'svelte-sonner';
	import Notice from '#lib/components/ui/Notice.svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import {
		ALL_ROWS,
		DAY_ROWS,
		needsEvening,
		needsWeekend,
		WEEKDAYS
	} from '#lib/planner/meetings.js';
	import type { Meeting } from '#lib/planner/meetings.js';
	import { Planner } from '#lib/planner/planner.svelte.js';
	import { pngName, savedPlan, scheduleKey } from '#lib/planner/saved.js';
	import { fromUnits } from '#lib/planner/units.js';
	import { weekClasses } from '#lib/planner/week.js';
	import { DAYS_OF_WEEK } from '#lib/scheduler/constants.js';
	import { timeToMinutes } from '#lib/scheduler/helpers.js';
	import { STORAGE_KEYS } from '#lib/storage/keys.js';
	import { buildOptionGroups } from '#lib/scheduler/selection.js';
	import {
		addSavedSchedule,
		getSavedSchedules,
		removeSavedSchedules,
		renameSavedSchedule,
		restoreSavedSchedules
	} from '#lib/storage/savedSchedules.js';
	import type { SavedSchedule } from '#lib/types/index.js';
	import { devWarn } from '#lib/utils/logger.js';
	import { pngSize, savePng } from '#lib/utils/savePng.js';
	import CoursePanel from './CoursePanel.svelte';
	import type ExportSheetType from './ExportSheet.svelte';
	import GridOptions from './GridOptions.svelte';
	import IssueNotice from './IssueNotice.svelte';
	import NoSetTime from './NoSetTime.svelte';
	import PlannerHeader from './PlannerHeader.svelte';
	import ScheduleToolbar from './ScheduleToolbar.svelte';
	import WeekGrid from './WeekGrid.svelte';

	let { onOpenAbout }: { onOpenAbout: () => void } = $props();

	const planner = new Planner();
	onMount(() => {
		void planner.start();
		return () => planner.destroy();
	});

	// Evenings and weekends show when a class needs them, or when asked for.
	let evenings = $state(false);
	let weekends = $state(false);

	const meetings = $derived(weekClasses(planner.schedule, planner.meta, i18n.locale));
	const eveningCourse = $derived(
		meetings.find(({ meeting }) => needsEvening(meeting))?.course ?? null
	);
	const weekendCourse = $derived(
		meetings.find(({ meeting }) => needsWeekend(meeting))?.course ?? null
	);

	/** The hours behind the current problem, pointed out on the week. */
	const marked = $derived.by<Meeting[]>(() => {
		const { issue } = planner;
		if (issue?.kind === 'overlap') return issue.time;
		if (issue?.kind !== 'blocked') return [];
		if (issue.only) return issue.only;
		return issue.slots.map(({ day, slot }) => {
			const [start, end] = slot.split('-').map(timeToMinutes);
			return { day, start, end, rooms: [] };
		});
	});
	const rows = $derived(
		evenings || eveningCourse || marked.some(needsEvening) ? ALL_ROWS : DAY_ROWS
	);
	const days = $derived(
		weekends || weekendCourse || marked.some(needsWeekend) ? DAYS_OF_WEEK.length : WEEKDAYS
	);

	// Saved schedules live in localStorage, so they are read again after each change.
	let saved = $state.raw(getSavedSchedules());
	const refreshSaved = () => (saved = getSavedSchedules());

	/** The saved copy of the schedule on screen, if there is one */
	const savedCopy = $derived.by(() => {
		const key = scheduleKey(planner.schedule);
		if (!key) return null;
		return (
			saved.find((item) => item.term === planner.term && scheduleKey(savedPlan(item)) === key) ??
			null
		);
	});

	let saveOpen = $state(false);
	let listOpen = $state(false);
	const openList = () => {
		refreshSaved();
		listOpen = true;
	};
	const openSave = () => {
		refreshSaved();
		listOpen = false;
		saveOpen = true;
	};

	/** Change what is stored. Returns false, and says so, when that fails. */
	const change = (action: () => void): boolean => {
		try {
			action();
			return true;
		} catch (err) {
			devWarn('Failed to change the saved schedules', err);
			toast.error(t('planner.saved.changeFailed'), {
				description: t('planner.saved.failedDetail')
			});
			return false;
		} finally {
			refreshSaved();
		}
	};
	const undoable = (undo: () => void) => ({
		duration: 8000,
		action: { label: t('planner.undo'), onClick: undo }
	});

	const save = (name: string, replace: SavedSchedule | undefined) => {
		const { result, schedule, term } = planner;
		saveOpen = false;
		if (!result || !schedule || !term) return;
		const { courses, or } = fromUnits(planner.units);
		const groups = buildOptionGroups(courses, or);
		try {
			const added = addSavedSchedule(
				{
					name,
					term,
					selectedCourses: courses,
					...(groups.length > 0 && { courseOptionGroups: groups }),
					scheduleData: { ...result, schedules: [schedule] },
					blockedHours: planner.blocked,
					activeScheduleIndex: 0
				},
				replace?.id
			);
			if (replace) {
				toast.success(t('planner.saved.done'), {
					description: t('planner.saved.doneReplaced', { name, replaced: replace.name }),
					...undoable(() =>
						change(() => {
							removeSavedSchedules([added.id]);
							restoreSavedSchedules([replace]);
						})
					)
				});
			} else {
				toast.success(t('planner.saved.done'), {
					description: t('planner.saved.doneDetail', { name })
				});
			}
		} catch (err) {
			devWarn('Failed to save the schedule', err);
			toast.error(t('planner.saved.failed'), {
				description: t('planner.saved.failedDetail'),
				duration: 8000,
				action: { label: t('planner.saved.downloadInstead'), onClick: downloadShown }
			});
		}
		refreshSaved();
	};

	const load = (item: SavedSchedule) => {
		listOpen = false;
		const undo = planner.openSaved(item);
		toast.success(t('planner.saved.loaded'), {
			description: t('planner.saved.loadedDetail', { name: item.name }),
			...undoable(undo)
		});
	};

	const remove = (items: SavedSchedule[]) => {
		if (!change(() => removeSavedSchedules(items.map(({ id }) => id)))) return;
		toast.success(t('planner.saved.deleted', { count: items.length }), {
			...(items.length === 1 && { description: items[0].name }),
			...undoable(() => change(() => restoreSavedSchedules(items)))
		});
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

<div class="flex h-dvh min-h-150 flex-col bg-surface">
	<PlannerHeader
		terms={planner.terms}
		term={planner.term}
		onChangeTerm={(term) => term !== planner.term && planner.selectTerm(term)}
		onOpenSaved={openList}
		{onOpenAbout}
	/>
	<main class="flex min-h-0 flex-1">
		<CoursePanel {planner} />
		<section
			class="relative flex min-w-0 flex-1 flex-col gap-3 px-6 pt-5 pb-4 min-[1440px]:gap-4 min-[1440px]:px-8 min-[1440px]:pt-7 min-[1440px]:pb-6"
			aria-labelledby="schedule-heading"
		>
			<ScheduleToolbar
				index={planner.index}
				total={planner.schedules.length}
				saved={savedCopy !== null}
				disabled={!planner.schedule || planner.updating}
				preparing={exported !== null}
				onStep={(by) => planner.step(by)}
				onDownload={downloadShown}
				onSave={savedCopy ? openList : openSave}
			/>

			{#if planner.status === 'error'}
				<div
					class="flex flex-1 items-center justify-center rounded-xl border border-border bg-surface"
				>
					<Notice
						layout="page"
						role="alert"
						tone="danger"
						icon={WifiOff}
						title={t('planner.unavailable.title')}
						message={t('planner.unavailable.message')}
					>
						{#snippet actions()}
							<button type="button" class="btn btn-primary" onclick={() => planner.start()}>
								<Undo2 size={17} aria-hidden="true" />
								{t('planner.unavailable.action')}
							</button>
						{/snippet}
					</Notice>
				</div>
			{:else}
				<WeekGrid
					{planner}
					{days}
					{rows}
					{marked}
					markedAs={planner.issue?.kind === 'overlap' ? 'overlap' : 'conflict'}
					onBlock={offerTip}
				>
					{#if planner.issue}
						<IssueNotice {planner} issue={planner.issue} />
					{:else if planner.failed}
						<div class="pointer-events-auto w-full max-w-130">
							<Notice
								role="alert"
								tone="danger"
								icon={TriangleAlert}
								title={t('planner.failed.title')}
								message={t('planner.failed.message')}
							>
								{#snippet actions()}
									<button type="button" class="btn btn-primary" onclick={() => planner.retry()}>
										{t('planner.failed.action')}
									</button>
								{/snippet}
							</Notice>
						</div>
					{:else if planner.status === 'ready' && planner.courses.length === 0 && !tipOpen}
						<div class="w-full max-w-100">
							<Notice
								icon={BookOpen}
								title={t('planner.start.title')}
								message={t('planner.start.message')}
							/>
						</div>
					{/if}
				</WeekGrid>
				{#if planner.untimed.length > 0}
					<NoSetTime untimed={planner.untimed} meta={planner.meta} colors={planner.colors} />
				{/if}
				<GridOptions bind:evenings bind:weekends {eveningCourse} {weekendCourse} />
			{/if}

			{#if tipOpen && !planner.issue}
				<div class="absolute bottom-4 left-6 z-40 w-100 min-[1440px]:bottom-6 min-[1440px]:left-8">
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
</div>

{#if exported && ExportSheet}
	<div class="pointer-events-none fixed top-0 left-[-20000px]" aria-hidden="true" inert>
		<div bind:this={sheet} class="w-fit"><ExportSheet {...exported} /></div>
	</div>
{/if}

<!-- Loaded when first opened, to keep them out of the first download. -->
{#if saveOpen}
	{#await import('./SaveDialog.svelte') then { default: SaveDialog }}
		<SaveDialog bind:open={saveOpen} {planner} {saved} onSave={save} />
	{/await}
{/if}
{#if listOpen}
	{#await import('./SavedDialog.svelte') then { default: SavedDialog }}
		<SavedDialog
			bind:open={listOpen}
			{planner}
			{saved}
			downloading={exported !== null}
			onLoad={load}
			onDownload={(item, meta, colors) => {
				const schedule = savedPlan(item);
				if (!schedule) return;
				void download(
					{ title: item.name, term: item.term, schedule, meta, colors },
					pngName(item.name)
				);
			}}
			onRename={(item, name) => change(() => renameSavedSchedule(item.id, name))}
			onDelete={remove}
			onSaveCurrent={planner.schedule && !planner.updating ? openSave : undefined}
		/>
	{/await}
{/if}
