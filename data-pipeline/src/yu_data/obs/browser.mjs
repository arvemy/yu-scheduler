// Run from data-pipeline with the scheduler's Playwright installation.
import { chromium } from '@playwright/test';
import { existsSync, readFileSync, writeFileSync, renameSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';

const [directory, ...units] = process.argv.slice(2);
const browser = await chromium.launch({ headless: false });
try {
	const page = await browser.newPage({ javaScriptEnabled: false });
	// The server renders the entire grid. No images, scripts or fonts are needed.
	await page.route('**/*', (route) =>
		route.request().isNavigationRequest() ? route.continue() : route.abort()
	);
	async function load(key, path, selector) {
		const file = join(directory, key);
		if (existsSync(file)) return readFileSync(file, 'utf8');
		await wait(5000);
		const response = await page.goto('https://obs.yasar.edu.tr/oibs/bologna/' + path, {
			waitUntil: 'domcontentloaded'
		});
		if (!response.ok()) {
			const retry = response.headers()['retry-after'];
			throw Error(`${key}: HTTP ${response.status()}${retry ? ', Retry-After ' + retry : ''}`);
		}
		if (!(await page.locator(selector).count())) throw Error(`Unexpected OBS page for ${key}`);
		const html = await response.text();
		writeFileSync(file + '.tmp', html);
		renameSync(file + '.tmp', file);
		console.log('Saved', key);
		return html;
	}

	const doctoral = new Set();
	for (const lang of ['tr', 'en']) {
		const html = await load('dok-' + lang, 'unitSelection.aspx?type=dok&lang=' + lang, '#accordion');
		for (const match of html.matchAll(/curSunit=(\d+)/g)) doctoral.add(match[1]);
	}
	if (!doctoral.size) throw Error('Empty doctoral program list');
	for (const unit of new Set([...doctoral, ...units])) {
		for (const lang of doctoral.has(unit) ? ['tr', 'en'] : ['tr']) {
			await load(`${unit}-${lang}`, `progCourses.aspx?lang=${lang}&curSunit=${unit}`, '#cmbYillar, #grdBolognaDersler');
		}
	}
} finally {
	await browser.close();
}
