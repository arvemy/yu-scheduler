<script lang="ts">
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<div
	class="shrink-0 border-t border-border bg-surface px-5 pt-3 pb-[max(12px,env(safe-area-inset-bottom))]"
>
	<div class="flex gap-3 *:min-w-0 *:flex-1 *:px-2">{@render children()}</div>
</div>
