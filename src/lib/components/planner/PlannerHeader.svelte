<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import {
		Bookmark,
		Calendar,
		Check,
		ChevronDown,
		CircleQuestionMark,
		Globe
	} from '@lucide/svelte';
	import { i18n, setLocale, t, type Locale } from '#lib/i18n/index.js';
	import { translateTerm } from '#lib/utils/term.js';

	let {
		terms,
		term,
		onChangeTerm,
		onOpenSaved,
		onOpenAbout
	}: {
		terms: string[];
		term: string | null;
		onChangeTerm: (term: string) => void;
		onOpenSaved: () => void;
		onOpenAbout: () => void;
	} = $props();

	const languages: { value: Locale; label: string }[] = [
		{ value: 'en', label: 'English' },
		{ value: 'tr', label: 'Türkçe' }
	];
	const termLabel = $derived(term ? translateTerm(term, t) : t('planner.header.chooseTerm'));
	const language = $derived(languages.find(({ value }) => value === i18n.locale)!.label);

	const control =
		'-mx-2 flex h-9 cursor-pointer items-center gap-2 rounded-md px-2 text-base font-medium tracking-snug whitespace-nowrap hover:bg-canvas focus-visible:shadow-focus focus-visible:outline-none';
</script>

<header
	class="flex h-16 shrink-0 items-center justify-between border-b border-border px-6 min-[1440px]:h-19 min-[1440px]:px-8"
>
	<div class="flex items-center gap-6">
		<div class="flex items-center gap-2.5">
			<svg width="32" height="32" viewBox="0 0 32 32" class="shrink-0" aria-hidden="true">
				<path d="M2 4Q2 2 4 2H10L18 15L13 23Z" fill="var(--color-primary-light)" />
				<path d="M22 2H30Q32 2 31 4L17 29Q16.5 30 15 30H7Z" fill="var(--color-primary)" />
				<path d="M25 20H30Q31 20 31 21V28Q31 30 29 30H19Z" fill="var(--color-primary)" />
			</svg>
			<h1 class="text-[1.3125rem] leading-[1.6875rem] font-[740] tracking-[-0.045em]">
				{t('app.title')}
			</h1>
		</div>
		<div class="h-6 w-px bg-border" aria-hidden="true"></div>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger
				class={control}
				disabled={terms.length === 0}
				aria-label={t('planner.header.term', { term: termLabel })}
			>
				<Calendar size={18} aria-hidden="true" />
				{termLabel}
				<ChevronDown size={15} class="text-ink-muted" aria-hidden="true" />
			</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content class="menu w-64" align="start" sideOffset={8}>
					<DropdownMenu.RadioGroup value={term ?? ''} onValueChange={onChangeTerm}>
						<DropdownMenu.GroupHeading class="menu-heading">
							{t('planner.header.chooseTerm')}
						</DropdownMenu.GroupHeading>
						{#each terms as option (option)}
							<DropdownMenu.RadioItem value={option} class="menu-item">
								{#snippet children({ checked })}
									<span class="flex-1">{translateTerm(option, t)}</span>
									{#if checked}<Check size={18} aria-hidden="true" />{/if}
								{/snippet}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
	</div>

	<div class="flex items-center gap-6">
		<button type="button" class={control} onclick={onOpenSaved}>
			<Bookmark size={18} aria-hidden="true" />
			{t('planner.header.saved')}
		</button>
		<div class="h-6 w-px bg-border" aria-hidden="true"></div>
		<DropdownMenu.Root>
			<DropdownMenu.Trigger class={control} aria-label={t('planner.header.language', { language })}>
				<Globe size={17} aria-hidden="true" />
				{i18n.locale.toUpperCase()}
				<ChevronDown size={14} class="text-ink-muted" aria-hidden="true" />
			</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content class="menu w-48" align="end" sideOffset={8}>
					<DropdownMenu.RadioGroup
						value={i18n.locale}
						onValueChange={(value) => setLocale(value as Locale)}
					>
						{#each languages as { value, label } (value)}
							<DropdownMenu.RadioItem {value} class="menu-item" lang={value}>
								{#snippet children({ checked })}
									<span class="flex-1">{label}</span>
									{#if checked}<Check size={18} aria-hidden="true" />{/if}
								{/snippet}
							</DropdownMenu.RadioItem>
						{/each}
					</DropdownMenu.RadioGroup>
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
		<button
			type="button"
			class="icon-btn -mx-1.5 hover:bg-canvas"
			aria-label={t('planner.header.about')}
			onclick={onOpenAbout}
		>
			<CircleQuestionMark size={20} aria-hidden="true" />
		</button>
	</div>
</header>
