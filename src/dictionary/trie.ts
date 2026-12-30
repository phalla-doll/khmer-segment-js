const KHMER_COENG_CU = 0x17d2;
const KHMER_DA_CU = 0x178a;
const KHMER_TA_CU = 0x178f;
const KHMER_QOO_TYPE_ONE_CU = 0x17b1;
const KHMER_QOO_TYPE_TWO_CU = 0x17b2;

export class TrieNode {
    children: Map<number, TrieNode> = new Map();
    isEndOfWord: boolean = false;
    frequency: number | undefined = undefined;
}

export function foldKhmerLookupCodeUnit(cu: number, prevCu: number): number {
    if (cu === KHMER_DA_CU && prevCu === KHMER_COENG_CU) {
        return KHMER_TA_CU;
    }
    if (cu === KHMER_QOO_TYPE_TWO_CU) {
        return KHMER_QOO_TYPE_ONE_CU;
    }
    return cu;
}

export class Trie {
    readonly root: TrieNode = new TrieNode();

    insert(word: string, frequency?: number): void {
        let node = this.root;
        let prevCu = 0;
        for (let i = 0; i < word.length; i++) {
            const rawCu = word.charCodeAt(i);
            const cu = foldKhmerLookupCodeUnit(rawCu, prevCu);
            prevCu = rawCu;
            let next = node.children.get(cu);
            if (!next) {
                next = new TrieNode();
                node.children.set(cu, next);
            }
            node = next;
        }
        node.isEndOfWord = true;
        if (frequency !== undefined && frequency > 0) {
            node.frequency = (node.frequency ?? 0) + frequency;
        }
    }

    insertReversed(word: string): void {
        let node = this.root;
        for (let i = word.length - 1; i >= 0; i--) {
            const rawCu = word.charCodeAt(i);
            const prevCu = i > 0 ? word.charCodeAt(i - 1) : 0;
            const cu = foldKhmerLookupCodeUnit(rawCu, prevCu);
            let next = node.children.get(cu);
            if (!next) {
                next = new TrieNode();
                node.children.set(cu, next);
            }
            node = next;
        }
        node.isEndOfWord = true;
    }

    private findNode(value: string): TrieNode | undefined {
        let node: TrieNode | undefined = this.root;
        let prevCu = 0;
        for (let i = 0; i < value.length; i++) {
            const rawCu = value.charCodeAt(i);
            const cu = foldKhmerLookupCodeUnit(rawCu, prevCu);
            prevCu = rawCu;
            node = node.children.get(cu);
            if (!node) return undefined;
        }
        return node;
    }

    has(word: string): boolean {
        const node = this.findNode(word);
        return node !== undefined && node.isEndOfWord;
    }

    hasPrefix(prefix: string): boolean {
        return this.findNode(prefix) !== undefined;
    }

    getFrequency(word: string): number | undefined {
        const node = this.findNode(word);
        return node !== undefined && node.isEndOfWord
            ? node.frequency
            : undefined;
    }

    hasPrefixReversedOf(value: string): boolean {
        let node: TrieNode | undefined = this.root;
        for (let i = value.length - 1; i >= 0; i--) {
            const rawCu = value.charCodeAt(i);
            const prevCu = i > 0 ? value.charCodeAt(i - 1) : 0;
            const cu = foldKhmerLookupCodeUnit(rawCu, prevCu);
            node = node.children.get(cu);
            if (!node) return false;
        }
        return true;
    }

    hasPrefixOfReversedString(reversedValue: string): boolean {
        let node: TrieNode | undefined = this.root;
        const len = reversedValue.length;
        for (let i = 0; i < len; i++) {
            const rawCu = reversedValue.charCodeAt(i);
            const nextCu = i + 1 < len ? reversedValue.charCodeAt(i + 1) : 0;
            const cu = foldKhmerLookupCodeUnit(rawCu, nextCu);
            node = node.children.get(cu);
            if (!node) return false;
        }
        return true;
    }
}
