<script lang="ts">
	import '../app.css';
	import { Check, Info, LoaderCircle, TriangleAlert, X } from '@lucide/svelte';
	import { Toaster } from 'svelte-sonner';

	let { children } = $props();
</script>

<Toaster position="top-center" closeButton duration={3500}>
	{#snippet successIcon()}<Check size={21} />{/snippet}
	{#snippet infoIcon()}<Info size={21} />{/snippet}
	{#snippet warningIcon()}<TriangleAlert size={21} />{/snippet}
	{#snippet errorIcon()}<TriangleAlert size={21} />{/snippet}
	{#snippet loadingIcon()}<LoaderCircle size={21} class="animate-spin" />{/snippet}
	{#snippet closeIcon()}<X size={18} />{/snippet}
</Toaster>
{@render children()}
