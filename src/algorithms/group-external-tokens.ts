import type { SegmentToken } from '../types/public';
import { walkClusterEndIndex } from '../core/cluster-walker';
import { isDigit, isKhmerCodePoint } from '../constants/char-categories';

type ExternalKind = 'digit' | 'khmer' | 'latin' | 'space' | 'punct';

interface ExternalPart {
    value: string;
    start: number;
    end: number;
    kind: ExternalKind;
    isKnown: boolean;
}

function isAsciiLatin(cp: number): boolean {
    return (cp >= 0x41 && cp <= 0x5a) || (cp >= 0x61 && cp <= 0x7a);
}

function isWhitespace(cp: number): boolean {
    return (
        cp === 0x20 ||
        (cp >= 0x09 && cp <= 0x0d) ||
        cp === 0xa0 ||
        cp === 0x1680 ||
        (cp >= 0x2000 && cp <= 0x200a) ||
        cp === 0x2028 ||
        cp === 0x2029 ||
        cp === 0x202f ||
        cp === 0x205f ||
        cp === 0x3000 ||
        cp === 0xfeff
    );
}

function isNumberSeparator(value: string): boolean {
    return value === ',' || value === '.';
}

function isDigitValue(value: string): boolean {
    const len = value.length;
    if (len === 0) return false;
    for (let i = 0; i < len; i++) {
        if (!isDigit(value.charCodeAt(i))) return false;
    }
    return true;
}

function isWhitespaceValue(value: string): boolean {
    const len = value.length;
    if (len === 0) return false;
    for (let i = 0; i < len; i++) {
        if (!isWhitespace(value.charCodeAt(i))) return false;
    }
    return true;
}

function isPunctuationValue(value: string): boolean {
    const len = value.length;
    if (len === 0) return false;
    for (let i = 0; i < len; i++) {
        const cu = value.charCodeAt(i);
        if (
            isDigit(cu) ||
            isAsciiLatin(cu) ||
            isWhitespace(cu) ||
            isKhmerCodePoint(cu)
        ) {
            return false;
        }
        if (cu >= 0xd800 && cu <= 0xdbff && i + 1 < len) {
            i++;
        }
    }
    return true;
}

function containsKhmerNonDigit(value: string): boolean {
    for (let i = 0; i < value.length; i++) {
        const cu = value.charCodeAt(i);
        if (isKhmerCodePoint(cu) && !isDigit(cu)) return true;
    }
    return false;
}

function containsLatinOrDigit(value: string): boolean {
    for (let i = 0; i < value.length; i++) {
        const cu = value.charCodeAt(i);
        if (isAsciiLatin(cu) || isDigit(cu)) return true;
    }
    return false;
}

function canMergeNumberSeparator(
    currentKind: ExternalKind,
    separator: ExternalPart,
    next: ExternalPart | undefined
): boolean {
    return (
        currentKind === 'digit' &&
        separator.kind === 'punct' &&
        isNumberSeparator(separator.value) &&
        next?.kind === 'digit'
    );
}

function splitExternalToken(token: SegmentToken): ExternalPart[] {
    const text = token.value;
    const len = text.length;
    const parts: ExternalPart[] = [];
    let offset = token.start;
    let i = 0;

    while (i < len) {
        const clusterEnd = walkClusterEndIndex(text, i);
        const cluster = text.slice(i, clusterEnd);
        const codePoint = text.charCodeAt(i);
        const start = offset;
        const end = start + (clusterEnd - i);
        offset = end;

        if (isDigit(codePoint)) {
            parts.push({
                value: cluster,
                start,
                end,
                kind: 'digit',
                isKnown: true,
            });
        } else if (containsKhmerNonDigit(cluster)) {
            parts.push({
                value: cluster,
                start,
                end,
                kind: 'khmer',
                isKnown: token.isKnown,
            });
        } else if (isAsciiLatin(codePoint)) {
            parts.push({
                value: cluster,
                start,
                end,
                kind: 'latin',
                isKnown: false,
            });
        } else if (isWhitespace(codePoint)) {
            parts.push({
                value: cluster,
                start,
                end,
                kind: 'space',
                isKnown: false,
            });
        } else {
            parts.push({
                value: cluster,
                start,
                end,
                kind: 'punct',
                isKnown: false,
            });
        }

        i = clusterEnd;
    }

    return parts;
}

function isRepeatablePunctuationCodeUnit(cu: number): boolean {
    return (
        cu === 0x2e || // .
        cu === 0x21 || // !
        cu === 0x3f || // ?
        cu === 0x2d || // -
        cu === 0x5f || // _
        cu === 0x7e || // ~
        cu === 0x3d || // =
        cu === 0x2a || // *
        cu === 0x2013 || // –
        cu === 0x2014 || // —
        cu === 0x2026 // …
    );
}

function canMergePunctuation(
    previousValue: string,
    nextValue: string
): boolean {
    if (previousValue.length === 0 || nextValue.length !== 1) return false;
    const prevCu = previousValue.charCodeAt(previousValue.length - 1);
    const nextCu = nextValue.charCodeAt(0);
    if (prevCu === nextCu) return isRepeatablePunctuationCodeUnit(nextCu);
    return (
        (prevCu === 0x21 && nextCu === 0x3f) ||
        (prevCu === 0x3f && nextCu === 0x21)
    );
}

function pushPart(result: SegmentToken[], part: ExternalPart): void {
    const previous = result[result.length - 1];
    if (
        previous &&
        previous.end === part.start &&
        previous.isKnown === part.isKnown &&
        ((part.kind === 'latin' &&
            isAsciiLatin(
                previous.value.charCodeAt(previous.value.length - 1)
            )) ||
            (part.kind === 'space' && isWhitespaceValue(previous.value)) ||
            (part.kind === 'digit' && isDigitValue(previous.value)) ||
            (part.kind === 'punct' &&
                isPunctuationValue(previous.value) &&
                canMergePunctuation(previous.value, part.value)))
    ) {
        previous.value += part.value;
        previous.end = part.end;
        return;
    }

    result.push({
        value: part.value,
        start: part.start,
        end: part.end,
        isKnown: part.isKnown,
    });
}

function mergeExternalParts(parts: ExternalPart[]): SegmentToken[] {
    const result: SegmentToken[] = [];
    let i = 0;

    while (i < parts.length) {
        const part = parts[i];

        if (part.kind === 'digit') {
            const start = part.start;
            let value = part.value;
            let end = part.end;
            i++;

            while (i < parts.length) {
                const current = parts[i];
                const next = parts[i + 1];

                if (current.kind === 'digit') {
                    value += current.value;
                    end = current.end;
                    i++;
                } else if (canMergeNumberSeparator('digit', current, next)) {
                    value += current.value + next.value;
                    end = next.end;
                    i += 2;
                } else {
                    break;
                }
            }

            result.push({ value, start, end, isKnown: true });
            continue;
        }

        pushPart(result, part);
        i++;
    }

    return result;
}

export function groupExternalTokens(tokens: SegmentToken[]): SegmentToken[] {
    if (tokens.length === 0) return [];

    const result: SegmentToken[] = [];
    let pendingExternalParts: ExternalPart[] = [];

    function flushExternalParts(): void {
        if (pendingExternalParts.length === 0) return;
        const merged = mergeExternalParts(pendingExternalParts);
        for (let i = 0; i < merged.length; i++) {
            result.push(merged[i]);
        }
        pendingExternalParts = [];
    }

    for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i];
        if (
            containsKhmerNonDigit(token.value) &&
            (token.isKnown || !containsLatinOrDigit(token.value))
        ) {
            flushExternalParts();
            result.push(token);
        } else {
            const parts = splitExternalToken(token);
            for (let j = 0; j < parts.length; j++) {
                pendingExternalParts.push(parts[j]);
            }
        }
    }

    flushExternalParts();

    return result;
}
