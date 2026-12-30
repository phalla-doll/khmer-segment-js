import { describe, it, expect } from 'vitest';
import { getDefaultDictionary } from '../dictionary/default-dictionary';
import {
    getFrequencyDictionaryView,
    loadFrequencyDictionary,
} from '../dictionary/load-frequency-dictionary';
import { segmentWords } from '../core/segment';
import { createDictionary } from '../dictionary/create-dictionary';

import { isInvisibleCodeUnit, normalizeKhmer } from '../core/normalize';

describe('getDefaultDictionary', () => {
    it('returns a valid dictionary', () => {
        const dict = getDefaultDictionary();
        expect(dict).toBeDefined();
        expect(dict.size).toBeGreaterThan(30000);
    });

    it('finds common Khmer words', () => {
        const dict = getDefaultDictionary();
        expect(dict.has('សួស្តី')).toBe(true);
        expect(dict.has('កម្ពុជា')).toBe(true);
        expect(dict.has('អ្នក')).toBe(true);
        expect(dict.has('បាន')).toBe(true);
        expect(dict.has('ខ្មែរ')).toBe(true);
        expect(dict.has('ភាសាខ្មែរ')).toBe(true);
    });

    it('returns false for non-Khmer or unknown strings', () => {
        const dict = getDefaultDictionary();
        expect(dict.has('hello')).toBe(false);
        expect(dict.has('')).toBe(false);
        expect(dict.has('xyzabc')).toBe(false);
    });

    it('returns the same cached instance on repeated calls', () => {
        const a = getDefaultDictionary();
        const b = getDefaultDictionary();
        expect(a).toBe(b);
    });

    it('supports hasPrefix', () => {
        const dict = getDefaultDictionary();
        expect(dict.hasPrefix).toBeDefined();
        const hasPrefix = (dict.hasPrefix as (value: string) => boolean).bind(
            dict
        );
        expect(hasPrefix('កម្ពុ')).toBe(true);
        expect(hasPrefix('សួ')).toBe(true);
    });

    it('supports hasSuffix', () => {
        const dict = getDefaultDictionary();
        expect(dict.hasSuffix).toBeDefined();
        const hasSuffix = (dict.hasSuffix as (value: string) => boolean).bind(
            dict
        );
        expect(hasSuffix('ជា')).toBe(true);
    });

    it('supports getFrequency', () => {
        const dict = getDefaultDictionary();
        expect(dict.getFrequency).toBeDefined();
        const getFrequency = (
            dict.getFrequency as (word: string) => number | undefined
        ).bind(dict);
        const freq = getFrequency('ជា');
        expect(freq).toBeDefined();
        expect(typeof freq).toBe('number');
        expect(freq).toBeGreaterThan(0);
    });

    it('getFrequency returns undefined for unknown words', () => {
        const dict = getDefaultDictionary();
        expect(dict.getFrequency).toBeDefined();
        const getFrequency = (
            dict.getFrequency as (word: string) => number | undefined
        ).bind(dict);
        expect(getFrequency('hello')).toBeUndefined();
    });
});

describe('loadFrequencyDictionary', () => {
    it('returns words, entries, and frequencies', () => {
        const data = loadFrequencyDictionary();
        expect(data.words.length).toBeGreaterThan(30000);
        expect(data.entries.length).toBe(data.words.length);
        expect(data.frequencies.size).toBe(data.words.length);
    });

    it('entries are sorted by frequency descending', () => {
        const data = loadFrequencyDictionary();
        for (let i = 1; i < Math.min(data.entries.length, 100); i++) {
            expect(data.entries[i].freq).toBeLessThanOrEqual(
                data.entries[i - 1].freq
            );
        }
    });

    it('frequencies map matches entries', () => {
        const data = loadFrequencyDictionary();
        const first = data.entries[0];
        expect(data.frequencies.get(first.word)).toBe(first.freq);
    });

    it('returns equivalent data on repeated calls', () => {
        const a = loadFrequencyDictionary();
        const b = loadFrequencyDictionary();
        expect(a).not.toBe(b);
        expect(a.words).toEqual(b.words);
        expect(a.entries).toEqual(b.entries);
        expect([...a.frequencies.entries()]).toEqual([
            ...b.frequencies.entries(),
        ]);
    });

    it('provides a stable readonly view for low-allocation callers', () => {
        const a = getFrequencyDictionaryView();
        const b = getFrequencyDictionaryView();
        expect(a).toBe(b);
        expect(Object.isFrozen(a.words)).toBe(true);
        expect(Object.isFrozen(a.entries)).toBe(true);
    });
});

describe('segmentWords with default dictionary', () => {
    it('segments common text with high known-word ratio', () => {
        const dict = getDefaultDictionary();
        const result = segmentWords('សួស្តីអ្នក', { dictionary: dict });
        expect(result.tokens.length).toBeGreaterThanOrEqual(2);
        const knownCount = result.tokens.filter(t => t.isKnown).length;
        expect(knownCount).toBeGreaterThanOrEqual(2);
    });

    it('segments a full sentence', () => {
        const dict = getDefaultDictionary();
        const result = segmentWords('ខ្ញុំសរសេរភាសាខ្មែរ', {
            dictionary: dict,
        });
        expect(result.tokens.length).toBeGreaterThan(0);
        const knownRatio =
            result.tokens.filter(t => t.isKnown).length / result.tokens.length;
        expect(knownRatio).toBeGreaterThan(0.5);
    });

    it('uses default dictionary with createDictionary for custom words', () => {
        const freqData = loadFrequencyDictionary();
        const dict = createDictionary(
            [...freqData.words, 'ពិសេសណាស់'],
            freqData.frequencies
        );
        expect(dict.has('ពិសេសណាស់')).toBe(true);
        expect(dict.has('កម្ពុជា')).toBe(true);
    });

    it('contains only normalized pure Khmer entries without invisible characters', () => {
        const view = getFrequencyDictionaryView();
        const isPureKhmerCodeUnit = (cu: number): boolean =>
            (cu >= 0x1780 && cu <= 0x17d3) || cu === 0x17dc || cu === 0x17dd;
        for (const word of view.words) {
            for (let i = 0; i < word.length; i++) {
                const cu = word.charCodeAt(i);
                expect(isInvisibleCodeUnit(cu)).toBe(false);
                expect(isPureKhmerCodeUnit(cu)).toBe(true);
            }
            expect(normalizeKhmer(word)).toBe(word);
        }
    });

    it('matches coeng-da and coeng-ta homoglyph variants via lookup folding', () => {
        const dict = getDefaultDictionary();
        expect(dict.has('មន្ត្រី')).toBe(true);
        expect(dict.has('មន្ដ្រី')).toBe(true);
        expect(dict.hasPrefix?.('មន្ដ្រ')).toBe(true);
        expect(dict.hasSuffix?.('ន្ដ្រី')).toBe(true);
        expect(dict.getFrequency?.('មន្ដ្រី')).toBeGreaterThan(0);
    });

    it('matches ឱ and ឲ homoglyph variants via lookup folding', () => {
        const dict = getDefaultDictionary();
        expect(dict.has('ធ្វើឱ្យ')).toBe(true);
        expect(dict.has('ឱ្យដឹង')).toBe(true);
        expect(dict.getFrequency?.('ឱ្យ')).toBeGreaterThan(0);
        expect(dict.hasPrefix?.('ឱ្យដឹ')).toBe(true);
        expect(dict.hasSuffix?.('្វើឱ្យ')).toBe(true);
    });
});
