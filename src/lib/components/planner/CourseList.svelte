<script lang="ts">
	import {
		type DndZoneAttributes,
		dragHandle,
		dragHandleZone,
		SHADOW_ITEM_MARKER_PROPERTY_NAME
	} from 'svelte-dnd-action';
	import { fromAction } from 'svelte/attachments';
	import { flip } from 'svelte/animate';
	import { prefersReducedMotion } from 'svelte/motion';
	import { GripVertical, X } from '@lucide/svelte';
	import { i18n, t } from '#lib/i18n/index.js';
	import { courseColorStyle } from '#lib/planner/labels.js';
	import type { Planner } from '#lib/planner/planner.svelte.js';
	import { courseLink } from '#lib/planner/courseLink.js';
	import { courseTitle } from '#lib/planner/titles.js';
	import { regroup } from '#lib/planner/units.js';
	import CourseRule from './CourseRule.svelte';
	import SectionPicker from './SectionPicker.svelte';

	let { planner, touch = false }: { planner: Planner; touch?: boolean } = $props();

	type Item = { id: string; course: string; [SHADOW_ITEM_MARKER_PROPERTY_NAME]?: boolean };

	// The order while a row is being dragged; otherwise the planner's own order.
	let dragged = $state.raw<{ items: Item[]; course: string } | null>(null);
	const items = $derived(
		dragged?.items ?? planner.courses.map((course): Item => ({ id: course, course }))
	);

	/** Each row with its place in its unit, so that OR groups preview while dragging. */
	const rows = $derived.by(() => {
		const courses = items.map(({ course }) => course);
		const units = dragged ? regroup(courses, planner.units, dragged.course) : planner.units;
		const places = units.flatMap((unit, u) =>
			unit.map((_, i) => ({
				group: unit.length,
				first: i === 0,
				last: i === unit.length - 1,
				end: u === units.length - 1 && i === unit.length - 1
			}))
		);
		return items.map((item, i) => ({ item, next: courses[i + 1], ...places[i] }));
	});

	const flipDurationMs = $derived(prefersReducedMotion.current ? 0 : 160);

	const dragEvents: DndZoneAttributes<Item> = {
		onconsider({ detail }) {
			dragged = { items: detail.items, course: detail.info.id };
		},
		onfinalize({ detail }) {
			dragged = null;
			planner.reorder(
				detail.items.map(({ course }) => course),
				detail.info.id
			);
		}
	};
</script>

<ul
	class="outline-none"
	aria-label={t('planner.list.label')}
	{@attach fromAction(dragHandleZone, () => ({
		items,
		flipDurationMs,
		dropTargetStyle: {},
		dragDisabled: items.length < 2,
		transformDraggedElement: (element) => element?.classList.add('is-dragged')
	}))}
	{...dragEvents}
>
	{#each rows as { item, next, group, first, last, end } (item.id)}
		{const course = $derived(item.course)}
		{const title = $derived(courseTitle(planner.meta[course], i18n.locale))}
		{const conflict = $derived(planner.conflicts.has(course))}
		<li class="course-item" animate:flip={{ duration: flipDurationMs }}>
			<div class={['unit', group > 1 && 'or', first && 'first', last && 'last']}>
				{#if group > 1 && first}
					<div
						class="heading flex justify-between px-1.5 pb-1.5 text-xs whitespace-nowrap"
						aria-hidden="true"
					>
						<span class="font-[660] text-primary">{t('planner.list.pickOne')}</span>
						<span class="font-medium text-ink-muted">
							{t('planner.list.alternatives', { count: group })}
						</span>
					</div>
				{/if}
				<div
					class={[
						'row flex items-center gap-2 rounded-lg border pl-2 transition-colors',
						touch ? 'h-16 pr-1' : 'h-14 pr-2',
						conflict
							? 'border-danger-border bg-danger-soft'
							: 'border-border bg-surface hover:border-control',
						item[SHADOW_ITEM_MARKER_PROPERTY_NAME] && 'opacity-40'
					]}
				>
					<span
						{@attach fromAction(dragHandle)}
						class="-mx-1 flex h-full cursor-grab items-center rounded-sm px-1 text-handle hover:text-ink-muted focus-visible:shadow-focus focus-visible:outline-none"
						aria-label={t('planner.list.reorder', { course })}
					>
						<GripVertical size={16} aria-hidden="true" />
					</span>
					<div class="flex min-w-0 flex-1 flex-col gap-0.5">
						<span
							class="flex items-center gap-2 text-base font-[660] tracking-snug whitespace-nowrap"
						>
							<span
								class="size-[9px] shrink-0 rounded-full bg-(--accent)"
								style={courseColorStyle(planner.colors[course])}
							></span>
							{course}
						</span>
						{#if title}
							<span class="truncate text-sm font-regular text-ink-muted" {title}>{title}</span>
						{/if}
					</div>
					<SectionPicker
						{touch}
						{course}
						sections={planner.sections[course] ?? []}
						choice={planner.choices[course] ?? null}
						source={courseLink(planner.meta[course], i18n.locale)}
						onChoose={(section) => planner.chooseSection(course, section)}
					/>
					<button
						type="button"
						class={[
							'icon-btn text-ink-muted hover:bg-canvas',
							touch ? 'icon-btn-touch -ml-2' : 'icon-btn-sm'
						]}
						aria-label={t('planner.list.remove', { course })}
						onclick={() => planner.removeCourse(course)}
					>
						<X size={16} aria-hidden="true" />
					</button>
				</div>
				{#if !last}
					<div class="rule">
						<CourseRule
							{touch}
							rule="or"
							first={course}
							second={next}
							onChange={(rule) => planner.setRule(course, rule)}
						/>
					</div>
				{/if}
			</div>
			{#if last && !end}
				<div class="rule">
					<CourseRule
						{touch}
						rule="and"
						first={course}
						second={next}
						onChange={(rule) => planner.setRule(course, rule)}
					/>
				</div>
			{/if}
		</li>
	{/each}
</ul>

<style>
	/* An OR group is drawn by its rows together, as rows have to stay siblings to
	 * be dragged from one group to another. */
	.unit.or {
		padding-inline: 6px;
		border: solid var(--color-primary-border);
		border-width: 0 1px;
		background: var(--color-primary-soft);
	}

	.unit.or.first {
		padding-top: 8px;
		border-top-width: 1px;
		border-radius: var(--radius-xl) var(--radius-xl) 0 0;
	}

	.unit.or.last {
		padding-bottom: 6px;
		border-bottom-width: 1px;
		border-radius: 0 0 var(--radius-xl) var(--radius-xl);
	}

	/* The lifted row is a copy of the list item: keep only the row itself. */
	:global(.course-item.is-dragged) {
		outline: none !important;
	}

	:global(.course-item.is-dragged) .unit {
		padding: 0;
		border: 0;
		background: none;
	}

	:global(.course-item.is-dragged) :is(.heading, .rule) {
		display: none;
	}

	:global(.course-item.is-dragged) .row {
		border-color: var(--color-primary);
		box-shadow: var(--shadow-popover);
	}
</style>
