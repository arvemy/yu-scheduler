import { expect, test, type Page } from '@playwright/test';
import { axe, classBlock, mockCourseApi, seedBrowserState } from './helpers';

const button = (page: Page, name: string | RegExp) =>
	page.getByRole('button', { name, exact: true });
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true });
const slot = (page: Page, name: string) => button(page, `Block ${name}`);

/** From the empty week: search for both courses, add them and go back to the week. */
const addBoth = async (page: Page) => {
	await button(page, 'Add courses').click();
	await button(page, 'Search by course code or name').click();
	const search = page.getByRole('searchbox');
	await expect(search).toBeFocused();
	await search.fill('101');
	await button(page, /^MATH 101/).click();
	await button(page, /^PHYS 101/).click();
	await button(page, 'Done · 2 selected').click();
	await expect(heading(page, 'My courses')).toBeFocused();
	await button(page, 'View 1 schedule').click();
};

test.beforeEach(async ({ page }) => {
	await seedBrowserState(page);
	await mockCourseApi(page);
});

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

	test('adds courses and shows the week a day at a time', async ({ page }) => {
		await page.goto('/');
		await expect(heading(page, 'Start with your courses')).toBeVisible();
		await addBoth(page);

		await expect(classBlock(page, 'MATH 101', 'Section 01')).toBeVisible();
		await expect(classBlock(page, 'PHYS 101', 'Section 01')).toHaveCount(0);
		await button(page, /^Tuesday, 1 course/).click();
		await classBlock(page, 'PHYS 101', 'Section 01').click();
		const details = page.getByRole('dialog', { name: 'PHYS 101' });
		await expect(details.getByText('10:40 – 11:30 · B2')).toBeVisible();
		await details.getByRole('button', { name: 'Done' }).click();
		await expect(details).toHaveCount(0);
	});

	test('the back button closes a page, not the planner', async ({ page }) => {
		await page.goto('/');
		await button(page, 'Add courses').click();
		await button(page, /^PHYS 1 course/).click();
		await expect(button(page, /^PHYS 101/)).toBeVisible();
		await page.goBack();
		await expect(heading(page, 'My courses')).toBeVisible();
		await page.goBack();
		await expect(heading(page, 'Start with your courses')).toBeVisible();
	});

	test('blocks hours only once they are applied', async ({ page }) => {
		await page.goto('/');
		await button(page, 'Block time').click();
		await slot(page, 'Monday 08:40').click();
		await button(page, 'Back').click();
		await expect(page.getByText('Blocked time not changed')).toBeVisible();
		await button(page, 'Apply').click();

		await button(page, 'Block time').click();
		await expect(slot(page, 'Monday 08:40')).toHaveAttribute('aria-pressed', 'true');
		await button(page, 'Clear day').click();
		await button(page, /^Tuesday/).click();
		await button(page, 'Block all day').click();
		await button(page, 'Apply changes').click();
		const blocked = await page.evaluate(
			() =>
				JSON.parse(localStorage.getItem('yuScheduler:2025-2026 Fall:blockedHours')!) as {
					day: string;
				}[]
		);
		expect(blocked).toHaveLength(15);
		expect(new Set(blocked.map(({ day }) => day))).toEqual(new Set(['Tuesday']));
	});

	test('never hides evenings that are blocked while hours are chosen', async ({ page }) => {
		await page.goto('/');
		await button(page, 'Block time').click();
		await expect(slot(page, 'Monday 17:40')).toBeVisible();
		await expect(slot(page, 'Monday 18:40')).toHaveCount(0);
		await button(page, 'Block all day').click();
		await expect(slot(page, 'Monday 18:40')).toHaveAttribute('aria-pressed', 'true');
		await slot(page, 'Monday 08:40').click();
		await button(page, 'Apply changes').click();

		await button(page, 'Block time').click();
		await expect(slot(page, 'Monday 18:40')).toHaveAttribute('aria-pressed', 'true');
		await button(page, 'Clear day').click();
		await expect(slot(page, 'Monday 18:40')).toHaveAttribute('aria-pressed', 'false');
	});

	test('blocks a range by dragging a finger', async ({ page, context }) => {
		await page.goto('/');
		await button(page, 'Block time').click();
		const centre = async (name: string) => {
			const box = (await slot(page, name).boundingBox())!;
			return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
		};
		const [from, to] = [await centre('Monday 09:40'), await centre('Monday 12:40')];
		const session = await context.newCDPSession(page);
		const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: (typeof from)[]) =>
			session.send('Input.dispatchTouchEvent', { type, touchPoints: points });
		await touch('touchStart', [from]);
		await touch('touchMove', [{ x: from.x, y: (from.y + to.y) / 2 }]);
		await touch('touchMove', [to]);
		await touch('touchEnd', []);

		for (const time of ['09:40', '10:40', '11:40', '12:40']) {
			await expect(slot(page, `Monday ${time}`)).toHaveAttribute('aria-pressed', 'true');
		}
		await expect(slot(page, 'Monday 08:40')).toHaveAttribute('aria-pressed', 'false');
		await expect(slot(page, 'Monday 13:40')).toHaveAttribute('aria-pressed', 'false');
	});

	test('explains a conflict above the courses', async ({ page }) => {
		await page.goto('/');
		await addBoth(page);
		await button(page, 'Block time').click();
		await button(page, 'Block all day').click();
		await button(page, 'Apply changes').click();
		await expect(heading(page, 'No schedule fits these hours')).toBeVisible();

		await button(page, 'My courses · 2').click();
		await expect(button(page, 'No schedule to view')).toBeDisabled();
		await expect(button(page, 'Search by course code or name')).toBeEnabled();
		await button(page, 'Unblock these hours').click();
		await button(page, 'View 1 schedule').click();
		await expect(classBlock(page, 'MATH 101', 'Section 01')).toBeVisible();
	});

	test('chooses a section from a sheet', async ({ page }) => {
		await page.goto('/');
		await button(page, 'Add courses').click();
		await button(page, /^SOFL 1 course/).click();
		await button(page, /^SOFL 499/).click();
		await button(page, 'Done · 1 selected').click();
		await button(page, /^SOFL 499: Any section/).click();
		const sheet = page.getByRole('dialog', { name: 'SOFL 499 sections' });
		await sheet.getByRole('radio', { name: /Section 02/ }).click();
		await sheet.getByRole('button', { name: 'Done' }).click();
		await expect(button(page, /^SOFL 499: Section 02/)).toBeVisible();
	});

	test('saves, renames and deletes a schedule', async ({ page }) => {
		await page.goto('/');
		await addBoth(page);
		await button(page, 'Save').click();
		await page.getByLabel('Schedule name').fill('Plan A');
		await button(page, 'Save schedule').click();
		await button(page, 'Saved').click();

		await expect(page.getByText('Current schedule')).toBeVisible();
		await button(page, 'Options for Plan A').click();
		await button(page, 'Rename').click();
		await page.getByLabel('Schedule name').fill('Plan B');
		await button(page, 'Save changes').click();
		await expect(heading(page, 'Plan B')).toBeVisible();

		await button(page, 'Options for Plan B').click();
		await button(page, 'Delete').click();
		await button(page, 'Delete schedule').click();
		await expect(page.getByText('No saved schedules yet')).toBeVisible();
		await button(page, 'Undo').click();
		await expect(heading(page, 'Plan B')).toBeVisible();
	});

	test('goes back to the current term when the last schedule of another is deleted', async ({
		page
	}) => {
		await page.goto('/');
		await addBoth(page);
		await button(page, 'Save').click();
		await page.getByLabel('Schedule name').fill('Plan A');
		await button(page, 'Save schedule').click();
		await expect(button(page, 'Saved')).toBeVisible();
		await page.evaluate(() => {
			const key = 'yuscheduler_saved_schedules';
			const [plan] = JSON.parse(localStorage.getItem(key)!) as object[];
			const old = { ...plan, id: 'old', name: 'Old plan', term: '2024-2025 Spring' };
			localStorage.setItem(key, JSON.stringify([plan, old]));
		});

		await button(page, 'Saved').click();
		await button(page, 'Term: Fall 2025–2026').click();
		await page.getByRole('menuitemradio', { name: 'Spring 2024–2025' }).click();
		await button(page, 'Options for Old plan').click();
		await button(page, 'Delete').click();
		await button(page, 'Delete schedule').click();
		await expect(heading(page, 'Plan A')).toBeVisible();
	});

	test('changes the week and the language in the settings', async ({ page }) => {
		await page.goto('/');
		await expect(button(page, /^Saturday/)).toHaveCount(0);
		await button(page, 'Settings').click();
		await page.getByRole('switch', { name: 'Show weekends' }).click();
		await page.getByRole('radio', { name: 'Türkçe' }).click();
		await button(page, 'Bitti').click();
		await expect(button(page, /^Cumartesi/)).toBeVisible();
		await expect(button(page, 'Ders ekle')).toBeVisible();
		// The week is remembered. The language is too, but these tests set it each time.
		await page.reload();
		await expect(button(page, /^Saturday/)).toBeVisible();
	});

	test('says which course keeps the evenings and the weekend on', async ({ page }) => {
		const at = (Day: string, start: string, end: string) => [
			{ Day, 'Start Time': start, 'End Time': end, Section: '1', Classroom: null }
		];
		await page.route('**/data/terms/2025-2026_fall.json', (route) =>
			route.fulfill({
				json: {
					'ABT 101': at('Monday', '18:40', '21:30'),
					'ABT 102': at('Saturday', '09:40', '10:30')
				}
			})
		);
		await page.goto('/');
		const evenings = page.getByRole('switch', { name: 'Show evenings' });
		const weekends = page.getByRole('switch', { name: 'Show weekends' });
		await button(page, 'Settings').click();
		await expect(evenings).toBeEnabled();
		await expect(evenings).not.toBeChecked();
		await button(page, 'Done').click();

		await button(page, 'Add courses').click();
		await button(page, 'Search by course code or name').click();
		await page.getByRole('searchbox').fill('ABT');
		await button(page, /^ABT 101/).click();
		await button(page, /^ABT 102/).click();
		await button(page, 'Done · 2 selected').click();
		await button(page, 'View 1 schedule').click();
		await button(page, 'Settings').click();
		for (const [control, reason] of [
			[evenings, 'Evenings shown for ABT 101'],
			[weekends, 'Weekend shown for ABT 102']
		] as const) {
			await expect(control).toBeChecked();
			await expect(control).toBeDisabled();
			await expect(control).toHaveAccessibleDescription(reason);
		}
		await button(page, 'Done').click();

		// Without a schedule, the hours that are in the way keep them on.
		await button(page, 'Block time').click();
		await button(page, 'Block all day').click();
		await button(page, 'Apply changes').click();
		await expect(heading(page, 'No schedule fits these hours')).toBeVisible();
		await button(page, 'Settings').click();
		await expect(evenings).toBeDisabled();
		await expect(evenings).toHaveAccessibleDescription('Evenings shown for ABT 101');
		await expect(weekends).toBeEnabled();
		await expect(weekends).not.toBeChecked();
	});

	test('has no detectable axe violations', async ({ page }) => {
		test.slow();
		await page.goto('/');
		const check = async () => {
			// Colours are only right once a sheet has come up.
			await page.waitForTimeout(400);
			const { violations } = await axe(page).analyze();
			expect(violations).toEqual([]);
		};
		await check();
		await addBoth(page);
		await check();
		await button(page, 'My courses · 2').click();
		await check();
		await button(page, /^MATH 101: Any section/).click();
		await check();
		await page.keyboard.press('Escape');
		await button(page, 'Search by course code or name').click();
		await page.getByRole('searchbox').fill('101');
		await check();
		await page.goBack();
		await page.goBack();
		await button(page, 'Block time').click();
		await check();
		await page.goBack();
		await button(page, 'Saved schedules').click();
		await check();
		await page.goBack();
		await button(page, 'Settings').click();
		await check();
	});
});

test.describe('on a tablet', () => {
	test.use({ viewport: { width: 768, height: 1024 }, hasTouch: true });

	test('shows the whole week, with the courses on a page of their own', async ({ page }) => {
		await page.goto('/');
		await addBoth(page);
		await expect(classBlock(page, 'MATH 101')).toBeVisible();
		await expect(classBlock(page, 'PHYS 101')).toBeVisible();

		await button(page, 'Block time').click();
		await button(page, 'Block all of Friday').click();
		await slot(page, 'Thursday 08:40').click();
		await button(page, 'Apply changes').click();
		await expect(slot(page, 'Friday 17:40')).toHaveAttribute('aria-pressed', 'true');
		await expect(slot(page, 'Thursday 08:40')).toHaveAttribute('aria-pressed', 'true');

		const { violations } = await axe(page).analyze();
		expect(violations).toEqual([]);
	});
});
