import type { DictionaryEntry } from './default-dictionary';
import { COMPACT_DICTIONARY_DATA } from './data/khmer-words-compact';

let cachedEntries: DictionaryEntry[] | null = null;

export function parseDefaultDictionaryData(): DictionaryEntry[] {
    if (!cachedEntries) {
        const lines = COMPACT_DICTIONARY_DATA.split('\n');
        const entries: DictionaryEntry[] = [];
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            if (!line) continue;
            const tabIdx = line.indexOf('\t');
            if (tabIdx === -1) continue;
            const word = line.slice(0, tabIdx);
            const freq = Number(line.slice(tabIdx + 1));
            entries.push({ word, freq });
        }
        cachedEntries = entries;
    }

    return cachedEntries;
}
