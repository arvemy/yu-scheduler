<script lang="ts">
	import { Ban, SquaresIntersect } from '@lucide/svelte';
	import { t } from '#lib/i18n/index.js';

	let {
		state,
		position
	}: {
		/** `preview` and `unblock` follow the pointer. `conflict` and `overlap` mark
		 * the hours that keep a schedule from fitting. */
		state: 'blocked' | 'preview' | 'unblock' | 'conflict' | 'overlap';
		position: string;
	} = $props();

	const labels = {
		blocked: 'planner.grid.blocked',
		preview: 'planner.grid.block',
		unblock: 'planner.grid.unblock',
		conflict: 'planner.grid.blocked',
		overlap: 'planner.grid.overlap'
	};
</script>

<div class={['area', state]} style={position} aria-hidden="true">
	<span class="label">
		{#if state === 'overlap'}<SquaresIntersect size={15} />{:else}<Ban size={15} />{/if}
		<span class="truncate">{t(labels[state])}</span>
	</span>
</div>

<style>
	.area {
		--line: var(--color-blocked-line);
		--fill: var(--color-canvas);
		position: absolute;
		display: flex;
		align-items: center;
		justify-content: center;
		overflow: hidden;
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		background: repeating-linear-gradient(135deg, var(--line) 0 1.3px, transparent 1.3px 7.07px)
			var(--fill);
		color: var(--color-ink-muted);
		pointer-events: none;
	}

	.label {
		display: flex;
		align-items: center;
		gap: 6px;
		min-width: 0;
		max-height: 100%;
		padding: 2px 8px;
		border-radius: var(--radius-sm);
		background: var(--fill);
		font-size: var(--text-sm);
		font-weight: 560;
		line-height: var(--text-sm--line-height);
		white-space: nowrap;
	}

	.preview,
	.unblock {
		--line: transparent;
		--fill: var(--color-primary-soft);
		border: 1px dashed var(--color-primary);
		color: var(--color-primary);
	}

	.conflict,
	.overlap {
		--line: color-mix(in srgb, var(--color-danger-border) 60%, transparent);
		--fill: var(--color-danger-soft);
		border-color: var(--color-danger-border);
		color: var(--color-danger);
	}
</style>
