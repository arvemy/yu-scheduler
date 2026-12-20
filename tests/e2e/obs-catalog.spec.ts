import { expect, test } from '@playwright/test';

test('Turkish planner renders untranslated titles and opens course-specific OBS links', async ({
	page
}) => {
	await page.addInitScript(() => {
		localStorage.setItem('yuScheduler:welcomeDismissed', 'true');
		localStorage.setItem('yuScheduler:locale', 'tr');
	});
	await page.route('**/data/terms/index.json', (route) =>
		route.fulfill({ json: [{ term: '2026-2027 Fall', file: '2026-2027_fall.json' }] })
	);
	await page.goto('/');
	const search = page.getByRole('combobox', { name: 'Ders kodu veya adıyla ara' });
	await search.fill('ADSG 5609');
	await expect(page.getByRole('option', { name: /ADSG 5609/ })).toContainText('Visual Culture');
	for (const [code, credits] of [
		['MOTP 1113', '4 AKTS'],
		['COMP 4851', '6 AKTS'],
		['IE 4830', '4 AKTS']
	]) {
		await search.fill(code);
		await expect(page.getByRole('option', { name: new RegExp(code) })).toContainText(credits);
	}
	await search.fill('COMP 5600');
	await page.getByRole('option', { name: /COMP 5600/ }).click();
	await search.press('Escape');
	await page.getByRole('button', { name: /COMP 5600.*Şube seçin/ }).click();
	await expect(page.getByRole('link', { name: /Dersi OBS’de gör/ }).first()).toHaveAttribute(
		'href',
		/^https:\/\/obs\.yasar\.edu\.tr\/oibs\/bologna\/progCourseDetails\.aspx\?curCourse=\d+&lang=tr$/
	);
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: /^Program:/ }).click();
	await expect(page.getByText('Doktora programları', { exact: true })).toBeVisible();
	await expect(page.getByText('Sanatta yeterlik programları', { exact: true })).toBeVisible();
});
