<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { t } from '#lib/i18n/index.js';
	import { dismissWelcomeModal, shouldShowWelcomeModal } from '#lib/storage/welcome.js';
	import { BREAKPOINTS } from '#lib/utils/breakpoints.js';

	// Each layout loads only its own code. Both keep the selection under the same
	// storage keys, so it survives a resize from one to the other.
	const desktop = new MediaQuery(`min-width: ${BREAKPOINTS.lg}px`);

	let welcomeOpen = $state(shouldShowWelcomeModal());
	let aboutOpen = $state(false);
	const openAbout = () => (aboutOpen = true);

	$effect(() => {
		document.documentElement.lang = t('locale.code');
	});
</script>

<svelte:head>
	<title>{t('app.title')} - {t('app.subtitle')}</title>
</svelte:head>

{#if desktop.current}
	{#await import('#lib/components/planner/Planner.svelte') then { default: Planner }}
		<Planner onOpenAbout={openAbout} />
	{/await}
{:else}
	{#await import('#lib/components/LegacyPlanner.svelte') then { default: LegacyPlanner }}
		<LegacyPlanner onOpenWelcome={openAbout} />
	{/await}
{/if}

{#if welcomeOpen}
	{#await import('#lib/components/WelcomeDialog.svelte') then { default: WelcomeDialog }}
		<WelcomeDialog
			bind:open={welcomeOpen}
			onClose={(dontShowAgain) => dontShowAgain && dismissWelcomeModal()}
		/>
	{/await}
{/if}
{#if aboutOpen}
	{#await import('#lib/components/AboutDialog.svelte') then { default: AboutDialog }}
		<AboutDialog bind:open={aboutOpen} />
	{/await}
{/if}
