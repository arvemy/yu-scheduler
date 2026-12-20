<script lang="ts">
	import '../app.css';
	import { Check, Info, LoaderCircle, TriangleAlert, X } from '@lucide/svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { Toaster } from 'svelte-sonner';
	import { BREAKPOINTS } from '#lib/utils/breakpoints.js';

	let { children } = $props();

	// On phones a toast stays above the buttons at the bottom, within reach.
	const phone = new MediaQuery(`width < ${BREAKPOINTS.md}px`);
	const bottom = 'calc(90px + env(safe-area-inset-bottom))';
</script>

<Toaster
	position={phone.current ? 'bottom-center' : 'top-center'}
	offset={phone.current ? { bottom } : undefined}
	mobileOffset={{ bottom, left: 16, right: 16 }}
	closeButton
	duration={3500}
>
	{#snippet successIcon()}<Check size={21} />{/snippet}
	{#snippet infoIcon()}<Info size={21} />{/snippet}
	{#snippet warningIcon()}<TriangleAlert size={21} />{/snippet}
	{#snippet errorIcon()}<TriangleAlert size={21} />{/snippet}
	{#snippet loadingIcon()}<LoaderCircle size={21} class="animate-spin" />{/snippet}
	{#snippet closeIcon()}<X size={18} />{/snippet}
</Toaster>
{@render children()}
