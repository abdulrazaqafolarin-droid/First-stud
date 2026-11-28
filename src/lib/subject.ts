/**
 * Subject-page data.
 *
 * A subject page is built from three sources:
 *
 *  1. the generated paper index (which years/sections exist),
 *  2. the question bank (how many questions each paper has), and
 *  3. the exact year-card rows scraped from the source's IJMB subject pages.
 *
 * IJMB needs (3) because its part-three sittings are real paper links
 * (`?sitting=a|b`) that the sitemap does not list, and because its card order
 * is subject-specific (Economics lists Paper Three between One and Two).
 */
import fs from 'node:fs';
import path from 'node:path';
import { PAPERS } from '@data/generated/papers';
import { loadPaper, yearsFor } from './papers';
import { boardCopy, paperCardLabel } from './board';
import type { SubjectMeta } from './board';

const IJMB_ROWS = JSON.parse(
  fs.readFileSync(path.join(process.cwd(), 'src', 'data', 'ijmb-rows.json'), 'utf8'),
) as Record<string, Record<string, { label: string; href: string; questions: number }[]>>;

export interface PaperRow {
  label: string;
  href: string;
  questions: number;
}

export interface YearGroup {
  year: string;
  papers: number;
  rows: PaperRow[];
}

/** Year cards for one subject, newest year first, in the source's row order. */
export function subjectYears(exam: string, subject: string): YearGroup[] {
  if (exam === 'ijmb' && IJMB_ROWS[subject]) {
    return Object.keys(IJMB_ROWS[subject])
      .sort((a, b) => Number(b) - Number(a))
      .map((year) => {
        const rows = IJMB_ROWS[subject][year];
        return { year, papers: rows.length, rows };
      });
  }

  return yearsFor(exam, subject).map((year) => {
    const sections = PAPERS[exam]?.[subject]?.[year] ?? [];
    const rows = sections.map((section) => {
      const route = `/${exam}/${subject}/${year}/${section}`;
      const paper = loadPaper(route);
      return {
        label: paperCardLabel(exam, paper?.paperCode ?? section, paper?.sections?.[0]?.code),
        href: route,
        questions: paper?.totalQuestionCount ?? 0,
      };
    });
    return { year, papers: rows.length, rows };
  });
}

/** Source label for a paper in a year card, e.g. "Paper One" or "Objective". */
function cardLabel(exam: string, section: string): string {
  return paperCardLabel(exam, section);
}

// Canonical section order used in the subject intro sentence. The source
// lists Objective, Theory, Practical (and Essay/Oral where offered), although
// the year cards put Practical before Theory.
const SECTION_ORDER = ['objective', 'theory', 'practical', 'essay', 'oral'];

const IJMB_SECTION_LABEL: Record<string, string> = {
  'paper one': 'Paper I',
  'paper two': 'Paper II',
  'paper three': 'Paper III (Practical)',
  'paper 3a': 'Paper III (Practical)',
  'paper 3b': 'Paper III (Practical)',
};

/** Distinct section names for the intro's "covering … papers" clause. */
export function subjectSections(exam: string, subject: string): string[] {
  const labels = new Set<string>();
  for (const group of subjectYears(exam, subject)) {
    for (const row of group.rows) {
      if (exam === 'ijmb') {
        const label = IJMB_SECTION_LABEL[row.label.toLowerCase()];
        if (label) labels.add(label);
      } else {
        labels.add(cardLabel(exam, row.href.split('/').pop() ?? ''));
      }
    }
  }
  if (exam !== 'ijmb') {
    return [...labels].sort((a, b) => {
      const ai = SECTION_ORDER.indexOf(a.toLowerCase());
      const bi = SECTION_ORDER.indexOf(b.toLowerCase());
      return (ai < 0 ? 99 : ai) - (bi < 0 ? 99 : bi);
    });
  }
  // Paper I, Paper II, Paper III (Practical)
  return [...labels].sort((a, b) => {
    const order = ['Paper I', 'Paper II', 'Paper III (Practical)'];
    return order.indexOf(a) - order.indexOf(b);
  });
}

/** Aggregate numbers printed in the title, description, intro and FAQ. */
export function subjectMeta(exam: string, subject: string): SubjectMeta {
  const groups = subjectYears(exam, subject);
  const years = groups.map((g) => Number(g.year)).filter(Number.isFinite);
  const papers = groups.reduce((n, g) => n + g.rows.length, 0);
  const questions = groups.reduce(
    (n, g) => n + g.rows.reduce((m, row) => m + row.questions, 0),
    0,
  );

  let hasPdf = false;
  const pdfFile = path.join(process.cwd(), 'src', 'data', 'pdf-index.json');
  if (fs.existsSync(pdfFile)) {
    const pdfIndex = JSON.parse(fs.readFileSync(pdfFile, 'utf8')) as Record<
      string,
      Record<string, unknown>
    >;
    hasPdf = Boolean(pdfIndex[exam]?.[subject] && Object.keys(pdfIndex[exam][subject]).length);
  }

  return {
    from: years.length ? Math.min(...years) : 0,
    to: years.length ? Math.max(...years) : 0,
    papers,
    questions,
    sections: subjectSections(exam, subject),
    hasPdf,
  };
}

/** Eyebrow for the page header, e.g. "WAEC / GCE · Past Questions". */
export function subjectEyebrow(exam: string): string {
  return `${boardCopy(exam).eyebrow} · Past Questions`;
}
