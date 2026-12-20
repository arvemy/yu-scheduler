import { storeJson } from '#lib/utils/storage.js';
import { STORAGE_KEYS } from './keys.js';

export interface WeekParts {
	evenings: boolean;
	weekends: boolean;
}

export interface StoredWeek {
	/** What the student asked to see */
	shown: WeekParts;
	/** What the classes needed last time, to draw the week at its size while they load */
	needed: WeekParts;
}

const parts = (value: unknown): WeekParts => {
	const { evenings, weekends } = (value ?? {}) as Partial<Record<keyof WeekParts, unknown>>;
	return { evenings: evenings === true, weekends: weekends === true };
};

export const loadWeek = (): StoredWeek => {
	let stored: Partial<StoredWeek> | null = null;
	try {
		stored = JSON.parse(localStorage.getItem(STORAGE_KEYS.WEEK) ?? 'null');
	} catch {
		// Not readable: start from the usual week.
	}
	return { shown: parts(stored?.shown), needed: parts(stored?.needed) };
};

export const storeWeek = (week: StoredWeek): void => {
	storeJson(STORAGE_KEYS.WEEK, week);
};
