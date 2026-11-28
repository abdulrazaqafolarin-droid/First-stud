#!/usr/bin/env node
/**
 * Second-pass scraper: recover the questions that sit in the paper page's
 * *static* locked outline.
 *
 * A paper page renders its whole question set in three places:
 *
 *   1. `<PastQuestionViewer>`      → questions 1..3   (rich, island props)
 *   2. `<LockedQuestionCards>`     → questions 4..8   (rich, island props)
 *   3. the static `<ol>` inside    → questions 9..N   (plain HTML, aria-hidden
 *      `data-pq-locked-wrap` outline                    outline preview)
 *
 * scripts/scrape-papers.mjs only captured (1) and (2) — 8 questions per page.
 * This pass fetches each page again, parses (3), and merges the missing
 * display numbers into the existing research/questions/**.json files.
 *
 * The outline markup is deliberately low-fidelity (the site strips images and
 * maths from it), so these records carry `source: "locked-outline"` and plain
 * text stems. Everything already captured is left untouched.
 *
 * Usage:
 *   node scripts/scrape-static-locked.mjs --limit 20
 *   node scripts/scrape-static-locked.mjs --concurrency 10 --resume
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const BASE = 'https://studentfirst.ng';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] !== undefined ? args[i + 1] : fallback;
};
const has = (name) => args.includes(`--${name}`);

const LIMIT = Number(arg('limit', '0'));
const CONCURRENCY = Number(arg('concurrency', '10'));
const ONLY = arg('only', '');
const RESUME = has('resume');
const OUT_DIR = join(ROOT, 'research', 'questions');
const STATE_FILE = join(ROOT, 'research', 'static-locked-state.json');

// --------------------------------------------------------------------------- #
// html helpers
// --------------------------------------------------------------------------- #
const NAMED = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  times: '×',
  divide: '÷',
  le: '≤',
  ge: '≥',
  ne: '≠',
  plusmn: '±',
  deg: '°',
  alpha: 'α',
  beta: 'β',
  gamma: 'γ',
  delta: 'δ',
  pi: 'π',
  mu: 'μ',
  sigma: 'σ',
  omega: 'ω',
  degree: '°',
};

function decodeEntities(text) {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (full, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      const code = parseInt(body.slice(hex ? 2 : 1), hex ? 16 : 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : full;
    }
    const named = NAMED[body.toLowerCase()];
    return named !== undefined ? named : full;
  });
}

/** Strip tags, decode entities, collapse whitespace. */
function textOf(html) {
  return decodeEntities(html.replace(/<[^>]*>/g, ' '))
    .replace(/[\t\r\n]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

const LOCK_ITEM_RE =
  /<li class="border-border bg-background border p-4 text-sm">/g;

/**
 * Parse the static locked outline of a page.
 *
 * @param {string} html full page source
 * @returns {{ number: number, stem: string, choices: {label:string,text:string}[] }[]}
 */
export function parseStaticLocked(html) {
  const heading = html.indexOf('id="pq-locked-heading"');
  if (heading < 0) return [];

  const start = html.lastIndexOf('<section', heading);
  const end = html.indexOf('</section>', heading);
  if (start < 0 || end < 0) return [];

  const section = html.slice(start, end);

  // The outline list is the one that follows the LockedQuestionCards island.
  const listStart = section.search(/<ol class="m-0 mt-4[^>]*>/);
  if (listStart < 0) return [];
  const listEnd = section.indexOf('</ol>', listStart);
  if (listEnd < 0) return [];
  const list = section.slice(listStart, listEnd);

  // Split on the locked-card marker; every chunk before it is preamble.
  const markers = [...list.matchAll(LOCK_ITEM_RE)];
  const out = [];
  for (let i = 0; i < markers.length; i++) {
    const from = markers[i].index + markers[i][0].length;
    const to =
      i + 1 < markers.length ? markers[i + 1].index : list.length;
    const chunk = list.slice(from, to);

    // Stem: the first <p> — drop the leading "N." number span.
    const pMatch = chunk.match(/<p class="text-foreground">([\s\S]*?)<\/p>/);
    if (!pMatch) continue;
    const rawStem = pMatch[1].replace(
      /<span class="text-muted-foreground mr-1\.5 font-mono tabular-nums">[\s\S]*?<\/span>/,
      '',
    );
    const stem = textOf(rawStem);

    const numberMatch = pMatch[1].match(
      /font-mono tabular-nums">(\d+)\./,
    );
    const number = numberMatch ? Number(numberMatch[1]) : i + 1;

    // Choices: <li><span class="mr-1 font-medium">A.</span>text</li>
    const choices = [];
    const choiceRe =
      /<li><span class="mr-1 font-medium">([A-Za-z0-9]+)\.<\/span>([\s\S]*?)<\/li>/g;
    let cm;
    while ((cm = choiceRe.exec(chunk)) !== null) {
      choices.push({ label: cm[1], text: textOf(cm[2]) });
    }

    out.push({ number, stem, choices });
  }
  return out;
}

// --------------------------------------------------------------------------- #
// route discovery
// --------------------------------------------------------------------------- #
async function paperRoutes() {
  const xml = await readFile(
    join(ROOT, 'research', 'sitemap-past-questions.xml'),
    'utf8',
  );
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace(BASE, ''),
  );
  return locs.filter((r) => {
    const seg = r.split('/').filter(Boolean);
    if (seg.length !== 4) return false;
    if (seg[2] === 'topics') return false;
    if (!/^\d{4}$/.test(seg[2])) return false;
    if (ONLY && seg[0] !== ONLY) return false;
    return true;
  });
}

function outFileFor(route) {
  const [exam, subject, year, section] = route.split('/').filter(Boolean);
  return join(OUT_DIR, exam, subject, year, `${section}.json`);
}

// --------------------------------------------------------------------------- #
// fetch
// --------------------------------------------------------------------------- #
async function fetchPage(url, tries = 4) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url, {
        headers: { 'user-agent': 'Mozilla/5.0 (compatible; FirstStudBot/1.0)' },
        signal: AbortSignal.timeout(30000),
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      await new Promise((r) => setTimeout(r, 400 * (i + 1)));
    }
  }
  throw lastErr;
}

// --------------------------------------------------------------------------- #
// main
// --------------------------------------------------------------------------- #
async function main() {
  const routes = await paperRoutes();
  const queue = LIMIT ? routes.slice(0, LIMIT) : routes;

  let state = {};
  if (RESUME && existsSync(STATE_FILE)) {
    state = JSON.parse(readFileSync(STATE_FILE, 'utf8'));
  }

  const stats = {
    pages: 0,
    withOutline: 0,
    added: 0,
    skipped: 0,
    failed: 0,
    failedRoutes: [],
  };
  const started = Date.now();
  let cursor = 0;

  async function worker() {
    while (true) {
      const i = cursor++;
      if (i >= queue.length) return;
      const route = queue[i];
      if (state[route] === 'done') {
        stats.skipped++;
        continue;
      }
      try {
        const html = await fetchPage(`${BASE}${route}`);
        stats.pages++;
        if (html === null) {
          state[route] = 'gone';
          continue;
        }

        const parsed = parseStaticLocked(html);
        if (parsed.length === 0) {
          state[route] = 'done';
          continue;
        }
        stats.withOutline++;

        const file = outFileFor(route);
        if (!existsSync(file)) {
          state[route] = 'no-json';
          continue;
        }
        const doc = JSON.parse(readFileSync(file, 'utf8'));
        const have = new Set(doc.questions.map((q) => q.number));
        let added = 0;
        for (const item of parsed) {
          if (have.has(item.number)) continue;
          doc.questions.push({
            id: `outline-${route}-${item.number}`,
            number: item.number,
            sectionCode: null,
            responseType: item.choices.length ? 'mcq' : 'theory',
            stem: item.stem,
            stemContent: item.stem
              ? [{ type: 'paragraph', children: [{ type: 'text', value: item.stem }] }]
              : [],
            sharedStimulus: null,
            itemStem: null,
            choices: item.choices.map((c) => ({
              label: c.label,
              text: c.text,
              content: [{ type: 'paragraph', children: [{ type: 'text', value: c.text }] }],
            })),
            topics: [],
            topicCodes: [],
            explanation: [],
            solution: { content: [], parts: [] },
            passageGroupKey: null,
            source: 'locked-outline',
          });
          added++;
        }
        if (added) {
          doc.questions.sort((a, b) => a.number - b.number);
          doc.outlineRecovered = (doc.outlineRecovered ?? 0) + added;
          mkdirSync(dirname(file), { recursive: true });
          writeFileSync(file, JSON.stringify(doc, null, 1));
          stats.added += added;
        }
        state[route] = 'done';
      } catch (err) {
        stats.failed++;
        stats.failedRoutes.push(`${route} :: ${err.message}`);
        state[route] = 'failed';
      }

      if (stats.pages % 50 === 0 && stats.pages > 0) {
        process.stdout.write(
          `\r${stats.pages}/${queue.length} pages · ${stats.added} added · ${stats.failed} failed   `,
        );
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, queue.length) }, worker),
  );

  writeFileSync(STATE_FILE, JSON.stringify(state, null, 1));
  console.log(
    `\nDone in ${((Date.now() - started) / 1000).toFixed(1)}s — ` +
      `${stats.pages} pages, ${stats.withOutline} with outlines, ` +
      `${stats.added} questions added, ${stats.skipped} skipped, ${stats.failed} failed.`,
  );
  if (stats.failedRoutes.length) {
    console.log('Failures:');
    for (const f of stats.failedRoutes.slice(0, 20)) console.log('  ' + f);
    process.exitCode = 1;
  }
}

// Only run when executed directly (the parser is also imported by tests).
const invokedDirectly =
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (invokedDirectly) {
  main().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
