import { walkClusterEndIndex } from './cluster-walker';

export function splitClusters(text: string): string[] {
    if (!text) return [];

    const len = text.length;
    const clusters: string[] = [];
    let i = 0;

    while (i < len) {
        const end = walkClusterEndIndex(text, i);
        clusters.push(text.slice(i, end));
        i = end;
    }

    return clusters;
}

export function countClusters(text: string): number {
    if (!text) return 0;

    const len = text.length;
    let i = 0;
    let count = 0;

    while (i < len) {
        count++;
        i = walkClusterEndIndex(text, i);
    }

    return count;
}

export function getClusterBoundaries(
    text: string
): Array<{ start: number; end: number }> {
    if (!text) return [];

    const len = text.length;
    const boundaries: Array<{ start: number; end: number }> = [];
    let i = 0;

    while (i < len) {
        const end = walkClusterEndIndex(text, i);
        boundaries.push({ start: i, end });
        i = end;
    }

    return boundaries;
}
