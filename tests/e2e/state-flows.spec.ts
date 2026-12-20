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

test('a loaded saved schedule replaces the current selection', async ({ page }) => {
	await page.goto('/');

	await addCourse(page, 'math', /MATH 101/);
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await page.getByRole('button', { name: 'Save', exact: true }).click();
	const saveDialog = page.getByRole('dialog');
	await saveDialog.getByPlaceholder('Schedule Name').fill('Plan A');
	await saveDialog.getByRole('button', { name: 'Save', exact: true }).click();
	await expect(saveDialog).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Saved', exact: true })).toBeVisible();

	await page.getByRole('button', { name: 'Remove MATH 101' }).click();
	await addCourse(page, 'phys', /PHYS 101/);
	await expect(classBlock(page, 'PHYS 101')).toBeVisible();

	await page.getByRole('button', { name: 'Saved schedules' }).click();
	await page.getByRole('dialog').getByRole('button', { name: 'Load Schedule' }).click();
	await expect(classBlock(page, 'MATH 101')).toBeVisible();
	await expect(page.getByRole('button', { name: 'Remove PHYS 101' })).toHaveCount(0);
});

test('switching the language updates the interface', async ({ page }) => {
	await page.goto('/');
	await page.getByRole('button', { name: 'Language: English' }).click();
	await page.getByRole('menuitemradio', { name: 'Türkçe' }).click();

	await expect(page.getByRole('combobox', { name: 'Ders kodu veya adıyla ara' })).toBeVisible();
	await expect(page.locator('html')).toHaveAttribute('lang', 'tr');
});
