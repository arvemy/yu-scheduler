import { expect, test } from '@playwright/test';
import { axe, addCourse, classBlock, mockCourseApi, seedBrowserState } from './helpers';

test.beforeEach(async ({ page }) => {
	await seedBrowserState(page);
	await mockCourseApi(page);
});

test('desktop planner has no detectable axe violations', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 844 });
	await page.goto('/');
	await addCourse(page, 'math', /MATH 101/);
	await addCourse(page, 'phys', /PHYS 101/);
	await expect(classBlock(page, 'PHYS 101')).toBeVisible();

	const check = async () => {
		const { violations } = await axe(page).analyze();
		expect(violations).toEqual([]);
	};
	await check();

	// Names and the text they go with are translated apart from each other.
	await page.addInitScript(() => localStorage.setItem('yuScheduler:locale', 'tr'));
	await page.reload();
	await expect(page.getByRole('heading', { name: 'Derslerim' })).toBeVisible();
	await expect(classBlock(page, 'PHYS 101', 'Ş01')).toBeVisible();
	await check();
});

test('home route meets a local preview performance smoke budget', async ({ page }) => {
	const startedAt = Date.now();
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'YU Scheduler' })).toBeVisible();
	const timeToVisibleHeading = Date.now() - startedAt;

	const metrics = await page.evaluate(() => {
		const navigation = performance.getEntriesByType('navigation')[0] as
			PerformanceNavigationTiming | undefined;
		const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];
		const scriptBytes = resources
			.filter((entry) => entry.initiatorType === 'script')
			.reduce((total, entry) => total + (entry.transferSize || 0), 0);

		return {
			domContentLoadedMs: navigation
				? navigation.domContentLoadedEventEnd - navigation.startTime
				: 0,
			resourceCount: resources.length,
			scriptBytes
		};
	});

	expect(timeToVisibleHeading).toBeLessThan(8_000);
	expect(metrics.domContentLoadedMs).toBeLessThan(5_000);
	expect(metrics.resourceCount).toBeLessThan(100);
	expect(metrics.scriptBytes).toBeLessThan(2_500_000);
});

test('Turkish needs only the small font files', async ({ page }) => {
	await page.addInitScript(() => localStorage.setItem('yuScheduler:locale', 'tr'));
	const fonts = new Set<string>();
	page.on('request', (request) => {
		if (request.resourceType() === 'font') fonts.add(new URL(request.url()).pathname);
	});
	await page.goto('/');
	await expect(page.getByRole('heading', { name: 'Derslerim' })).toBeVisible();
	await page.waitForLoadState('networkidle');
	expect([...fonts].sort()).toEqual(['/fonts/inter-latin.woff2', '/fonts/inter-turkish.woff2']);
});
