import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import Switch from './Switch.svelte';

it('toggles with the pointer and the keyboard', async () => {
	const user = userEvent.setup();
	const onCheckedChange = vi.fn();
	render(Switch, { 'aria-label': 'Show weekends', onCheckedChange });
	const control = screen.getByRole('switch', { name: 'Show weekends' });

	await user.click(control);
	expect(control).toBeChecked();
	await user.keyboard(' ');
	expect(control).not.toBeChecked();
	expect(onCheckedChange.mock.calls).toEqual([[true], [false]]);
});
