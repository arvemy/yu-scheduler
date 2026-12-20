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

for (const locale of ['tr', 'en']) {
	test(`Curriculum links and year selection in ${locale}`, async ({ page }) => {
		await page.addInitScript((language) => {
			localStorage.setItem('yuScheduler:welcomeDismissed', 'true');
			localStorage.setItem('yuScheduler:locale', language);
		}, locale);
		await page.route('**/data/terms/index.json', (route) =>
			route.fulfill({ json: [{ term: '2026-2027 Fall', file: '2026-2027_fall.json' }] })
		);
		await page.goto('/');
		const tr = locale === 'tr';
		const search = page.getByRole('combobox', {
			name: tr ? 'Ders kodu veya adıyla ara' : 'Search by course code or name'
		});
		await search.fill('SE 4852');
		const result = page.getByRole('option', { name: /SE 4852/ });
		await expect(result).toContainText('6 AKTS');
		await result.click();
		await search.press('Escape');
		await page
			.getByRole('button', { name: tr ? /SE 4852.*Şube seçin/ : /SE 4852.*Choose a section/ })
			.click();
		const link = page.getByRole('link', { name: tr ? 'Müfredatta gör' : 'View in curriculum' });
		await expect(link).toHaveAttribute(
			'href',
			'https://feng.yasar.edu.tr/wp-content/uploads/2026/04/YU-COOP_Feng_Ek1.pdf#page=7'
		);

		await page.keyboard.press('Escape');
		await search.fill('MRRP 2033');
		await page.getByRole('option', { name: /MRRP 2033/ }).click();
		await search.press('Escape');
		await page
			.getByRole('button', { name: tr ? /MRRP 2033.*Şube seçin/ : /MRRP 2033.*Choose a section/ })
			.click();
		await expect(link).toHaveAttribute(
			'href',
			`https://obs.yasar.edu.tr/oibs/bologna/progCourses.aspx?curSunit=401159&lang=${locale}`
		);
		const hint = tr ? '2025–2026 müfredatını seçin.' : 'Select the 2025–2026 curriculum.';
		await expect(page.getByText(hint, { exact: true })).toBeVisible();
		await expect(link).toHaveAccessibleDescription(hint);
	});
}
