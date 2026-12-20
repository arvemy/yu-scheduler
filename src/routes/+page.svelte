<script lang="ts">
	import Planner from '#lib/components/planner/Planner.svelte';
	import { t } from '#lib/i18n/index.js';
	import { dismissWelcomeModal, shouldShowWelcomeModal } from '#lib/storage/welcome.js';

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

<Planner onOpenAbout={openAbout} />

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
