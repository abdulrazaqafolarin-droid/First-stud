/**
 * Scrapes every `/{exam}/{subject}/topics/{slug}` study page.
 *
 * A topic page is the site's study-note surface: an "In the exam" stat card,
 * a worked "Try this first" question, then long-form notes with key ideas,
 * problems and solutions, and finally the paper list. Reproducing it needs the
 * note body verbatim, so this scraper stores the rendered content block plus
 * the page metadata (title, description, question count).
 *
 * Output: src/data/topics/<exam>/<subject>/<slug>.json
 *
 * Usage:
 *   node scripts/scrape-topics.mjs [--concurrency 8] [--limit 20] [--force]
 *   node scripts/scrape-topics.mjs --host-ip 104.21.19.98 --force
 */
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ROUTES_FILE = path.join(ROOT, 'src', 'data', 'generated', 'routes.ts');
const OUT_DIR = path.join(ROOT, 'src', 'data', 'topics');
const STATE_FILE = path.join(ROOT, 'research', 'topic-scrape-state.json');

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const CONCURRENCY = Number(flag('concurrency', 8));
const LIMIT = Number(flag('limit', 0));
const FORCE = args.includes('--force');
/** Pin DNS to a Cloudflare edge when the local resolver is unreliable. */
const HOST_IP = flag('host-ip', '');

// ------------------------------------------------------------------ routes ---
const routesSource = fs.readFileSync(ROUTES_FILE, 'utf8');
const ROUTES = JSON.parse(
  routesSource.slice(routesSource.indexOf('[', routesSource.indexOf('= [')), routesSource.lastIndexOf(']') + 1),
).filter((r) => r.split('/').filter(Boolean)[2] === 'topics');

const targets = LIMIT > 0 ? ROUTES.slice(0, LIMIT) : ROUTES;

// -------------------------------------------------------------------- http ---
const agent = new https.Agent({ keepAlive: true, maxSockets: CONCURRENCY });

function fetchHtml(url, attempt = 0) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const options = {
      host: HOST_IP || parsed.hostname,
      port: 443,
      path: `${parsed.pathname}${parsed.search}`,
      servername: parsed.hostname,
      headers: {
        'user-agent': 'Mozilla/5.0 (compatible; StudentFirstClone/1.0)',
        Host: parsed.hostname,
      },
      agent,
    };
    const req = https.get(
      options,
      (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          const next = new URL(res.headers.location, url).href;
          return resolve(fetchHtml(next, attempt));
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(`HTTP ${res.statusCode} ${url}`));
        }
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      },
    );
    req.setTimeout(30000, () => req.destroy(new Error(`timeout ${url}`)));
    req.on('error', (err) => {
      if (attempt < 3) {
        const delay = 800 * (attempt + 1);
        setTimeout(() => fetchHtml(url, attempt + 1).then(resolve, reject), delay);
      } else {
        reject(err);
      }
    });
  });
}

// ---------------------------------------------------------------- extraction ---
const decodeEntities = (s) =>
  s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&');

/**
 * References to the three questions the source shows in its TopicPractice
 * island. We store only (year, section, number) — the question body itself is
 * already in the paper bank, so the topic page can reuse the exact card.
 */
function extractPractice(html) {
  const empty = { preview: [], examYears: null };
  const i = html.indexOf('component-export="TopicPractice"');
  if (i < 0) return empty;
  const j = html.indexOf('props="', i);
  const k = html.indexOf('" ssr', j);
  if (j < 0 || k < 0) return empty;
  try {
    const props = JSON.parse(decodeEntities(html.slice(j + 7, k)));
    const initial = props.initial?.[1] ?? props.initial ?? {};
    const topic = initial.topic?.[1] ?? {};
    const examYears = topic.years?.[1] ?? topic.years ?? null;
    const papers = initial.papers?.[1] ?? [];
    const out = [];
    for (const wrapped of papers) {
      const paper = wrapped[1] ?? wrapped;
      const year = paper.year?.[1] ?? paper.year;
      const section = paper.paperCode?.[1] ?? paper.paperCode;
      const sitting = paper.sitting?.[1] ?? paper.sitting ?? null;
      const questions = paper.questions?.[1] ?? [];
      for (const qWrapped of questions) {
        const question = qWrapped[1] ?? qWrapped;
        const n = question.displayNumber?.[1] ?? question.displayNumber;
        if (year && section && n) {
          out.push({ year: Number(year), section: String(section), sitting, n: Number(n) });
        }
      }
    }
    return { preview: out.slice(0, 3), examYears: Number(examYears) || null };
  } catch {
    return empty;
  }
}

/** Return the inner HTML of the element starting at `openIndex`. */
function sliceElement(html, openIndex) {
  const tag = /^<([a-z0-9-]+)/i.exec(html.slice(openIndex))?.[1];
  if (!tag) return null;
  const re = new RegExp(`<${tag}\\b|</${tag}>`, 'gi');
  re.lastIndex = openIndex;
  let depth = 0;
  let m;
  while ((m = re.exec(html))) {
    if (m[0][1] !== '/') depth++;
    else depth--;
    if (depth === 0) {
      const openEnd = html.indexOf('>', openIndex) + 1;
      return { outer: html.slice(openIndex, m.index + m[0].length), inner: html.slice(openEnd, m.index) };
    }
  }
  return null;
}

function extract(html, route) {
  const titleTag = /<title>([^<]*)<\/title>/i.exec(html)?.[1] ?? '';
  const description =
    /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1] ??
    /<meta\s+content="([^"]*)"\s+name="description"/i.exec(html)?.[1] ??
    '';

  const mainStart = html.indexOf('<main');
  const mainEnd = html.indexOf('</main>', mainStart);
  const main = mainStart >= 0 ? html.slice(mainStart, mainEnd) : html;

  // The note body is the single `max-w-[40rem]` column inside the reader panel.
  // It is SSR'd inside an <astro-island> (after `await-children`), so match the
  // rendered class attribute rather than the island's escaped props copy.
  let content = null;
  const marker = /<div class="[^"]*max-w-\[40rem\]/.exec(main);
  if (marker) {
    const openIndex = marker.index;
    const el = sliceElement(main, openIndex);
    if (el) content = el.inner;
  }

  // Page header: eyebrow + h1.
  const eyebrow = /tracking-\[0\.08em\]\s+uppercase[^>]*>([^<]*)</i.exec(main)?.[1] ?? '';
  const h1Match = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(main);
  const h1 = h1Match
    ? decodeEntities(h1Match[1].replace(/<span class="sr-only">[\s\S]*?<\/span>/g, '').replace(/<[^>]+>/g, '')).trim()
    : '';

  // Question count and year span, from the page description. Two phrasings
  // exist: "…then practise 80 past questions from 2000–2026" (JAMB/WAEC/NECO)
  // and "20 IJMB Economics past questions on Agriculture from 2013–2026".
  const countMatch =
    /(\d[\d,]*)\s+(?:[A-Za-z-]+\s+){0,4}past questions/i.exec(description) ??
    /practise\s+([\d,]+)\s+past questions/i.exec(description);
  const questions = countMatch ? Number(countMatch[1].replace(/,/g, '')) : null;
  const yearsMatch = /from\s+(\d{4})\s*[–-]\s*(\d{4})/i.exec(description);
  const years = yearsMatch ? [Number(yearsMatch[1]), Number(yearsMatch[2])] : null;

  const [, exam, subject, , slug] = route.split('/');
  const practice = extractPractice(html);

  return {
    route,
    exam,
    subject,
    slug,
    title: decodeEntities(titleTag),
    description: decodeEntities(description),
    eyebrow: decodeEntities(eyebrow).trim(),
    h1,
    questions,
    years,
    content,
    preview: practice.preview,
    examYears: practice.examYears,
  };
}

// --------------------------------------------------------------------- run ---
fs.mkdirSync(path.dirname(STATE_FILE), { recursive: true });
const state = fs.existsSync(STATE_FILE)
  ? JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'))
  : { done: {}, failed: {} };

const pending = targets.filter((route) => {
  if (FORCE) return true;
  const [, exam, subject, , slug] = route.split('/');
  const file = path.join(OUT_DIR, exam, subject, `${slug}.json`);
  if (!fs.existsSync(file)) return true;
  try {
    return !('preview' in JSON.parse(fs.readFileSync(file, 'utf8')));
  } catch {
    return true;
  }
});

console.log(`[topics] ${targets.length} routes, ${pending.length} to fetch`);

let done = 0;
let failed = 0;
let cursor = 0;

async function worker() {
  while (cursor < pending.length) {
    const route = pending[cursor++];
    const [, exam, subject, , slug] = route.split('/');
    try {
      const html = await fetchHtml(`https://studentfirst.ng${route}`);
      const data = extract(html, route);
      const dir = path.join(OUT_DIR, exam, subject);
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(path.join(dir, `${slug}.json`), JSON.stringify(data), 'utf8');
      state.done[route] = { bytes: data.content?.length ?? 0, questions: data.questions };
      delete state.failed[route];
      done++;
      if (done % 50 === 0) {
        fs.writeFileSync(STATE_FILE, JSON.stringify(state), 'utf8');
        console.log(`[topics] ${done}/${pending.length}`);
      }
    } catch (err) {
      failed++;
      state.failed[route] = String(err.message ?? err);
      console.error(`[topics] FAIL ${route} — ${err.message}`);
    }
  }
}

await Promise.all(Array.from({ length: CONCURRENCY }, worker));
fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');

const totalBytes = Object.values(state.done).reduce((n, d) => n + (d.bytes ?? 0), 0);
console.log(
  `[topics] done — ${done} fetched, ${failed} failed, ${(totalBytes / 1024 / 1024).toFixed(1)} MB of notes`,
);
if (failed) {
  console.error('[topics] rerun the same command to retry failures');
  process.exitCode = 1;
}
