<script lang="ts">
	import { t } from '#lib/i18n/index.js';
	import { fade, fly } from 'svelte/transition';
	import { Download, FolderOpen, LoaderCircle, Save, Sparkles } from '@lucide/svelte';
	import { Tooltip } from 'bits-ui';
	import TooltipContent from '#lib/components/ui/TooltipContent.svelte';

	let {
		visible,
		generating,
		canDownload,
		canGenerate = false,
		downloading = false,
		canSave = false,
		onGenerate,
		onDownload,
		onSave,
		onLoad
	}: {
		visible: boolean;
		generating: boolean;
		canDownload: boolean;
		canGenerate?: boolean;
		downloading?: boolean;
		canSave?: boolean;
		onGenerate?: () => void;
		onDownload: () => void;
		onSave?: () => void;
		onLoad?: () => void;
	} = $props();
</script>

<Tooltip.Provider delayDuration={350} skipDelayDuration={100} ignoreNonKeyboardFocus>
	{#if visible}
		<div
			class="bottom-action-bar"
			role="toolbar"
			aria-label={t('courseSelector.actions')}
			transition:fade={{ duration: 200 }}
		>
			<div class="action-buttons" in:fly={{ y: 20, duration: 300, delay: 50 }}>
				<!-- Generating indicator (shown when generating and no generate button) -->
				{#if generating && !onGenerate}
					<div class="generating-indicator">
						<LoaderCircle class="animate-spin text-primary" size={16} />
					</div>
				{/if}

				<!-- Generate Button (only if onGenerate is provided) -->
				{#if onGenerate}
					<button
						class="fab-btn primary"
						onclick={onGenerate}
						disabled={!canGenerate || generating}
						aria-label={generating
							? t('courseSelector.generatingSchedule')
							: t('courseSelector.generateSchedule')}
					>
						<Sparkles class="shrink-0" size={16} />
						<span>
							{generating ? t('courseSelector.generatingShort') : t('courseSelector.generateShort')}
						</span>
					</button>
				{/if}

				<!-- Download Button -->
				<Tooltip.Root>
					<Tooltip.Trigger
						class="fab-btn outlined"
						onclick={onDownload}
						disabled={!canDownload || downloading}
						aria-label={downloading
							? t('courseSelector.downloadingImage')
							: t('courseSelector.download')}
					>
						{#if downloading}
							<LoaderCircle class="animate-spin" size={16} />
						{:else}
							<Download class="shrink-0" size={16} />
						{/if}
					</Tooltip.Trigger>
					<TooltipContent
						label={downloading
							? t('courseSelector.downloadingImage')
							: t('courseSelector.downloadImage')}
					/>
				</Tooltip.Root>

				<!-- Save Button -->
				{#if onSave}
					<Tooltip.Root>
						<Tooltip.Trigger
							class="fab-btn outlined secondary"
							onclick={onSave}
							disabled={!canSave}
							aria-label={t('savedSchedules.saveSchedule')}
						>
							<Save class="shrink-0" size={16} />
						</Tooltip.Trigger>
						<TooltipContent
							label={canSave
								? t('savedSchedules.saveSchedule')
								: t('courseSelector.generateScheduleFirst')}
						/>
					</Tooltip.Root>
				{/if}

				<!-- Load Button -->
				{#if onLoad}
					<Tooltip.Root>
						<Tooltip.Trigger
							class="fab-btn outlined info"
							onclick={onLoad}
							aria-label={t('savedSchedules.loadSchedule')}
						>
							<FolderOpen class="shrink-0" size={16} />
						</Tooltip.Trigger>
						<TooltipContent label={t('savedSchedules.loadSchedule')} />
					</Tooltip.Root>
				{/if}
			</div>
		</div>
	{/if}
</Tooltip.Provider>

<style>
	.bottom-action-bar {
		position: fixed;
		left: 0;
		right: 0;
		bottom: calc(var(--bottom-action-bar-offset) + var(--safe-area-bottom));
		z-index: var(--z-float);
		display: none;
		pointer-events: none;
		justify-content: center;
	}

	/* Only show on mobile */
	@media (max-width: 768px) {
		.bottom-action-bar {
			display: flex;
		}
	}

	.action-buttons {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 4px 8px;
		pointer-events: auto;
		background: transparent;
	}

	.generating-indicator {
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 8px 10px;
		background: rgba(255, 255, 255, 0.9);
		border-radius: 999px;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
		backdrop-filter: blur(6px);
	}

	:global(.fab-btn) {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		border: none;
		border-radius: 999px;
		font-weight: 700;
		font-size: 11px;
		letter-spacing: 0.3px;
		cursor: pointer;
		transition: all 0.2s ease;
		box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
		backdrop-filter: blur(6px);
	}

	:global(.fab-btn:disabled) {
		opacity: 0.5;
		cursor: not-allowed;
	}

	:global(.fab-btn.primary) {
		background: var(--primary);
		color: white;
		padding: 8px 14px;
	}

	:global(.fab-btn.primary:hover:not(:disabled)) {
		background: var(--primary-dark);
		transform: translateY(-1px);
		box-shadow: 0 4px 12px color-mix(in srgb, var(--color-primary) 30%, transparent);
	}

	:global(.fab-btn.outlined) {
		background: rgba(255, 255, 255, 0.9);
		color: var(--primary);
		border: 1px solid var(--primary);
		padding: 8px 10px;
		min-width: auto;
	}

	:global(.fab-btn.outlined:hover:not(:disabled)) {
		background: var(--primary);
		color: white;
		transform: translateY(-1px);
	}

	:global(.fab-btn.outlined.secondary) {
		color: var(--secondary);
		border-color: var(--secondary);
	}

	:global(.fab-btn.outlined.secondary:hover:not(:disabled)) {
		background: var(--secondary);
		color: white;
	}

	:global(.fab-btn.outlined.info) {
		color: var(--info);
		border-color: var(--info);
	}

	:global(.fab-btn.outlined.info:hover:not(:disabled)) {
		background: var(--info);
		color: white;
	}
</style>
