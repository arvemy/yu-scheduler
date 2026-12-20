import AxeBuilder from '@axe-core/playwright';
import type { Page } from '@playwright/test';

export const seedBrowserState = async (page: Page) => {
	await page.addInitScript(() => {
		localStorage.setItem('yuScheduler:welcomeDismissed', 'true');
		localStorage.setItem('yuScheduler:locale', 'en');
	});
};

export const mockCourseApi = async (page: Page) => {
	await page.route('**/data/terms/index.json', async (route) => {
		await route.fulfill({
			contentType: 'application/json',
			body: JSON.stringify([{ term: '2025-2026 Fall', file: '2025-2026_fall.json' }])
		});
	});

	await page.route('**/data/terms/2025-2026_fall.json', async (route) => {
		await route.fulfill({
			contentType: 'application/json',
			body: JSON.stringify({
				'MATH 101': [
					{
						Day: 'Monday',
						'Start Time': '09:40',
						'End Time': '10:30',
						Section: '01',
						Classroom: 'A1'
					}
				],
				'PHYS 101': [
					{
						Day: 'Tuesday',
						'Start Time': '10:40',
						'End Time': '11:30',
						Section: '01',
						Classroom: 'B2'
					}
				],
				'SOFL 499': ['01', '02'].map((Section) => ({
					Day: null,
					'Start Time': null,
					'End Time': null,
					Section,
					Classroom: null
				}))
			})
		});
	});
};

/** Find a course in the desktop planner and add it. */
export const addCourse = async (page: Page, query: string, course: RegExp) => {
	const search = page.getByRole('combobox', { name: 'Search by course code or name' });
	await search.fill(query);
	await page.getByRole('option', { name: course }).click();
	await search.press('Escape');
};

/** The block of a course on the week. */
export const classBlock = (page: Page, course: string, section = 'S01') =>
	page.getByRole('button', { name: new RegExp(`^${course}.* ${section}`) });

/** Axe, with the check Lighthouse adds: a control's name contains the text it shows. */
export const axe = (page: Page) =>
	new AxeBuilder({ page }).options({
		rules: { 'label-content-name-mismatch': { enabled: true } }
	});
