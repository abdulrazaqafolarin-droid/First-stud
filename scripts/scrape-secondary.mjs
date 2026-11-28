#!/usr/bin/env node
/**
 * Capture the main content of the news and platform pages so the clone can
 * render the source's editorial copy verbatim instead of a generated summary.
 *
 * Output: src/data/secondary/<route-with-dashes>.json
 * Usage: node scripts/scrape-secondary.mjs [--host-ip 104.21.19.98]
 */
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const HOST_IP = flag('host-ip', '104.21.19.98');
const OUT_DIR = path.join(ROOT, 'src', 'data', 'secondary');

const parseArray = (file, name) => {
  const source = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const marker = `${name}: string[] = [`;
  const start = source.indexOf(marker);
  const a = start + marker.length - 1;
  const b = source.indexOf('];', a) + 1;
  return JSON.parse(source.slice(a, b));
};

const newsRoutes = parseArray('src/data/generated/news.ts', 'NEWS_ROUTES');
const allRoutes = parseArray('src/data/generated/routes.ts', 'ROUTES');
const EXAMS = ['jamb', 'waec', 'neco', 'jupeb', 'ijmb', 'waec-gce', 'neco-gce'];
const NON_SUBJECTS = new Set([
  'news', 'notes', 'questions', 'simulator', 'syllabus', 'wordlab', 'search',
  'courses', 'study-pack', 'past-questions-pdf', 'cbt', 'focus',
]);
const SECONDARY = new Set(['news', 'notes', 'questions', 'simulator', 'syllabus', 'past-questions-pdf']);
function handled(route) {
  const p = route.split('/').filter(Boolean);
  if (!p.length) return true;
  if (p.length === 1 && EXAMS.includes(p[0])) return true;
  if (p.length === 2 && EXAMS.includes(p[0]) && !NON_SUBJECTS.has(p[1])) return true;
  if (p.length === 4 && /^\d{4}$/.test(p[2])) return true;
  if (p.length === 4 && p[2] === 'topics') return true;
  if (p[0] === 'news') return true;
  if (EXAMS.includes(p[0]) && (SECONDARY.has(p[1]) || p[1] === 'syllabus')) return true;
  return false;
}
const staticRoutes = allRoutes.filter((r) => r && !handled(r));
const targets = [...new Set([...newsRoutes, ...staticRoutes])].sort();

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
        const next = new URL(res.headers.location, url);
        return resolve(fetchHtml(`${next.pathname}${next.search}`, attempt));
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
      if (attempt < 3) setTimeout(() => fetchHtml(route, attempt + 1).then(resolve, reject), 600 * (attempt + 1));
      else reject(err);
    });
  });
}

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
    if (depth === 0) return html.slice(openIndex + m[0].length, m.index);
  }
  return null;
}

function extract(html, route) {
  const title = /<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '';
  const description =
    /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1] ??
    /<meta\s+content="([^"]*)"\s+name="description"/i.exec(html)?.[1] ?? '';
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html)?.[1]?.replace(/<[^>]+>/g, '').trim() ?? '';
  const mainStart = html.indexOf('<main');
  const mainOpenEnd = mainStart >= 0 ? html.indexOf('>', mainStart) + 1 : -1;
  const mainEnd = html.indexOf('</main>', mainStart);
  let content = mainOpenEnd > 0 && mainEnd > mainOpenEnd ? html.slice(mainOpenEnd, mainEnd) : '';
  // Drop JSON-LD, client scripts and hydration islands; keep the SSR body.
  content = content
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<astro-island[\s\S]*?<\/astro-island>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  return { route, title, description, h1, content };
}

fs.mkdirSync(OUT_DIR, { recursive: true });
let done = 0;
let failed = 0;
for (const route of targets) {
  const file = path.join(OUT_DIR, `${route.replace(/^\//, '').replace(/[^\w-]+/g, '__')}.json`);
  if (fs.existsSync(file) && !args.includes('--force')) continue;
  try {
    const html = await fetchHtml(route);
    const data = extract(html, route);
    fs.writeFileSync(file, JSON.stringify(data), 'utf8');
    done++;
    if (done % 25 === 0) console.log(`[secondary] ${done}/${targets.length}`);
  } catch (err) {
    failed++;
    console.error(`[secondary] FAIL ${route} — ${err.message}`);
  }
}
console.log(`[secondary] done — ${done} fetched, ${failed} failed`);
