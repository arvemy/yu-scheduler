import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ScheduleData } from '#lib/types/index.js';
import { STORAGE_KEYS } from './keys';
import {
	addSavedSchedule,
	getSavedSchedules,
	removeSavedSchedules,
	renameSavedSchedule,
	restoreSavedSchedules
} from './savedSchedules';

const scheduleData: ScheduleData = {
	schedules: [
		{
			sections: [
				{
					course: 'MATH 101',
					section: '01',
					sessions: [
						{
							Day: 'Monday',
							'Start Time': '09:40',
							'End Time': '10:30',
							Section: '01',
							Classroom: 'A1'
						}
					]
				}
			]
		},
		{
			sections: [
				{
					course: 'PHYS 101',
					section: '02',
					sessions: [
						{
							Day: 'Tuesday',
							'Start Time': '10:40',
							'End Time': '11:30',
							Section: '02',
							Classroom: 'B2'
						}
					]
				}
			]
		}
	],
	warnings: [],
	warning_codes: [],
	time_slots: ['09:40-10:30', '10:40-11:30'],
	days_of_week: ['Monday', 'Tuesday']
};

describe('saved schedule storage', () => {
	beforeEach(() => {
		vi.restoreAllMocks();
		vi.useRealTimers();
		localStorage.clear();
	});

	const entry = {
		name: 'Old',
		term: '2025-2026 Fall',
		selectedCourses: ['MATH 101'],
		scheduleData,
		blockedHours: [],
		activeScheduleIndex: 0
	};

	it('renames and removes schedules', () => {
		const saved = addSavedSchedule(entry);
		renameSavedSchedule(saved.id, ' Renamed ');
		expect(getSavedSchedules()[0].name).toBe('Renamed');

		removeSavedSchedules([saved.id]);
		expect(getSavedSchedules()).toEqual([]);
	});

	it('replaces a chosen schedule and can bring it back', () => {
		const old = addSavedSchedule(entry);
		const added = addSavedSchedule({ ...entry, name: 'New' }, old.id);
		expect(getSavedSchedules().map(({ name }) => name)).toEqual(['New']);

		const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new DOMException('full', 'QuotaExceededError');
		});
		expect(() => restoreSavedSchedules([old], added.id)).toThrow();
		expect(getSavedSchedules()).toEqual([added]);
		setItem.mockRestore();

		restoreSavedSchedules([old], added.id);
		restoreSavedSchedules([old]);
		expect(getSavedSchedules()).toEqual([old]);
	});

	it('throws instead of losing a schedule the browser has no room for', () => {
		vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
			throw new DOMException('full', 'QuotaExceededError');
		});
		expect(() => restoreSavedSchedules([])).toThrow();
	});

	it('filters invalid stored schedule entries instead of crashing', () => {
		localStorage.setItem(
			STORAGE_KEYS.SAVED_SCHEDULES,
			JSON.stringify([
				{
					id: 'ok',
					name: 'Valid',
					term: '2025-2026 Fall',
					selectedCourses: ['MATH 101'],
					scheduleData,
					blockedHours: [],
					activeScheduleIndex: 0,
					savedAt: 1
				},
				{ id: 'bad', selectedCourses: [1, 2, 3] }
			])
		);

		expect(getSavedSchedules().map((schedule) => schedule.id)).toEqual(['ok']);
	});
});
