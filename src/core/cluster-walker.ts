import {
    cpAt,
    isClusterBase,
    isCoeng,
    isConsonant,
    isDependentVowel,
    isRobat,
    isSign,
} from '../constants/char-categories';

function isHighSurrogate(cu: number): boolean {
    return cu >= 0xd800 && cu <= 0xdbff;
}

function isLowSurrogate(cu: number): boolean {
    return cu >= 0xdc00 && cu <= 0xdfff;
}

export function walkClusterEndIndex(text: string, start: number): number {
    const len = text.length;
    if (start >= len) return start;

    const cu = text.charCodeAt(start);
    if (
        isHighSurrogate(cu) &&
        start + 1 < len &&
        isLowSurrogate(text.charCodeAt(start + 1))
    ) {
        return start + 2;
    }

    if (!isClusterBase(cu)) return start + 1;

    let i = start + 1;
    while (i < len) {
        const nextCu = text.charCodeAt(i);

        if (isCoeng(nextCu)) {
            i++;
            if (i < len && isConsonant(text.charCodeAt(i))) {
                i++;
            }
        } else if (
            isRobat(nextCu) ||
            isDependentVowel(nextCu) ||
            isSign(nextCu)
        ) {
            i++;
        } else {
            break;
        }
    }

    return i;
}

export function walkClusterEnd(chars: string[], start: number): number {
    if (start >= chars.length) return start;

    const cp = cpAt(chars[start]);
    if (!isClusterBase(cp)) return start + 1;

    let i = start + 1;
    while (i < chars.length) {
        const nextCp = cpAt(chars[i]);

        if (isCoeng(nextCp)) {
            i++;
            if (i < chars.length && isConsonant(cpAt(chars[i]))) {
                i++;
            }
        } else if (isRobat(nextCp)) {
            i++;
        } else if (isDependentVowel(nextCp) || isSign(nextCp)) {
            i++;
        } else {
            break;
        }
    }

    return i;
}

export function getClusterCharBoundaries(
    text: string
): Array<{ start: number; end: number }> {
    const len = text.length;
    const boundaries: Array<{ start: number; end: number }> = [];
    let i = 0;

    while (i < len) {
        const end = walkClusterEndIndex(text, i);
        boundaries.push({ start: i, end });
        i = end > i ? end : i + 1;
    }

    return boundaries;
}
