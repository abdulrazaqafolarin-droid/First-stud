/**
 * Paper-route helpers.
 *
 * The generated question bank is plain JSON in `src/data/bank/` and is read
 * from disk **at build time**. It never enters the client bundle: a single
 * board is several megabytes of question data, and the pages that use it are
 * fully static.
 *
 * These helpers enumerate routes for `getStaticPaths`, look up one paper, and
 * derive the small aggregates the paper page needs (topic frequency,
 * neighbouring papers).
 */
import fs from 'node:fs';
import path from 'node:path';
import { PAPERS } from '@data/generated/papers';
import { EXAMS, type ExamId } from '@data/exams';
import type { PaperQuestions } from '@data/bank/types';

const BANK_DIR = path.join(process.cwd(), 'src', 'data', 'bank');

export interface PaperRoute {
  exam: string;
  subject: string;
  year: string;
  section: string;
}

// --------------------------------------------------------------------------- #
// route enumeration (from the generated sitemap index)
// --------------------------------------------------------------------------- #
/** Every `/{exam}/{subject}/{year}/{section}` route in the sitemap. */
export function allPaperRoutes(): PaperRoute[] {
  const out: PaperRoute[] = [];
  for (const [exam, subjects] of Object.entries(PAPERS)) {
    for (const [subject, years] of Object.entries(subjects)) {
      for (const [year, sections] of Object.entries(years)) {
        for (const section of sections) out.push({ exam, subject, year, section });
      }
    }
  }
  return out;
}

/** Routes for one exam, optionally narrowed to one subject. */
export function paperRoutesFor(exam: string, subject?: string): PaperRoute[] {
  const subjects = PAPERS[exam] ?? {};
  const out: PaperRoute[] = [];
  for (const [subj, years] of Object.entries(subjects)) {
    if (subject && subj !== subject) continue;
    for (const [year, sections] of Object.entries(years)) {
      for (const section of sections) out.push({ exam, subject: subj, year, section });
    }
  }
  return out;
}

/** Sections published for one subject-year, in the order the site lists them. */
export function sectionsFor(exam: string, subject: string, year: string): string[] {
  return PAPERS[exam]?.[subject]?.[year] ?? [];
}

/** Years published for one subject, newest first. */
export function yearsFor(exam: string, subject: string): string[] {
  const years = Object.keys(PAPERS[exam]?.[subject] ?? {});
  return years.sort((a, b) => Number(b) - Number(a));
}

/** Subject slugs published for one exam. */
export function subjectsFor(exam: string): string[] {
  return Object.keys(PAPERS[exam] ?? {});
}

// --------------------------------------------------------------------------- #
// bank lookup
// --------------------------------------------------------------------------- #
const bankCache = new Map<string, Record<string, PaperQuestions>>();

/** Load one board's question bank from disk (cached for the build). */
export function loadBank(exam: string): Record<string, PaperQuestions> {
  const hit = bankCache.get(exam);
  if (hit) return hit;

  const file = path.join(BANK_DIR, `${exam}.json`);
  let bank: Record<string, PaperQuestions> = {};
  if (fs.existsSync(file)) {
    bank = JSON.parse(fs.readFileSync(file, 'utf8')) as Record<string, PaperQuestions>;
  }
  bankCache.set(exam, bank);
  return bank;
}

/** Look up one paper's questions, or `undefined` when the page is empty. */
export function loadPaper(route: string): PaperQuestions | undefined {
  const exam = route.split('/').filter(Boolean)[0] ?? '';
  return loadBank(exam)[route];
}

// --------------------------------------------------------------------------- #
// aggregates
// --------------------------------------------------------------------------- #
export interface TopicCount {
  code: string;
  title: string;
  questions: number;
}

/**
 * Topic frequency across every paper of a subject — the "Most examined" strip.
 *
 * Only questions that carry topic metadata contribute (the site's own preview
 * and locked cards); the plain-text outline records do not.
 */
export function topicCounts(
  bank: Record<string, PaperQuestions>,
  exam: string,
  subject: string,
): TopicCount[] {
  const counts = new Map<string, TopicCount>();
  const prefix = `/${exam}/${subject}/`;
  for (const [route, paper] of Object.entries(bank)) {
    if (!route.startsWith(prefix)) continue;
    for (const q of paper.questions) {
      const code = q.tc[0];
      const title = q.tp[0];
      if (!code || !title) continue;
      const entry = counts.get(code);
      if (entry) entry.questions += 1;
      else counts.set(code, { code, title, questions: 1 });
    }
  }
  return [...counts.values()].sort((a, b) => b.questions - a.questions);
}

/** The top `limit` topics, in the order the source's `mostExamined` lists them. */
export function mostExamined(
  bank: Record<string, PaperQuestions>,
  exam: string,
  subject: string,
  limit = 6,
): TopicCount[] {
  return topicCounts(bank, exam, subject).slice(0, limit);
}

/** Human label for a paper, e.g. "Biology 2018 Objective". */
export function paperTitle(paper: PaperQuestions, sectionLabelText: string): string {
  const name = paper.subjectName || paper.subject;
  return `${name} ${paper.year} ${sectionLabelText}`;
}

/** The programme registry entry for an exam slug. */
export function examMeta(exam: string) {
  return EXAMS[exam as ExamId];
}
