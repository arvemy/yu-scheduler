import { render, screen, waitFor } from '@testing-library/svelte';
import userEvent from '@testing-library/user-event';
import { createRawSnippet } from 'svelte';
import { describe, expect, it, vi } from 'vitest';
import Modal from './Modal.svelte';

const text = (html: string) => createRawSnippet(() => ({ render: () => html }));

describe('Modal', () => {
	it('is named by its title and closes from the close button and Escape', async () => {
		const user = userEvent.setup();
		const onOpenChange = vi.fn();
		const { rerender } = render(Modal, {
			open: true,
			title: 'Delete this schedule?',
			role: 'alertdialog',
			onOpenChange,
			children: text('<p>It will be removed.</p>'),
			actions: text('<button class="btn">Delete</button>')
		});

		expect(
			await screen.findByRole('alertdialog', { name: 'Delete this schedule?' })
		).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Close' }));
		expect(onOpenChange).toHaveBeenLastCalledWith(false);
		await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());

		await rerender({ open: true });
		await screen.findByRole('alertdialog');
		await user.keyboard('{Escape}');
		await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
	});
});
