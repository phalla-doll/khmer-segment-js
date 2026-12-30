import type { KhmerDictionary, SegmentToken } from '../types/public';
import {
    isKhmerSentencePunctuation,
    isKhmerLekToo,
    isDigit,
    isConsonant,
    isClusterBase,
} from '../constants/char-categories';
import { KHMER_SIGN_LEK_TOO } from '../constants/unicode';
import { walkClusterEndIndex } from '../core/cluster-walker';
import {
    foldKhmerLookupCodeUnit,
    type Trie,
    type TrieNode,
} from '../dictionary/trie';

const DEFAULT_COST = 10.0;
const UNKNOWN_COST = 20.0;
const SINGLE_CONSONANT_PENALTY = 10.0;
const ORPHAN_SIGN_PENALTY = 50.0;
const DEFAULT_LEGACY_BOUNDARY_PENALTY = 10.0;
const MAX_REUSABLE_LEN = 16384;

let dpBuf: Float64Array | null = null;
let fromBuf: Int32Array | null = null;
let fromKnownBuf: Uint8Array | null = null;

function acquireBuffers(
    needed: number,
    reusable: boolean
): { dp: Float64Array; from: Int32Array; fromKnown: Uint8Array } {
    if (!reusable || needed > MAX_REUSABLE_LEN) {
        return {
            dp: new Float64Array(needed),
            from: new Int32Array(needed),
            fromKnown: new Uint8Array(needed),
        };
    }

    if (!dpBuf || dpBuf.length < needed) {
        let cap = dpBuf ? dpBuf.length : 1024;
        while (cap < needed) {
            cap *= 2;
        }
        if (cap > MAX_REUSABLE_LEN) cap = MAX_REUSABLE_LEN;
        dpBuf = new Float64Array(cap);
        fromBuf = new Int32Array(cap);
        fromKnownBuf = new Uint8Array(cap);
    }

    return {
        dp: dpBuf,
        from: fromBuf as Int32Array,
        fromKnown: fromKnownBuf as Uint8Array,
    };
}

interface ViterbiOptions {
    boundaryPenalty?: number;
}

interface FastDictionary extends KhmerDictionary {
    getTrie?: () => Trie;
    getTotalFrequency?: () => number;
}

function isSeparator(cp: number): boolean {
    return (
        cp <= 0x2f ||
        (cp >= 0x3a && cp <= 0x40) ||
        (cp >= 0x5b && cp <= 0x60) ||
        (cp >= 0x7b && cp <= 0x7f) ||
        (cp >= 0x2000 && cp <= 0x206f) ||
        cp === 0x17d4 ||
        cp === 0x17d5 ||
        cp === 0x17d6 ||
        cp === KHMER_SIGN_LEK_TOO
    );
}

function isAsciiLatin(cp: number): boolean {
    return (cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a);
}

function isHighSurrogate(cu: number): boolean {
    return cu >= 0xd800 && cu <= 0xdbff;
}

function isLowSurrogate(cu: number): boolean {
    return cu >= 0xdc00 && cu <= 0xdfff;
}

function resolveBoundaryPenalty(
    option: number | undefined,
    defaultValue: number
): number {
    return typeof option === 'number' && Number.isFinite(option) && option >= 0
        ? option
        : defaultValue;
}

export function viterbiSegmentText(
    text: string,
    dictionary: KhmerDictionary,
    options?: ViterbiOptions
): SegmentToken[] {
    const n = text.length;
    if (n === 0) return [];

    const fastDict = dictionary as FastDictionary;
    const trie =
        typeof fastDict.getTrie === 'function' ? fastDict.getTrie() : undefined;
    const hasTotalFrequency = typeof fastDict.getTotalFrequency === 'function';
    const totalFrequency = hasTotalFrequency
        ? (fastDict.getTotalFrequency as () => number)()
        : 0;
    const useProbModel = hasTotalFrequency && totalFrequency > 0;
    const lnTotalFreq = useProbModel ? Math.log(totalFrequency) : 0;
    const unknownBase = useProbModel
        ? Math.max(lnTotalFreq + 3.0, UNKNOWN_COST)
        : UNKNOWN_COST;
    const boundaryPenalty = resolveBoundaryPenalty(
        options?.boundaryPenalty,
        hasTotalFrequency ? 0 : DEFAULT_LEGACY_BOUNDARY_PENALTY
    );

    const hasPrefixFn = trie
        ? undefined
        : dictionary.hasPrefix?.bind(dictionary);
    const getFreqFn = trie
        ? undefined
        : dictionary.getFrequency?.bind(dictionary);

    const root: TrieNode | undefined = trie?.root;
    const needed = n + 1;
    const { dp, from, fromKnown } = acquireBuffers(needed, root !== undefined);

    dp[0] = 0;
    from[0] = -1;
    fromKnown[0] = 0;
    for (let k = 1; k <= n; k++) {
        dp[k] = Infinity;
        from[k] = -1;
        fromKnown[k] = 0;
    }

    for (let i = 0; i < n; i++) {
        const base = dp[i];
        if (base === Infinity) continue;

        const cp = text.charCodeAt(i);

        // Handle surrogate pairs as a single unknown unit
        if (
            isHighSurrogate(cp) &&
            i + 1 < n &&
            isLowSurrogate(text.charCodeAt(i + 1))
        ) {
            const next = i + 2;
            const cost =
                base + unknownBase + ORPHAN_SIGN_PENALTY + boundaryPenalty;
            if (cost < dp[next]) {
                dp[next] = cost;
                from[next] = i;
                fromKnown[next] = 0;
            }
            continue;
        }

        if (isAsciiLatin(cp)) {
            let j = i + 1;
            while (j < n && isAsciiLatin(text.charCodeAt(j))) {
                j++;
            }
            const cost = base + 1.0 + boundaryPenalty;
            if (cost < dp[j]) {
                dp[j] = cost;
                from[j] = i;
                fromKnown[j] = 0;
            }
            continue;
        }

        if (isDigit(cp)) {
            let j = i + 1;
            while (j < n && isDigit(text.charCodeAt(j))) {
                j++;
            }
            const cost = base + 1.0 + boundaryPenalty;
            if (cost < dp[j]) {
                dp[j] = cost;
                from[j] = i;
                fromKnown[j] = 1;
            }
            continue;
        }

        if (isSeparator(cp)) {
            const cost = base + 0.1 + boundaryPenalty;
            if (cost < dp[i + 1]) {
                dp[i + 1] = cost;
                from[i + 1] = i;
                fromKnown[i + 1] =
                    isKhmerSentencePunctuation(cp) || isKhmerLekToo(cp) ? 1 : 0;
            }
            continue;
        }

        if (!isClusterBase(cp)) {
            const cost =
                base + unknownBase + ORPHAN_SIGN_PENALTY + boundaryPenalty;
            if (cost < dp[i + 1]) {
                dp[i + 1] = cost;
                from[i + 1] = i;
                fromKnown[i + 1] = 0;
            }
            continue;
        }

        if (root) {
            let node: TrieNode | undefined = root;
            let prevCu = 0;
            for (let j = i; j < n; j++) {
                const rawCu = text.charCodeAt(j);
                const cu = foldKhmerLookupCodeUnit(rawCu, prevCu);
                prevCu = rawCu;
                node = node.children.get(cu);
                if (!node) break;

                if (node.isEndOfWord) {
                    const freq = node.frequency;
                    let wordCost: number;
                    if (useProbModel) {
                        wordCost =
                            freq !== undefined && freq > 0
                                ? lnTotalFreq - Math.log(freq)
                                : lnTotalFreq;
                    } else if (hasTotalFrequency) {
                        wordCost = DEFAULT_COST;
                    } else if (freq !== undefined && freq > 0) {
                        wordCost = -Math.log(freq);
                    } else {
                        wordCost = DEFAULT_COST;
                    }

                    const cost = base + wordCost + boundaryPenalty;
                    const end = j + 1;
                    if (cost < dp[end]) {
                        dp[end] = cost;
                        from[end] = i;
                        fromKnown[end] = 1;
                    }
                }
            }
        } else {
            let maxEnd = n;
            if (hasPrefixFn) {
                maxEnd = i;
                let prefixCandidate = '';
                while (maxEnd < n) {
                    const cu = text.charCodeAt(maxEnd);
                    const step =
                        isHighSurrogate(cu) &&
                        maxEnd + 1 < n &&
                        isLowSurrogate(text.charCodeAt(maxEnd + 1))
                            ? 2
                            : 1;
                    prefixCandidate += text.slice(maxEnd, maxEnd + step);
                    if (!hasPrefixFn(prefixCandidate)) break;
                    maxEnd += step;
                }
                if (maxEnd === i) maxEnd = i + 1;
            }

            let word = '';
            for (let pos = i; pos < maxEnd; ) {
                const cu = text.charCodeAt(pos);
                const step =
                    isHighSurrogate(cu) &&
                    pos + 1 < maxEnd &&
                    isLowSurrogate(text.charCodeAt(pos + 1))
                        ? 2
                        : 1;
                const end = pos + step;
                word += text.slice(pos, end);
                pos = end;

                if (dictionary.has(word)) {
                    let wordCost: number;
                    if (getFreqFn) {
                        const freq = getFreqFn(word);
                        wordCost =
                            freq !== undefined && freq > 0
                                ? -Math.log(freq)
                                : DEFAULT_COST;
                    } else {
                        wordCost = DEFAULT_COST;
                    }

                    const cost = base + wordCost + boundaryPenalty;
                    if (cost < dp[end]) {
                        dp[end] = cost;
                        from[end] = i;
                        fromKnown[end] = 1;
                    }
                }
            }
        }

        const unknownEnd = walkClusterEndIndex(text, i);
        const clusterLen = unknownEnd - i;
        let unknownCost = base + unknownBase + boundaryPenalty;

        if (clusterLen === 1 && isConsonant(cp)) {
            unknownCost += SINGLE_CONSONANT_PENALTY;
        }

        if (unknownEnd <= n && unknownCost < dp[unknownEnd]) {
            dp[unknownEnd] = unknownCost;
            from[unknownEnd] = i;
            fromKnown[unknownEnd] = 0;
        }
    }

    // Reconstruct path backwards as (start, end, isKnown)
    const revStarts: number[] = [];
    const revEnds: number[] = [];
    const revKnown: boolean[] = [];
    let cur = n;
    while (cur > 0) {
        const prev = from[cur];
        const start = prev === -1 ? cur - 1 : prev;
        revStarts.push(start);
        revEnds.push(cur);
        revKnown.push(fromKnown[cur] === 1);
        cur = start;
    }

    // Build tokens forward, merging consecutive unknown spans in one pass
    const tokens: SegmentToken[] = [];
    for (let idx = revStarts.length - 1; idx >= 0; idx--) {
        const start = revStarts[idx];
        let end = revEnds[idx];
        const isKnown = revKnown[idx];

        if (!isKnown) {
            while (idx > 0 && !revKnown[idx - 1]) {
                idx--;
                end = revEnds[idx];
            }
        }

        tokens.push({
            value: text.slice(start, end),
            start,
            end,
            isKnown,
        });
    }

    return tokens;
}

export function viterbiSegment(
    clusters: string[],
    dictionary: KhmerDictionary,
    options?: ViterbiOptions
): SegmentToken[] {
    if (clusters.length === 0) return [];
    return viterbiSegmentText(clusters.join(''), dictionary, options);
}
