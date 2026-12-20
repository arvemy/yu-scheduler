<script lang="ts">
	import { Command, Popover } from 'bits-ui';
	import { Check, ChevronDown, GraduationCap } from '@lucide/svelte';
	import TextField from '#lib/components/ui/TextField.svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import { localizedTitle } from '#lib/planner/titles.js';
	import type { ProgramMeta } from '#lib/types/index.js';
	import { normalizeForSearch } from '#lib/utils/search.js';

	let {
		programs,
		program,
		disabled = false,
		onChange
	}: {
		programs: ProgramMeta[];
		program: ProgramMeta | null;
		disabled?: boolean;
		onChange: (id: string | null) => void;
	} = $props();

	let open = $state(false);
	let query = $state('');

	const DEGREES = ['bachelor', 'associate', 'master'];
	const name = (item: ProgramMeta) => localizedTitle(item.name, i18n.locale);
	const label = $derived(program ? name(program) : t('planner.program.all'));

	const groups = $derived.by(() => {
		const needle = normalizeForSearch(query);
		const matches = programs
			.filter(({ name: { en, tr }, faculty }) =>
				normalizeForSearch([en, tr, faculty?.en, faculty?.tr].join(' ')).includes(needle)
			)
			.map((item) => ({ id: item.id, degree: item.degree, label: name(item) }))
			.sort((a, b) => a.label.localeCompare(b.label, i18n.locale));
		return DEGREES.map((degree) => ({
			degree,
			items: matches.filter((item) => item.degree === degree)
		})).filter(({ items }) => items.length > 0);
	});

	const choose = (id: string | null) => {
		open = false;
		onChange(id);
	};
</script>

<Popover.Root bind:open onOpenChangeComplete={(isOpen) => !isOpen && (query = '')}>
	<Popover.Trigger
		{disabled}
		class="flex h-11 w-full cursor-pointer items-center gap-2.5 rounded-md border border-border bg-surface px-3 text-left hover:border-control focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary-ring focus-visible:outline-none disabled:cursor-default data-[state=open]:border-primary data-[state=open]:ring-3 data-[state=open]:ring-primary-ring"
		aria-label={t('planner.program.label', { program: label })}
	>
		<GraduationCap size={18} class="shrink-0 text-ink-muted" aria-hidden="true" />
		<span class="min-w-0 flex-1 truncate text-base font-medium tracking-snug">{label}</span>
		<ChevronDown size={16} class="shrink-0 text-ink-muted" aria-hidden="true" />
	</Popover.Trigger>
	<Popover.Portal>
		<Popover.Content
			class="menu flex max-h-[min(30rem,var(--bits-popover-content-available-height))] w-[min(23rem,calc(100vw-2rem))] flex-col gap-1"
			align="start"
			sideOffset={8}
			collisionPadding={16}
			aria-label={t('planner.program.search')}
		>
			<Command.Root shouldFilter={false} class="contents">
				<div class="shrink-0 p-1">
					<Command.Input bind:value={query}>
						{#snippet child({ props })}
							<TextField
								{...props}
								type="search"
								bind:value={query}
								placeholder={t('planner.program.search')}
								aria-label={t('planner.program.search')}
							/>
						{/snippet}
					</Command.Input>
				</div>
				<Command.List class="min-h-0 overflow-y-auto" aria-label={t('planner.program.search')}>
					<Command.Viewport>
						{#if !query.trim()}
							<Command.Item
								value="all"
								class="menu-item"
								data-checked={program ? undefined : ''}
								onSelect={() => choose(null)}
							>
								<span class="flex-1">{t('planner.program.all')}</span>
								{#if !program}<Check size={18} aria-hidden="true" />{/if}
							</Command.Item>
						{/if}
						{#each groups as { degree, items } (degree)}
							<Command.Group value={degree}>
								<Command.GroupHeading class="menu-heading">
									{t(`planner.program.${degree}`)}
								</Command.GroupHeading>
								<Command.GroupItems>
									{#each items as item (item.id)}
										<Command.Item
											value={item.id}
											class="menu-item"
											data-checked={item.id === program?.id ? '' : undefined}
											onSelect={() => choose(item.id)}
										>
											<span class="flex-1">{item.label}</span>
											{#if item.id === program?.id}
												<Check size={18} class="shrink-0" aria-hidden="true" />
											{/if}
										</Command.Item>
									{/each}
								</Command.GroupItems>
							</Command.Group>
						{:else}
							<p class="px-3 py-4 text-base text-ink-muted" role="status">
								{t('planner.program.none')}
							</p>
						{/each}
					</Command.Viewport>
				</Command.List>
			</Command.Root>
		</Popover.Content>
	</Popover.Portal>
</Popover.Root>
