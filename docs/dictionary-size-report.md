# Dictionary Size Report

Date: 2026-12-30T13:16:19.013Z

Run `npm run build` before this report so `dist/dictionary` exists.

| File                      |     Raw |     Gzip |
| ------------------------- | ------: | -------: |
| dist/dictionary/index.js  | 1.39 MB | 300.2 KB |
| dist/dictionary/index.cjs | 1.39 MB | 300.8 KB |

## Load-Time Probe

- ESM import time: 6.09ms

## Compression Gate

Implement a compact internal dictionary format only if a prototype can reduce gzip size by at least 40% while preserving the public dictionary API.
