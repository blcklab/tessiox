import { copyFile, mkdir } from 'node:fs/promises';
await mkdir(new URL('../dist/dom/', import.meta.url), { recursive: true });
await copyFile(new URL('../src/dom/style.css', import.meta.url), new URL('../dist/dom/style.css', import.meta.url));
