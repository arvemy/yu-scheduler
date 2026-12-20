<script lang="ts">
	import { Check } from '@lucide/svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { searchPrograms } from '#lib/planner/programs.js';
	import PageLayout from './PageLayout.svelte';

	let { planner, onBack }: { planner: Planner; onBack: () => void } = $props();

	let query = $state('');
	const groups = $derived(searchPrograms(planner.programs, query, i18n.locale));

	const choose = (id: string | null) => {
		planner.setProgram(id);
		onBack();
	};
</script>

<PageLayout title={t('planner.page.program')} {onBack}>
	<div class="shrink-0 px-5 pt-1 pb-3">
		<TextField
			type="search"
			bind:value={query}
			aria-label={t('planner.program.search')}
			placeholder={t('planner.program.search')}
			autocomplete="off"
		/>
	</div>
	<div class="min-h-0 flex-1 overflow-y-auto px-5 pb-4">
		{#each groups as { degree, items } (degree)}
			<section>
				<h2 class="menu-heading">{t(`planner.program.${degree}`)}</h2>
				<ul>
					{#each items as { id, label } (id)}
						{const chosen = $derived(id === planner.programId)}
						<li>
							<button
								type="button"
								class="menu-item menu-item-touch focus-visible:shadow-focus"
								data-checked={chosen ? '' : undefined}
								aria-pressed={chosen}
								onclick={() => choose(id)}
							>
								<span class="flex-1">{label}</span>
								{#if chosen}<Check size={18} class="shrink-0" aria-hidden="true" />{/if}
							</button>
						</li>
					{/each}
				</ul>
			</section>
		{:else}
			<p class="px-3 py-4 text-base text-ink-muted" role="status">{t('planner.program.none')}</p>
		{/each}
	</div>
	{#snippet footer()}
		<button type="button" class="btn btn-lg btn-secondary" onclick={() => choose(null)}>
			{t('planner.page.allPrograms')}
		</button>
	{/snippet}
</PageLayout>
