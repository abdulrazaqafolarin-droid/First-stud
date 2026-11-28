#!/usr/bin/env node
/**
 * Audit every internal href in dist/ and write the missing targets to
 * src/data/link-routes.json. The static pages consume that list so the next
 * build has no dangling links. Run after `npm run build`.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(ROOT, 'src', 'data', 'link-routes.json');
const htmlFiles = [];
const known = new Set();

function walk(dir, rel = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const route = `${rel}/${entry.name}`;
    known.add(route);
    known.add(route.replace(/\.html$/, ''));
    known.add(route.replace(/\/index\.html$/, ''));
    if (entry.isDirectory()) walk(abs, route);
    else if (entry.name.endsWith('.html')) htmlFiles.push(abs);
  }
}

walk(DIST, '');
const broken = new Set();
const cache = new Map();

for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  for (const match of html.matchAll(/href="(\/[^"#?]*)(\?[^"#]*)?(#[^"]*)?"/g)) {
    const href = match[1].replace(/\/$/, '');
    if (
      !href ||
      href.startsWith('//') ||
      href.endsWith('.pdf') ||
      href.startsWith('/_astro/') ||
      href.startsWith('/katex/') ||
      href.startsWith('/icons/')
    ) continue;
    if (cache.has(href)) {
      if (!cache.get(href)) broken.add(href);
      continue;
    }
    const exists =
      known.has(href) || known.has(`${href}/index.html`) || known.has(`${href}.html`);
    cache.set(href, exists);
    if (!exists) broken.add(href);
  }
}

const previous = new Set(fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : []);
for (const route of broken) previous.add(route);
fs.writeFileSync(OUT, JSON.stringify([...previous].sort(), null, 2));
console.log(`[links] ${htmlFiles.length} pages scanned, ${broken.length} missing, ${previous.size} total targets`);
