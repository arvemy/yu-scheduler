import { describe, expect, it } from 'vitest';
import type { Schedule } from '#lib/types/index.js';
import { isSavedCopy, pngName, scheduleKey, weekFacts } from './saved';

const schedule = (...sessions: [string | null, string | null, string | null][]): Schedule => ({
	sections: sessions.map(([Day, start, end], i) => ({
		course: `A ${i}`,
		section: '1',
		sessions: [{ Day, 'Start Time': start, 'End Time': end, Section: '1' }]
	}))
});

describe('saved schedules', () => {
	it('sums up what sets a week apart', () => {
		expect(
			weekFacts(
				schedule(
					['Monday', '13:40', '16:30'],
					['Monday', '09:40', '11:30'],
					['Wednesday', '10:40', '11:30'],
					['Wednesday', '11:40', '12:30'],
					['Saturday', '08:40', '09:30']
				)
			)
		).toEqual({ daysOff: 3, earliest: 520, gaps: 2 });
	});

	it('has no facts for a schedule without set times', () => {
		expect(weekFacts(schedule([null, null, null]))).toBeNull();
		expect(weekFacts(null)).toBeNull();
	});

	it('recognises the same sections in another order', () => {
		const { sections } = schedule(['Monday', '09:40', '10:30'], ['Tuesday', '09:40', '10:30']);
		expect(scheduleKey({ sections })).toBe(scheduleKey({ sections: [...sections].reverse() }));
	});

	it('recognises a saved copy by its courses, alternatives and blocked hours', () => {
		const shown = schedule(['Monday', '09:40', '10:30']);
		const blocked = [{ day: 'Friday', slot: '08:40-09:30' }];
		const saved = {
			id: 's',
			name: 'Plan',
			term: 'Fall',
			selectedCourses: ['A 0', 'B 1'],
			courseOptionGroups: [['A 0', 'B 1']],
			scheduleData: {
				schedules: [shown],
				warnings: [],
				warning_codes: [],
				time_slots: [],
				days_of_week: []
			},
			blockedHours: blocked,
			activeScheduleIndex: 0,
			savedAt: 1
		};
		const now = { term: 'Fall', schedule: shown, units: [['B 1', 'A 0']], choices: {}, blocked };
		expect(isSavedCopy(saved, now)).toBe(true);
		expect(isSavedCopy(saved, { ...now, term: 'Spring' })).toBe(false);
		expect(isSavedCopy(saved, { ...now, blocked: [] })).toBe(false);
		const chosen = { ...saved, sectionChoices: { 'A 0': '1', 'B 1': null } };
		expect(isSavedCopy(chosen, now)).toBe(false);
		expect(isSavedCopy(chosen, { ...now, choices: { 'A 0': '1' } })).toBe(true);
		expect(isSavedCopy(saved, { ...now, units: [['A 0']] })).toBe(false);
		expect(isSavedCopy(saved, { ...now, units: [['A 0', 'B 1', 'C 1']] })).toBe(false);
	});

	it('makes a name safe for a file', () => {
		expect(pngName('Güz 1/2: "A"')).toBe('Güz 1-2- -A-.png');
		expect(pngName('  ')).toBe('schedule.png');
	});
});
