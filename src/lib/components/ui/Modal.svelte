<script lang="ts">
	import type { Snippet } from 'svelte';
	import { Dialog } from 'bits-ui';
	import { X } from '@lucide/svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { toast } from 'svelte-sonner';
	import { t } from '#lib/i18n/index.js';
	import { BREAKPOINTS } from '#lib/utils/breakpoints.js';

	let {
		open = $bindable(false),
		onOpenChange,
		title,
		size = 'md',
		role = 'dialog',
		children,
		actions
	}: {
		open?: boolean;
		onOpenChange?: (open: boolean) => void;
		title: string;
		/** Widest the dialog gets: 480, 536, 788 or 816px. */
		size?: 'sm' | 'md' | 'lg' | 'xl';
		/** Use `alertdialog` to confirm something that can't be undone. */
		role?: 'dialog' | 'alertdialog';
		children: Snippet;
		/** Buttons. They share the width equally in the mobile sheet. */
		actions?: Snippet;
	} = $props();

	// Toasts are drawn over the dialog: using one, such as its undo, keeps it open.
	const keepForToasts = (event: Event) => {
		if ((event.target as Element | null)?.closest?.('[data-sonner-toaster]'))
			event.preventDefault();
	};

	// Start in the first field, or else on the dialog itself. The close button comes
	// first in the order, and a focus ring there would draw the eye to leaving.
	let content = $state<HTMLElement | null>(null);
	const phone = new MediaQuery(`width < ${BREAKPOINTS.md}px`);
	const focusFirst = (event: Event) => {
		event.preventDefault();
		// Toasts are at the bottom of a phone, where they would cover the sheet.
		if (phone.current) toast.dismiss();
		(
			content?.querySelector<HTMLElement>('input[type="text"], input[type="search"]') ?? content
		)?.focus();
	};

	const widths = {
		sm: 'md:max-w-[480px]',
		md: 'md:max-w-[536px]',
		lg: 'md:max-w-[788px]',
		xl: 'md:max-w-[816px]'
	};
</script>

<Dialog.Root bind:open {onOpenChange}>
	<Dialog.Portal>
		<Dialog.Overlay class="modal-overlay fixed inset-0 bg-scrim" />
		<!-- A sheet from the bottom edge on phones, a centred dialog from md up. -->
		<Dialog.Content
			bind:ref={content}
			onInteractOutside={keepForToasts}
			onOpenAutoFocus={focusFirst}
			class={[
				'modal fixed inset-x-0 bottom-0 flex max-h-[calc(100dvh-48px)] flex-col gap-4 rounded-t-2xl bg-surface p-5 pt-3 shadow-dialog outline-none',
				'md:inset-0 md:m-auto md:h-fit md:w-[calc(100vw-48px)] md:gap-5 md:rounded-2xl md:p-7',
				widths[size]
			]}
		>
			<!-- bits-ui sets its own role on the content, so it is replaced here. -->
			{#snippet child({ props })}
				<div {...props} {role}>
					<div
						class="h-[5px] w-10.5 shrink-0 self-center rounded-full bg-control md:hidden"
						aria-hidden="true"
					></div>
					<div class="flex shrink-0 items-center justify-between gap-3">
						<Dialog.Title class="min-w-0 text-xl font-bold tracking-tight">{title}</Dialog.Title>
						<Dialog.Close
							class="icon-btn icon-btn-plain -mr-2.5 size-touch md:-mr-2 md:size-9"
							aria-label={t('common.close')}
						>
							<X size={21} aria-hidden="true" />
						</Dialog.Close>
					</div>
					<!-- The negative margin leaves room for focus rings inside the scroll area. -->
					<div class="-m-1 flex min-h-0 flex-col gap-3 overflow-y-auto p-1 md:gap-4">
						{@render children()}
					</div>
					{#if actions}
						<div class="modal-actions flex shrink-0 items-center justify-end gap-2.5">
							{@render actions()}
						</div>
					{/if}
				</div>
			{/snippet}
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>

<style>
	:global(.modal-overlay) {
		z-index: var(--z-overlay);
		animation: modal-fade 0.2s ease;
	}

	:global(.modal) {
		z-index: var(--z-dialog);
		animation: modal-fade 0.2s ease;
	}

	@media (width < 48rem) {
		:global(.modal) {
			padding-bottom: max(20px, env(safe-area-inset-bottom));
			animation: modal-rise 0.25s ease-out;
		}

		.modal-actions > :global(.btn) {
			flex: 1 1 0;
			height: 48px;
		}
	}

	@keyframes modal-fade {
		from {
			opacity: 0;
		}
	}

	@keyframes modal-rise {
		from {
			transform: translateY(100%);
		}
	}
</style>
