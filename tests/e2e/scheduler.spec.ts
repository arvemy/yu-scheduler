import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { addCourse, classBlock, mockCourseApi, seedBrowserState } from './helpers';

test.beforeEach(async ({ page }) => {
	await seedBrowserState(page);
	await mockCourseApi(page);
});

test('adds a course, shows it on the week and restores it after a reload', async ({ page }) => {
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'YU Scheduler' })).toBeVisible();

	await addCourse(page, 'math', /MATH 101/);
	await expect(page.getByText('1 schedule fits')).toBeVisible();
	await classBlock(page, 'MATH 101').click();
	await expect(page.getByRole('dialog').getByText('09:40 – 10:30 · A1')).toBeVisible();

	await page.reload();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
});

test('reorders courses with the keyboard and persists the result', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await addCourse(page, 'sofl', /SOFL 499/);
	const handles = page.locator('[aria-label^="Reorder "]');
	await expect(handles).toHaveCount(2);
	const second = await handles.last().getAttribute('aria-label');
	await handles.first().press('Space');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('Space');
	await expect(handles.first()).toHaveAttribute('aria-label', second!);
	await page.reload();
	await expect(handles.first()).toHaveAttribute('aria-label', second!);
});

test('adds courses from a course group', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: /^PHYS 1 course/ }).click();
	const dialog = page.getByRole('dialog', { name: 'PHYS courses' });
	await dialog.getByRole('button', { name: /PHYS 101/ }).click();
	await dialog.getByRole('button', { name: 'Done' }).click();
	await expect(classBlock(page, 'PHYS 101')).toBeVisible();
});

test('explains a blocked course and frees its hours', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();

	await page.getByRole('button', { name: 'Block all of Monday' }).click();
	const alert = page.getByRole('alert');
	await expect(alert.getByRole('heading')).toHaveText('No schedule fits these hours');
	await expect(page.getByText('No schedule fits', { exact: true })).toBeVisible();

	await alert.getByRole('button', { name: 'Unblock these hours' }).click();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Block Monday 08:40' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
});

test('ends a blocked day at the last row shown', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Block all of Wednesday' }).click();
	const area = page.locator('.area.blocked');
	const bottomOf = async (locator: typeof area) => {
		const box = await locator.boundingBox();
		return box ? box.y + box.height : NaN;
	};
	const endsWith = async (time: string) => {
		const slot = page.getByRole('button', { name: `Block Wednesday ${time}` });
		await expect
			.poll(async () => Math.abs((await bottomOf(area)) - (await bottomOf(slot))))
			.toBeLessThan(6);
	};
	await endsWith('17:40');
	await page.getByRole('switch', { name: 'Show evenings' }).click();
	await endsWith('22:40');
});

test('blocks a range of slots by dragging, and one with the keyboard', async ({ page }) => {
	await page.goto('/');
	const slot = (name: string) => page.getByRole('button', { name: `Block ${name}` });
	await expect(slot('Thursday 08:40')).toBeEnabled();
	await slot('Thursday 08:40').hover();
	await page.mouse.down();
	await slot('Friday 09:40').hover();
	await page.mouse.up();
	for (const name of ['Thursday 08:40', 'Thursday 09:40', 'Friday 08:40', 'Friday 09:40']) {
		await expect(slot(name)).toHaveAttribute('aria-pressed', 'true');
	}

	await page.getByRole('button', { name: 'Got it' }).click();
	await slot('Friday 09:40').focus();
	await page.keyboard.press('Enter');
	await expect(slot('Friday 09:40')).toHaveAttribute('aria-pressed', 'false');
	await page.keyboard.press('ArrowDown');
	await expect(slot('Friday 10:40')).toBeFocused();
});

test('clears the selection and brings it back with undo', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await page.getByRole('button', { name: 'Clear all' }).click();
	await expect(page.getByRole('heading', { name: 'Start with your courses' })).toBeVisible();
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
});

test('downloads the schedule as an image', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	const download = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Download' }).click();
	const file = await download;
	expect(file.suggestedFilename()).toBe('schedule-1.png');
	await expect(page.getByText('schedule-1.png · 2400 × 1800 px')).toBeVisible();

	// A PNG states its width and height right after the header.
	const image = await readFile(await file.path());
	expect([image.readUInt32BE(16), image.readUInt32BE(20)]).toEqual([2400, 1800]);
});

test('keeps a course without a set time in the schedule', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'sofl', /SOFL 499/);
	await expect(page.getByText('1 schedule fits')).toBeVisible();
	const untimed = page.getByRole('listitem').filter({ hasText: 'Any section' });
	await expect(untimed.filter({ hasText: 'SOFL 499' }).last()).toBeVisible();
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await expect(page.getByText('1 schedule fits')).toBeVisible();
});

test('offers to reload when the courses cannot be loaded', async ({ page }) => {
	await page.route('**/data/terms/2025-2026_fall.json', (route) => route.abort());
	await page.goto('/');
	await expect(page.getByRole('heading', { name: /load the course catalog/ })).toBeVisible();

	await page.unroute('**/data/terms/2025-2026_fall.json');
	await mockCourseApi(page);
	await page.getByRole('button', { name: 'Reload courses' }).click();
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
});

test('keeps the selection when the window becomes narrow', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await page.setViewportSize({ width: 390, height: 844 });
	await expect(classBlock(page, 'MATH 101', 'Section 01')).toBeVisible();
	await page.getByRole('button', { name: 'My courses · 1' }).click();
	await expect(page.getByRole('button', { name: 'Remove MATH 101' })).toBeVisible();
});

test('keeps the size of the week while the classes load again', async ({ page }) => {
	await page.route('**/data/terms/2025-2026_fall.json', (route) =>
		route.fulfill({
			json: {
				'ABT 101': [
					{
						Day: 'Monday',
						'Start Time': '18:40',
						'End Time': '21:30',
						Section: '1',
						Classroom: null
					}
				]
			}
		})
	);
	await page.goto('/');
	await addCourse(page, 'ABT', /ABT 101/);
	await expect(classBlock(page, 'ABT 101')).toBeVisible();

	// Every size the week has from the first time it is drawn.
	await page.addInitScript(() => {
		const sizes = new Set<number>();
		Object.assign(window, { sizes });
		new MutationObserver(() => {
			const rows = document.querySelectorAll('[role="grid"] [role="rowheader"]').length;
			if (rows > 0) sizes.add(rows);
		}).observe(document, { childList: true, subtree: true });
	});
	await page.reload();
	await expect(classBlock(page, 'ABT 101')).toBeVisible();
	const sizes = await page.evaluate(() => [...(window as unknown as { sizes: Set<number> }).sizes]);
	expect(sizes).toEqual([15]);
});

test('says how to start before the courses have loaded, unless some are stored', async ({
	page
}) => {
	const start = page.getByRole('heading', { name: 'Start with your courses' });
	let release = () => {};
	const hold = async () => {
		const held = new Promise<void>((resolve) => (release = resolve));
		await page.route('**/data/terms/2025-2026_fall.json', async (route) => {
			await held;
			await route.fallback();
		});
	};
	await hold();
	await page.goto('/');
	await expect(page.getByText('Loading courses for Fall 2025–2026…').first()).toBeAttached();
	await expect(start).toBeVisible();
	release();
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();

	await hold();
	await page.reload();
	await expect(page.getByText('Loading courses for Fall 2025–2026…').first()).toBeAttached();
	await expect(start).toHaveCount(0);
	release();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
});
