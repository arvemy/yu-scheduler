<script lang="ts">
	import { ChevronRight } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import type { CourseGroup } from '#lib/planner/catalogue.js';

	let { groups, onOpen }: { groups: CourseGroup[]; onOpen: (name: string) => void } = $props();
</script>

<section>
	<div class="flex items-center justify-between pb-1">
		<h3 class="text-base font-semibold">{t('planner.groups.title')}</h3>
		<span class="text-sm font-regular text-ink-muted">{groups.length}</span>
	</div>
	<ul>
		{#each groups as { name, courses } (name)}
			<li class="border-b border-border">
				<button
					type="button"
					class="flex h-13 w-full cursor-pointer items-center gap-2.5 rounded-sm text-left text-base font-semibold hover:text-primary focus-visible:shadow-focus focus-visible:outline-none"
					onclick={() => onOpen(name)}
				>
					<ChevronRight size={16} class="text-ink-muted" aria-hidden="true" />
					<span class="flex-1">{name}</span>
					<span class="text-sm font-regular text-ink-muted">
						{t('planner.courseCount', { count: courses.length })}
					</span>
				</button>
			</li>
		{:else}
			<li class="py-2 text-base font-regular text-ink-muted">{t('planner.groups.none')}</li>
		{/each}
	</ul>
</section>
