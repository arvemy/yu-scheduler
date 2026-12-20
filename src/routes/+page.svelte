<script lang="ts">
	import { MediaQuery } from 'svelte/reactivity';
	import { t } from '#lib/i18n/index.js';
	import { dismissWelcomeModal, shouldShowWelcomeModal } from '#lib/storage/welcome.js';
	import { BREAKPOINTS } from '#lib/utils/breakpoints.js';

	// Each layout loads only its own code. Both keep the selection under the same
	// storage keys, so it survives a resize from one to the other.
	const desktop = new MediaQuery(`min-width: ${BREAKPOINTS.lg}px`);

	let showWelcome = $state(shouldShowWelcomeModal());
	let dontShowAgain = $state(false);

	const openWelcome = () => (showWelcome = true);
	const closeWelcome = () => {
		showWelcome = false;
		if (dontShowAgain) dismissWelcomeModal();
	};

	$effect(() => {
		document.documentElement.lang = t('locale.code');
	});
</script>

<svelte:head>
	<title>{t('app.title')} - {t('app.subtitle')}</title>
</svelte:head>

{#if desktop.current}
	{#await import('#lib/components/planner/Planner.svelte') then { default: Planner }}
		<Planner onOpenAbout={openWelcome} />
	{/await}
{:else}
	{#await import('#lib/components/LegacyPlanner.svelte') then { default: LegacyPlanner }}
		<LegacyPlanner onOpenWelcome={openWelcome} />
	{/await}
{/if}

{#if showWelcome}
	{#await import('#lib/components/WelcomeModal.svelte') then { default: WelcomeModal }}
		<WelcomeModal
			open={showWelcome}
			{dontShowAgain}
			onDontShowAgainChange={(value) => (dontShowAgain = value)}
			onClose={closeWelcome}
		/>
	{/await}
{/if}
