import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { addCourse, classBlock, mockCourseApi, seedBrowserState } from './helpers';

const session = (day: string, start: string, end: string, classroom: string) => ({
	Day: day,
	'Start Time': start,
	'End Time': end,
	Section: '01',
	Classroom: classroom
});

// Adds a second term on top of the default single-term mock.
const mockTwoTerms = async (page: Page) => {
	await page.route('**/data/terms/index.json', async (route) => {
		await route.fulfill({
			contentType: 'application/json',
			body: JSON.stringify([
				{ term: '2025-2026 Fall', file: '2025-2026_fall.json' },
				{ term: '2025-2026 Spring', file: '2025-2026_spring.json' }
			])
		});
	});
	await page.route('**/data/terms/2025-2026_spring.json', async (route) => {
		await route.fulfill({
			contentType: 'application/json',
			body: JSON.stringify({ 'CHEM 201': [session('Wednesday', '13:40', '14:30', 'C3')] })
		});
	});
};

test.beforeEach(async ({ page }) => {
	await seedBrowserState(page);
	await mockCourseApi(page);
});

const switchTerm = async (page: Page, from: string, to: string) => {
	await page.getByRole('button', { name: `Term: ${from}` }).click();
	await page.getByRole('menuitemradio', { name: to }).click();
};

test('switching terms restores the selection of each term', async ({ page }) => {
	await mockTwoTerms(page);
	await page.goto('/');

	// The latest term (Spring) opens first; switch to Fall and pick a course.
	await switchTerm(page, 'Spring 2025–2026', 'Fall 2025–2026');
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();

	await switchTerm(page, 'Fall 2025–2026', 'Spring 2025–2026');
	await expect(page.getByRole('button', { name: 'Remove MATH 101' })).toHaveCount(0);
	await addCourse(page, 'chem', /CHEM 201/);
	await expect(classBlock(page, 'CHEM 201')).toBeVisible();

	await switchTerm(page, 'Spring 2025–2026', 'Fall 2025–2026');
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await expect(classBlock(page, 'CHEM 201')).toHaveCount(0);
});

const save = async (page: Page, name: string) => {
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	const dialog = page.getByRole('dialog', { name: 'Save schedule' });
	await expect(dialog.getByLabel('Schedule name')).toBeFocused();
	await dialog.getByLabel('Schedule name').fill(name);
	await dialog.getByRole('button', { name: 'Save schedule' }).click();
	await expect(dialog).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();
};

const openSaved = async (page: Page) => {
	await page.getByRole('button', { name: 'Saved schedules' }).click();
	return page.getByRole('dialog', { name: 'Saved schedules' });
};

const seedSaved = (page: Page, names: string[], term = '2025-2026 Fall') =>
	page.addInitScript(
		([names, term]) => {
			const key = 'yuscheduler_saved_schedules';
			if (localStorage.getItem(key)) return;
			const list = names.map((name, i) => ({
				id: name,
				name,
				term,
				selectedCourses: ['PHYS 101'],
				scheduleData: {
					schedules: [
						{
							sections: [
								{
									course: 'PHYS 101',
									section: '01',
									sessions: [
										{
											Day: 'Tuesday',
											'Start Time': '10:40',
											'End Time': '11:30',
											Section: '01',
											Classroom: 'B2'
										}
									]
								}
							]
						}
					],
					warnings: [],
					warning_codes: [],
					time_slots: [],
					days_of_week: []
				},
				blockedHours: [],
				activeScheduleIndex: 0,
				savedAt: 1000 + i
			}));
			localStorage.setItem(key, JSON.stringify(list));
		},
		[names, term] as const
	);

test('a loaded saved schedule replaces the selection until it is undone', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await save(page, 'Plan A');

	await page.getByRole('button', { name: 'Remove MATH 101' }).click();
	await addCourse(page, 'phys', /PHYS 101/);
	await expect(classBlock(page, 'PHYS 101')).toBeVisible();

	const dialog = await openSaved(page);
	await dialog.getByRole('button', { name: 'Load schedule' }).click();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Remove PHYS 101' })).toHaveCount(0);

	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(classBlock(page, 'PHYS 101')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Remove MATH 101' })).toHaveCount(0);
});

test('a schedule counts as saved only with the same blocked hours', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await save(page, 'Plan A');

	const friday = page.getByRole('button', { name: 'Block Friday 08:40' });
	await friday.click();
	await expect(page.getByRole('button', { name: 'Save', exact: true })).toBeEnabled();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();

	const dialog = await openSaved(page);
	await dialog.getByRole('button', { name: 'Load schedule' }).click();
	await expect(friday).toHaveAttribute('aria-pressed', 'false');
	await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();
});

test('blocking while the term loads keeps what was stored', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();

	let release = () => {};
	const held = new Promise<void>((resolve) => (release = resolve));
	await page.route('**/data/terms/2025-2026_fall.json', async (route) => {
		await held;
		await route.fallback();
	});
	await page.reload();
	await expect(page.getByRole('button', { name: 'Term: Fall 2025–2026' })).toBeVisible();
	const friday = page.getByRole('button', { name: 'Block Friday 08:40' });
	await expect(friday).toHaveAttribute('aria-disabled', 'true');
	await friday.click({ force: true });
	release();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await expect(friday).toHaveAttribute('aria-pressed', 'false');
});

test('undoing a schedule from another term brings both terms back', async ({ page }) => {
	await mockTwoTerms(page);
	await seedSaved(page, ['Autumn']);
	await page.goto('/');
	await addCourse(page, 'chem', /CHEM 201/);
	await expect(classBlock(page, 'CHEM 201')).toBeVisible();

	const dialog = await openSaved(page);
	await expect(dialog.getByText('No saved schedules for Spring 2025–2026')).toBeVisible();
	await dialog.getByRole('button', { name: 'Term: Spring 2025–2026' }).click();
	await page.getByRole('menuitemradio', { name: 'Fall 2025–2026' }).click();
	await dialog.getByRole('button', { name: 'Load schedule' }).click();
	await expect(classBlock(page, 'PHYS 101')).toBeVisible();

	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(classBlock(page, 'CHEM 201')).toBeVisible();
	await switchTerm(page, 'Spring 2025–2026', 'Fall 2025–2026');
	await expect(page.getByRole('heading', { name: 'Start with your courses' })).toBeVisible();
});

test('renames, deletes and restores saved schedules', async ({ page }) => {
	await seedSaved(page, ['Plan A', 'Plan B']);
	await page.goto('/');
	const dialog = await openSaved(page);
	const heading = (name: string) => page.getByRole('heading', { name, exact: true });

	await dialog.getByRole('button', { name: 'Options for Plan A' }).click();
	await page.getByRole('menuitem', { name: 'Rename' }).click();
	const field = page.getByLabel('Schedule name');
	await expect(field).toBeFocused();
	await field.fill('Late starts');
	await field.press('Enter');
	await expect(heading('Late starts')).toBeVisible();

	await dialog.getByRole('button', { name: 'Options for Plan B' }).click();
	await page.getByRole('menuitem', { name: 'Delete' }).click();
	const confirm = page.getByRole('alertdialog');
	await expect(confirm.getByRole('button', { name: 'Cancel' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(heading('Plan B')).toBeVisible();

	await dialog.getByRole('button', { name: 'Delete all' }).click();
	await confirm.getByRole('button', { name: 'Delete 2 schedules' }).click();
	await expect(page.getByText('No saved schedules yet')).toBeVisible();
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect(heading('Plan B')).toBeVisible();
	await expect(heading('Late starts')).toBeVisible();
});

test('asks which schedule to replace when the list is full', async ({ page }) => {
	await seedSaved(
		page,
		Array.from({ length: 10 }, (_, i) => `Plan ${i + 1}`)
	);
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	const dialog = page.getByRole('dialog');
	await expect(dialog.getByRole('radio', { name: /^Plan 1 / })).toBeChecked();
	await dialog.getByText('Plan 2', { exact: true }).click();
	await expect(dialog.getByText('“Plan 2” will be deleted.')).toBeVisible();
	await dialog.getByLabel('Schedule name').fill('New plan');
	await dialog.getByRole('button', { name: 'Replace and save' }).click();

	const names = () =>
		page.evaluate(() =>
			(JSON.parse(localStorage.getItem('yuscheduler_saved_schedules')!) as { name: string }[]).map(
				({ name }) => name
			)
		);
	await expect.poll(names).toContain('New plan');
	expect(await names()).not.toContain('Plan 2');
	await page.getByRole('button', { name: 'Undo' }).click();
	await expect.poll(names).toContain('Plan 2');
	expect(await names()).not.toContain('New plan');
});

test('offers the image when the browser cannot store the schedule', async ({ page }) => {
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await page.evaluate(() => {
		Storage.prototype.setItem = () => {
			throw new DOMException('full', 'QuotaExceededError');
		};
	});
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Save schedule' }).click();
	const download = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Download PNG' }).click();
	expect((await download).suggestedFilename()).toBe('schedule-1.png');
});

test('the welcome stays away once asked to, and About is always there', async ({ page }) => {
	await page.addInitScript(() => {
		if (!sessionStorage.getItem('seen')) localStorage.removeItem('yuScheduler:welcomeDismissed');
		sessionStorage.setItem('seen', 'yes');
	});
	await page.goto('/');
	const welcome = page.getByRole('dialog', { name: 'Welcome to YU Scheduler' });
	await expect(welcome).toBeFocused();
	await welcome.getByRole('checkbox', { name: 'Don’t show again' }).click();
	await welcome.getByRole('button', { name: 'Get started' }).click();
	await expect(welcome).toHaveCount(0);
	expect(await page.evaluate(() => localStorage.getItem('yuScheduler:welcomeDismissed'))).toBe(
		'true'
	);

	await page.getByRole('button', { name: 'About YU Scheduler' }).click();
	const about = page.getByRole('dialog', { name: 'About YU Scheduler' });
	await expect(about.getByRole('link', { name: 'Source code · GitHub' })).toBeVisible();
});

test('the dialogs have no detectable axe violations', async ({ page }) => {
	await seedSaved(
		page,
		Array.from({ length: 10 }, (_, i) => `Plan ${i + 1}`)
	);
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	const check = async () => {
		// Colours are only right once the dialog has faded in.
		await page.waitForTimeout(400);
		const { violations } = await new AxeBuilder({ page }).include('.modal').analyze();
		expect(violations).toEqual([]);
	};

	await page.getByRole('button', { name: 'Save', exact: true }).click();
	await check();
	await page.keyboard.press('Escape');
	const dialog = await openSaved(page);
	await check();
	await dialog.getByRole('button', { name: 'Delete all' }).click();
	await check();
	await page.keyboard.press('Escape');
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: 'About YU Scheduler' }).click();
	await check();
});

test('switching the language updates the interface', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Language: English' }).click();
	await page.getByRole('menuitemradio', { name: 'Türkçe' }).click();

	await expect(page.getByRole('combobox', { name: 'Ders kodu veya adıyla ara' })).toBeVisible();
	await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
});
