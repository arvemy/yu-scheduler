<script lang="ts">
	import { BookOpen, MousePointer, TriangleAlert, Undo2, WifiOff } from '@lucide/svelte';
	import { onMount, tick } from 'svelte';
	import { toast } from 'svelte-sonner';
	import Notice from '#lib/components/ui/Notice.svelte';
	import { t } from '#lib/i18n/index.js';
	import {
		ALL_ROWS,
		DAY_ROWS,
		needsEvening,
		needsWeekend,
		WEEKDAYS
	} from '#lib/planner/meetings.js';
	import type { Meeting } from '#lib/planner/meetings.js';
	import { Planner, scheduleKey } from '#lib/planner/planner.svelte.js';
	import { fromUnits } from '#lib/planner/units.js';
	import { DAYS_OF_WEEK, TIME_SLOTS } from '#lib/scheduler/constants.js';
	import { timeToMinutes } from '#lib/scheduler/helpers.js';
	import { STORAGE_KEYS } from '#lib/storage/keys.js';
	import { getSavedSchedules } from '#lib/storage/savedSchedules.js';
	import { downloadScheduleAsImage } from '#lib/utils/downloadSchedule.js';
	import { translateTerm } from '#lib/utils/term.js';
	import CoursePanel from './CoursePanel.svelte';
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

	const meetings = $derived(
		(planner.schedule?.sections ?? []).flatMap(({ course, section }) =>
			(planner.sections[course]?.find(({ id }) => id === section)?.meetings ?? []).map(
				(meeting) => ({ course, meeting })
			)
		)
	);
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

	let savedVersion = $state(0);
	const savedKeys = $derived.by(() => {
		void savedVersion; // Saved schedules live in localStorage, so read them again on change.
		return new Set(
			getSavedSchedules().map(
				({ term, scheduleData }) => `${term}|${scheduleKey(scheduleData.schedules[0])}`
			)
		);
	});
	const isSaved = $derived(
		planner.schedule !== null && savedKeys.has(`${planner.term}|${scheduleKey(planner.schedule)}`)
	);

	let saveOpen = $state(false);
	let listOpen = $state(false);

	// The image is still drawn by the previous timetable, mounted only meanwhile.
	let preparing = $state(false);
	let capture = $state<HTMLElement | null>(null);
	const download = async () => {
		if (preparing) return;
		preparing = true;
		try {
			const { default: Timetable } = await import('#lib/components/Timetable.svelte');
			CaptureTimetable = Timetable;
			await tick();
			if (!capture) return;
			const done = await downloadScheduleAsImage(
				capture,
				null,
				planner.index,
				() => toast.error(t('errors.failedToDownload')),
				{
					footer: {
						term: planner.term ? translateTerm(planner.term, t) : null,
						locale: t('locale.code'),
						labels: { termLabel: t('savedSchedules.term') }
					}
				}
			);
			if (done) toast.success(t('planner.toolbar.downloaded'));
		} catch {
			toast.error(t('errors.failedToDownload'));
		} finally {
			preparing = false;
		}
	};
	let CaptureTimetable = $state.raw<
		typeof import('#lib/components/Timetable.svelte').default | null
	>(null);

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
		onOpenSaved={() => (listOpen = true)}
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
				saved={isSaved}
				disabled={!planner.schedule || planner.updating}
				{preparing}
				onStep={(by) => planner.step(by)}
				onDownload={download}
				onSave={() => (isSaved ? (listOpen = true) : (saveOpen = true))}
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
				{#if planner.untimed.length > 0}<NoSetTime {planner} />{/if}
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

{#if preparing && CaptureTimetable}
	<div
		class="pointer-events-none fixed top-0 left-[-20000px] w-[1200px] bg-surface"
		bind:this={capture}
		aria-hidden="true"
		inert
	>
		<CaptureTimetable
			schedule={planner.schedule}
			timeSlots={TIME_SLOTS}
			daysOfWeek={DAYS_OF_WEEK}
			blockedHours={[]}
			downloadMode
		/>
	</div>
{/if}

<!-- Loaded when first opened, to keep them out of the first download. -->
{#if saveOpen && planner.result}
	{#await import('#lib/components/SaveScheduleDialog.svelte') then { default: SaveScheduleDialog }}
		<SaveScheduleDialog
			open={saveOpen}
			onClose={() => (saveOpen = false)}
			onSaved={({ name }) => {
				savedVersion += 1;
				toast.success(t('savedSchedules.scheduleWasSaved', { name }));
			}}
			term={planner.term ?? ''}
			selectedCourses={planner.courses}
			scheduleData={planner.result}
			blockedHours={planner.blocked}
			activeScheduleIndex={planner.index}
			orConnections={fromUnits(planner.units).or}
		/>
	{/await}
{/if}
{#if listOpen}
	{#await import('#lib/components/SavedSchedulesDialog.svelte') then { default: SavedSchedulesDialog }}
		<SavedSchedulesDialog
			open={listOpen}
			onClose={() => {
				listOpen = false;
				savedVersion += 1;
			}}
			onLoadSchedule={(saved) => {
				planner.openSaved(saved);
				toast.success(t('savedSchedules.scheduleWasLoaded', { name: saved.name }));
			}}
			currentTerm={planner.term}
		/>
	{/await}
{/if}
