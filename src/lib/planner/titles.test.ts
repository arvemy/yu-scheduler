import { describe, expect, it } from 'vitest';
import { localizedTitle, titleCase } from './titles';

describe('titleCase', () => {
	it.each([
		['INTRODUCTION TO MACHINE LEARNING', 'Introduction to Machine Learning'],
		['SENIOR DESIGN PROJECT II', 'Senior Design Project II'],
		['WORKPLACE PRACTICE ll (CO-OP)', 'Workplace Practice II (Co-Op)'],
		['THE HISTORY OF 20TH CENTURY ART', 'The History of 20th Century Art'],
		['3D MODELLING AND AI', '3D Modelling and AI'],
		['SOFTWARE  ENGINEERING', 'Software Engineering'],
		["WOMEN'S STUDIES: A SURVEY", "Women's Studies: A Survey"]
	])('reads %s as %s in English', (input, expected) => {
		expect(titleCase(input, 'en')).toBe(expected);
	});

	it.each([
		['BİLGİSAYAR AĞLARI', 'Bilgisayar Ağları'],
		['ISI VE KÜTLE TRANSFERİ', 'Isı ve Kütle Transferi'],
		['İŞ SAĞLIĞI VE GÜVENLİĞİ II', 'İş Sağlığı ve Güvenliği II']
	])('reads %s as %s in Turkish', (input, expected) => {
		expect(titleCase(input, 'tr')).toBe(expected);
	});

	it('leaves names that are already in mixed case alone', () => {
		expect(titleCase('Introduction to IoTs', 'en')).toBe('Introduction to IoTs');
	});
});

describe('localizedTitle', () => {
	it('uses English casing for an untranslated name', () => {
		const text = { tr: 'DIGITAL MARKETING', en: 'DIGITAL MARKETING' };
		expect(localizedTitle(text, 'tr')).toBe('Digital Marketing');
	});

	it('falls back to the other language, then to nothing', () => {
		expect(localizedTitle({ tr: null, en: 'DATA MINING' }, 'tr')).toBe('Data Mining');
		expect(localizedTitle(undefined, 'en')).toBe('');
	});
});
