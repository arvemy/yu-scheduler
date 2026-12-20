<script lang="ts">
	import type { CourseLink } from '#lib/planner/courseLink.js';
	import { Ban } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';
	import CourseSource from './CourseSource.svelte';

	let { source, onBlock }: { source?: CourseLink | null; onBlock: () => void } = $props();
</script>

<!-- What can be done with a class, below its details. -->
<button
	type="button"
	class="menu-item hover:bg-canvas focus-visible:shadow-focus max-md:min-h-12"
	onclick={onBlock}
>
	<span class="flex-1">{t('planner.grid.blockThese')}</span>
	<Ban size={16} aria-hidden="true" />
</button>
<CourseSource {source} />
