#!/usr/bin/env node
/**
 * Scrape the IJMB part-three sittings that the sitemap omits.
 *
 * `/ijmb/{subject}/{year}/part_three?sitting=a|b` are real paper pages with
 * their own question sets. The subject pages link to them, so they must be in
 * the bank. This script writes files into research/questions/ with a route
 * key that includes the query string; scripts/build-questions.mjs then picks
 * them up alongside the sitemap papers.
 *
 * Usage: node scripts/scrape-ijmb-sittings.mjs [--host-ip 104.21.19.98]
 */
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';
import { extractIslands } from './lib/devalue.mjs';
import { richToText, tidy } from './lib/rich-text.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROWS_FILE = path.join(ROOT, 'src', 'data', 'ijmb-rows.json');
const OUT_DIR = path.join(ROOT, 'research', 'questions');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const HOST_IP = flag('host-ip', '104.21.19.98');

const rows = JSON.parse(fs.readFileSync(ROWS_FILE, 'utf8'));
const targets = new Set();
for (const years of Object.values(rows)) {
  for (const list of Object.values(years)) {
    for (const row of list) {
      if (row.href.includes('?sitting=')) targets.add(row.href);
    }
  }
}
const routes = [...targets].sort();

function fetchHtml(route, attempt = 0) {
  return new Promise((resolve, reject) => {
    const url = new URL(`https://studentfirst.ng${route}`);
    const options = {
      host: HOST_IP || url.hostname,
      port: 443,
      path: `${url.pathname}${url.search}`,
      servername: url.hostname,
      headers: { Host: url.hostname, 'user-agent': 'Mozilla/5.0 (compatible; StudentFirstClone/1.0)' },
    };
    const req = https.get(options, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve(fetchHtml(new URL(res.headers.location, url).pathname + new URL(res.headers.location, url).search, attempt));
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new Error(`HTTP ${res.statusCode}`));
      }
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    });
    req.setTimeout(30000, () => req.destroy(new Error('timeout')));
    req.on('error', (err) => {
      if (attempt < 3) {
        setTimeout(() => fetchHtml(route, attempt + 1).then(resolve, reject), 600 * (attempt + 1));
      } else reject(err);
    });
  });
}

function normalise(q, meta) {
  return {
    id: q.id,
    number: q.displayNumber,
    sectionCode: q.sectionCode,
    responseType: q.responseType,
    stem: tidy(richToText(q.stem)),
    stemContent: q.stem?.content ?? [],
    sharedStimulus: q.sharedStimulus ? tidy(richToText(q.sharedStimulus)) : null,
    itemStem: q.itemStem ? tidy(richToText(q.itemStem)) : null,
    choices: (q.choices ?? []).map((c) => ({
      label: c.label,
      text: tidy(richToText(c.content, { inline: true })),
      content: c.content ?? [],
    })),
    topics: q.topics ?? [],
    topicCodes: q.topicCodes ?? [],
    explanation: tidy(richToText(q.explanation)),
    solution: tidy(richToText(q.solution)),
    passageGroupKey: q.passageGroupKey ?? null,
    ...meta,
  };
}

console.log(`[sittings] ${routes.length} sitting routes`);
let done = 0;
let failed = 0;

for (const route of routes) {
  try {
    const html = await fetchHtml(route);
    const islands = extractIslands(html);
    const viewer = islands.PastQuestionViewer;
    const locked = islands.LockedQuestionCards;
    const paper = viewer?.initialPaper ?? locked?.paper;
    if (!paper) throw new Error('no paper island');

    const seen = new Set();
    const questions = [];
    const push = (q, source) => {
      if (!q?.id || seen.has(q.id)) return;
      seen.add(q.id);
      questions.push(normalise(q, { source }));
    };
    (viewer?.initialPaper?.questions ?? []).forEach((q) => push(q, 'preview'));
    (locked?.paper?.questions ?? []).forEach((q) => push(q, 'locked'));
    questions.sort((a, b) => a.number - b.number);

    const [, subject, year] = route.split('/').filter(Boolean);
    const cleanRoute = route.split('?')[0];
    const out = {
      route,
      exam: 'ijmb',
      subject,
      year: Number(year),
      section: cleanRoute.split('/').pop(),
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
      sections: (paper.sections ?? []).map((s) => ({ code: s.code, title: s.title, sortOrder: s.sortOrder })),
      questions,
      extractedAt: new Date().toISOString(),
    };

    const file = path.join(OUT_DIR, `${cleanRoute.replace(/^\//, '')}-${route.split('sitting=')[1]}.json`);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(out, null, 1), 'utf8');
    done++;
    console.log(`[sittings] ${route} — ${questions.length} questions`);
  } catch (err) {
    failed++;
    console.error(`[sittings] FAIL ${route} — ${err.message}`);
  }
}

console.log(`[sittings] done — ${done} ok, ${failed} failed`);
