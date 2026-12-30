import type { SegmentToken } from '../types/public';
import { isKhmerCodePoint } from '../constants/char-categories';
import { walkClusterEndIndex } from './cluster-walker';
import { isInvisibleCodeUnit, normalizeKhmerCluster } from './normalize';

export interface NormalizedSourceMap {
    normalized: string;
    isIdentity: boolean;
    spanStarts: Int32Array;
    spanEnds: Int32Array;
}

const EMPTY_SPANS = new Int32Array(0);

export function normalizeKhmerWithSourceMap(text: string): NormalizedSourceMap {
    const len = text.length;
    if (len === 0) {
        return {
            normalized: '',
            isIdentity: true,
            spanStarts: EMPTY_SPANS,
            spanEnds: EMPTY_SPANS,
        };
    }

    let hasInvisible = false;
    let hasKhmer = false;
    for (let i = 0; i < len; i++) {
        const cu = text.charCodeAt(i);
        if (isInvisibleCodeUnit(cu)) {
            hasInvisible = true;
        } else if (isKhmerCodePoint(cu)) {
            hasKhmer = true;
        }
        if (hasInvisible && hasKhmer) break;
    }

    if (!hasInvisible && !hasKhmer) {
        return {
            normalized: text,
            isIdentity: true,
            spanStarts: EMPTY_SPANS,
            spanEnds: EMPTY_SPANS,
        };
    }

    let cleaned = text;
    let cleanedOrigStarts: Int32Array | null = null;
    let cleanedOrigEnds: Int32Array | null = null;

    if (hasInvisible) {
        cleanedOrigStarts = new Int32Array(len);
        cleanedOrigEnds = new Int32Array(len);
        let outIdx = 0;
        let built = '';
        let segStart = 0;

        for (let i = 0; i < len; i++) {
            const cu = text.charCodeAt(i);
            if (isInvisibleCodeUnit(cu)) {
                if (i > segStart) {
                    built += text.slice(segStart, i);
                }
                segStart = i + 1;
            } else {
                cleanedOrigStarts[outIdx] = i;
                cleanedOrigEnds[outIdx] = i + 1;
                outIdx++;
            }
        }
        if (segStart < len) {
            built += text.slice(segStart, len);
        }
        cleaned = built;
    }

    if (!hasKhmer) {
        const outLen = cleaned.length;
        return {
            normalized: cleaned,
            isIdentity: false,
            spanStarts: cleanedOrigStarts
                ? cleanedOrigStarts.subarray(0, outLen)
                : EMPTY_SPANS,
            spanEnds: cleanedOrigEnds
                ? cleanedOrigEnds.subarray(0, outLen)
                : EMPTY_SPANS,
        };
    }

    const cleanedLen = cleaned.length;
    const spanStarts = new Int32Array(cleanedLen);
    const spanEnds = new Int32Array(cleanedLen);
    let out = '';
    let unchangedStart = 0;
    let outPos = 0;
    let i = 0;

    while (i < cleanedLen) {
        const clusterEnd = walkClusterEndIndex(cleaned, i);
        const firstCu = cleaned.charCodeAt(i);
        const origStart = cleanedOrigStarts ? cleanedOrigStarts[i] : i;
        const origEnd = cleanedOrigEnds
            ? cleanedOrigEnds[clusterEnd - 1]
            : clusterEnd;

        let normalizedLen = clusterEnd - i;
        if (isKhmerCodePoint(firstCu) && normalizedLen > 1) {
            const cluster = cleaned.slice(i, clusterEnd);
            const normalizedCluster = normalizeKhmerCluster(cluster);
            if (normalizedCluster !== cluster) {
                out += cleaned.slice(unchangedStart, i) + normalizedCluster;
                unchangedStart = clusterEnd;
                normalizedLen = normalizedCluster.length;
            }
        }

        for (let k = 0; k < normalizedLen; k++) {
            spanStarts[outPos] = origStart;
            spanEnds[outPos] = origEnd;
            outPos++;
        }

        i = clusterEnd;
    }

    const normalized =
        unchangedStart === 0 ? cleaned : out + cleaned.slice(unchangedStart);

    if (!hasInvisible && unchangedStart === 0) {
        return {
            normalized,
            isIdentity: true,
            spanStarts: EMPTY_SPANS,
            spanEnds: EMPTY_SPANS,
        };
    }

    return {
        normalized,
        isIdentity: false,
        spanStarts:
            outPos === spanStarts.length
                ? spanStarts
                : spanStarts.subarray(0, outPos),
        spanEnds:
            outPos === spanEnds.length
                ? spanEnds
                : spanEnds.subarray(0, outPos),
    };
}

export function addOriginalOffsets(
    tokens: SegmentToken[],
    original: string,
    normalized: string,
    shouldNormalize: boolean,
    existingSourceMap?: NormalizedSourceMap
): SegmentToken[] {
    if (!shouldNormalize) {
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            token.originalStart = token.start;
            token.originalEnd = token.end;
        }
        return tokens;
    }

    const sourceMap =
        existingSourceMap ?? normalizeKhmerWithSourceMap(original);
    if (sourceMap.isIdentity || sourceMap.normalized !== normalized) {
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            token.originalStart = token.start;
            token.originalEnd = token.end;
        }
        return tokens;
    }

    const { spanStarts, spanEnds } = sourceMap;
    const spanLen = spanStarts.length;

    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (
            token.end <= token.start ||
            token.start < 0 ||
            token.end > spanLen
        ) {
            token.originalStart = token.start;
            token.originalEnd = token.end;
        } else {
            token.originalStart = spanStarts[token.start];
            token.originalEnd = spanEnds[token.end - 1];
        }
    }

    return tokens;
}
