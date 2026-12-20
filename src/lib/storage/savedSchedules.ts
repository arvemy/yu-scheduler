import type { SavedSchedule } from '#lib/types/index.js';
import {
	parseStoredJson,
	storeJson,
	type ValidationResult,
	validateSavedSchedule
} from '#lib/utils/storage.js';

import { STORAGE_KEYS } from './keys';

const STORAGE_KEY = STORAGE_KEYS.SAVED_SCHEDULES;
export const MAX_SAVED_SCHEDULES = 10;

const generateId = (): string => `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;

const validateSavedSchedules = (value: unknown): ValidationResult<SavedSchedule[]> => {
	if (!Array.isArray(value)) {
		return { success: false, error: 'Saved schedules must be an array' };
	}

	const validated: SavedSchedule[] = [];
	for (const item of value) {
		const result = validateSavedSchedule(item);
		if (!result.success || !result.data) continue;
		validated.push(result.data);
	}

	return { success: true, data: validated };
};

export const getSavedSchedules = (): SavedSchedule[] => {
	const result = parseStoredJson(STORAGE_KEY, validateSavedSchedules);
	if (!result.success || !result.data) return [];
	return result.data.sort((a, b) => b.savedAt - a.savedAt);
};

export const renameSavedSchedule = (id: string, newName: string): void => {
	const existingSchedules = getSavedSchedules();
	const schedule = existingSchedules.find((entry) => entry.id === id);
	if (!schedule) {
		throw new Error('Schedule not found.');
	}
	schedule.name = newName.trim() || schedule.name;
	if (!storeJson(STORAGE_KEY, existingSchedules)) {
		throw new Error('Failed to rename schedule.');
	}
};

const storeSaved = (schedules: SavedSchedule[]): void => {
	if (!storeJson(STORAGE_KEY, schedules)) throw new Error('Failed to store saved schedules.');
};

/** Save a schedule, in place of `replaceId` when the list is full. */
export const addSavedSchedule = (
	schedule: Omit<SavedSchedule, 'id' | 'savedAt'>,
	replaceId?: string
): SavedSchedule => {
	const added = { ...schedule, id: generateId(), savedAt: Date.now() };
	storeSaved([added, ...getSavedSchedules().filter(({ id }) => id !== replaceId)]);
	return added;
};

export const removeSavedSchedules = (ids: readonly string[]): void =>
	storeSaved(getSavedSchedules().filter(({ id }) => !ids.includes(id)));

/**
 * Bring removed schedules back, even if the list has been filled since. `insteadOf`
 * is removed in the same write, so that a failure leaves the list as it was.
 */
export const restoreSavedSchedules = (
	schedules: readonly SavedSchedule[],
	insteadOf?: string
): void => {
	const current = getSavedSchedules().filter(({ id }) => id !== insteadOf);
	const missing = schedules.filter(({ id }) => !current.some((saved) => saved.id === id));
	storeSaved([...current, ...missing]);
};
