/**
 * English message catalogue.
 *
 * This is the canonical source of truth for the message tree: its inferred
 * shape ({@link Messages}) is what every other locale must satisfy. Add new
 * keys here first, then mirror them in the other locale files — the
 * `satisfies` check in those files fails the type-check until they match.
 */
export const en = {
	app: {
		title: 'YU Scheduler',
		subtitle: 'Course Planner'
	},
	nav: {
		github: 'GitHub',
		linkedin: 'LinkedIn',
		portfolio: 'Portfolio',
		more: 'More',
		showWelcome: 'About'
	},
	tooltips: {
		portfolio: 'Visit Portfolio',
		github: 'View on GitHub',
		linkedin: 'Connect on LinkedIn',
		about: 'About this app',
		switchLanguage: 'Switch language',
		blockUnblockDay: 'Click to block/unblock entire day',
		clearAll: 'Clear all selections and blocked hours'
	},
	planner: {
		myCourses: 'My courses',
		clearAll: 'Clear all',
		cleared: 'Selection cleared',
		clearedDetail: '{{removed}} removed.',
		courseCount_one: '1 course',
		courseCount_other: '{{count}} courses',
		blockedCount_one: '1 blocked hour',
		blockedCount_other: '{{count}} blocked hours',
		undo: 'Undo',
		akts: '{{count}} AKTS',
		or: 'or',
		noSetTime: 'No set time',
		section: 'Section {{section}}',
		sectionShort: 'S{{section}}',
		viewOnObs: 'View course on OBS',
		loading: 'Loading courses for {{term}}…',
		header: {
			term: 'Term: {{term}}',
			chooseTerm: 'Choose a term',
			saved: 'Saved schedules',
			language: 'Language: {{language}}',
			about: 'About YU Scheduler'
		},
		program: {
			label: 'Program: {{program}}',
			all: 'All programs',
			search: 'Search programs',
			none: 'No matching programs',
			associate: 'Associate programs',
			bachelor: 'Bachelor’s programs',
			master: 'Master’s programs'
		},
		search: {
			label: 'Search by course code or name',
			results: 'Course results',
			limited: 'The first {{count}} are shown. Keep typing to narrow the list.',
			emptyTitle: 'No matching courses',
			emptyProgram: 'Nothing in {{program}} matches “{{query}}”.',
			emptyAll: 'Nothing in {{term}} matches “{{query}}”.',
			allPrograms: 'Search all programs',
			added: 'Added'
		},
		groups: {
			title: 'Course groups',
			dialogTitle: '{{group}} courses',
			hint: 'Select courses to add them to your week.',
			done: 'Done',
			none: 'This program has no courses this term.'
		},
		list: {
			label: 'Selected courses',
			pickOne: 'Pick one',
			alternatives: '{{count}} alternatives',
			reorder: 'Reorder {{course}}',
			remove: 'Remove {{course}}',
			any: 'Any',
			chooseSection: '{{course}}: {{section}}. Choose a section',
			sections_one: '{{course}} · 1 section',
			sections_other: '{{course}} · {{count}} sections',
			anySection: 'Any section',
			anySectionDetail: 'Use the sections that fit best',
			searchSections: 'Search by section or day',
			noSections: 'No matching sections',
			and: 'AND',
			or: 'OR',
			andDetail: 'Include both courses.',
			orDetail: 'Choose one of these courses.',
			rule: 'Rule between {{first}} and {{second}}: {{rule}}'
		},
		summary: {
			total: 'Total credits',
			partial: 'Some courses have no credit data, so the total may be higher.',
			empty: 'Add a course to start building your week.',
			fit_one: '1 schedule fits',
			fit_other: '{{count}} schedules fit',
			updating: 'Updating schedules…',
			none: 'No schedule fits',
			failed: 'Couldn’t build schedules',
			unavailable: 'Courses will appear here once they load.'
		},
		toolbar: {
			title: 'Weekly schedule',
			of: 'of',
			previous: 'Previous schedule',
			next: 'Next schedule',
			download: 'Download',
			preparing: 'Preparing PNG…',
			downloaded: 'Schedule downloaded',
			preparingImage: 'Preparing your timetable',
			imageDetail: '{{file}} · {{width}} × {{height}} px',
			downloadFailed: 'Couldn’t download the schedule',
			downloadFailedDetail: 'Your course choices are still here.',
			retry: 'Retry',
			save: 'Save',
			saved: 'Saved'
		},
		grid: {
			label: 'Week. Select a slot, time or day to block it.',
			time: 'Time',
			slot: 'Block {{day}} {{time}}',
			column: 'Block all of {{day}}',
			row: 'Block {{time}} every day',
			blocked: 'Blocked',
			block: 'Block',
			unblock: 'Unblock',
			overlap: 'Overlap',
			hint: 'Select a slot, time or day to block it.',
			evenings: 'Show evenings',
			weekends: 'Show weekends',
			eveningsFor: 'Evenings shown for {{course}}',
			weekendFor: 'Weekend shown for {{course}}',
			blockThese: 'Block these hours'
		},
		tip: {
			title: 'Keep time free',
			message:
				'Select a slot to block it, or drag over several. Use a day or time heading to block its whole column or row. Select it again to undo.',
			action: 'Got it'
		},
		start: {
			title: 'Start with your courses',
			message: 'Search by name or browse a course group. Schedules appear here as you add them.'
		},
		unavailable: {
			title: 'Couldn’t load the course catalog',
			message: 'Check your connection and try loading the courses again.',
			action: 'Reload courses'
		},
		failed: {
			title: 'Couldn’t build schedules',
			message: 'Something went wrong on our side. Your courses are still here.',
			action: 'Try again'
		},
		issue: {
			remove: 'Remove {{course}}',
			blockedTitle: 'No schedule fits these hours',
			blockedOnly:
				'{{name}} only meets on {{times}}. Unblock those hours or remove {{course}} to continue.',
			blockedEvery:
				'Every section of {{name}} meets in blocked hours. Free the fewest hours it needs, or remove {{course}}.',
			unblock: 'Unblock these hours',
			overlapTitle: '{{first}} and {{second}} overlap',
			overlapOnly: 'Both courses meet on {{times}}.',
			overlapEvery: 'Every section of {{first}} overlaps with {{second}}.',
			overlapBlocked: 'The sections outside your blocked hours always overlap.',
			takeOne: 'Take one of them, or remove a course.',
			removeOne: 'Remove a course to continue.',
			alternatives: 'Make them alternatives',
			sectionTitle: 'Section {{section}} is no longer offered',
			sectionOne: '{{course}} now only has section {{sections}}. Use it, or remove the course.',
			sectionMany:
				'{{course}} now has sections {{sections}}. Use any section, or remove the course.',
			sectionCount:
				'{{course}} now has {{count}} other sections. Use any section, or remove the course.',
			anySection: 'Use any section',
			courseTitle: '{{course}} isn’t offered this term',
			courseMessage: 'Remove it to see the schedules for your other courses.',
			generalTitle: 'No schedule fits',
			general: 'These courses can’t all be taken together. Try another section or remove a course.',
			generalBlocked:
				'These courses can’t all be taken together in the hours you left open. Free some time or remove a course.',
			unblockAll: 'Unblock all hours'
		},
		saved: {
			saveTitle: 'Save schedule',
			save: 'Save schedule',
			saveCurrent: 'Save current schedule',
			name: 'Schedule name',
			nameRequired: 'Enter a name for the schedule.',
			defaultName: 'Schedule {{number}}',
			where: 'This schedule will be saved in this browser on this device.',
			full: 'Your saved list is full',
			fullDetail: 'This browser keeps {{count}} schedules. Choose one to replace.',
			savedOn: '{{term}} · saved {{date}}',
			willDelete: '“{{name}}” will be deleted.',
			replace: 'Replace and save',
			done: 'Schedule saved',
			doneDetail: '“{{name}}” is in your saved schedules.',
			doneReplaced: '“{{name}}” took the place of “{{replaced}}”.',
			failed: 'Couldn’t save the schedule',
			failedDetail: 'Browser storage is full or turned off.',
			downloadInstead: 'Download PNG',
			changeFailed: 'Couldn’t update your saved schedules',
			count_one: '1 schedule',
			count_other: '{{count}} schedules',
			empty: 'No saved schedules yet',
			emptyTerm: 'No saved schedules for {{term}}',
			emptyDetail: 'Save a week you like to compare it with other options.',
			more: 'Options for {{name}}',
			daysOff_one: '1 day off',
			daysOff_other: '{{count}} days off',
			noDaysOff: 'No days off',
			starts: 'Starts {{time}}',
			gaps: '{{count}} h of gaps',
			noGaps: 'No gaps',
			current: 'Current schedule',
			load: 'Load schedule',
			loaded: 'Schedule loaded',
			loadedDetail: '“{{name}}” replaced your selection.',
			termGone: 'Term no longer available',
			rename: 'Rename',
			renameTitle: 'Rename schedule',
			saveChanges: 'Save changes',
			deleteTitle: 'Delete this schedule?',
			deleteMessage:
				'“{{name}}” will be removed from this browser. Your other saved schedules will stay available.',
			deleteAction: 'Delete schedule',
			deleteAll: 'Delete all',
			deleteAllTitle_one: 'Delete the schedule?',
			deleteAllTitle_other: 'Delete all {{count}} schedules?',
			deleteAllMessage:
				'Every saved schedule for {{term}} will be removed from this browser. Schedules from other terms stay.',
			deleteCount_one: 'Delete 1 schedule',
			deleteCount_other: 'Delete {{count}} schedules',
			deleted_one: 'Schedule deleted',
			deleted_other: '{{count}} schedules deleted'
		},
		university: 'Yaşar University',
		days: {
			Monday: 'Mon',
			Tuesday: 'Tue',
			Wednesday: 'Wed',
			Thursday: 'Thu',
			Friday: 'Fri',
			Saturday: 'Sat',
			Sunday: 'Sun'
		}
	},
	courseSelector: {
		search: 'Search and select courses',
		typeToSearch: 'Type to search courses',
		noResults: 'No courses found',
		selectedCourses: 'Selected Courses',
		courseGroups: 'Course Groups',
		generateSchedule: 'Generate Schedule',
		generateNewSchedule: 'Generate New Schedule',
		generatingSchedule: 'Generating Schedule...',
		download: 'Download',
		schedulesFound: '{{count}} Valid Schedule Found',
		schedulesFound_one: '1 Valid Schedule Found',
		schedulesFound_other: '{{count}} Valid Schedules Found',
		schedule: 'Schedule',
		noSchedulesTitle: 'No Valid Schedule Found',
		noSchedulesDesc: 'Try selecting different courses or removing some blocked hours.',
		failedToLoad: 'Failed to load courses. Please try again later.',
		failedToLoadTerms: 'Unable to load terms. Please refresh the page.',
		reload: 'Reload',
		pleaseSelectCourse: 'Please select at least one course',
		any: 'X',
		sectionSelectAriaLabel: 'Select section for {{course}}',
		removeCourse: 'Remove course {{course}}',
		reorderCourse: 'Drag to reorder course {{course}}',
		showCourses: 'Show courses in group {{group}}',
		blockUnblockCell: 'Block/unblock {{day}} at {{slot}}',
		blockUnblockHour: 'Block/unblock this hour for all days',
		downloadImage: 'Download schedule as image',
		downloadingImage: 'Preparing image…',
		generateShort: 'Generate',
		generatingShort: 'Generating…',
		warnings: 'warnings',
		showWarnings: 'Show warnings',
		hideWarnings: 'Hide warnings',
		showSelectedCourses: 'Show selected courses',
		hideSelectedCourses: 'Hide selected courses',
		blockDay: 'Block all',
		unblockDay: 'Unblock all',
		clearAll: 'Clear All',
		retry: 'Retry',
		sectionsPartialWarning:
			'Some section details failed to load. You can still generate schedules, or retry loading sections.',
		generateScheduleFirst: 'Generate a schedule first to save',
		blockedAdded: '{{count}} block added ({{target}})',
		blockedAdded_one: '1 block added ({{target}})',
		blockedAdded_other: '{{count}} blocks added ({{target}})',
		blocksCleared: '{{count}} block removed ({{target}})',
		blocksCleared_one: '1 block removed ({{target}})',
		blocksCleared_other: '{{count}} blocks removed ({{target}})',
		blockingTip: {
			title: 'Block Time Slots',
			description:
				'Click on time slots to block them from your schedule. This prevents courses from being scheduled at those times.',
			desktop:
				'• Click day headers to block entire days\n• Click time headers to block time across all days\n• Click individual cells to block specific time slots',
			mobile:
				'• Tap day headers to block entire days\n• Tap time slots to block specific time slots',
			gotIt: 'Got it!'
		},
		actions: 'Schedule actions',
		totalAkts: '{{count}} AKTS',
		totalAktsPartial: '{{count}}+ AKTS',
		totalAktsPartialTooltip:
			'Some selected courses have no AKTS data, so the real total may be higher.',
		totalAktsAlternativesTooltip:
			'The total depends on which OR alternative ends up in the schedule.',
		aktsOr: 'or',
		aktsLabel: 'AKTS',
		viewOnObs: 'View on OBS',
		connector: {
			and: 'AND',
			or: 'OR'
		}
	},
	program: {
		label: 'Program',
		all: 'All programs',
		ariaLabel: 'Select your degree program',
		searchPlaceholder: 'Search programs…',
		noResults: 'No programs found'
	},
	degree: {
		associate: "Associate's",
		bachelor: "Bachelor's",
		master: "Master's"
	},
	notifications: {
		downloaded: 'Schedule downloaded'
	},
	pagination: {
		previous: 'Previous',
		next: 'Next',
		goTo: 'Go to schedule',
		of: 'of'
	},
	timetable: {
		days: {
			Monday: 'Monday',
			Tuesday: 'Tuesday',
			Wednesday: 'Wednesday',
			Thursday: 'Thursday',
			Friday: 'Friday',
			Saturday: 'Saturday',
			Sunday: 'Sunday'
		},
		time: 'Time',
		multipleSections: 'Multiple sections at this time',
		sectionOptions: 'section options',
		clickToBlock: 'Click on cells, rows, or columns to block time slots'
	},
	errors: {
		failedToLoadCourses: 'Failed to load courses: {{error}}',
		failedToLoadSections: 'Failed to load course sections: {{error}}',
		failedToGenerateSchedule: 'Failed to generate schedule: {{error}}',
		failedToDownload: 'Failed to download schedule. Please try again.',
		networkError: 'Network error occurred',
		unexpectedError: 'An unexpected error occurred',
		timeConflicts: 'Conflicts between selected courses.',
		timeConflictBetweenCourses: 'Conflict between {{course1}} and {{course2}}.',
		timeConflictWithBlockedHours: '{{course}} falls on your blocked hours.',
		timeConflictWithSpecificBlockedHours:
			'{{course}} falls on your blocked hours ({{blockedHours}}).',
		noValidScheduleConflicts: 'Course time conflicts prevent a valid schedule.',
		noValidScheduleBlockedHours: 'Blocked time slots prevent a valid schedule.',
		noValidScheduleGeneral: 'No schedule fits your current selections.',
		noValidScheduleIncludingCourse:
			"{{course}} can't be added — it conflicts with your other selected courses.",
		optionNotSchedulable:
			"{{course}} can't be added — the selected section is no longer available.",
		allCoursesExcluded: 'None of your selected courses could be scheduled.',
		allCoursesNoData: 'None of your selected courses have schedule data for this term.',
		allCoursesBlocked: 'All selected courses fall on your blocked hours.',
		serverError: 'Server is temporarily unavailable. Please try again later.',
		serviceUnavailable: 'Service is temporarily down for maintenance.',
		requestTimeout: 'Request took too long to complete. Please try again.',
		courseNoSessionData: '{{course}} has no session data for this term.',
		courseNotAvailable: '{{course}} course is not available for this term',
		termNotFound: 'Course data for the requested term was not found',
		noCourseData: 'No course data is available',
		notFound: 'Requested resource was not found',
		unauthorized: 'Access is not authorized',
		forbidden: 'Access is forbidden',
		failedToLoadTerms: 'Unable to load terms. Please refresh the page.',
		close: 'close',
		contactSupport: 'If this persists, please contact support.',
		scheduleNotFound: 'Schedule not found',
		storageQuotaExceeded: 'Storage quota exceeded',
		storageNotAvailable: 'Storage not available',
		unknownStorageError: 'Unknown storage error',
		failedToRenameSchedule: 'Failed to rename schedule.',
		unknownError: 'Unknown error'
	},
	language: {
		english: 'English',
		turkish: 'Türkçe',
		switchLanguage: 'Switch language'
	},
	terms: {
		fall: 'Fall',
		spring: 'Spring',
		summer: 'Summer'
	},
	locale: {
		code: 'en'
	},
	savedSchedules: {
		saveSchedule: 'Save Schedule',
		savedSchedules: 'Saved Schedules',
		scheduleName: 'Schedule Name',
		scheduleDetails: 'Schedule Details',
		term: 'Term',
		courses: 'Courses',
		coursesSelected: 'selected',
		schedules: 'schedules',
		schedulesGenerated: 'generated',
		currentSchedule: 'Current schedule',
		of: 'of',
		activeSchedulePreview: 'Active Schedule Preview',
		save: 'Save',
		saving: 'Saving...',
		cancel: 'Cancel',
		close: 'Close',
		nameRequired: 'Schedule name is required',
		saveFailed: 'Failed to save schedule',
		storageError: 'Storage Error',
		loadFailed: 'Failed to load saved schedules',
		deleteFailed: 'Failed to delete schedule',
		renameFailed: 'Failed to rename schedule',
		clearFailed: 'Failed to clear schedules',
		noSavedSchedules: 'No Saved Schedules',
		noSavedSchedulesDesc: 'Save your favorite schedules to quickly access them later.',
		showingCurrentTerm:
			'Showing {{count}} schedule for {{term}}. {{hidden}} from other terms are hidden.',
		showingCurrentTerm_one:
			'Showing 1 schedule for {{term}}. {{hidden}} from other terms are hidden.',
		showingCurrentTerm_other:
			'Showing {{count}} schedules for {{term}}. {{hidden}} from other terms are hidden.',
		savedOn: 'Saved on',
		loadSchedule: 'Load Schedule',
		renameSchedule: 'Rename Schedule',
		deleteSchedule: 'Delete Schedule',
		storageUsage: 'Storage Usage',
		clearAll: 'Clear All',
		clearAllConfirm:
			'Are you sure you want to delete all saved schedules? This action cannot be undone.',
		schedule: 'Schedule',
		scheduleWasSaved: 'Schedule "{{name}}" has been saved successfully!',
		scheduleWasLoaded: 'Schedule "{{name}}" has been loaded successfully!'
	},
	welcome: {
		title: 'Welcome to YU Scheduler',
		buildTitle: 'Build your week',
		build: 'Choose courses, block busy hours and compare schedules that fit.',
		keepTitle: 'Keep your favorites',
		keep: 'Saved schedules stay in this browser. Download a PNG to take a copy with you.',
		note: 'YU Scheduler is an independent planner. Check course details in Yaşar University’s OBS before registering.',
		dontShowAgain: 'Don’t show again',
		getStarted: 'Get started'
	},
	about: {
		title: 'About YU Scheduler',
		dataTitle: 'Where the data comes from',
		data: 'Course and program data comes from Yaşar University’s OBS. An open-source tool collects it, so it can be incomplete or out of date.',
		privacyTitle: 'Your data stays here',
		privacy: 'Your courses and schedules are kept in this browser. Nothing is sent to a server.',
		note: 'YU Scheduler is not affiliated with Yaşar University. Check your timetable on {{link}} before you register.',
		links: {
			obs: 'Course data · OBS Bologna',
			github: 'Source code · GitHub',
			portfolio: 'Developer · Portfolio',
			linkedin: 'Developer · LinkedIn'
		}
	},
	common: {
		cancel: 'Cancel',
		close: 'Close',
		clear: 'Clear',
		save: 'Save',
		delete: 'Delete',
		edit: 'Edit',
		load: 'Load',
		share: 'Share',
		expand: 'Expand',
		collapse: 'Collapse'
	}
};

/** The shape every locale catalogue must conform to (derived from English). */
export type Messages = typeof en;
