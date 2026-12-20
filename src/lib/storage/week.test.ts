import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEYS } from './keys.js';
import { loadWeek, storeWeek } from './week.js';

const none = { evenings: false, weekends: false };

describe('week settings', () => {
	beforeEach(() => localStorage.clear());

	it('gives back what was stored', () => {
		expect(loadWeek()).toEqual({ shown: none, needed: none });
		const week = {
			shown: { evenings: true, weekends: false },
			needed: { evenings: false, weekends: true }
		};
		storeWeek(week);
		expect(loadWeek()).toEqual(week);
	});

	it.each(['{', 'null', '3', '{"shown":3,"needed":{"evenings":"yes"}}'])(
		'starts from the usual week when %s is stored',
		(text) => {
			localStorage.setItem(STORAGE_KEYS.WEEK, text);
			expect(loadWeek()).toEqual({ shown: none, needed: none });
		}
	);
});
