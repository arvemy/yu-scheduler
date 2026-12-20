import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { GenerateScheduleRequest, SessionData } from '#lib/types/index.js';

const session = (Day: string | null, start: string | null, end: string | null, Section: string) =>
	({ Day, 'Start Time': start, 'End Time': end, Section }) satisfies SessionData;

const TERM = '2025-2026 Fall';
const SLOT = '08:40-09:30';
const data: Record<string, SessionData[]> = {
	'A 1': [
		session('Monday', '08:40', '09:30', '1'),
		session('Tuesday', '08:40', '09:30', '2'),
		session('Friday', '08:40', '09:30', '3')
	],
	// Each alternative fits one section of F 1 only.
	'F 1': [session('Monday', '10:40', '11:30', 'A'), session('Tuesday', '10:40', '11:30', 'B')],
	'G 1': [session('Monday', '10:40', '11:30', '1')],
	'H 1': [session('Tuesday', '10:40', '11:30', '1')],
	'B 1': [session('Wednesday', '08:40', '09:30', '1')],
	'C 1': [session('Wednesday', '08:40', '09:30', '1')],
	'D 1': [session(null, null, null, '1')],
	'E 1': [session(null, null, null, '1'), session(null, null, null, '2')]
};

const loadTermData = vi.fn((term: string) => Promise.resolve({ term, data }));
vi.mock('#lib/scheduler/api.js', () => ({
	listTerms: () => Promise.resolve([TERM]),
	loadTermData: (term: string) => loadTermData(term),
	loadCatalog: () => Promise.resolve({ academic_year: '', courses: {}, programs: [] })
}));
// The real engine, without the worker around it.
vi.mock('#lib/scheduler/workerClient.js', async () => {
	const { generateScheduleFromData } = await import('#lib/scheduler/engine.js');
	return {
		generateSchedule: (request: GenerateScheduleRequest) =>
			Object.assign(Promise.resolve(generateScheduleFromData(request, data)), { cancel: () => {} })
	};
});

const { Planner } = await import('./planner.svelte.js');

const start = async (stored: Record<string, unknown> = {}) => {
	for (const [key, value] of Object.entries(stored)) {
		localStorage.setItem(`yuScheduler:${TERM}:${key}`, JSON.stringify(value));
	}
	const planner = new Planner();
	await planner.start();
	await settle(planner);
	return planner;
};
const settle = (planner: { updating: boolean }) =>
	vi.waitFor(() => expect(planner.updating).toBe(false));

describe('Planner', () => {
	beforeEach(() => localStorage.clear());

	it('restores a term and stores changes to it', async () => {
		const planner = await start({ selectedCourses: ['A 1', 'B 1'], activeTab: 1 });
		expect(planner.schedules).toHaveLength(3);
		expect(planner.index).toBe(1);

		planner.removeCourse('B 1');
		await settle(planner);
		expect((await start()).courses).toEqual(['A 1']);
	});

	it('stays on the schedule on screen while it is still possible', async () => {
		const planner = await start({ selectedCourses: ['A 1'] });
		planner.step(1);
		planner.step(1);
		const shown = planner.schedule?.sections[0].section;

		planner.setBlocked([{ day: 'Monday', slot: '08:40-09:30' }], true);
		await settle(planner);
		expect(planner.schedules).toHaveLength(2);
		expect(planner.schedule?.sections[0].section).toBe(shown);
	});

	it('explains an overlap and solves it with alternatives', async () => {
		const planner = await start({ selectedCourses: ['B 1', 'C 1'] });
		expect(planner.issue?.kind).toBe('overlap');
		expect([...planner.conflicts]).toEqual(['B 1', 'C 1']);

		planner.makeAlternatives('B 1', 'C 1');
		await settle(planner);
		expect(planner.units).toEqual([['B 1', 'C 1']]);
		expect(planner.issue).toBeNull();
		expect(planner.schedules).toHaveLength(2);
	});

	it('notices a stored section that is no longer offered', async () => {
		const planner = await start({ selectedCourses: ['A 1'], sectionChoices: { 'A 1': '9' } });
		expect(planner.issue).toMatchObject({ kind: 'section-gone', section: '9' });
		planner.chooseSection('A 1', null);
		await settle(planner);
		expect(planner.schedules).toHaveLength(3);
	});

	it('keeps courses without a set time apart from the week', async () => {
		const planner = await start({ selectedCourses: ['A 1', 'D 1', 'E 1'] });
		expect(planner.issue).toBeNull();
		expect(planner.schedules).toHaveLength(3);
		expect(planner.untimed).toEqual([
			{ course: 'D 1', section: '1' },
			{ course: 'E 1', section: null }
		]);
	});

	it('clears everything and undoes it', async () => {
		const blocked = [{ day: 'Monday', slot: '08:40-09:30' }];
		const planner = await start({ selectedCourses: ['A 1', 'B 1'], blockedHours: blocked });
		const colors = planner.colors;
		const undo = planner.clear();
		expect(planner.courses).toEqual([]);
		expect(planner.blocked).toEqual([]);

		undo();
		await settle(planner);
		expect(planner.courses).toEqual(['A 1', 'B 1']);
		expect(planner.blocked).toEqual(blocked);
		expect(planner.colors).toEqual(colors);
	});

	it('opens a saved schedule and undoes it', async () => {
		const planner = await start({ selectedCourses: ['A 1', 'B 1'] });
		const saved = {
			id: 's',
			name: 'Plan',
			term: planner.term!,
			selectedCourses: ['B 1'],
			scheduleData: planner.result!,
			blockedHours: [{ day: 'Friday', slot: '08:40-09:30' }],
			activeScheduleIndex: 0,
			savedAt: 1
		};
		let undo = () => {};
		planner.openSaved(saved, (fn) => (undo = fn));
		await settle(planner);
		expect(planner.courses).toEqual(['B 1']);
		expect(planner.blocked).toHaveLength(1);

		undo();
		expect(planner.schedules).toHaveLength(3);
		await settle(planner);
		expect(planner.courses).toEqual(['A 1', 'B 1']);
		expect(planner.blocked).toEqual([]);
	});

	it.each([undefined, {}])('reopens alternatives with every schedule (%s)', async (choices) => {
		const planner = await start({ selectedCourses: ['F 1', 'G 1', 'H 1'] });
		planner.makeAlternatives('G 1', 'H 1');
		await settle(planner);
		expect(planner.schedules).toHaveLength(2);
		planner.step(1);
		const shown = planner.schedule!;
		const saved = {
			id: 's',
			name: 'Plan',
			term: TERM,
			selectedCourses: planner.courses,
			courseOptionGroups: [['G 1', 'H 1']],
			...(choices && { sectionChoices: choices }),
			scheduleData: { ...planner.result!, schedules: [shown] },
			blockedHours: [],
			activeScheduleIndex: 0,
			savedAt: 1
		};
		planner.clear();
		planner.openSaved(saved, () => {});
		await settle(planner);
		expect(planner.schedules).toHaveLength(2);
		expect(planner.schedule).toEqual(shown);
	});

	it('ignores changes until the stored selection is restored', async () => {
		await start({ selectedCourses: ['A 1'], blockedHours: [{ day: 'Monday', slot: SLOT }] });
		const planner = new Planner();
		const started = planner.selectTerm(TERM);
		expect(planner.status).toBe('loading');
		planner.setBlocked([{ day: 'Friday', slot: SLOT }], true);
		await started;
		expect(planner.courses).toEqual(['A 1']);
		expect(planner.blocked).toEqual([{ day: 'Monday', slot: SLOT }]);
	});

	it('opens a saved schedule of another term once that term loads', async () => {
		const planner = await start({ selectedCourses: ['A 1'] });
		const other = '2025-2026 Spring';
		localStorage.setItem(`yuScheduler:${other}:selectedCourses`, '["C 1"]');
		const saved = {
			id: 's',
			name: 'Plan',
			term: other,
			selectedCourses: ['B 1'],
			scheduleData: planner.result!,
			blockedHours: [],
			activeScheduleIndex: 0,
			savedAt: 1
		};
		const onOpened = vi.fn<(undo: () => void) => void>();
		loadTermData.mockRejectedValueOnce(new Error('offline'));
		planner.openSaved(saved, onOpened);
		await vi.waitFor(() => expect(planner.status).toBe('error'));
		expect(onOpened).not.toHaveBeenCalled();

		await planner.start();
		expect(onOpened).toHaveBeenCalledOnce();
		expect(planner.term).toBe(other);
		expect(planner.courses).toEqual(['B 1']);

		onOpened.mock.calls[0][0]();
		await vi.waitFor(() => expect(planner.status).toBe('ready'));
		expect(planner.term).toBe(TERM);
		expect(planner.courses).toEqual(['A 1']);
		await planner.selectTerm(other);
		expect(planner.courses).toEqual(['C 1']);
	});
});
