/**
 * Exam catalogue.
 *
 * A single source of truth for the seven board surfaces (`/jamb`, `/waec`,
 * `/neco`, `/jupeb`, `/ijmb`, plus the WAEC/NECO GCE variants). Everything here
 * is derived from generated data — the sitemap paper index, the question-bank
 * manifest and the programme registry — so the numbers on the site always
 * match the content that actually exists.
 */
import fs from 'node:fs';
import path from 'node:path';
import { PAPERS } from '@data/generated/papers';
import { EXAMS, type ExamId } from '@data/exams';
import { SUBJECTS, PROGRAMMES } from '@data/registry';

const BANK_DIR = path.join(process.cwd(), 'src', 'data', 'bank');
const TOPIC_DIR = path.join(process.cwd(), 'src', 'data', 'topics');

export interface BoardMeta {
  id: string;
  /** Full name, e.g. "JAMB". */
  label: string;
  /** One-line description used under the h1. */
  tagline: string;
  /** Longer paragraph used in the "About" block. */
  about: string;
  track: 'olevel' | 'alevel';
  logo: string | null;
  yearRange: string;
}

/** The seven boards with a past-question archive. Order matches the nav. */
export const BOARDS: BoardMeta[] = [
  {
    id: 'jamb',
    label: 'JAMB',
    tagline: 'Past questions, CBT simulator, syllabus, study notes, and school news.',
    about:
      "The UTME is JAMB's computer-based entrance exam for universities, polytechnics and colleges of education. You sit Use of English plus three subjects for your course: 180 questions in two hours, each subject scored out of 100 for a total of 400.\n\nJAMB returns to the same topics and question styles year after year, so past questions are the most direct way to prepare. Practise by subject first, then sit timed mixed papers in the CBT simulator to build speed.",
    track: 'olevel',
    logo: '/_astro/jamb.B_tFL83B.png',
    yearRange: '1978-2026',
  },
  {
    id: 'waec',
    label: 'WAEC',
    tagline: 'WASSCE past questions and answers, with worked solutions.',
    about:
      'The WASSCE is the West African Senior School Certificate Examination, sat by school candidates in May/June and private candidates in the November/December GCE series. Papers are a mix of objective, theory, practical, essay and oral sections depending on the subject.',
    track: 'olevel',
    logo: '/_astro/waec.DMWGyLx8.png',
    yearRange: '1978-2026',
  },
  {
    id: 'neco',
    label: 'NECO',
    tagline: 'SSCE past questions and answers, with worked solutions.',
    about:
      'The NECO SSCE is the National Examinations Council senior school certificate, sat internally in June/July and externally in November/December. It shares a syllabus with WAEC, so the same topics recur across both boards.',
    track: 'olevel',
    logo: '/_astro/neco.YvtFwLAY.png',
    yearRange: '1978-2026',
  },
  {
    id: 'jupeb',
    label: 'JUPEB',
    tagline: 'Foundation programme past questions for direct entry.',
    about:
      'JUPEB is a one-year Advanced Level foundation programme that leads to Direct Entry admission into 200 level. Papers are split into two or three parts per subject, with objective and essay sections.',
    track: 'alevel',
    logo: '/_astro/jupeb.QaDkYjYS.png',
    yearRange: '2014-2026',
  },
  {
    id: 'ijmb',
    label: 'IJMB',
    tagline: 'A-Level programme past questions for direct entry.',
    about:
      'IJMB is a one-year Advanced Level programme moderated by Ahmadu Bello University and accepted for Direct Entry into 200 level. Each subject is examined in three papers across the syllabus.',
    track: 'alevel',
    logo: '/_astro/ijmb.QaDkYjYS.png',
    yearRange: '2010-2026',
  },
  {
    id: 'waec-gce',
    label: 'WAEC GCE',
    tagline: 'Private candidate past questions for the November/December series.',
    about:
      'The WAEC GCE is the private-candidate WASSCE, written in November/December. The paper structure mirrors the school series, and the archive here collects the GCE-specific sittings.',
    track: 'olevel',
    logo: '/_astro/waec.DMWGyLx8.png',
    yearRange: '2024-2025',
  },
  {
    id: 'neco-gce',
    label: 'NECO GCE',
    tagline: 'External candidate past questions for the November/December series.',
    about:
      'The NECO GCE is the external SSCE series written in November/December. The archive here collects the GCE-specific sittings.',
    track: 'olevel',
    logo: '/_astro/neco.YvtFwLAY.png',
    yearRange: '2024-2025',
  },
];

const BOARD_BY_ID = new Map(BOARDS.map((b) => [b.id, b]));

/** Board metadata, with a safe fallback for unknown slugs. */
export function board(exam: string): BoardMeta {
  return (
    BOARD_BY_ID.get(exam) ?? {
      id: exam,
      label: exam.toUpperCase(),
      tagline: 'Past questions and answers.',
      about: '',
      track: 'olevel',
      logo: null,
      yearRange: '',
    }
  );
}

/** Display name for a subject slug, preferring the board's own catalogue. */
export function subjectName(exam: string, slug: string): string {
  const examEntry = EXAMS[exam as ExamId];
  const fromExam = examEntry?.subjects.find((s) => s.slug === slug)?.name;
  if (fromExam) return fromExam;
  const fromRegistry = SUBJECTS.find((s) => s.slug === slug)?.name;
  if (fromRegistry) return fromRegistry;
  return slug.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
}

export interface SubjectEntry {
  slug: string;
  name: string;
  from: number;
  to: number;
  years: number;
  papers: number;
}

/** Every subject with a paper archive on this board, alphabetical. */
export function subjectEntries(exam: string): SubjectEntry[] {
  const subjects = PAPERS[exam] ?? {};
  return Object.entries(subjects)
    .map(([slug, years]) => {
      const ys = Object.keys(years).map(Number).filter(Number.isFinite);
      const papers = Object.values(years).reduce((n, sections) => n + sections.length, 0);
      return {
        slug,
        name: subjectName(exam, slug),
        from: ys.length ? Math.min(...ys) : 0,
        to: ys.length ? Math.max(...ys) : 0,
        years: ys.length,
        papers,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

export interface BoardStats {
  papers: number;
  questions: number;
  subjects: number;
  from: number;
  to: number;
}

interface Manifest {
  exams: { id: string; routes: number; questions: number }[];
}

let manifestCache: Manifest | null = null;

function manifest(): Manifest {
  if (manifestCache) return manifestCache;
  const file = path.join(BANK_DIR, '_manifest.json');
  manifestCache = fs.existsSync(file)
    ? (JSON.parse(fs.readFileSync(file, 'utf8')) as Manifest)
    : { exams: [] };
  return manifestCache;
}

/** Published totals for a board: papers, questions, subjects and year span. */
export function boardStats(exam: string): BoardStats {
  const subjects = subjectEntries(exam);
  const papers = subjects.reduce((n, s) => n + s.papers, 0);
  const questions = manifest().exams.find((e) => e.id === exam)?.questions ?? 0;
  const from = subjects.length ? Math.min(...subjects.map((s) => s.from)) : 0;
  const to = subjects.length ? Math.max(...subjects.map((s) => s.to)) : 0;
  return { papers, questions, subjects: subjects.length, from, to };
}

/** The programme registry label, e.g. "WAEC / GCE". */
export function programmeLabelFor(exam: string): string {
  const code = {
    jamb: 'JAMB',
    waec: 'WAEC-SSCE',
    'waec-gce': 'WAEC-GCE',
    neco: 'NECO-INT',
    'neco-gce': 'NECO-EXT',
    jupeb: 'JUPEB',
    ijmb: 'IJMB',
  }[exam];
  return PROGRAMMES.find((p) => p.code === code)?.shortName ?? board(exam).label;
}

/** Every year with at least one paper, newest first. */
export function yearsDesc(exam: string, subject: string): string[] {
  return Object.keys(PAPERS[exam]?.[subject] ?? {}).sort((a, b) => Number(b) - Number(a));
}

// --------------------------------------------------------------------------- #
// topics
// --------------------------------------------------------------------------- #
export interface TopicEntry {
  slug: string;
  /** Display title with the "Subject: " prefix removed, e.g. "Nutrition". */
  title: string;
  /** Exact heading from the source, e.g. "Biology: Nutrition". */
  heading: string;
  questions: number;
  from: number;
  to: number;
  /** True when the source has long-form notes for this topic. */
  notes: boolean;
}

const topicCache = new Map<string, TopicEntry[]>();

function readTopicEntries(exam: string, subject: string): TopicEntry[] {
  const dir = path.join(TOPIC_DIR, exam, subject);
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.json'))
    .map((file) => {
      const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8')) as {
        slug: string;
        h1?: string;
        questions?: number;
        years?: number[];
        content?: string;
      };
      const heading = data.h1 ?? data.slug.replace(/-/g, ' ');
      const title = heading.replace(/^[^:]+:\s*/, '') || heading;
      const years = Array.isArray(data.years) ? data.years : [];
      return {
        slug: data.slug,
        title,
        heading,
        questions: data.questions ?? 0,
        from: years[0] ?? 0,
        to: years[1] ?? years[0] ?? 0,
        notes: Boolean(data.content && data.content.length > 500),
      };
    })
    .filter((topic) => topic.questions > 0)
    .sort((a, b) => b.questions - a.questions || a.title.localeCompare(b.title));
}

/** Topics for one subject, ordered by how often they appear in past papers. */
export function topicEntries(exam: string, subject: string): TopicEntry[] {
  const key = `${exam}/${subject}`;
  const cached = topicCache.get(key);
  if (cached) return cached;
  const entries = readTopicEntries(exam, subject);
  topicCache.set(key, entries);
  return entries;
}

/** The six most-repeated topics shown on subject and paper pages. */
export function mostExaminedTopics(exam: string, subject: string, limit = 6): TopicEntry[] {
  return topicEntries(exam, subject).slice(0, limit);
}

/** Whether a subject has any long-form topic notes at all. */
export function hasTopicNotes(exam: string, subject: string): boolean {
  return topicEntries(exam, subject).some((topic) => topic.notes);
}
