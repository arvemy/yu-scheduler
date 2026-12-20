<script lang="ts">
	import { RadioGroup } from 'bits-ui';
	import { Check } from '@lucide/svelte';

	// One choice out of a short list, for sheets. Choosing takes effect at once.
	let {
		label,
		value,
		options,
		onChange
	}: {
		label: string;
		value: string;
		options: { value: string; label: string; detail?: string }[];
		onChange: (value: string) => void;
	} = $props();
</script>

<RadioGroup.Root {value} onValueChange={onChange} class="flex flex-col gap-0.5" aria-label={label}>
	{#each options as option (option.value)}
		<RadioGroup.Item
			value={option.value}
			class={['menu-item menu-item-touch focus-visible:shadow-focus', option.detail && 'min-h-14']}
		>
			{#snippet children({ checked })}
				<span class="flex min-w-0 flex-1 flex-col gap-0.5">
					<span class={option.detail && 'font-semibold'}>{option.label}</span>
					{#if option.detail}
						<span class="text-sm font-regular text-ink-muted">{option.detail}</span>
					{/if}
				</span>
				{#if checked}<Check size={18} class="shrink-0" aria-hidden="true" />{/if}
			{/snippet}
		</RadioGroup.Item>
	{/each}
</RadioGroup.Root>
