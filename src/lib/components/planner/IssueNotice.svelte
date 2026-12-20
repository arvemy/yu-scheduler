<script lang="ts">
	import { Ban, SquaresIntersect, TriangleAlert } from '@lucide/svelte';
	import Notice from '#lib/components/ui/Notice.svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import type { Issue } from '#lib/planner/diagnose.js';
	import { listLabel, meetingsSentence } from '#lib/planner/labels.js';
	import { formatSection } from '#lib/planner/meetings.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { courseTitle } from '#lib/planner/titles.js';

	let { planner, issue }: { planner: Planner; issue: Issue } = $props();

	/** More sections than this are counted instead of listed */
	const MAX_LISTED = 6;

	const name = (course: string) => courseTitle(planner.meta[course], i18n.locale) || course;
	const remove = (course: string) => ({
		label: t('planner.issue.remove', { course }),
		run: () => planner.removeCourse(course)
	});

	const view = $derived.by(() => {
		switch (issue.kind) {
			case 'course-gone':
				return {
					icon: TriangleAlert,
					tone: 'warning' as const,
					title: t('planner.issue.courseTitle', { course: issue.course }),
					message: t('planner.issue.courseMessage'),
					actions: [remove(issue.course)]
				};
			case 'section-gone': {
				const { course, available } = issue;
				const message =
					available.length === 1
						? 'sectionOne'
						: available.length > MAX_LISTED
							? 'sectionCount'
							: 'sectionMany';
				return {
					icon: TriangleAlert,
					tone: 'warning' as const,
					title: t('planner.issue.sectionTitle', { section: formatSection(issue.section) }),
					message: t(`planner.issue.${message}`, {
						course,
						count: available.length,
						sections: listLabel(available.map(formatSection))
					}),
					actions: [
						{
							label: t('planner.issue.anySection'),
							run: () => planner.chooseSection(course, null)
						},
						remove(course)
					]
				};
			}
			case 'blocked': {
				const { course, slots, only } = issue;
				return {
					icon: Ban,
					tone: 'danger' as const,
					title: t('planner.issue.blockedTitle'),
					message: only
						? t('planner.issue.blockedOnly', {
								name: name(course),
								course,
								times: meetingsSentence(only)
							})
						: t('planner.issue.blockedEvery', { name: name(course), course }),
					actions: [
						{ label: t('planner.issue.unblock'), run: () => planner.setBlocked(slots, false) },
						remove(course)
					]
				};
			}
			case 'overlap': {
				const [first, second] = issue.courses;
				const reason = issue.dueToBlocked
					? t('planner.issue.overlapBlocked')
					: issue.exact
						? t('planner.issue.overlapOnly', { times: meetingsSentence(issue.time) })
						: t('planner.issue.overlapEvery', { first: name(first), second: name(second) });
				return {
					icon: SquaresIntersect,
					tone: 'danger' as const,
					title: t('planner.issue.overlapTitle', { first, second }),
					message: `${reason} ${t(`planner.issue.${issue.canBeAlternatives ? 'takeOne' : 'removeOne'}`)}`,
					actions: [
						...(issue.canBeAlternatives
							? [
									{
										label: t('planner.issue.alternatives'),
										run: () => planner.makeAlternatives(first, second)
									}
								]
							: [remove(first)]),
						remove(second)
					]
				};
			}
			case 'general':
				return {
					icon: TriangleAlert,
					tone: 'danger' as const,
					title: t('planner.issue.generalTitle'),
					message: t(`planner.issue.${issue.hasBlocked ? 'generalBlocked' : 'general'}`),
					actions: issue.hasBlocked
						? [
								{
									label: t('planner.issue.unblockAll'),
									run: () => planner.setBlocked(planner.blocked, false)
								}
							]
						: []
				};
		}
	});
</script>

{#snippet buttons()}
	{#each view.actions as { label, run }, i (label)}
		<button type="button" class={['btn', i === 0 ? 'btn-primary' : 'btn-secondary']} onclick={run}>
			{label}
		</button>
	{/each}
{/snippet}

<div class="pointer-events-auto w-full max-w-130">
	<Notice
		role="alert"
		icon={view.icon}
		tone={view.tone}
		title={view.title}
		message={view.message}
		actions={view.actions.length > 0 ? buttons : undefined}
	/>
</div>
