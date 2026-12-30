import { defineConfig } from 'tsup';

const utf8EsbuildOptions = (options: { charset?: string }) => {
    options.charset = 'utf8';
};

export default defineConfig([
    {
        entry: ['src/index.ts'],
        format: ['esm', 'cjs'],
        dts: true,
        sourcemap: true,
        clean: false,
        minify: false,
        target: 'es2020',
        esbuildOptions: utf8EsbuildOptions,
    },
    {
        entry: { 'dictionary/index': 'src/dictionary/index.ts' },
        format: ['esm', 'cjs'],
        dts: { compilerOptions: { outDir: 'dist' } },
        sourcemap: true,
        minify: false,
        target: 'es2020',
        outDir: 'dist',
        esbuildOptions: utf8EsbuildOptions,
    },
    {
        entry: { 'react/index': 'src/react/index.ts' },
        format: ['esm', 'cjs'],
        dts: { compilerOptions: { outDir: 'dist' } },
        sourcemap: true,
        minify: false,
        target: 'es2020',
        outDir: 'dist',
        esbuildOptions: utf8EsbuildOptions,
    },
    {
        entry: { 'angular/index': 'src/angular/index.ts' },
        format: ['esm', 'cjs'],
        dts: { compilerOptions: { outDir: 'dist' } },
        sourcemap: true,
        minify: false,
        target: 'es2020',
        outDir: 'dist',
        esbuildOptions: utf8EsbuildOptions,
    },
    {
        entry: { 'typing/index': 'src/typing/index.ts' },
        format: ['esm', 'cjs'],
        dts: { compilerOptions: { outDir: 'dist' } },
        sourcemap: true,
        minify: false,
        target: 'es2020',
        outDir: 'dist',
        esbuildOptions: utf8EsbuildOptions,
    },
]);
