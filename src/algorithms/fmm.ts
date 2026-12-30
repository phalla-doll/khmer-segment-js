import type { KhmerDictionary } from '../types/public';
import {
    foldKhmerLookupCodeUnit,
    type Trie,
    type TrieNode,
} from '../dictionary/trie';

export interface FmmToken {
    value: string;
    start: number;
    end: number;
    isKnown: boolean;
}

interface FastForwardDictionary extends KhmerDictionary {
    getTrie?: () => Trie;
}

export function fmmSegment(
    clusters: string[],
    dictionary: KhmerDictionary
): FmmToken[] {
    const tokens: FmmToken[] = [];
    const fastDict = dictionary as FastForwardDictionary;
    const trie =
        typeof fastDict.getTrie === 'function' ? fastDict.getTrie() : undefined;

    if (trie) {
        const root = trie.root;
        const clusterCount = clusters.length;
        let i = 0;
        let offset = 0;

        while (i < clusterCount) {
            let node: TrieNode | undefined = root;
            let prevCu = 0;
            let bestLen = 0;

            for (let c = i; c < clusterCount; c++) {
                const cluster = clusters[c];
                for (let k = 0; k < cluster.length; k++) {
                    const rawCu = cluster.charCodeAt(k);
                    const cu = foldKhmerLookupCodeUnit(rawCu, prevCu);
                    prevCu = rawCu;
                    node = node.children.get(cu);
                    if (!node) break;
                }
                if (!node) break;
                if (node.isEndOfWord) {
                    bestLen = c - i + 1;
                }
            }

            if (bestLen > 0) {
                const word =
                    bestLen === 1
                        ? clusters[i]
                        : clusters.slice(i, i + bestLen).join('');
                const start = offset;
                const end = offset + word.length;
                tokens.push({ value: word, start, end, isKnown: true });
                offset = end;
                i += bestLen;
            } else {
                const word = clusters[i];
                const start = offset;
                const end = offset + word.length;
                tokens.push({ value: word, start, end, isKnown: false });
                offset = end;
                i++;
            }
        }

        return tokens;
    }

    const hasPrefixFn = dictionary.hasPrefix?.bind(dictionary);
    let i = 0;
    let offset = 0;

    while (i < clusters.length) {
        let matched = false;

        let maxLen = clusters.length - i;
        if (hasPrefixFn) {
            maxLen = 1;
            let candidate = clusters[i];
            while (
                maxLen < clusters.length - i &&
                hasPrefixFn(candidate + clusters[i + maxLen])
            ) {
                maxLen++;
                candidate += clusters[i + maxLen - 1];
            }
        }

        for (let len = maxLen; len >= 1; len--) {
            const word = clusters.slice(i, i + len).join('');
            if (dictionary.has(word)) {
                const start = offset;
                const end = offset + word.length;
                tokens.push({ value: word, start, end, isKnown: true });
                offset = end;
                i += len;
                matched = true;
                break;
            }
        }

        if (!matched) {
            const word = clusters[i];
            const start = offset;
            const end = offset + word.length;
            tokens.push({ value: word, start, end, isKnown: false });
            offset = end;
            i++;
        }
    }

    return tokens;
}
