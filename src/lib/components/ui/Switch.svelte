<script lang="ts">
	import { Switch } from 'bits-ui';

	let {
		checked = $bindable(false),
		onCheckedChange,
		size = 'sm',
		disabled = false,
		...rest
	}: {
		checked?: boolean;
		onCheckedChange?: (checked: boolean) => void;
		/** `lg` is for mobile rows. */
		size?: 'sm' | 'lg';
		disabled?: boolean;
		id?: string;
		/** Required unless a <label for> names the switch. */
		'aria-label'?: string;
		'aria-labelledby'?: string;
		'aria-describedby'?: string;
	} = $props();
</script>

<Switch.Root
	bind:checked
	{onCheckedChange}
	{disabled}
	{...rest}
	class={[
		'relative flex shrink-0 cursor-pointer items-center rounded-full bg-control p-0.5 transition-colors',
		'focus-visible:shadow-focus focus-visible:outline-none',
		'disabled:pointer-events-none disabled:opacity-45 data-[state=checked]:bg-primary',
		// Invisible padding that extends the touch target to 44px.
		'before:absolute before:-inset-x-1.5 before:-inset-y-3',
		size === 'lg' ? 'h-6.5 w-11' : 'h-[19px] w-8'
	]}
>
	<Switch.Thumb
		class={[
			'rounded-full bg-surface transition-transform',
			size === 'lg'
				? 'size-[22px] data-[state=checked]:translate-x-[18px]'
				: 'size-[15px] data-[state=checked]:translate-x-[13px]'
		]}
	/>
</Switch.Root>
