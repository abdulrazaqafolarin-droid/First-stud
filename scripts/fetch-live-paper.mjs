#!/usr/bin/env node
/**
 * Fetch and decrypt one live StudentFirst paper using the API contract
 * recovered with REA.
 *
 * Usage:
 *   node scripts/fetch-live-paper.mjs /jamb/accounting/1994/objective
 *   node scripts/fetch-live-paper.mjs /waec/biology/2023/objective --full
 *   SF_COOKIE='sf.session=…' node scripts/fetch-live-paper.mjs /jamb/biology/2024/objective --full
 *
 * Without a signed-in `study` cookie the API returns only the preview slice
 * (usually 3 questions) and no correct-choice flags. With one it can return
 * the full paper, `isCorrect` on choices, and solutions/explanations.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fetchPaper, answerStats } from './lib/sf-api.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const has = (name) => args.includes(`--${name}`);
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? null : args[i + 1];
};

/**
 * Git Bash rewrites a leading `/jamb/...` argument into a Windows path such as
 * `C:/Program Files/Git/jamb/...`. Recover the route from either form.
 */
function normalizeRoute(value) {
  if (!value) return null;
  if (value.startsWith('/') && !value.startsWith('//')) return value;
  const match = value.match(
    /[\\/](jamb|waec|neco|jupeb|ijmb|waec-gce|neco-gce)[\\/]/i,
  );
  if (!match) return null;
  return value.slice(match.index).replaceAll('\\', '/');
}

const route = normalizeRoute(flag('route')) ?? normalizeRoute(args.find((arg) => !arg.startsWith('--')));
if (!route) {
  console.error('Usage: node scripts/fetch-live-paper.mjs /exam/subject/year/section [--full] [--out file]');
  process.exit(1);
}

const cleanRoute = route.split('?')[0];
const [exam] = cleanRoute.split('/').filter(Boolean);
const bankFile = path.join(ROOT, 'src', 'data', 'bank', `${exam}.json`);
if (!fs.existsSync(bankFile)) {
  console.error(`Unknown exam "${exam}" (no ${bankFile})`);
  process.exit(1);
}
const bank = JSON.parse(fs.readFileSync(bankFile, 'utf8'));
const paper = bank[cleanRoute] ?? bank[route];
if (!paper) {
  console.error(`Route not found in ${bankFile}: ${cleanRoute}`);
  process.exit(1);
}

const cookie = flag('cookie') ?? process.env.SF_COOKIE ?? '';
const full = has('full') || Boolean(cookie);

const { paper: live, status, sealed } = await fetchPaper(paper, { cookie, full });
const stats = answerStats(live);

const outFile =
  flag('out') ??
  path.join(ROOT, 'research', 'live', cleanRoute.replace(/^\//, '') + '.json');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, JSON.stringify(live, null, 2), 'utf8');

console.log(
  JSON.stringify(
    {
      route: cleanRoute,
      status,
      sealed,
      access: live.access,
      totalQuestionCount: live.totalQuestionCount,
      lockedQuestionCount: live.lockedQuestionCount,
      questionsReturned: stats.questions,
      correctChoices: stats.correctChoices,
      solutions: stats.solutions,
      outFile,
    },
    null,
    2,
  ),
);
