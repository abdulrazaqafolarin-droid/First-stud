/**
 * Exact per-board copy and metadata.
 *
 * The source is not consistent: JAMB, WAEC, NECO, JUPEB and IJMB each use a
 * different title/heading/description template, and the two GCE variants add
 * their own. These rules were transcribed from the live pages:
 *
 *   JAMB     2018 JAMB Biology Past Questions and Answers · StudentFirst
 *   WAEC     2026 WAEC Biology Objective Past Questions and Answers
 *   NECO     NECO Biology 2026 Objective Past Questions · StudentFirst
 *   JUPEB    2026 JUPEB Biology Theory Past Questions and Answers
 *   IJMB     2026 IJMB Biology Paper II Past Questions and Answers
 *   WAEC GCE 2024 WAEC GCE Biology Objective Past Questions and Answers
 *   NECO GCE NECO GCE Financial Accounting 2025 Objective Past Questions
 */

import { paperCodeLabel } from '@data/registry';

export interface BoardCopy {
  /** Label used in h1/title/intro, e.g. "WAEC". */
  plain: string;
  /** Label used in the eyebrow and FAQ, e.g. "WAEC / GCE". */
  eyebrow: string;
  /** Whether the SEO title carries " · StudentFirst". */
  titleSuffix: boolean;
  /** Whether headings say "Past Questions and Answers". */
  answers: boolean;
  /** Whether the subject page prints the intro paragraph. */
  intro: boolean;
  /** Whether the board has a PDF download index. */
  pdf: boolean;
}

const COPY: Record<string, BoardCopy> = {
  jamb: { plain: 'JAMB', eyebrow: 'JAMB', titleSuffix: true, answers: true, intro: true, pdf: true },
  waec: {
    plain: 'WAEC',
    eyebrow: 'WAEC / GCE',
    titleSuffix: false,
    answers: true,
    intro: true,
    pdf: true,
  },
  neco: {
    plain: 'NECO',
    eyebrow: 'NECO / GCE',
    titleSuffix: true,
    answers: false,
    intro: false,
    pdf: true,
  },
  jupeb: {
    plain: 'JUPEB',
    eyebrow: 'JUPEB',
    titleSuffix: false,
    answers: true,
    intro: true,
    pdf: true,
  },
  ijmb: {
    plain: 'IJMB',
    eyebrow: 'IJMB',
    titleSuffix: false,
    answers: true,
    intro: true,
    pdf: true,
  },
  'waec-gce': {
    plain: 'WAEC GCE',
    eyebrow: 'WAEC GCE',
    titleSuffix: true,
    answers: true,
    intro: true,
    pdf: false,
  },
  'neco-gce': {
    plain: 'NECO GCE',
    eyebrow: 'NECO GCE',
    titleSuffix: false,
    answers: false,
    intro: false,
    pdf: false,
  },
};

export function boardCopy(exam: string): BoardCopy {
  return (
    COPY[exam] ?? {
      plain: exam.toUpperCase(),
      eyebrow: exam.toUpperCase(),
      titleSuffix: false,
      answers: true,
      intro: true,
      pdf: false,
    }
  );
}

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/** Section label on the paper page: `Paper IIIA`, `Paper II`, `Objective`. */
export function paperPageLabel(exam: string, paperCode: string, sectionCode?: string | null): string {
  if (exam === 'ijmb' && paperCode.startsWith('part_')) {
    const index = { part_one: 0, part_two: 1, part_three: 2 }[paperCode];
    if (index !== undefined) {
      const base = `Paper ${ROMAN[index]}`;
      const sit = sectionCode?.trim().toUpperCase();
      if (paperCode === 'part_three' && sit && /^[A-C]$/.test(sit)) return `${base}${sit}`;
      if (paperCode === 'part_three') return 'Paper III (Practical)';
      return base;
    }
  }
  return paperCodeLabel(paperCode);
}

/** Section label in a subject's year card: `Paper One`, `Paper 3A`, `Objective`. */
export function paperCardLabel(exam: string, paperCode: string, sectionCode?: string | null): string {
  if (exam === 'ijmb' && paperCode.startsWith('part_')) {
    const base = { part_one: 'Paper One', part_two: 'Paper Two', part_three: 'Paper Three' }[paperCode];
    if (base) {
      const sit = sectionCode?.trim().toUpperCase();
      if (paperCode === 'part_three' && sit && /^[A-C]$/.test(sit)) return `Paper 3${sit}`;
      return base;
    }
  }
  return paperCodeLabel(paperCode);
}

export function paperHeading(
  exam: string,
  subjectName: string,
  year: number | string,
  sectionLabel: string,
): string {
  const copy = boardCopy(exam);
  return `${copy.plain} ${subjectName} ${year} ${sectionLabel} Past Questions${
    copy.answers ? ' and Answers' : ''
  }`;
}

export function paperTitle(
  exam: string,
  subjectName: string,
  year: number | string,
  sectionLabel: string,
): string {
  const copy = boardCopy(exam);
  switch (exam) {
    case 'jamb':
      return `${year} JAMB ${subjectName} Past Questions and Answers`;
    case 'neco':
      return `NECO ${subjectName} ${year} ${sectionLabel} Past Questions`;
    case 'neco-gce':
      return `NECO GCE ${subjectName} ${year} ${sectionLabel} Past Questions`;
    default:
      return `${year} ${copy.plain} ${subjectName} ${sectionLabel} Past Questions and Answers`;
  }
}

/** Whether the source appends " · StudentFirst" to a paper's <title>. */
export function paperTitleSuffix(exam: string): boolean {
  return exam === 'jamb' || exam === 'neco';
}

export function paperDescription(
  exam: string,
  subjectName: string,
  year: number | string,
  sectionLabel: string,
  total: number,
): string {
  const copy = boardCopy(exam);
  if (exam === 'neco' || exam === 'neco-gce') {
    return `${copy.plain} ${subjectName} ${year} ${sectionLabel}: all ${total} questions with answers and worked explanations. Practise online on StudentFirst.`;
  }
  const section = exam === 'jamb' ? '' : `${sectionLabel} `;
  return `${year} ${copy.plain} ${subjectName} ${section}past questions and answers: all ${total} questions, each with the correct answer and a step-by-step explanation. Practise free on StudentFirst.`;
}

// --------------------------------------------------------------------------- #
// subject pages
// --------------------------------------------------------------------------- #
export interface SubjectMeta {
  from: number;
  to: number;
  papers: number;
  questions: number;
  /** Human section names, in the order the source lists them. */
  sections: string[];
  /** Whether this subject has at least one PDF. */
  hasPdf: boolean;
}

const RANGE = (meta: SubjectMeta) =>
  meta.from && meta.to && meta.from !== meta.to ? ` (${meta.from}–${meta.to})` : '';

export function subjectHeading(exam: string, subjectName: string): string {
  const copy = boardCopy(exam);
  return `${copy.plain} ${subjectName} Past Questions${copy.answers ? ' and Answers' : ''}`;
}

export function subjectTitle(exam: string, subjectName: string, meta: SubjectMeta): string {
  const copy = boardCopy(exam);
  const base = `${copy.plain} ${subjectName} Past Questions${copy.answers ? ' and Answers' : ''}`;
  return `${base}${RANGE(meta)}`;
}

/** Whether the source appends " · StudentFirst" to a subject's <title>. */
export function subjectTitleSuffix(exam: string): boolean {
  return exam === 'neco' || exam === 'waec-gce';
}

export function subjectDescription(exam: string, subjectName: string, meta: SubjectMeta): string {
  const copy = boardCopy(exam);
  if (!meta.papers) {
    return `Free ${copy.plain} ${subjectName} past questions and answers by year. Practise online with worked explanations on StudentFirst.`;
  }
  const range = meta.from && meta.to && meta.from !== meta.to ? ` (${meta.from}–${meta.to})` : '';
  const pdf = copy.pdf && meta.hasPdf && exam !== 'neco' ? ' Free PDF download.' : '';
  return `Free ${copy.plain} ${subjectName} past questions and answers: ${meta.questions} questions across ${meta.papers} papers${range}.${pdf} Practise online with worked explanations on StudentFirst.`;
}

export function subjectIntro(exam: string, subjectName: string, meta: SubjectMeta): string | null {
  const copy = boardCopy(exam);
  if (!copy.intro || !meta.papers) return null;
  const range = meta.from && meta.to ? ` (${meta.from}${meta.from !== meta.to ? `–${meta.to}` : ''})` : '';
  const sections =
    meta.sections.length > 1
      ? `, covering ${meta.sections.slice(0, -1).join(', ')} and ${meta.sections.at(-1)}${
          exam === 'ijmb' ? '' : ' papers'
        }`
      : '';
  return `${meta.questions} ${copy.plain} ${subjectName} past questions and answers from ${meta.papers} paper${
    meta.papers === 1 ? '' : 's'
  }${range}${sections}. Every question has the correct answer and a step-by-step explanation. Practise free online, by year or by topic.`;
}
