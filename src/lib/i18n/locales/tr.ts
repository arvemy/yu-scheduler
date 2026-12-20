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
		selectCurriculumYear: '{{year}} müfredatını seçin.',
		viewCurriculum: 'Müfredatta gör',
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
			master: 'Yüksek lisans programları',
			doctorate: 'Doktora programları',
			arts: 'Sanatta yeterlik programları'
		},
		search: {
			found: '{{program}} · {{courses}}',
			emptyHint: 'Başka bir kod veya ad deneyin.',
			emptyHintProgram: 'Başka bir kod deneyin veya tüm programlarda arayın.',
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
			sectionsTitle: '{{course}} şubeleri',
			label: 'Seçilen dersler',
			pickOne: 'Birini seç',
			alternatives: '{{count}} alternatif',
			reorder: '{{course}} dersini taşı',
			remove: '{{course}} dersini kaldır',
			any: 'Tümü',
			anyChosen: 'Tümü',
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
			none: 'Program yok',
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
			dayLabel: '{{day}}. Engellemek için bir hücre seçin.',
			days: 'Gün',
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
			messageShort: 'Adıyla veya koduyla arayın. Ekledikçe programlar burada görünür.',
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
		page: {
			back: 'Geri',
			term: 'Akademik dönem',
			program: 'Program seçin',
			allPrograms: 'Tüm programları göster',
			add: 'Ders ekle',
			courses: 'Derslerim · {{count}}',
			done: 'Bitti · {{count}} ders seçili',
			view_one: '1 programı gör',
			view_other: '{{count}} programı gör',
			viewNone: 'Görülecek program yok',
			viewSoon: 'Programı gör'
		},
		block: {
			title: 'Saat engelle',
			hint: 'Boş kalacak saatlere dokunun veya sürükleyin.',
			clearDay: 'Günü temizle',
			allDay: 'Tüm günü engelle',
			apply: 'Uygula',
			notApplied: 'Engellenen saatler değişmedi',
			applyNow: 'Uygula'
		},
		settings: {
			title: 'Ayarlar',
			evenings: 'Akşam dersleri kapalıyken de görünür.',
			weekends: 'Haftaya cumartesi ve pazarı ekler.',
			language: 'Dil'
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
	timetable: {
		days: {
			Monday: 'Pazartesi',
			Tuesday: 'Salı',
			Wednesday: 'Çarşamba',
			Thursday: 'Perşembe',
			Friday: 'Cuma',
			Saturday: 'Cumartesi',
			Sunday: 'Pazar'
		}
	},
	terms: {
		fall: 'Güz',
		spring: 'Bahar',
		summer: 'Yaz'
	},
	locale: {
		code: 'tr'
	},
	welcome: {
		title: 'YU Scheduler’a hoş geldiniz',
		buildTitle: 'Haftanızı kurun',
		build: 'Dersleri seçin, dolu saatlerinizi engelleyin ve uygun programları karşılaştırın.',
		keepTitle: 'Beğendiklerinizi saklayın',
		keep: 'Kayıtlı programlar bu tarayıcıda kalır. Yanınızda bir kopya olsun isterseniz PNG indirin.',
		note: 'YU Scheduler bağımsız bir planlayıcıdır. Kayıt olmadan önce ders bilgilerini Yaşar Üniversitesi OBS’den kontrol edin.',
		noteShort:
			'Bağımsız bir planlayıcıdır. Kayıt olmadan önce ders bilgilerini OBS’den kontrol edin.',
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
		delete: 'Sil'
	}
} satisfies Messages;
