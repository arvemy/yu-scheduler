<script lang="ts">
	import { RadioGroup } from 'bits-ui';
	import { ChevronRight } from '@lucide/svelte';
	import Modal from '#lib/components/ui/Modal.svelte';
	import Switch from '#lib/components/ui/Switch.svelte';
	import { i18n, LANGUAGES, setLocale, t, type Locale } from '#lib/i18n/index.js';
	import type { Workspace } from '#lib/planner/workspace.svelte.js';

	let {
		open = $bindable(false),
		workspace,
		onOpenAbout
	}: {
		open?: boolean;
		workspace: Workspace;
		onOpenAbout: () => void;
	} = $props();

	const uid = $props.id();

	/** A course that needs the evenings or the weekend keeps them on. */
	const keptOn = $derived({
		evenings:
			workspace.eveningCourse && t('planner.grid.eveningsFor', { course: workspace.eveningCourse }),
		weekends:
			workspace.weekendCourse && t('planner.grid.weekendFor', { course: workspace.weekendCourse })
	});
	const label = 'text-[1rem] leading-[1.375rem] font-[580] tracking-snug';
</script>

<Modal bind:open size="sm" title={t('planner.settings.title')}>
	{#each ['evenings', 'weekends'] as const as setting (setting)}
		<div class="flex min-h-touch items-center gap-4">
			<div class="flex flex-1 flex-col gap-0.5">
				<label for={`${uid}-${setting}`} class={label}>{t(`planner.grid.${setting}`)}</label>
				<p
					id={`${uid}-${setting}-detail`}
					class={['text-base', keptOn[setting] ? 'text-primary' : 'font-regular text-ink-muted']}
				>
					{keptOn[setting] ?? t(`planner.settings.${setting}`)}
				</p>
			</div>
			<Switch
				size="lg"
				id={`${uid}-${setting}`}
				aria-describedby={`${uid}-${setting}-detail`}
				disabled={keptOn[setting] !== null}
				bind:checked={
					() => keptOn[setting] !== null || workspace[setting],
					(checked) => (workspace[setting] = checked)
				}
			/>
		</div>
	{/each}
	<div class="flex min-h-touch items-center justify-between gap-4">
		<span id={`${uid}-language`} class={label}>{t('planner.settings.language')}</span>
		<RadioGroup.Root
			value={i18n.locale}
			onValueChange={(value) => setLocale(value as Locale)}
			orientation="horizontal"
			class="flex rounded-lg bg-track p-1"
			aria-labelledby={`${uid}-language`}
		>
			{#each LANGUAGES as language (language.value)}
				<RadioGroup.Item
					value={language.value}
					lang={language.value}
					class="h-touch cursor-pointer rounded-md px-4 text-base text-ink-muted focus-visible:shadow-focus focus-visible:outline-none data-[state=checked]:bg-surface data-[state=checked]:font-semibold data-[state=checked]:text-ink"
				>
					{language.label}
				</RadioGroup.Item>
			{/each}
		</RadioGroup.Root>
	</div>
	<button
		type="button"
		class="flex min-h-touch cursor-pointer items-center justify-between gap-4 rounded-sm text-left focus-visible:shadow-focus focus-visible:outline-none"
		onclick={() => {
			open = false;
			onOpenAbout();
		}}
	>
		<span class={label}>{t('planner.header.about')}</span>
		<ChevronRight size={18} class="text-ink-muted" aria-hidden="true" />
	</button>
	{#snippet actions()}
		<button type="button" class="btn btn-primary" onclick={() => (open = false)}>
			{t('planner.groups.done')}
		</button>
	{/snippet}
</Modal>
