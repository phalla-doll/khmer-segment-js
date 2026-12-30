import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { normalizeKhmer } from '../src/core/normalize';
import {
    Trie,
    foldKhmerLookupCodeUnit,
    type TrieNode,
} from '../src/dictionary/trie';

const DATA_DIR = join(import.meta.dirname, '..', 'src', 'dictionary', 'data');
const SCRIPTS_DIR = import.meta.dirname;
const OUTPUT = join(DATA_DIR, 'khmer-words.json');
const COMPACT_OUTPUT = join(DATA_DIR, 'khmer-words-compact.ts');
const TRAILING_ASTERISK_KHMER_RE = /^[\u1780-\u17ff]+\*+$/;
const PURE_KHMER_WORD_RE = /^[\u1780-\u17d3\u17dc\u17dd]+$/;
const PRUNE_MAX_FREQ = 50;
const PRUNE_BASE_MIN_FREQ = 20;
const PRUNE_MIN_PIECE_LENGTH = 2;

interface DictionaryEntry {
    word: string;
    freq: number;
}

const SOURCES: { file: string; weight: number; url?: string }[] = [
    { file: 'seafreq.txt', weight: 1 },
    { file: 'KHSV.txt', weight: 1 },
    { file: 'KHOV.txt', weight: 20 },
    { file: 'DFD.txt', weight: 50 },
    { file: 'HC.txt', weight: 1 },
    { file: 'TD.txt', weight: 1 },
    { file: 'villages.txt', weight: 10 },
    { file: 'places.txt', weight: 10 },
    { file: 'names.txt', weight: 5 },
    { file: 'royal-academy.txt', weight: 5 },
    {
        file: 'sovichea-dictionary.txt',
        weight: 5,
        url: 'https://raw.githubusercontent.com/Sovichea/khmer_segmenter/main/khmer_segmenter/dictionary_data/khmer_dictionary_words.txt',
    },
];

const BASE_URL =
    'https://raw.githubusercontent.com/silnrsi/khmerlbdict/master/src';

async function readFileContent(
    name: string,
    customUrl?: string
): Promise<string> {
    const localPath = join(SCRIPTS_DIR, name);
    if (existsSync(localPath)) {
        console.log(`  Using local file: ${localPath}`);
        return readFileSync(localPath, 'utf-8');
    }
    const url = customUrl ?? `${BASE_URL}/${name}`;
    console.log(`  Downloading from ${url}...`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to download ${name}: ${res.status}`);
    return await res.text();
}

function parseLines(content: string, weight: number): Map<string, number> {
    const result = new Map<string, number>();
    const DEFAULT_FREQ = 1;
    for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const tabIdx = trimmed.indexOf('\t');
        let word: string;
        let freq: number;
        if (tabIdx === -1) {
            word = trimmed;
            freq = DEFAULT_FREQ;
        } else {
            word = trimmed.slice(0, tabIdx).trim();
            const freqStr = trimmed.slice(tabIdx + 1).trim();
            freq = parseInt(freqStr, 10);
            if (isNaN(freq)) continue;
        }
        if (!word) continue;
        const weighted = freq * weight;
        result.set(word, (result.get(word) ?? 0) + weighted);
    }
    return result;
}

function normalizeAndMerge(
    entries: Iterable<[string, number]>
): Map<string, number> {
    const merged = new Map<string, number>();
    let normalizedChanges = 0;
    let droppedEmpty = 0;
    let strippedAsterisks = 0;
    let droppedInvalid = 0;

    for (const [rawWord, freq] of entries) {
        let normalized = normalizeKhmer(rawWord).trim();
        let next = normalizeKhmer(normalized).trim();
        while (next !== normalized) {
            normalized = next;
            next = normalizeKhmer(normalized).trim();
        }
        if (!normalized) {
            droppedEmpty++;
            continue;
        }
        if (TRAILING_ASTERISK_KHMER_RE.test(normalized)) {
            normalized = normalized.replace(/\*+$/, '');
            strippedAsterisks++;
        }
        if (!PURE_KHMER_WORD_RE.test(normalized)) {
            droppedInvalid++;
            continue;
        }
        if (normalized !== rawWord) {
            normalizedChanges++;
        }
        merged.set(normalized, (merged.get(normalized) ?? 0) + freq);
    }

    console.log(
        `  Normalized ${normalizedChanges} entries (dropped ${droppedEmpty} empty, stripped ${strippedAsterisks} trailing asterisks, dropped ${droppedInvalid} non-Khmer/punct)`
    );
    return merged;
}

function isDecomposableIntoHigherFreq(
    word: string,
    ownFreq: number,
    baseTrie: Trie
): boolean {
    const n = word.length;
    const reachable = new Uint8Array(n + 1);
    reachable[0] = 1;

    for (let i = 0; i < n; i++) {
        if (!reachable[i]) continue;
        let node: TrieNode | undefined = baseTrie.root;
        let prevCu = 0;
        for (let j = i; j < n; j++) {
            const rawCu = word.charCodeAt(j);
            const cu = foldKhmerLookupCodeUnit(rawCu, prevCu);
            prevCu = rawCu;
            node = node.children.get(cu);
            if (!node) break;
            if (
                node.isEndOfWord &&
                !(i === 0 && j === n - 1) &&
                (node.frequency ?? 0) > ownFreq
            ) {
                reachable[j + 1] = 1;
            }
        }
    }

    return reachable[n] === 1;
}

function pruneDecomposableLowFreqCompounds(
    merged: Map<string, number>
): Map<string, number> {
    const baseTrie = new Trie();
    for (const [word, freq] of merged) {
        if (
            freq > PRUNE_BASE_MIN_FREQ &&
            word.length >= PRUNE_MIN_PIECE_LENGTH
        ) {
            baseTrie.insert(word, freq);
        }
    }

    const kept = new Map<string, number>();
    let pruned = 0;
    for (const [word, freq] of merged) {
        if (
            freq <= PRUNE_MAX_FREQ &&
            isDecomposableIntoHigherFreq(word, freq, baseTrie)
        ) {
            pruned++;
            continue;
        }
        kept.set(word, freq);
    }

    console.log(
        `  Pruned ${pruned} decomposable low-frequency compounds (freq <= ${PRUNE_MAX_FREQ}); kept ${kept.size} entries`
    );
    return kept;
}

function writeOutputs(merged: Map<string, number>): void {
    const entries: DictionaryEntry[] = [...merged.entries()]
        .map(([word, freq]) => ({ word, freq }))
        .sort((a, b) => b.freq - a.freq);

    const json = JSON.stringify(entries, null, 4) + '\n';
    writeFileSync(OUTPUT, json, 'utf-8');

    const compactText = entries.map(e => `${e.word}\t${e.freq}`).join('\n');
    const compactModule =
        `// Generated by scripts/build-dictionary.ts. Do not edit manually.\n` +
        `export const COMPACT_DICTIONARY_DATA: string = ${JSON.stringify(compactText)};\n`;
    writeFileSync(COMPACT_OUTPUT, compactModule, 'utf-8');

    const sizeKB = Math.round(Buffer.byteLength(json, 'utf-8') / 1024);
    const compactKB = Math.round(
        Buffer.byteLength(compactModule, 'utf-8') / 1024
    );
    console.log(`Total unique normalized words: ${entries.length}`);
    console.log(`Written to ${OUTPUT} (${sizeKB} KB)`);
    console.log(`Written to ${COMPACT_OUTPUT} (${compactKB} KB)`);
    console.log(`Top 10 words:`);
    for (const e of entries.slice(0, 10)) {
        console.log(`  ${e.word}: ${e.freq}`);
    }
}

async function main() {
    mkdirSync(DATA_DIR, { recursive: true });

    if (process.argv.includes('--from-existing')) {
        console.log(`Reading existing dictionary from ${OUTPUT}...`);
        const existing = JSON.parse(
            readFileSync(OUTPUT, 'utf-8')
        ) as DictionaryEntry[];
        console.log(`  Loaded ${existing.length} entries`);
        const merged = normalizeAndMerge(existing.map(e => [e.word, e.freq]));
        const pruned = pruneDecomposableLowFreqCompounds(merged);
        writeOutputs(pruned);
        return;
    }

    const rawMerged = new Map<string, number>();

    for (const { file, weight, url } of SOURCES) {
        console.log(`Processing ${file}...`);
        const content = await readFileContent(file, url);
        console.log(`  Parsing ${file} (weight: ${weight})...`);
        const words = parseLines(content, weight);
        console.log(`  Found ${words.size} unique words`);
        for (const [word, freq] of words) {
            rawMerged.set(word, (rawMerged.get(word) ?? 0) + freq);
        }
    }

    console.log(`\nRaw unique words: ${rawMerged.size}`);
    const merged = normalizeAndMerge(rawMerged.entries());
    const pruned = pruneDecomposableLowFreqCompounds(merged);
    writeOutputs(pruned);
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
