<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import type { CourseLink } from '#lib/planner/courseLink.js';

	const hintId = $props.id();
	let { source }: { source?: CourseLink | null } = $props();
</script>

{#if source}
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external -->
	<a
		href={source.href}
		aria-describedby={source.year ? hintId : undefined}
		target="_blank"
		rel="noopener noreferrer"
		class="menu-item text-primary hover:bg-canvas hover:no-underline focus-visible:shadow-focus max-md:min-h-12"
	>
		<span class="flex-1">
			{t(source.kind === 'obs' ? 'planner.viewOnObs' : 'planner.viewCurriculum')}
		</span>
		<ExternalLink size={16} aria-hidden="true" />
	</a>
	{#if source.year}
		<p id={hintId} class="px-3 pb-2 text-sm text-ink-muted">
			{t('planner.selectCurriculumYear', { year: source.year })}
		</p>
	{/if}
{/if}
