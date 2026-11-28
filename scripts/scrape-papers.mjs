#!/usr/bin/env node
/**
 * Scrape every past-question paper page on studentfirst.ng and extract the
 * structured question payloads embedded in each page's Astro islands.
 *
 * Each paper page exposes 8 fully-structured questions without authentication:
 *   • 3 from <PastQuestionViewer>  (preview, with worked solutions)
 *   • 5 from <LockedQuestionCards> (locked, stems + choices)
 *
 * Output: research/questions/<exam>/<subject>/<year>-<section>.json
 *
 * Usage:
 *   node scripts/scrape-papers.mjs                 # all papers
 *   node scripts/scrape-papers.mjs --limit 20      # smoke test
 *   node scripts/scrape-papers.mjs --concurrency 16 --only jamb
 *   node scripts/scrape-papers.mjs --resume         # skip already-scraped
 */
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { existsSync, createWriteStream, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractIslands } from './lib/devalue.mjs';
import { richToText, tidy } from './lib/rich-text.mjs';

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
const CONCURRENCY = Number(arg('concurrency', '12'));
const ONLY = arg('only', '');
const RESUME = has('resume');
const OUT_DIR = join(ROOT, 'research', 'questions');
const INDEX_FILE = join(ROOT, 'research', 'questions-index.json');

// --------------------------------------------------------------------------- #
// route discovery
// --------------------------------------------------------------------------- #
async function paperRoutes() {
  const xml = await readFile(join(ROOT, 'research', 'sitemap-past-questions.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
    m[1].replace(BASE, ''),
  );
  return locs.filter((r) => {
    const seg = r.split('/').filter(Boolean);
    // /{exam}/{subject}/{year}/{section}
    if (seg.length !== 4) return false;
    if (seg[2] === 'topics') return false;
    if (!/^\d{4}$/.test(seg[2])) return false;
    if (ONLY && seg[0] !== ONLY) return false;
    return true;
  });
}

// --------------------------------------------------------------------------- #
// question normalisation
// --------------------------------------------------------------------------- #
function normaliseQuestion(q, meta) {
  const choices = (q.choices ?? []).map((c) => ({
    label: c.label,
    text: tidy(richToText(c.content, { inline: true })),
    content: c.content ?? [],
  }));

  return {
    id: q.id,
    number: q.displayNumber,
    sectionCode: q.sectionCode,
    responseType: q.responseType,
    stem: tidy(richToText(q.stem)),
    stemContent: q.stem?.content ?? [],
    sharedStimulus: q.sharedStimulus ? tidy(richToText(q.sharedStimulus)) : null,
    itemStem: q.itemStem ? tidy(richToText(q.itemStem)) : null,
    choices,
    topics: q.topics ?? [],
    topicCodes: q.topicCodes ?? [],
    explanation: tidy(richToText(q.explanation)),
    solution: tidy(richToText(q.solution)),
    passageGroupKey: q.passageGroupKey ?? null,
    ...meta,
  };
}

function extractPaper(html, route) {
  const islands = extractIslands(html);
  const viewer = islands.PastQuestionViewer;
  const locked = islands.LockedQuestionCards;
  if (!viewer && !locked) return null;

  const paper = viewer?.initialPaper ?? locked?.paper ?? null;
  if (!paper) return null;

  const [exam, subject, year, section] = route.split('/').filter(Boolean);

  const questions = [];
  const seen = new Set();
  const push = (q, source) => {
    if (!q?.id || seen.has(q.id)) return;
    seen.add(q.id);
    questions.push(normaliseQuestion(q, { source }));
  };

  (viewer?.initialPaper?.questions ?? []).forEach((q) => push(q, 'preview'));
  (locked?.paper?.questions ?? []).forEach((q) => push(q, 'locked'));
  questions.sort((a, b) => a.number - b.number);

  const sections = paper.sections ?? [];

  return {
    route,
    exam,
    subject,
    year: Number(year),
    section,
    paperId: paper.paperId,
    paperVersionId: paper.paperVersionId,
    program: paper.program,
    subjectCode: paper.subject,
    subjectName: paper.subjectName,
    paperCode: paper.paperCode,
    kind: paper.kind,
    durationMinutes: paper.durationMinutes,
    instructions: paper.instructions,
    publishedAt: paper.publishedAt,
    access: paper.access,
    totalQuestionCount: paper.totalQuestionCount,
    lockedQuestionCount: paper.lockedQuestionCount,
    sections: sections.map((s) => ({
      code: s.code,
      title: s.title,
      sortOrder: s.sortOrder,
    })),
    questions,
    extractedAt: new Date().toISOString(),
  };
}

// --------------------------------------------------------------------------- #
// fetch with retry
// --------------------------------------------------------------------------- #
async function fetchPage(route, tries = 3) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(`${BASE}${route}`, {
        headers: {
          'user-agent':
            'StudentFirstClone-Research/1.0 (+https://github.com/abdulrazaqafolarin-droid/First-stud)',
          accept: 'text/html',
        },
        signal: AbortSignal.timeout(25000),
      });
      if (res.status === 404) return { status: 404 };
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return { status: res.status, html: await res.text() };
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
  let routes = await paperRoutes();
  if (LIMIT > 0) routes = routes.slice(0, LIMIT);

  mkdirSync(OUT_DIR, { recursive: true });

  let done = 0;
  let skipped = 0;
  let failed = 0;
  const questions = [];
  const t0 = Date.now();

  const log = (msg) =>
    process.stdout.write(
      `\r[${Math.round((Date.now() - t0) / 1000)}s] ${done + skipped + failed}/${routes.length} ` +
        `ok=${done} skip=${skipped} fail=${failed}  ${msg.padEnd(40)}`,
    );

  const queue = [...routes];
  const failures = [];

  async function worker() {
    for (;;) {
      const route = queue.shift();
      if (!route) return;

      const rel = route.replace(/^\//, '') + '.json';
      const outFile = join(OUT_DIR, rel);

      if (RESUME && existsSync(outFile)) {
        skipped++;
        log(route);
        continue;
      }

      try {
        const { status, html } = await fetchPage(route);
        if (status === 404) {
          failed++;
          failures.push({ route, error: '404' });
          log(route);
          continue;
        }
        const paper = extractPaper(html, route);
        if (!paper) {
          failed++;
          failures.push({ route, error: 'no-islands' });
          log(route);
          continue;
        }
        mkdirSync(dirname(outFile), { recursive: true });
        writeFileSync(outFile, JSON.stringify(paper, null, 1), 'utf8');
        questions.push(...paper.questions);
        done++;
        log(`${route} (${paper.questions.length}q)`);
      } catch (err) {
        failed++;
        failures.push({ route, error: String(err && err.message ? err.message : err) });
        log(route);
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));

  process.stdout.write('\n');

  const summary = {
    papers: done,
    skipped,
    failed,
    questions: questions.length,
    durationMs: Date.now() - t0,
    failures: failures.slice(0, 50),
  };
  writeFileSync(INDEX_FILE, JSON.stringify(summary, null, 2), 'utf8');
  console.log(JSON.stringify(summary, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
