export const STORAGE_PREFIX = 'yuScheduler';

// Static Keys
export const STORAGE_KEYS = {
	LOCALE: `${STORAGE_PREFIX}:locale`,
	LAST_SELECTED_TERM: `${STORAGE_PREFIX}:lastSelectedTerm`,
	WELCOME_DISMISSED: `${STORAGE_PREFIX}:welcomeDismissed`,
	BLOCK_TIP_DISMISSED: `${STORAGE_PREFIX}:blockTipDismissed`,
	WEEK: `${STORAGE_PREFIX}:week`,
	// Keeping the existing value for backward compatibility, even though it differs in style
	SAVED_SCHEDULES: 'yuscheduler_saved_schedules'
} as const;

// Dynamic Keys
export const getTermKey = (term: string | null, suffix: string): string => {
	const termKey = term || 'none';
	return `${STORAGE_PREFIX}:${termKey}:${suffix}`;
};
