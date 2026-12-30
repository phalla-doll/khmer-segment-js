# Dictionary Size Report

Date: 2026-12-30T11:57:11.219Z

Run `npm run build` before this report so `dist/dictionary` exists.

| File                      |     Raw |     Gzip |
| ------------------------- | ------: | -------: |
| dist/dictionary/index.js  | 2.75 MB | 560.0 KB |
| dist/dictionary/index.cjs | 2.75 MB | 560.5 KB |

## Load-Time Probe

- ESM import time: 11.84ms

## Compression Gate

Implement a compact internal dictionary format only if a prototype can reduce gzip size by at least 40% while preserving the public dictionary API.
