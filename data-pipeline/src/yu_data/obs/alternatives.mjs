// Read explicitly selected OBS curricula, keeping them separate from the default grids.
import { chromium } from '@playwright/test';
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const [directory, ...selections] = process.argv.slice(2);
if (!directory || !selections.length || selections.some(s => !/^\d+:\d+(,\d+)*$/.test(s))) {
	throw Error('Usage: node alternatives.mjs <cache> <program>:<curriculum>[,<curriculum>...] ...');
}
const folder = join(directory, 'alternatives');
mkdirSync(folder, { recursive: true });
const browser = await chromium.launch({ headless: false });
function check(response) {
	if (!response?.ok()) {
		throw Error(`OBS HTTP ${response?.status()}, Retry-After ${response?.headers()['retry-after'] ?? 'unknown'}`);
	}
}
async function collect(unit, ids) {
	const missing = ids.filter(id => !existsSync(join(folder, `${unit}-${id}-tr`)));
	if (!missing.length) return;
	// OBS retains curriculum selection in the page session. Start each program
	// in its own page so a prior program cannot affect the year selection.
	const page = await browser.newPage();
	try {
		await page.route('**/*', route =>
			route.request().isNavigationRequest() ? route.continue() : route.abort()
		);
		await wait(5000);
		check(await page.goto('https://obs.yasar.edu.tr/oibs/bologna/progCourses.aspx?lang=tr&curSunit=' + unit));
		const years = page.locator('#cmbYillar');
		for (const id of missing) {
			const file = join(folder, `${unit}-${id}-tr`);
			if (!(await years.count())) throw Error('Missing OBS year selection for ' + file);
			if (await years.inputValue() !== id) {
				await wait(5000);
				const [response] = await Promise.all([
					page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
					years.selectOption(id)
				]);
				check(response);
			}
			if (!(await years.count()) || await years.inputValue() !== id ||
				!(await page.locator('#grdBolognaDersler').count())) {
				throw Error('Unexpected curriculum for ' + file + ' at ' + page.url());
			}
			writeFileSync(file + '.tmp', await page.content());
			renameSync(file + '.tmp', file);
			console.log('Saved', file);
		}
	} finally {
		await page.close();
	}
}

try {
	for (const selection of selections) {
		const [unit, ids] = selection.split(':');
		await collect(unit, ids.split(','));
	}
} finally {
	await browser.close();
}
