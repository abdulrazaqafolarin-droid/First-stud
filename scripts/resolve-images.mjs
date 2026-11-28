/**
 * Resolve relative image URLs found inside scraped question stems.
 *
 * The scraper preserves image `url` values as they appear in the source; some
 * are relative (`images/foo.jpg`) and need the media CDN prefix. This probes a
 * set of plausible path templates against `media.studentfirst.ng` and writes
 * `research/image-map.json` mapping the original relative URL → working URL.
 *
 * Usage: node scripts/resolve-images.mjs [--concurrency 12]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QUESTIONS_DIR = path.join(ROOT, 'research', 'questions');
const OUT = path.join(ROOT, 'research', 'image-map.json');
const BASE = 'https://media.studentfirst.ng';

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(name);
  return i === -1 ? fallback : Number(args[i + 1]);
};
const CONCURRENCY = flag('--concurrency', 4);
const VERBOSE = args.includes('--verbose');
const DELAY_MS = flag('--delay', 150);

/** @returns {string[]} */
function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.name.endsWith('.json')) out.push(p);
  }
  return out;
}

/** Collect every relative image reference plus the owning paper's metadata. */
function collect() {
  /** @type {Map<string, any>} */
  const byUrl = new Map();
  for (const file of walk(QUESTIONS_DIR)) {
    const paper = JSON.parse(fs.readFileSync(file, 'utf8'));
    const visit = (node) => {
      if (Array.isArray(node)) return node.forEach(visit);
      if (!node || typeof node !== 'object') return;
      if (node.type === 'image' && typeof node.url === 'string' && !/^https?:/i.test(node.url)) {
        if (!byUrl.has(node.url)) {
          byUrl.set(node.url, {
            url: node.url,
            program: paper.program,
            code: paper.subjectCode,
            subject: paper.subject,
            year: paper.year,
            route: paper.route,
          });
        }
      }
      (node.children ?? []).forEach(visit);
    };
    for (const q of paper.questions) {
      visit(q.stemContent);
      (q.choices ?? []).forEach((c) => visit(c.content));
    }
  }
  return [...byUrl.values()];
}

/** Candidate relative paths on the CDN, most likely first. */
function candidates(r) {
  const file = r.url.replace(/^images\//, '');
  const P = r.program;
  const C = r.code;
  const Y = r.year;
  return [
    `pq/${P}/${C}/${Y}/${file}`,
    `pq/${P}/${C}/${Y}/images/${file}`,
    `pq/${P}/${C}/${Y}/${String(C).toLowerCase()}/${file}`,
    `pq/${P}/${C}/${Y}/${r.subject}/${file}`,
    `images/${file}`,
    `pq/${P}/${Y}/${C}/${file}`,
    `pq/${P}/${C}/${file}`,
    `pq/${P}/${Y}/${file}`,
    `pq/${C}/${Y}/${file}`,
    `media/${file}`,
  ];
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function head(url) {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const res = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) });
      // 429/503 = the CDN throttling us; back off and retry once.
      if (res.status === 429 || res.status === 503) {
        await sleep(700 * (attempt + 1));
        continue;
      }
      return res.status;
    } catch {
      await sleep(400);
    }
  }
  return 0;
}

/** Run `worker` over `items` with a fixed pool size. */
async function pool(items, size, worker) {
  const results = new Array(items.length);
  let next = 0;
  const runners = Array.from({ length: Math.min(size, items.length) }, async () => {
    for (;;) {
      const i = next++;
      if (i >= items.length) return;
      results[i] = await worker(items[i], i);
    }
  });
  await Promise.all(runners);
  return results;
}

const items = collect();

// Keep whatever a previous run already resolved so retries only touch the gaps.
/** @type {Record<string, string|null>} */
let previous = {};
if (fs.existsSync(OUT)) {
  try {
    previous = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  } catch {
    previous = {};
  }
}
const pending = items.filter((i) => !(previous[i.url] && previous[i.url].startsWith('http')));
console.log(
  `[images] ${items.length} unique relative URLs, ${items.length - pending.length} already resolved, ${pending.length} to resolve`,
);

const map = { ...previous };
let resolved = 0;

await pool(pending, CONCURRENCY, async (item) => {
  for (const rel of candidates(item)) {
    const url = `${BASE}/${rel}`;
    const status = await head(url);
    if (VERBOSE) console.log(`  ${status} ${url}`);
    if (status === 200) {
      map[item.url] = url;
      resolved++;
      await sleep(DELAY_MS);
      return;
    }
  }
  map[item.url] = null; // unresolved — caller falls back to a placeholder
  await sleep(DELAY_MS);
});

fs.writeFileSync(OUT, JSON.stringify(map, null, 2));

const missing = Object.entries(map).filter(([, v]) => !v);
console.log(`[images] resolved ${resolved}/${items.length}`);
if (missing.length) {
  console.log(`[images] ${missing.length} unresolved (will render as broken-image placeholder):`);
  for (const [url] of missing) console.log(`  - ${url}`);
}
