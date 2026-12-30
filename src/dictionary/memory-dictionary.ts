import type { KhmerDictionary } from '../types/public';
import { Trie } from './trie';

export class MemoryDictionary implements KhmerDictionary {
    private readonly trie: Trie;
    private reverseTrie: Trie | null = null;
    private readonly words: string[];
    private readonly freqMap: ReadonlyMap<string, number>;
    private readonly totalFrequency: number;
    readonly size: number;

    constructor(words: string[], frequencies?: ReadonlyMap<string, number>) {
        this.trie = new Trie();
        this.freqMap = frequencies ?? new Map();
        const uniqueWords = new Set<string>();

        for (let i = 0; i < words.length; i++) {
            const word = words[i];
            if (word.length > 0) {
                uniqueWords.add(word);
            }
        }

        const deduped: string[] = [];
        let totalFreq = 0;
        for (const word of uniqueWords) {
            const freq = this.freqMap.get(word);
            if (freq !== undefined && freq > 0) {
                totalFreq += freq;
            }
            this.trie.insert(word, freq);
            deduped.push(word);
        }

        this.words = deduped;
        this.totalFrequency = totalFreq;
        this.size = deduped.length;
    }

    has(word: string): boolean {
        return this.trie.has(word);
    }

    hasPrefix(value: string): boolean {
        return this.trie.hasPrefix(value);
    }

    hasSuffix(value: string): boolean {
        return this.getReverseTrie().hasPrefixReversedOf(value);
    }

    hasReversedPrefix(value: string): boolean {
        return this.getReverseTrie().hasPrefixOfReversedString(value);
    }

    getFrequency(word: string): number | undefined {
        const exact = this.freqMap.get(word);
        if (exact !== undefined) return exact;
        return this.trie.getFrequency(word);
    }

    getTrie(): Trie {
        return this.trie;
    }

    getReverseTrie(): Trie {
        if (!this.reverseTrie) {
            const reverseTrie = new Trie();
            for (let i = 0; i < this.words.length; i++) {
                reverseTrie.insertReversed(this.words[i]);
            }
            this.reverseTrie = reverseTrie;
        }
        return this.reverseTrie;
    }

    getTotalFrequency(): number {
        return this.totalFrequency;
    }
}
