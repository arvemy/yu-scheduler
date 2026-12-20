import { render, screen } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import TextField from './TextField.svelte';

describe('TextField', () => {
	it('clears a search and keeps focus in the field', async () => {
		const user = userEvent.setup();
		render(TextField, { type: 'search', shortcut: '/', 'aria-label': 'Search courses' });
		const input = screen.getByRole('searchbox', { name: 'Search courses' });
		expect(screen.getByText('/')).toBeInTheDocument();

		await user.type(input, 'COMP');
		expect(screen.queryByText('/')).not.toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Clear' }));
		expect(input).toHaveValue('');
		expect(input).toHaveFocus();
	});

	it('has no clear button on a text field and reports invalid values', () => {
		render(TextField, { value: 'Plan', invalid: true, 'aria-label': 'Name' });
		expect(screen.getByRole('textbox', { name: 'Name' })).toBeInvalid();
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});
});
