// Writes the landing page's full HTML into dist/index.html, so search engines,
// link previews and slow phones get the content without waiting for JavaScript.
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';

const outDir = resolve('node_modules/.prerender');
await build({ logLevel: 'warn', build: { ssr: 'src/entry-server.tsx', outDir, emptyOutDir: true, copyPublicDir: false } });
const { render } = await import(pathToFileURL(resolve(outDir, 'entry-server.js')).href);

// React puts its image preloads first; they belong in <head>.
const [, preloads, body] = render().match(/^((?:<link [^>]*>)*)([\s\S]*)$/);
const empty = '<div id="root"></div>';
let html = readFileSync('dist/index.html', 'utf8');
if (html.split(empty).length !== 2) throw new Error(`Expected exactly one ${empty} in dist/index.html`);
html = html.replace(empty, () => `<div id="root">${body}</div>`).replace('</head>', () => `${preloads}</head>`);

const missing = [...new Set(html.match(/\/assets\/[\w.-]+/g))].filter((path) => !existsSync(`dist${path}`));
if (missing.length) throw new Error(`Pre-built page points to missing files: ${missing.join(', ')}`);

writeFileSync('dist/index.html', html);
rmSync(outDir, { recursive: true, force: true });
console.log(`✓ prerendered dist/index.html (${Math.round(html.length / 1024)} kB)`);
