<script lang="ts">
	let { size = 18 }: { size?: number } = $props();
</script>

<!-- Two bookmarks, so that the list isn't mistaken for saving. Not in Lucide. -->
<svg
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	class="shrink-0"
	aria-hidden="true"
>
	<path d="M8 20V8Q8 6 10 6H18Q20 6 20 8V21L14 17L8 21ZM4 17V5Q4 2 7 2H16" />
</svg>
