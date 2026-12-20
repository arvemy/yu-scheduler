<script lang="ts">
	import { ExternalLink } from '@lucide/svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import { t } from '#lib/i18n/index.js';

	let { open = $bindable(false) }: { open?: boolean } = $props();

	const links = [
		{ key: 'obs', href: 'https://obs.yasar.edu.tr/oibs/bologna/' },
		{ key: 'github', href: 'https://github.com/arvemy/yu-scheduler' },
		{ key: 'portfolio', href: 'https://arvemy.github.io' },
		{ key: 'linkedin', href: 'https://linkedin.com/in/2123ardakorkmaz' }
	];
	// The address is part of the sentence, at a different place in each language.
	const registration = 'oim.yasar.edu.tr';
	const note = $derived(t('about.note', { link: registration }).split(registration));
</script>

<Modal bind:open title={t('about.title')}>
	{#each ['data', 'privacy'] as const as part (part)}
		<div class="flex flex-col gap-1">
			<h3 class="text-md font-semibold">{t(`about.${part}Title`)}</h3>
			<p class="text-base font-regular text-ink-muted">{t(`about.${part}`)}</p>
		</div>
	{/each}
	<p class="rounded-md bg-canvas p-3 text-base font-regular text-ink-muted">
		{note[0]}<a
			class="text-primary underline"
			href="https://oim.yasar.edu.tr/ders-kayitlari"
			target="_blank"
			rel="noopener noreferrer"
		>
			{registration}
		</a>{note[1]}
	</p>
	<ul class="flex flex-col gap-0.5">
		{#each links as { key, href } (key)}
			<li>
				<a
					{href}
					target="_blank"
					rel="noopener noreferrer"
					class="menu-item text-primary hover:bg-canvas focus-visible:shadow-focus max-md:min-h-12"
				>
					<span class="flex-1">{t(`about.links.${key}`)}</span>
					<ExternalLink size={16} aria-hidden="true" />
				</a>
			</li>
		{/each}
	</ul>
	{#snippet actions()}
		<button type="button" class="btn btn-secondary" onclick={() => (open = false)}>
			{t('common.close')}
		</button>
	{/snippet}
</Modal>
