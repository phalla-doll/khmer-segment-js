import { walkClusterEndIndex } from './cluster-walker';
import {
    isConsonant,
    isDependentVowel,
    isSign,
    isCoeng,
    isKhmerCodePoint,
    isShiftSign,
    isRobat,
    cpAt,
} from '../constants/char-categories';

// eslint-disable-next-line no-misleading-character-class
const INVISIBLE_CHARS = /[\u200B\u200C\u200D\u2060\u200E\u200F\uFEFF]/g;

const RO = 0x179a;

export function isInvisibleCodeUnit(cu: number): boolean {
    return (
        cu === 0x200b ||
        cu === 0x200c ||
        cu === 0x200d ||
        cu === 0x2060 ||
        cu === 0x200e ||
        cu === 0x200f ||
        cu === 0xfeff
    );
}

function assertStringInput(
    name: string,
    value: unknown
): asserts value is string {
    if (typeof value !== 'string') {
        throw new TypeError(`${name} must be a string, got ${typeof value}`);
    }
}

function isClusterCanonical(cluster: string): boolean {
    const len = cluster.length;
    if (len <= 1) return true;

    // Check for composite vowels anywhere in the cluster first
    for (let i = 0; i < len - 1; i++) {
        if (cluster.charCodeAt(i) === 0x17c1) {
            const nextCu = cluster.charCodeAt(i + 1);
            if (nextCu === 0x17b8 || nextCu === 0x17b6) {
                return false;
            }
        }
    }

    // Stages: 0=coengNonRo, 1=coengRo, 2=robat, 3=shiftSign, 4=vowel, 5=otherSign, 6=other
    let stage = 0;
    let i = 1;
    while (i < len) {
        const cu = cluster.charCodeAt(i);
        let nextStage: number;

        if (isCoeng(cu)) {
            if (i + 1 < len && isConsonant(cluster.charCodeAt(i + 1))) {
                nextStage = cluster.charCodeAt(i + 1) === RO ? 1 : 0;
                if (nextStage < stage) return false;
                stage = nextStage;
                i += 2;
                continue;
            }
            nextStage = 0;
        } else if (isRobat(cu)) {
            nextStage = 2;
        } else if (isShiftSign(cu)) {
            nextStage = 3;
        } else if (isDependentVowel(cu)) {
            nextStage = 4;
        } else if (isSign(cu)) {
            nextStage = 5;
        } else {
            nextStage = 6;
            if (cu >= 0xd800 && cu <= 0xdbff && i + 1 < len) {
                if (nextStage < stage) return false;
                stage = nextStage;
                i += 2;
                continue;
            }
        }

        if (nextStage < stage) return false;
        stage = nextStage;
        i++;
    }

    return true;
}

function fixCompositeVowels(chars: string[]): string[] {
    const result: string[] = [];
    let i = 0;
    while (i < chars.length) {
        const cp = cpAt(chars[i]);
        if (cp === 0x17c1 && i + 1 < chars.length) {
            const nextCp = cpAt(chars[i + 1]);
            if (nextCp === 0x17b8) {
                result.push('\u17be');
                i += 2;
                continue;
            }
            if (nextCp === 0x17b6) {
                result.push('\u17c4');
                i += 2;
                continue;
            }
        }
        result.push(chars[i]);
        i++;
    }
    return result;
}

export function normalizeKhmerCluster(cluster: string): string {
    if (isClusterCanonical(cluster)) return cluster;

    const rawChars = [...cluster];
    if (rawChars.length <= 1) return cluster;

    const chars = fixCompositeVowels(rawChars);

    let i = 0;
    const base: string[] = [];
    const coengNonRo: string[] = [];
    const coengRo: string[] = [];
    const robat: string[] = [];
    const shiftSigns: string[] = [];
    const vowels: string[] = [];
    const otherSigns: string[] = [];
    const other: string[] = [];

    base.push(chars[i]);
    i++;

    while (i < chars.length) {
        const cp = cpAt(chars[i]);

        if (isCoeng(cp)) {
            let pair = chars[i];
            i++;
            if (i < chars.length && isConsonant(cpAt(chars[i]))) {
                const subCp = cpAt(chars[i]);
                pair += chars[i];
                i++;
                if (subCp === RO) {
                    coengRo.push(pair);
                } else {
                    coengNonRo.push(pair);
                }
            } else {
                coengNonRo.push(pair);
            }
        } else if (isRobat(cp)) {
            robat.push(chars[i]);
            i++;
        } else if (isShiftSign(cp)) {
            shiftSigns.push(chars[i]);
            i++;
        } else if (isDependentVowel(cp)) {
            vowels.push(chars[i]);
            i++;
        } else if (isSign(cp)) {
            otherSigns.push(chars[i]);
            i++;
        } else {
            other.push(chars[i]);
            i++;
        }
    }

    const normalizedVowels =
        vowels.length >= 2 ? fixCompositeVowels(vowels) : vowels;

    return [
        ...base,
        ...coengNonRo,
        ...coengRo,
        ...robat,
        ...shiftSigns,
        ...normalizedVowels,
        ...otherSigns,
        ...other,
    ].join('');
}

export function normalizeKhmer(text: string): string {
    assertStringInput('text', text);
    const len = text.length;
    if (len === 0) return text;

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

    if (!hasInvisible && !hasKhmer) return text;
    const cleaned = hasInvisible ? text.replace(INVISIBLE_CHARS, '') : text;
    if (!hasKhmer) return cleaned;

    const cleanedLen = cleaned.length;
    let out = '';
    let unchangedStart = 0;
    let i = 0;

    while (i < cleanedLen) {
        const end = walkClusterEndIndex(cleaned, i);
        const firstCu = cleaned.charCodeAt(i);
        if (isKhmerCodePoint(firstCu) && end - i > 1) {
            const cluster = cleaned.slice(i, end);
            const normalizedCluster = normalizeKhmerCluster(cluster);
            if (normalizedCluster !== cluster) {
                out += cleaned.slice(unchangedStart, i) + normalizedCluster;
                unchangedStart = end;
            }
        }
        i = end;
    }

    if (unchangedStart === 0) return cleaned;
    return out + cleaned.slice(unchangedStart);
}
