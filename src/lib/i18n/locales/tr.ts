import type { Messages } from './en';

/**
 * Turkish message catalogue.
 *
 * `satisfies Messages` makes the type-check fail if this catalogue drifts from
 * the English source of truth (missing or extra keys), keeping locales in sync.
 */
export const tr = {
	app: {
		title: 'YU Scheduler',
		subtitle: 'Ders Planlayıcı'
	},
	nav: {
		github: 'GitHub',
		linkedin: 'LinkedIn',
		portfolio: 'Portföy',
		more: 'Daha Fazla',
		showWelcome: 'Hakkında'
	},
	tooltips: {
		portfolio: 'Portföyü Ziyaret Et',
		github: "GitHub'da Görüntüle",
		linkedin: "LinkedIn'de Bağlan",
		about: 'Uygulama Hakkında',
		switchLanguage: 'Dili Değiştir',
		blockUnblockDay: 'Tüm günü engellemek veya engeli kaldırmak için tıklayın',
		clearAll: 'Tüm seçimleri ve engellenmiş saatleri temizle'
	},
	planner: {
		myCourses: 'Derslerim',
		clearAll: 'Tümünü temizle',
		cleared: 'Seçim temizlendi',
		clearedDetail: '{{removed}} kaldırıldı.',
		courseCount_one: '1 ders',
		courseCount_other: '{{count}} ders',
		blockedCount_one: '1 engellenen saat',
		blockedCount_other: '{{count}} engellenen saat',
		undo: 'Geri al',
		akts: '{{count}} AKTS',
		or: 'veya',
		noSetTime: 'Saati belirlenmemiş',
		section: 'Şube {{section}}',
		sectionShort: 'Ş{{section}}',
		viewOnObs: 'Dersi OBS’de gör',
		loading: '{{term}} dersleri yükleniyor…',
		header: {
			term: 'Dönem: {{term}}',
			chooseTerm: 'Dönem seçin',
			saved: 'Kayıtlı programlar',
			language: 'Dil: {{language}}',
			about: 'YU Scheduler hakkında'
		},
		program: {
			label: 'Program: {{program}}',
			all: 'Tüm programlar',
			search: 'Program ara',
			none: 'Eşleşen program yok',
			associate: 'Ön lisans programları',
			bachelor: 'Lisans programları',
			master: 'Yüksek lisans programları'
		},
		search: {
			label: 'Ders kodu veya adıyla ara',
			results: 'Ders sonuçları',
			limited: 'İlk {{count}} sonuç gösteriliyor. Listeyi daraltmak için yazmaya devam edin.',
			emptyTitle: 'Eşleşen ders yok',
			emptyProgram: '{{program}} içinde “{{query}}” ile eşleşen ders yok.',
			emptyAll: '{{term}} döneminde “{{query}}” ile eşleşen ders yok.',
			allPrograms: 'Tüm programlarda ara',
			added: 'Eklendi'
		},
		groups: {
			title: 'Ders grupları',
			dialogTitle: '{{group}} dersleri',
			hint: 'Haftanıza eklemek istediğiniz dersleri seçin.',
			done: 'Bitti',
			none: 'Bu programın bu dönem dersi yok.'
		},
		list: {
			label: 'Seçilen dersler',
			pickOne: 'Birini seç',
			alternatives: '{{count}} alternatif',
			reorder: '{{course}} dersini taşı',
			remove: '{{course}} dersini kaldır',
			any: 'Tümü',
			chooseSection: '{{course}}: {{section}}. Şube seçin',
			sections_one: '{{course}} · 1 şube',
			sections_other: '{{course}} · {{count}} şube',
			anySection: 'Tüm şubeler',
			anySectionDetail: 'En uygun şubeler kullanılır',
			searchSections: 'Şube veya güne göre ara',
			noSections: 'Eşleşen şube yok',
			and: 'VE',
			or: 'VEYA',
			andDetail: 'İki ders de alınır.',
			orDetail: 'Bu derslerden biri alınır.',
			rule: '{{first}} ile {{second}} arasındaki kural: {{rule}}'
		},
		summary: {
			total: 'Toplam kredi',
			partial: 'Bazı derslerin kredi bilgisi yok; toplam daha yüksek olabilir.',
			empty: 'Haftanızı oluşturmak için bir ders ekleyin.',
			fit_one: '1 program uygun',
			fit_other: '{{count}} program uygun',
			updating: 'Programlar güncelleniyor…',
			none: 'Uygun program yok',
			failed: 'Programlar oluşturulamadı',
			unavailable: 'Dersler yüklenince burada görünecek.'
		},
		toolbar: {
			title: 'Haftalık program',
			of: '/',
			previous: 'Önceki program',
			next: 'Sonraki program',
			download: 'İndir',
			preparing: 'Hazırlanıyor…',
			downloaded: 'Program indirildi',
			preparingImage: 'Programınız hazırlanıyor',
			imageDetail: '{{file}} · {{width}} × {{height}} px',
			downloadFailed: 'Program indirilemedi',
			downloadFailedDetail: 'Ders seçimleriniz yerinde duruyor.',
			retry: 'Yeniden dene',
			save: 'Kaydet',
			saved: 'Kaydedildi'
		},
		grid: {
			label: 'Hafta. Engellemek için bir hücre, saat veya gün seçin.',
			time: 'Saat',
			slot: '{{day}} {{time}} saatini engelle',
			column: '{{day}} gününün tamamını engelle',
			row: 'Her gün {{time}} saatini engelle',
			blocked: 'Engellendi',
			block: 'Engelle',
			unblock: 'Engeli kaldır',
			overlap: 'Çakışma',
			hint: 'Engellemek için bir hücre, saat veya gün seçin.',
			evenings: 'Akşamları göster',
			weekends: 'Hafta sonunu göster',
			eveningsFor: 'Akşamlar {{course}} için açık',
			weekendFor: 'Hafta sonu {{course}} için açık',
			blockThese: 'Bu saatleri engelle'
		},
		tip: {
			title: 'Saatlerinizi boş tutun',
			message:
				'Engellemek için bir hücre seçin veya birkaç hücrenin üzerinden sürükleyin. Gün ya da saat başlığı bütün sütunu veya satırı engeller. Geri almak için yeniden seçin.',
			action: 'Anladım'
		},
		start: {
			title: 'Derslerinizle başlayın',
			message: 'Adıyla arayın veya bir ders grubuna göz atın. Ekledikçe programlar burada görünür.'
		},
		unavailable: {
			title: 'Ders kataloğu yüklenemedi',
			message: 'Bağlantınızı kontrol edip dersleri yeniden yüklemeyi deneyin.',
			action: 'Dersleri yeniden yükle'
		},
		failed: {
			title: 'Programlar oluşturulamadı',
			message: 'Bizden kaynaklanan bir sorun oluştu. Dersleriniz yerinde duruyor.',
			action: 'Yeniden dene'
		},
		issue: {
			remove: '{{course}} dersini kaldır',
			blockedTitle: 'Bu saatlere uyan program yok',
			blockedOnly:
				'{{name}} dersinin tek saati {{times}}. Devam etmek için bu saatlerin engelini kaldırın veya {{course}} dersini çıkarın.',
			blockedEvery:
				'{{name}} dersinin bütün şubeleri engellenen saatlere denk geliyor. Gereken en az saatin engelini kaldırın veya {{course}} dersini çıkarın.',
			unblock: 'Bu saatlerin engelini kaldır',
			overlapTitle: '{{first}} ve {{second}} çakışıyor',
			overlapOnly: 'İki ders de {{times}} saatlerinde.',
			overlapEvery: '{{first}} dersinin bütün şubeleri {{second}} ile çakışıyor.',
			overlapBlocked: 'Engellemediğiniz saatlerdeki şubeler hep çakışıyor.',
			takeOne: 'Birini alın veya bir dersi kaldırın.',
			removeOne: 'Devam etmek için bir dersi kaldırın.',
			alternatives: 'Alternatif yap',
			sectionTitle: 'Şube {{section}} artık açık değil',
			sectionOne:
				'{{course}} dersinin artık yalnızca {{sections}} şubesi var. Onu kullanın veya dersi kaldırın.',
			sectionMany:
				'{{course}} dersinin artık {{sections}} şubeleri var. Tüm şubeleri kullanın veya dersi kaldırın.',
			sectionCount:
				'{{course}} dersinin başka {{count}} şubesi var. Tüm şubeleri kullanın veya dersi kaldırın.',
			anySection: 'Tüm şubeleri kullan',
			courseTitle: '{{course}} bu dönem açılmıyor',
			courseMessage: 'Diğer derslerinizin programlarını görmek için bu dersi kaldırın.',
			generalTitle: 'Uygun program yok',
			general: 'Bu dersler birlikte alınamıyor. Başka bir şube deneyin veya bir dersi kaldırın.',
			generalBlocked:
				'Bu dersler açık bıraktığınız saatlere birlikte sığmıyor. Biraz yer açın veya bir dersi kaldırın.',
			unblockAll: 'Tüm engelleri kaldır'
		},
		saved: {
			saveTitle: 'Programı kaydet',
			save: 'Programı kaydet',
			saveCurrent: 'Bu programı kaydet',
			name: 'Program adı',
			nameRequired: 'Program için bir ad yazın.',
			defaultName: 'Program {{number}}',
			where: 'Bu program, bu cihazdaki tarayıcınıza kaydedilir.',
			full: 'Kayıt listeniz dolu',
			fullDetail: 'Bu tarayıcı {{count}} program saklar. Yerine yenisi gelecek programı seçin.',
			savedOn: '{{term}} · {{date}} tarihinde kaydedildi',
			willDelete: '“{{name}}” silinecek.',
			replace: 'Değiştir ve kaydet',
			done: 'Program kaydedildi',
			doneDetail: '“{{name}}” kayıtlı programlarınızda.',
			doneReplaced: '“{{replaced}}” yerine “{{name}}” kaydedildi.',
			failed: 'Program kaydedilemedi',
			failedDetail: 'Tarayıcı depolaması dolu veya kapalı.',
			downloadInstead: 'PNG indir',
			changeFailed: 'Kayıtlı programlar güncellenemedi',
			count_one: '1 program',
			count_other: '{{count}} program',
			empty: 'Henüz kayıtlı program yok',
			emptyTerm: '{{term}} için kayıtlı program yok',
			emptyDetail: 'Beğendiğiniz haftayı kaydedip diğer seçeneklerle karşılaştırın.',
			more: '{{name}} seçenekleri',
			daysOff_one: '1 boş gün',
			daysOff_other: '{{count}} boş gün',
			noDaysOff: 'Boş gün yok',
			starts: 'İlk ders {{time}}',
			gaps: '{{count}} sa boşluk',
			noGaps: 'Boşluk yok',
			current: 'Açık olan program',
			load: 'Programı aç',
			loaded: 'Program açıldı',
			loadedDetail: 'Seçiminizin yerini “{{name}}” aldı.',
			termGone: 'Bu dönem artık yok',
			rename: 'Yeniden adlandır',
			renameTitle: 'Programı yeniden adlandır',
			saveChanges: 'Değişiklikleri kaydet',
			deleteTitle: 'Bu program silinsin mi?',
			deleteMessage:
				'“{{name}}” bu tarayıcıdan kaldırılacak. Diğer kayıtlı programlarınız yerinde kalacak.',
			deleteAction: 'Programı sil',
			deleteAll: 'Tümünü sil',
			deleteAllTitle_one: 'Program silinsin mi?',
			deleteAllTitle_other: '{{count}} programın tümü silinsin mi?',
			deleteAllMessage:
				'{{term}} döneminin bütün kayıtlı programları bu tarayıcıdan kaldırılacak. Diğer dönemlerin programları kalacak.',
			deleteCount_one: '1 programı sil',
			deleteCount_other: '{{count}} programı sil',
			deleted_one: 'Program silindi',
			deleted_other: '{{count}} program silindi'
		},
		university: 'Yaşar Üniversitesi',
		days: {
			Monday: 'Pzt',
			Tuesday: 'Sal',
			Wednesday: 'Çar',
			Thursday: 'Per',
			Friday: 'Cum',
			Saturday: 'Cmt',
			Sunday: 'Paz'
		}
	},
	courseSelector: {
		search: 'Ders Ara ve Seç',
		typeToSearch: 'Ders aramak için yazın',
		noResults: 'Sonuç bulunamadı',
		selectedCourses: 'Seçilen Dersler',
		courseGroups: 'Ders Grupları',
		generateSchedule: 'Program Oluştur',
		generateNewSchedule: 'Yeni Program Oluştur',
		generatingSchedule: 'Program Oluşturuluyor...',
		download: 'İndir',
		schedulesFound: '{{count}} Geçerli Program Bulundu',
		schedulesFound_one: '1 Geçerli Program Bulundu',
		schedulesFound_other: '{{count}} Geçerli Program Bulundu',
		schedule: 'Program',
		noSchedulesTitle: 'Geçerli Program Bulunamadı',
		noSchedulesDesc: 'Farklı dersler seçmeyi veya bazı engellenmiş saatleri kaldırmayı deneyin.',
		failedToLoad: 'Dersler yüklenemedi. Lütfen daha sonra tekrar deneyin.',
		failedToLoadTerms: 'Dönemler yüklenemedi. Lütfen sayfayı yenileyin.',
		reload: 'Yeniden Yükle',
		pleaseSelectCourse: 'Lütfen en az bir ders seçin',
		any: 'X',
		sectionSelectAriaLabel: '{{course}} dersi için şube seç',
		removeCourse: '{{course}} dersini kaldır',
		reorderCourse: '{{course}} dersini taşımak için sürükleyin',
		showCourses: '{{group}} grubundaki dersleri göster',
		blockUnblockCell: '{{day}} günü {{slot}} saatini engelle veya engeli kaldır',
		blockUnblockHour: 'Bu saati tüm günler için engelle veya engeli kaldır',
		downloadImage: 'Programı resim olarak indir',
		downloadingImage: 'Resim hazırlanıyor…',
		generateShort: 'Oluştur',
		generatingShort: 'Oluşturuluyor…',
		warnings: 'uyarı',
		showWarnings: 'Uyarıları Göster',
		hideWarnings: 'Uyarıları Gizle',
		showSelectedCourses: 'Seçilen Dersleri Göster',
		hideSelectedCourses: 'Seçilen Dersleri Gizle',
		blockDay: 'Tümünü Engelle',
		unblockDay: 'Engeli Kaldır',
		clearAll: 'Tümünü Temizle',
		retry: 'Tekrar Dene',
		sectionsPartialWarning:
			'Bazı şube detayları yüklenemedi. Yine de program oluşturabilir veya şubeleri yeniden yüklemeyi deneyebilirsiniz.',
		generateScheduleFirst: 'Kaydetmek için önce bir program oluşturun',
		blockedAdded: '{{count}} engel eklendi ({{target}})',
		blockedAdded_one: '1 engel eklendi ({{target}})',
		blockedAdded_other: '{{count}} engel eklendi ({{target}})',
		blocksCleared: '{{count}} engel kaldırıldı ({{target}})',
		blocksCleared_one: '1 engel kaldırıldı ({{target}})',
		blocksCleared_other: '{{count}} engel kaldırıldı ({{target}})',
		blockingTip: {
			title: 'Zaman Dilimlerini Engelle',
			description:
				'Programınızdan kaldırmak istediğiniz zaman dilimlerine tıklayın. Bu sayede dersler o saatlerde planlanmaz.',
			desktop:
				'• Tüm günü engellemek için gün başlıklarına tıklayın\n• Zamanı tüm günlerde engellemek için saat başlıklarına tıklayın\n• Belirli zaman dilimlerini engellemek için hücrelere tıklayın',
			mobile:
				'• Tüm günü engellemek için gün başlıklarına dokunun\n• Belirli zaman dilimlerini engellemek için hücrelere dokunun',
			gotIt: 'Anladım!'
		},
		actions: 'Program işlemleri',
		totalAkts: '{{count}} AKTS',
		totalAktsPartial: '{{count}}+ AKTS',
		totalAktsPartialTooltip:
			'Seçili bazı derslerin AKTS bilgisi yok, bu yüzden gerçek toplam daha yüksek olabilir.',
		totalAktsAlternativesTooltip: 'Toplam, programa hangi VEYA alternatifinin girdiğine bağlıdır.',
		aktsOr: 'veya',
		aktsLabel: 'AKTS',
		viewOnObs: "OBS'de görüntüle",
		connector: {
			and: 'VE',
			or: 'VEYA'
		}
	},
	program: {
		label: 'Program',
		all: 'Tüm programlar',
		ariaLabel: 'Bölümünüzü seçin',
		searchPlaceholder: 'Program ara…',
		noResults: 'Program bulunamadı'
	},
	degree: {
		associate: 'Önlisans',
		bachelor: 'Lisans',
		master: 'Yüksek Lisans'
	},
	notifications: {
		downloaded: 'Program görseli indirildi'
	},
	pagination: {
		previous: 'Önceki',
		next: 'Sonraki',
		goTo: 'Programa Git',
		of: ' / '
	},
	timetable: {
		days: {
			Monday: 'Pazartesi',
			Tuesday: 'Salı',
			Wednesday: 'Çarşamba',
			Thursday: 'Perşembe',
			Friday: 'Cuma',
			Saturday: 'Cumartesi',
			Sunday: 'Pazar'
		},
		time: 'Saat',
		multipleSections: 'Bu saatte birden fazla şube var',
		sectionOptions: 'şube seçeneği',
		clickToBlock: 'Zaman dilimlerini engellemek için hücrelere, satırlara veya sütunlara tıklayın'
	},
	errors: {
		failedToLoadCourses: 'Dersler yüklenemedi: {{error}}',
		failedToLoadSections: 'Ders şubeleri yüklenemedi: {{error}}',
		failedToGenerateSchedule: 'Program oluşturulamadı: {{error}}',
		failedToDownload: 'Program indirilemedi. Lütfen tekrar deneyin.',
		networkError: 'Ağ hatası oluştu',
		unexpectedError: 'Beklenmeyen bir hata oluştu',
		timeConflicts: 'Seçilen dersler arasında zaman çakışması var',
		timeConflictBetweenCourses: '{{course1}} ve {{course2}} arasında çakışma var.',
		timeConflictWithBlockedHours: '{{course}} engellediğiniz saatlere denk geliyor.',
		timeConflictWithSpecificBlockedHours:
			'{{course}} engellediğiniz saatlere denk geliyor ({{blockedHours}}).',
		noValidScheduleConflicts: 'Ders çakışmaları geçerli bir programı engelliyor.',
		noValidScheduleBlockedHours: 'Engellenmiş saatler geçerli bir programı engelliyor.',
		noValidScheduleGeneral: 'Mevcut seçimlerinizle uyumlu bir program bulunamadı.',
		noValidScheduleIncludingCourse:
			'{{course}} eklenemiyor — diğer seçtiğiniz derslerle çakışıyor.',
		optionNotSchedulable: '{{course}} eklenemiyor — seçilen şube artık mevcut değil.',
		allCoursesExcluded: 'Seçtiğiniz derslerin hiçbiri programa eklenemedi.',
		allCoursesNoData: 'Seçtiğiniz derslerin hiçbiri için bu dönemde ders verisi yok.',
		allCoursesBlocked: 'Seçtiğiniz tüm dersler engellediğiniz saatlere denk geliyor.',
		serverError: 'Sunucu şu an kullanılamıyor. Daha sonra deneyin.',
		serviceUnavailable: 'Hizmet bakım nedeniyle geçici olarak kapalı.',
		requestTimeout: 'İstek süresi aşıldı. Tekrar deneyin.',
		courseNoSessionData: '{{course}} için bu dönemde ders verisi yok.',
		courseNotAvailable: '{{course}} dersi bu dönemde mevcut değil',
		termNotFound: 'İstenen dönem için ders verisi bulunamadı',
		noCourseData: 'Ders verisi yok',
		notFound: 'İstenen kaynak bulunamadı',
		unauthorized: 'Yetkisiz erişim',
		forbidden: 'Erişim yasak',
		failedToLoadTerms: 'Dönemler yüklenemedi. Sayfayı yenileyin.',
		close: 'kapat',
		contactSupport: 'Sorun devam ederse destek ekibiyle iletişime geçin.',
		scheduleNotFound: 'Program bulunamadı',
		storageQuotaExceeded: 'Depolama kotası aşıldı',
		storageNotAvailable: 'Depolama kullanılamıyor',
		unknownStorageError: 'Bilinmeyen depolama hatası',
		failedToRenameSchedule: 'Program adı değiştirilemedi.',
		unknownError: 'Bilinmeyen hata'
	},
	language: {
		english: 'English',
		turkish: 'Türkçe',
		switchLanguage: 'Dil Değiştir'
	},
	terms: {
		fall: 'Güz',
		spring: 'Bahar',
		summer: 'Yaz'
	},
	locale: {
		code: 'tr'
	},
	savedSchedules: {
		saveSchedule: 'Programı Kaydet',
		savedSchedules: 'Kayıtlı Programlar',
		scheduleName: 'Program Adı',
		scheduleDetails: 'Program Detayları',
		term: 'Dönem',
		courses: 'Ders',
		coursesSelected: 'seçildi',
		schedules: 'program',
		schedulesGenerated: 'oluşturuldu',
		currentSchedule: 'Mevcut Program',
		of: ' / ',
		activeSchedulePreview: 'Aktif Program Önizlemesi',
		save: 'Kaydet',
		saving: 'Kaydediliyor...',
		cancel: 'İptal',
		close: 'Kapat',
		nameRequired: 'Program adı zorunlu',
		saveFailed: 'Program kaydedilemedi',
		storageError: 'Depolama Hatası',
		loadFailed: 'Kayıtlı programlar yüklenemedi',
		deleteFailed: 'Program silinemedi',
		renameFailed: 'Program adı değiştirilemedi',
		clearFailed: 'Programlar temizlenemedi',
		noSavedSchedules: 'Kayıtlı Program Yok',
		noSavedSchedulesDesc: 'Favori programlarınızı kaydederek daha sonra hızlıca erişebilirsiniz.',
		showingCurrentTerm:
			'{{term}} dönemi için {{count}} program gösteriliyor. Diğer dönemlerden {{hidden}} program gizli.',
		showingCurrentTerm_one:
			'{{term}} dönemi için 1 program gösteriliyor. Diğer dönemlerden {{hidden}} program gizli.',
		showingCurrentTerm_other:
			'{{term}} dönemi için {{count}} program gösteriliyor. Diğer dönemlerden {{hidden}} program gizli.',
		savedOn: 'Kaydedilme Tarihi',
		loadSchedule: 'Programı Yükle',
		renameSchedule: 'Programı Yeniden Adlandır',
		deleteSchedule: 'Programı Sil',
		storageUsage: 'Depolama Kullanımı',
		clearAll: 'Tümünü Temizle',
		clearAllConfirm:
			'Tüm kayıtlı programları silmek istediğinize emin misiniz? Bu işlem geri alınamaz.',
		schedule: 'Program',
		scheduleWasSaved: '"{{name}}" programı başarıyla kaydedildi!',
		scheduleWasLoaded: '"{{name}}" programı başarıyla yüklendi!'
	},
	welcome: {
		title: 'YU Scheduler’a hoş geldiniz',
		buildTitle: 'Haftanızı kurun',
		build: 'Dersleri seçin, dolu saatlerinizi engelleyin ve uygun programları karşılaştırın.',
		keepTitle: 'Beğendiklerinizi saklayın',
		keep: 'Kayıtlı programlar bu tarayıcıda kalır. Yanınızda bir kopya olsun isterseniz PNG indirin.',
		note: 'YU Scheduler bağımsız bir planlayıcıdır. Kayıt olmadan önce ders bilgilerini Yaşar Üniversitesi OBS’den kontrol edin.',
		dontShowAgain: 'Bir daha gösterme',
		getStarted: 'Başlayın'
	},
	about: {
		title: 'YU Scheduler hakkında',
		dataTitle: 'Veriler nereden geliyor?',
		data: 'Ders ve program verileri Yaşar Üniversitesi OBS’den gelir. Açık kaynaklı bir araçla toplandığı için eksik veya eski olabilir.',
		privacyTitle: 'Verileriniz sizde kalır',
		privacy:
			'Dersleriniz ve programlarınız bu tarayıcıda saklanır. Hiçbir şey sunucuya gönderilmez.',
		note: 'YU Scheduler’ın Yaşar Üniversitesi ile bağlantısı yoktur. Kayıt olmadan önce programınızı {{link}} adresinden kontrol edin.',
		links: {
			obs: 'Ders verileri · OBS Bologna',
			github: 'Kaynak kod · GitHub',
			portfolio: 'Geliştirici · Portfolyo',
			linkedin: 'Geliştirici · LinkedIn'
		}
	},
	common: {
		cancel: 'İptal',
		close: 'Kapat',
		clear: 'Temizle',
		save: 'Kaydet',
		delete: 'Sil',
		edit: 'Düzenle',
		load: 'Yükle',
		share: 'Paylaş',
		expand: 'Genişlet',
		collapse: 'Daralt'
	}
} satisfies Messages;
