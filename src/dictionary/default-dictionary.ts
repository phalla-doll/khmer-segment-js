import type { KhmerDictionary } from '../types/public';
import { createDictionary } from './create-dictionary';
import { parseDefaultDictionaryData } from './parse-default-data';

export interface DictionaryEntry {
    word: string;
    freq: number;
}

let cachedDict: KhmerDictionary | null = null;

export function getDefaultDictionary(): KhmerDictionary {
    if (!cachedDict) {
        const data = parseDefaultDictionaryData();
        const words = data.map(e => e.word);
        const freqMap = new Map<string, number>(
            data.map(e => [e.word, e.freq])
        );
        cachedDict = createDictionary(words, freqMap);
    }
    return cachedDict;
}
