import type { BlockedHour, ScheduleData } from '#lib/types/index.js';
import { getLastGeneratedKey } from '#lib/storage/keys.js';
import { storeJson } from '#lib/utils/storage.js';

/**
 * Keep a term's generated schedules so they survive a refresh. If they don't
 * fit in the browser's storage, only the first one is kept.
 */
export const storeLastGenerated = (
	term: string,
	selectedCourses: string[],
	scheduleData: ScheduleData,
	blockedHours: BlockedHour[]
): void => {
	const payload = {
		term,
		selectedCourses,
		scheduleData,
		blockedHours,
		activeScheduleIndex: 0,
		savedAt: Date.now()
	};
	const key = getLastGeneratedKey(term);
	if (storeJson(key, payload)) return;
	storeJson(key, {
		...payload,
		scheduleData: { ...scheduleData, schedules: scheduleData.schedules.slice(0, 1) }
	});
};
