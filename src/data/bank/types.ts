/**
 * Question bank types.
 *
 * These describe the AUTO-GENERATED JSON in this folder, which is produced from
 * the scraped paper pages by `scripts/build-questions.mjs` and read at build
 * time by `src/lib/papers.ts`.
 *
 * Field naming is deliberately terse: the bank holds 57k+ questions, so every
 * key is one or two characters. Each meaning is documented here and in
 * README.md.
 *
 * @module data/bank/types
 */

/**
 * Sentinel characters used to mark LaTeX runs inside the HTML fields below.
 *
 * They are C0 control characters (SOH / STX / ETX) precisely because real
 * content never contains them — unlike `$`, which appears in prose as currency
 * ("$30,000").
 *
 *   MATH_OPEN  + <latex> + MATH_CLOSE                  → inline maths
 *   MATH_OPEN  + MATH_DISPLAY + <latex> + MATH_CLOSE   → display/block maths
 *
 * Renderers split on these and hand the enclosed LaTeX to KaTeX.
 */
export const MATH_OPEN = '\u0001';
export const MATH_CLOSE = '\u0002';
export const MATH_DISPLAY = '\u0003';

/** One multiple-choice option. */
export interface Choice {
  /** Option letter — "A", "B", "C", "D", "E" ... */
  l: string;
  /** HTML for the option body, with maths runs sentinel-wrapped. */
  h: string;
}

/** Where an item came from on the source page. */
export type QuestionSource = 'preview' | 'locked' | 'locked-outline';

/** A single past question. */
export interface Question {
  /** Display number within the paper (1-based). */
  n: number;
  /** Source section code, e.g. "001" — matches `sections[].code`. */
  sc: string | null;
  /** `mcq` for objective items, `theory`/`essay` for free-response. */
  rt: string;
  /** Stem HTML (paragraphs, tables, images, maths runs). */
  h: string;
  /** Options — empty for free-response questions. */
  ch: Choice[];
  /** Shared stimulus shown above a group of items (passage / diagram). */
  ss: string;
  /** Per-item stem that follows the shared stimulus. */
  is: string;
  /** Human-readable topic names, e.g. ["Trigonometry"]. */
  tp: string[];
  /** Topic slugs, e.g. ["trigonometry"]. */
  tc: string[];
  /** Groups items that share a stimulus within the same paper. */
  pg: string | null;
  /** Where the item came from on the source page. */
  src: QuestionSource;
}

/** A paper's section header (e.g. "Number and Numeration"). */
export interface PaperSection {
  code: string;
  title: string | null;
  sortOrder: number;
}

/** All questions for one `/{exam}/{subject}/{year}/{section}` route. */
export interface PaperQuestions {
  /** Canonical route, also the lookup key. */
  route: string;
  /** Board slug: jamb | waec | waec-gce | neco | neco-gce | jupeb | ijmb. */
  exam: string;
  /** Subject slug, e.g. "mathematics". */
  subject: string;
  year: number;
  /** Section slug, e.g. "objective" | "theory" | "part_one". */
  section: string;
  /** Programme label from the source, e.g. "JAMB", "NECO-INT". */
  program: string;
  /** Official subject code, e.g. "MAT". */
  subjectCode: string;
  /** Display subject name, e.g. "Mathematics". */
  subjectName: string;
  /** Paper code from the source, e.g. "objective". */
  paperCode: string;
  /** `past` for real sittings. */
  kind: string;
  /** Exam duration in minutes, when published. */
  durationMinutes: number | null;
  /** Free-text instructions shown above the paper. */
  instructions: string;
  /** Source access level: `preview` when the paper is sampleable. */
  access: string;
  /** Questions the source site reports for the full paper. */
  totalQuestionCount: number;
  /** Of those, how many the source site locks behind a purchase. */
  lockedQuestionCount: number;
  sections: PaperSection[];
  questions: Question[];
}

/** Route → questions. One record per exam board. */
export type PaperQuestionMap = Record<string, PaperQuestions>;

/** Aggregate statistics for the whole bank (written to `_bank-stats.json`). */
export interface BankStats {
  routes: number;
  questions: number;
  choices: number;
  withImages: number;
  emptyStems: number;
  byExam: Record<string, { routes: number; questions: number }>;
  generatedAt: string;
}

/** One entry in `_manifest.json`. */
export interface BankManifest {
  exams: { id: string; routes: number; questions: number }[];
  stats: BankStats;
}
