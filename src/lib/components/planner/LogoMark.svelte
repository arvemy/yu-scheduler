<script lang="ts">
	let { size = 32 }: { size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 32 32" class="shrink-0" aria-hidden="true">
	<path d="M2 4Q2 2 4 2H10L18 15L13 23Z" fill="var(--color-primary-light)" />
	<path d="M22 2H30Q32 2 31 4L17 29Q16.5 30 15 30H7Z" fill="var(--color-primary)" />
	<path d="M25 20H30Q31 20 31 21V28Q31 30 29 30H19Z" fill="var(--color-primary)" />
</svg>
