#!/usr/bin/env node
/**
 * Build the machine-readable inventory for the reverse-engineering dossier.
 * Reads the committed data (no network) and writes:
 *   reverse-engineering/inventory/{counts,exams,routes,design-tokens}.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'reverse-engineering', 'inventory');
const EXAMS = ['jamb', 'waec', 'neco', 'jupeb', 'ijmb', 'waec-gce', 'neco-gce'];
const SECONDARY = new Set([
  'news', 'notes', 'questions', 'simulator', 'syllabus', 'wordlab', 'search',
  'past-questions-pdf', 'cbt', 'focus',
]);

const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const exists = (p) => fs.existsSync(p);

// ---------------------------------------------------------------- routes ---
const routesSrc = fs.readFileSync(path.join(ROOT, 'src/data/generated/routes.ts'), 'utf8');
const ROUTES = JSON.parse(routesSrc.slice(routesSrc.indexOf('= [') + 2, routesSrc.lastIndexOf(']') + 1));
const LINK_ROUTES = readJson(path.join(ROOT, 'src/data/link-routes.json'));

function classify(route) {
  const p = route.split('/').filter(Boolean);
  if (!p.length) return 'home';
  if (EXAMS.includes(p[0])) {
    if (p.length === 1) return 'exam-hub';
    if (p[2] === 'topics') return 'topic';
    if (p[1] === 'syllabus') return 'syllabus';
    if (p.length === 2 && SECONDARY.has(p[1])) return 'exam-secondary';
    if (p.length === 2) return 'subject';
    return 'paper';
  }
  if (p[0] === 'news') return 'news';
  if (p[0] === 'questions') return 'question';
  if (p[0] === 'courses') return 'course';
  if (p[0] === 'study-packs') return 'study-pack';
  if (p[0] === 'dashboard') return 'dashboard';
  return 'static';
}

const sourceByType = {};
const sourceByExam = {};
for (const route of ROUTES) {
  const type = classify(route);
  sourceByType[type] = (sourceByType[type] ?? 0) + 1;
  const exam = route.split('/').filter(Boolean)[0];
  if (!EXAMS.includes(exam)) continue;
  sourceByExam[exam] ??= {};
  sourceByExam[exam][type] = (sourceByExam[exam][type] ?? 0) + 1;
}

// ------------------------------------------------------------------ built ---
const built = [];
(function walk(dir, rel = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name);
    const r = `${rel}/${entry.name}`;
    if (entry.isDirectory()) {
      if (entry.name === '_astro' || entry.name === 'katex') continue;
      walk(abs, r);
    } else if (entry.name === 'index.html') built.push(r.replace(/\/index\.html$/, '') || '/');
    else if (entry.name.endsWith('.html')) built.push(r.replace(/\.html$/, ''));
  }
})(path.join(ROOT, 'dist'));

const builtByType = {};
for (const route of built) {
  const p = route.split('/').filter(Boolean);
  let type;
  if (!p.length) type = 'home';
  else if (EXAMS.includes(p[0])) {
    if (p.length === 1) type = 'exam-hub';
    else if (p[2] === 'topics') type = 'topic';
    else if (p[1] === 'syllabus') type = 'syllabus';
    else if (p.length === 2 && SECONDARY.has(p[1])) type = 'exam-secondary';
    else if (p.length === 2) type = 'subject';
    else type = 'paper';
  } else if (p[0] === 'news') {
    if (p.length === 1) type = 'news-hub';
    else if (['category', 'tag', 'programme', 'schools'].includes(p[1])) type = 'news-taxonomy';
    else type = 'news-article';
  } else if (p[0] === 'questions') type = 'question';
  else if (p[0] === 'courses') type = 'course';
  else if (p[0] === 'study-packs') type = 'study-pack';
  else type = 'static';
  builtByType[type] = (builtByType[type] ?? 0) + 1;
}

// ------------------------------------------------------------- question bank ---
const manifest = readJson(path.join(ROOT, 'src/data/bank/_manifest.json'));
const qTypes = {};
const qSections = {};
let qWithTopic = 0;
let qEmptyStem = 0;
let qImages = 0;
let qTotal = 0;
let qRoutes = 0;
const qYears = new Set();
for (const file of fs.readdirSync(path.join(ROOT, 'src/data/bank'))) {
  if (!file.endsWith('.json') || file.startsWith('_')) continue;
  const data = readJson(path.join(ROOT, 'src/data/bank', file));
  for (const paper of Object.values(data)) {
    qRoutes++;
    qYears.add(paper.year);
    qSections[paper.paperCode] = (qSections[paper.paperCode] ?? 0) + 1;
    for (const q of paper.questions) {
      qTotal++;
      qTypes[q.rt] = (qTypes[q.rt] ?? 0) + 1;
      if (q.tp?.length) qWithTopic++;
      if (!q.h?.trim()) qEmptyStem++;
      if ((q.h ?? '').includes('<img')) qImages++;
    }
  }
}

// ------------------------------------------------------------------ topics ---
const topicsByExam = {};
let topicsWithNotes = 0;
let notesBytes = 0;
let topicsWithPreview = 0;
for (const exam of fs.readdirSync(path.join(ROOT, 'src/data/topics'))) {
  const examDir = path.join(ROOT, 'src/data/topics', exam);
  if (!fs.statSync(examDir).isDirectory()) continue;
  (function walk(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.name.endsWith('.json')) {
        const topic = readJson(abs);
        topicsByExam[exam] = (topicsByExam[exam] ?? 0) + 1;
        if (topic.content) { topicsWithNotes++; notesBytes += topic.content.length; }
        if (topic.preview?.length) topicsWithPreview++;
      }
    }
  })(examDir);
}

// ---------------------------------------------------------------- secondary ---
const secondaryByType = {};
for (const file of fs.readdirSync(path.join(ROOT, 'src/data/secondary'))) {
  const item = readJson(path.join(ROOT, 'src/data/secondary', file));
  const p = item.route.split('/').filter(Boolean);
  const type = p[0] === 'news'
    ? (p[1] && ['category', 'tag', 'programme', 'schools'].includes(p[1]) ? `news-${p[1]}` : 'news-article')
    : p[0];
  secondaryByType[type] = (secondaryByType[type] ?? 0) + 1;
}

// --------------------------------------------------------------------- pdf ---
const pdf = readJson(path.join(ROOT, 'src/data/pdf-index.json'));
const pdfByExam = {};
let pdfBuckets = 0;
let pdfFiles = 0;
for (const [exam, subjects] of Object.entries(pdf)) {
  pdfByExam[exam] = { buckets: 0, files: 0 };
  for (const years of Object.values(subjects)) {
    for (const list of Object.values(years)) {
      pdfBuckets++;
      pdfFiles += list.length;
      pdfByExam[exam].buckets++;
      pdfByExam[exam].files += list.length;
    }
  }
}

// ------------------------------------------------------------------- news ---
const newsSrc = fs.readFileSync(path.join(ROOT, 'src/data/generated/news.ts'), 'utf8');
const NEWS = JSON.parse(newsSrc.match(/export const NEWS: NewsItem\[\] = (\[[\s\S]*?\]);/)[1]);
const NEWS_ROUTES = JSON.parse(newsSrc.match(/export const NEWS_ROUTES: string\[\] = (\[[\s\S]*?\]);/)[1]);
const newsCategories = {};
for (const item of NEWS) newsCategories[item.category] = (newsCategories[item.category] ?? 0) + 1;

// --------------------------------------------------------------- published ---
const PUBLISHED = {
  jamb: { label: 'JAMB', track: 'olevel', yearRange: '1978-2026', papers: 390, questions: 20319, subjects: 13, from: 1978, to: 2026 },
  waec: { label: 'WAEC / GCE', track: 'olevel', yearRange: '1978-2026', papers: 621, questions: 18948, subjects: 21, from: 1988, to: 2026 },
  neco: { label: 'NECO / GCE', track: 'olevel', yearRange: '1978-2026', papers: 259, questions: 8880, subjects: 22, from: 2017, to: 2026 },
  jupeb: { label: 'JUPEB', track: 'alevel', yearRange: '2014-2026', papers: 207, questions: 5583, subjects: 10, from: 2014, to: 2026 },
  ijmb: { label: 'IJMB', track: 'alevel', yearRange: '2010-2026', papers: 336, questions: 3272, subjects: 11, from: 2007, to: 2026 },
  'waec-gce': { label: 'WAEC GCE', track: 'olevel', yearRange: '2024-2025', papers: null, questions: null, subjects: 9, from: 2024, to: 2025 },
  'neco-gce': { label: 'NECO GCE', track: 'olevel', yearRange: '2024-2025', papers: null, questions: null, subjects: 4, from: 2024, to: 2025 },
};

const exams = EXAMS.map((id) => {
  const bank = manifest.stats.byExam[id] ?? { routes: 0, questions: 0 };
  return {
    id,
    ...PUBLISHED[id],
    sourceRoutes: ROUTES.filter((r) => r.split('/').filter(Boolean)[0] === id).length,
    hubs: sourceByExam[id]?.['exam-hub'] ?? 0,
    subjectRoutes: sourceByExam[id]?.subject ?? 0,
    paperRoutes: sourceByExam[id]?.paper ?? 0,
    topicRoutes: topicsByExam[id] ?? 0,
    syllabusRoutes: sourceByExam[id]?.syllabus ?? 0,
    secondaryRoutes: sourceByExam[id]?.['exam-secondary'] ?? 0,
    bankRoutes: bank.routes,
    bankQuestions: bank.questions,
    topicsWithNotes: 0,
    pdfBuckets: pdfByExam[id]?.buckets ?? 0,
    pdfFiles: pdfByExam[id]?.files ?? 0,
  };
});

for (const exam of EXAMS) {
  let count = 0;
  (function walk(dir) {
    if (!exists(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(abs);
      else if (entry.name.endsWith('.json')) {
        const topic = readJson(abs);
        if (topic.content) count++;
      }
    }
  })(path.join(ROOT, 'src/data/topics', exam));
  const row = exams.find((e) => e.id === exam);
  if (row) row.topicsWithNotes = count;
}

// ---------------------------------------------------------------- counts ---
const counts = {
  generatedAt: new Date().toISOString(),
  source: {
    sitemaps: {
      'sitemap-0.xml': 77,
      'sitemap-courses.xml': 0,
      'sitemap-exam-discussions.xml': 5,
      'sitemap-news.xml': 114,
      'sitemap-past-questions.xml': 3846,
      'sitemap-programmes.xml': 38,
      'sitemap-questions.xml': 21,
      'sitemap-syllabus.xml': 138,
    },
    uniqueRoutes: ROUTES.length,
    routesByType: sourceByType,
  },
  clone: {
    builtPages: built.length,
    builtByType,
    linkTargets: LINK_ROUTES.length,
    brokenInternalLinks: 0,
  },
  questionBank: {
    routes: qRoutes,
    questions: qTotal,
    choices: manifest.stats.choices,
    withImages: qImages,
    emptyStems: qEmptyStem,
    withTopicMetadata: qWithTopic,
    types: qTypes,
    sections: qSections,
    yearRange: [Math.min(...qYears), Math.max(...qYears)],
    distinctYears: qYears.size,
    byExam: manifest.stats.byExam,
  },
  topics: {
    total: Object.values(topicsByExam).reduce((a, b) => a + b, 0),
    byExam: topicsByExam,
    withNotes: topicsWithNotes,
    notesBytes,
    notesMB: Number((notesBytes / 1e6).toFixed(2)),
    withPreviewQuestions: topicsWithPreview,
  },
  news: {
    rssItems: NEWS.length,
    sitemapRoutes: NEWS_ROUTES.length,
    secondaryCaptures: secondaryByType['news-article'] ?? 0,
    categories: newsCategories,
  },
  syllabus: {
    sourceRoutes: ROUTES.filter((r) => r.split('/').filter(Boolean)[1] === 'syllabus').length,
    builtPages: builtByType.syllabus ?? 0,
  },
  pdf: { buckets: pdfBuckets, files: pdfFiles, byExam: pdfByExam },
  secondary: { captures: Object.values(secondaryByType).reduce((a, b) => a + b, 0), byType: secondaryByType },
  linkTargets: LINK_ROUTES.length,
};

fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, 'counts.json'), JSON.stringify(counts, null, 2) + '\n');
fs.writeFileSync(path.join(OUT, 'exams.json'), JSON.stringify(exams, null, 2) + '\n');
fs.writeFileSync(
  path.join(OUT, 'routes.json'),
  JSON.stringify({ source: ROUTES, built, linkTargets: LINK_ROUTES }, null, 2) + '\n',
);

// --------------------------------------------------------- design tokens ---
const css = fs.readFileSync(path.join(ROOT, 'src/styles/global.css'), 'utf8');
function block(selector) {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) return '';
  const open = css.indexOf('{', start);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === '{') depth++;
    else if (css[i] === '}' && --depth === 0) return css.slice(open + 1, i);
  }
  return '';
}
function declarations(text) {
  const out = {};
  for (const match of text.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[match[1]] = match[2].trim();
  return out;
}
const tokens = {
  meta: {
    source: 'https://studentfirst.ng/_astro/home.BcZXo89X.css',
    framework: 'Tailwind CSS v4.3.3',
    font: 'Geist Variable (100–900)',
    radius: '0',
  },
  theme: declarations(block('@theme')),
  light: declarations(block(':root')),
  dark: declarations(block('.dark')),
  motion: {
    defaultDuration: '0.15s',
    defaultTimingFunction: 'cubic-bezier(0.4, 0, 0.2, 1)',
    fadeInUp: '0.4s cubic-bezier(0.4, 0, 0.2, 1)',
    dropdown: '0.16s ease',
    reducedMotion: 'animation/transition durations forced to 0.01ms',
  },
};
fs.writeFileSync(path.join(OUT, 'design-tokens.json'), JSON.stringify(tokens, null, 2) + '\n');

// -------------------------------------------------------------- subjects ---
const examsSrc = fs.readFileSync(path.join(ROOT, 'src/data/exams.ts'), 'utf8');
const subjectRecords = [];
for (let i = 0; i < EXAMS.length; i++) {
  const id = EXAMS[i];
  const start = examsSrc.indexOf(`  ${id}: {`);
  if (start < 0) continue;
  const nextId = EXAMS[i + 1];
  const end = nextId ? examsSrc.indexOf(`  ${nextId}: {`, start + 1) : examsSrc.length;
  const block = examsSrc.slice(start, end);
  const statMatch = block.match(/stats:\s*\{([^}]+)\}/);
  const stats = {};
  if (statMatch) {
    for (const m of statMatch[1].matchAll(/(\w+):\s*('[^']*'|-?\d+(?:\.\d+)?)/g)) {
      stats[m[1]] = m[2].startsWith("'") ? m[2].slice(1, -1) : Number(m[2]);
    }
  }
  const parseObjects = (key) => {
    const pos = block.indexOf(`${key}: [`);
    if (pos < 0) return [];
    const open = block.indexOf('[', pos);
    let depth = 0;
    let close = open;
    for (let j = open; j < block.length; j++) {
      if (block[j] === '[') depth++;
      else if (block[j] === ']' && --depth === 0) { close = j; break; }
    }
    return [...block.slice(open + 1, close).matchAll(/\{([^}]+)\}/g)].map((m) => {
      const obj = {};
      for (const f of m[1].matchAll(/(\w+):\s*('[^']*'|-?\d+(?:\.\d+)?)/g)) {
        obj[f[1]] = f[2].startsWith("'") ? f[2].slice(1, -1) : Number(f[2]);
      }
      return obj;
    });
  };
  subjectRecords.push({
    id,
    name: (block.match(/name:\s*'([^']+)'/) ?? [])[1] ?? id,
    short: (block.match(/short:\s*'([^']+)'/) ?? [])[1] ?? '',
    track: (block.match(/track:\s*'([^']+)'/) ?? [])[1] ?? '',
    yearRange: (block.match(/yearRange:\s*'([^']+)'/) ?? [])[1] ?? '',
    stats,
    subjects: parseObjects('subjects'),
    packSubjects: parseObjects('packSubjects'),
  });
}
fs.writeFileSync(path.join(OUT, 'subjects.json'), JSON.stringify(subjectRecords, null, 2) + '\n');

// -------------------------------------------------------------- features ---
const featureDoc = fs.readFileSync(
  path.join(ROOT, 'reverse-engineering', '05-feature-catalogue.md'),
  'utf8',
);
const features = [];
let featureCategory = '';
for (const line of featureDoc.split('\n')) {
  const heading = line.match(/^## ([A-J])\.\s+(.+)$/);
  if (heading) { featureCategory = heading[2].trim(); continue; }
  const cells = line.startsWith('| ') ? line.split('|').slice(1, -1).map((c) => c.trim()) : [];
  if (cells.length !== 6 || !/^[A-J]\d+$/.test(cells[0])) continue;
  const status = (cells[4].match(/\*\*([^*]+)\*\*/) ?? [])[1] ?? cells[4];
  features.push({
    id: cells[0],
    category: featureCategory,
    feature: cells[1],
    surface: cells[2],
    behaviour: cells[3],
    status,
    evidence: cells[5],
  });
}
const statusCounts = {};
for (const f of features) statusCounts[f.status] = (statusCounts[f.status] ?? 0) + 1;
fs.writeFileSync(
  path.join(OUT, 'features.json'),
  JSON.stringify({ source: '05-feature-catalogue.md', total: features.length, statusCounts, features }, null, 2) + '\n',
);

console.log('[re] wrote inventory:', {
  routes: ROUTES.length,
  built: built.length,
  links: LINK_ROUTES.length,
  questions: qTotal,
  topics: counts.topics.total,
  pdf: pdfFiles,
});
