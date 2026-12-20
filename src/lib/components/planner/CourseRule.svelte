<script lang="ts">
	import { DropdownMenu } from 'bits-ui';
	import { Check, ChevronDown } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';

	let {
		rule,
		first,
		second,
		touch = false,
		onChange
	}: {
		rule: 'and' | 'or';
		first: string;
		second: string;
		touch?: boolean;
		onChange: (rule: 'and' | 'or') => void;
	} = $props();

	const label = $derived(t(`planner.list.${rule}`));
</script>

<div class={['flex items-center justify-center', touch ? 'h-7' : rule === 'or' ? 'h-6.5' : 'h-5']}>
	<DropdownMenu.Root>
		<DropdownMenu.Trigger
			class={[
				'relative flex cursor-pointer items-center gap-1 rounded-full tracking-[0.03em] focus-visible:shadow-focus focus-visible:outline-none',
				// Larger target than the slim label, without moving the rows apart.
				'before:absolute',
				touch
					? 'before:top-1/2 before:left-1/2 before:h-touch before:w-22 before:-translate-1/2'
					: 'before:-inset-x-3 before:-inset-y-1',
				rule === 'or'
					? 'border border-primary-border bg-surface px-2 py-0.5 text-xs font-bold text-primary'
					: 'px-1 text-[0.6875rem] leading-4 font-semibold text-ink-muted hover:text-ink'
			]}
			aria-label={t('planner.list.rule', { first, second, rule: label })}
		>
			{label}
			<ChevronDown size={12} aria-hidden="true" />
		</DropdownMenu.Trigger>
		<DropdownMenu.Portal>
			<DropdownMenu.Content class="menu w-72" align="start" sideOffset={6} collisionPadding={16}>
				<DropdownMenu.RadioGroup
					value={rule}
					onValueChange={(value) => onChange(value as 'and' | 'or')}
				>
					{#each ['and', 'or'] as const as option (option)}
						<DropdownMenu.RadioItem value={option} class="menu-item min-h-14">
							{#snippet children({ checked })}
								<span class="flex flex-1 flex-col gap-0.5">
									<span class="font-semibold">{t(`planner.list.${option}`)}</span>
									<span class="text-sm font-regular text-ink-muted">
										{t(`planner.list.${option}Detail`)}
									</span>
								</span>
								{#if checked}<Check size={18} aria-hidden="true" />{/if}
							{/snippet}
						</DropdownMenu.RadioItem>
					{/each}
				</DropdownMenu.RadioGroup>
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	</DropdownMenu.Root>
</div>
