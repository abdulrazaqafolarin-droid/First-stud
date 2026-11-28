/**
 * Programme / subject registries and display-label rules.
 *
 * Extracted verbatim from the source site's own modules:
 *
 *   research/js/programmes.js  → programme codes, families, hrefs
 *   research/js/subjects.js    → subject codes, names, slugs, groups, aliases
 *   research/js/form.js        → short-name map + label formatters
 *   research/js/question-meta.js → chip visibility rules
 *
 * Keeping these here means every chip, badge and select on the clone is
 * labelled exactly the way the original labels it.
 *
 * @module data/registry
 */

/* ------------------------------------------------------------------ types */

export type ProgrammeFamily = 'olevel' | 'alevel' | 'entrance';

export interface Programme {
  code: string;
  name: string;
  shortName: string;
  family: ProgrammeFamily;
  href: string;
}

export interface Subject {
  code: string;
  name: string;
  slug: string;
}

export interface SubjectGroup {
  code: 'SCI' | 'SS' | 'ART';
  name: string;
  slug: string;
  sortOrder: number;
}

/* ------------------------------------------------------------- programmes */

/** Every programme the source site knows about, in display order. */
export const PROGRAMMES: Programme[] = [
  { code: 'JAMB', name: 'JAMB UTME', shortName: 'JAMB', family: 'entrance', href: '/jamb' },
  { code: 'WAEC-SSCE', name: 'WAEC SSCE', shortName: 'WAEC / GCE', family: 'olevel', href: '/waec' },
  { code: 'WAEC-GCE', name: 'WAEC GCE', shortName: 'WAEC GCE', family: 'olevel', href: '/waec-gce' },
  { code: 'NECO-INT', name: 'NECO Internal', shortName: 'NECO / GCE', family: 'olevel', href: '/neco' },
  { code: 'NECO-EXT', name: 'NECO GCE', shortName: 'NECO GCE', family: 'olevel', href: '/neco-gce' },
  {
    code: 'CAMBRIDGE-IGCSE',
    name: 'Cambridge IGCSE',
    shortName: 'IGCSE',
    family: 'olevel',
    href: '/cambridge',
  },
  { code: 'NABTEB', name: 'NABTEB', shortName: 'NABTEB', family: 'olevel', href: '/nabteb' },
  { code: 'JUPEB', name: 'JUPEB', shortName: 'JUPEB', family: 'alevel', href: '/jupeb' },
  { code: 'IJMB', name: 'IJMB', shortName: 'IJMB', family: 'alevel', href: '/ijmb' },
  {
    code: 'CAMBRIDGE-ALEVEL',
    name: 'Cambridge A-Level',
    shortName: 'CIE A-Level',
    family: 'alevel',
    href: '/cambridge-alevel',
  },
];

const PROGRAMME_BY_CODE = new Map(PROGRAMMES.map((p) => [p.code, p]));

/** Route slug → programme code, exactly as the source maps them. */
export const EXAM_TO_PROGRAMME: Record<string, string> = {
  jamb: 'JAMB',
  waec: 'WAEC-SSCE',
  'waec-gce': 'WAEC-GCE',
  neco: 'NECO-INT',
  'neco-gce': 'NECO-EXT',
  jupeb: 'JUPEB',
  ijmb: 'IJMB',
};

/** Look up a programme, falling back to the exam slug's own code. */
export function programme(code: string): Programme | undefined {
  return PROGRAMME_BY_CODE.get(code);
}

/** Resolve a route slug (e.g. "waec-gce") to its programme. */
export function programmeForExam(exam: string): Programme | undefined {
  const code = EXAM_TO_PROGRAMME[exam];
  return code ? PROGRAMME_BY_CODE.get(code) : undefined;
}

/** Is this programme on the O-Level / entrance (secondary-entry) track? */
export function isOlevelOrEntrance(programmeCode: string): boolean {
  const p = PROGRAMME_BY_CODE.get(programmeCode);
  return p?.family === 'olevel' || p?.family === 'entrance';
}

/* --------------------------------------------------------------- subjects */

/** Canonical subject registry (code → name → route slug). */
export const SUBJECTS: Subject[] = [
  { code: 'ENG', name: 'English Language', slug: 'english' },
  { code: 'MAT', name: 'Mathematics', slug: 'mathematics' },
  { code: 'FMT', name: 'Further Mathematics', slug: 'further-mathematics' },
  { code: 'PHY', name: 'Physics', slug: 'physics' },
  { code: 'CHM', name: 'Chemistry', slug: 'chemistry' },
  { code: 'BIO', name: 'Biology', slug: 'biology' },
  { code: 'AGR', name: 'Agricultural Science', slug: 'agriculture' },
  { code: 'ECO', name: 'Economics', slug: 'economics' },
  { code: 'GOV', name: 'Government', slug: 'government' },
  { code: 'GEO', name: 'Geography', slug: 'geography' },
  { code: 'LIT', name: 'Literature in English', slug: 'literature' },
  { code: 'CRS', name: 'Christian Religious Studies', slug: 'crs' },
  { code: 'IRS', name: 'Islamic Religious Studies', slug: 'irs' },
  { code: 'ACC', name: 'Financial Accounting', slug: 'accounting' },
  { code: 'BUS', name: 'Business Studies', slug: 'business-studies' },
  { code: 'COM', name: 'Commerce', slug: 'commerce' },
  { code: 'CSC', name: 'Computer Studies', slug: 'computer-studies' },
  { code: 'CIV', name: 'Civic Education', slug: 'civic-education' },
  { code: 'DAT', name: 'Data Processing', slug: 'data-processing' },
  { code: 'FRE', name: 'French', slug: 'french' },
  { code: 'HAU', name: 'Hausa', slug: 'hausa' },
  { code: 'IGB', name: 'Igbo', slug: 'igbo' },
  { code: 'YOR', name: 'Yoruba', slug: 'yoruba' },
  { code: 'HIS', name: 'History', slug: 'history' },
  { code: 'ART', name: 'Visual Art', slug: 'visual-art' },
  { code: 'MUS', name: 'Music', slug: 'music' },
  { code: 'PHE', name: 'Physical Education', slug: 'physical-education' },
  { code: 'HEC', name: 'Home Economics', slug: 'home-economics' },
  { code: 'TDW', name: 'Technical Drawing', slug: 'technical-drawing' },
  { code: 'MKT', name: 'Marketing', slug: 'marketing' },
  { code: 'TOU', name: 'Tourism', slug: 'tourism' },
  { code: 'BKK', name: 'Book Keeping', slug: 'book-keeping' },
  { code: 'CAT', name: 'Catering Craft Practice', slug: 'catering' },
  { code: 'WDW', name: 'Woodwork', slug: 'woodwork' },
  { code: 'FNT', name: 'Foods and Nutrition', slug: 'foods-and-nutrition' },
  { code: 'ICT', name: 'Information and Communication Technology', slug: 'ict' },
  { code: 'OFP', name: 'Office Practice', slug: 'office-practice' },
  { code: 'ANH', name: 'Animal Husbandry', slug: 'animal-husbandry' },
  { code: 'HOM', name: 'Home Management', slug: 'home-management' },
  { code: 'DYB', name: 'Dyeing and Bleaching', slug: 'dyeing-and-bleaching' },
];

/** Subject → syllabus group, for the "Sciences / Social Sciences / Arts" tabs. */
export const SUBJECT_GROUPS: SubjectGroup[] = [
  { code: 'SCI', name: 'Sciences', slug: 'sciences', sortOrder: 1 },
  { code: 'SS', name: 'Social Sciences', slug: 'social-sciences', sortOrder: 2 },
  { code: 'ART', name: 'Arts & Humanities', slug: 'arts', sortOrder: 3 },
];

const SUBJECT_GROUP_OF: Record<string, SubjectGroup['code']> = {
  PHY: 'SCI', CHM: 'SCI', BIO: 'SCI', MAT: 'SCI', FMT: 'SCI', AGR: 'SCI', GEO: 'SCI',
  CSC: 'SCI', DAT: 'SCI', ICT: 'SCI', ANH: 'SCI', WDW: 'SCI', CAT: 'SCI', FNT: 'SCI',
  HOM: 'SCI', DYB: 'SCI',
  ECO: 'SS', GOV: 'SS', ACC: 'SS', BUS: 'SS', COM: 'SS', MKT: 'SS', TOU: 'SS',
  CIV: 'SS', BKK: 'SS', OFP: 'SS',
  ENG: 'ART', LIT: 'ART', CRS: 'ART', IRS: 'ART', FRE: 'ART', HAU: 'ART', IGB: 'ART',
  YOR: 'ART', HIS: 'ART', ART: 'ART', MUS: 'ART',
};

/** Alternate codes the source accepts when parsing a subject reference. */
const SUBJECT_ALIASES: Record<string, string> = {
  ECN: 'ECO',
  GRY: 'GEO',
  ISS: 'IRS',
  ISL: 'IRS',
  IGBO: 'IGB',
  VSA: 'ART',
  HST: 'HIS',
};

const SUBJECT_BY_CODE = new Map(SUBJECTS.map((s) => [s.code, s]));
const SUBJECT_BY_SLUG = new Map(SUBJECTS.map((s) => [s.slug, s]));

/**
 * Normalise anything subject-shaped (slug, code, alias, name) to a code.
 * Mirrors the source: slugs win, then aliases, then a literal code.
 * @throws when the value matches nothing known
 */
export function subjectCode(value: string): string {
  const trimmed = value.trim();
  const bySlug = SUBJECT_BY_SLUG.get(trimmed.toLowerCase());
  if (bySlug) return bySlug.code;

  const upper = trimmed.toUpperCase();
  const resolved = SUBJECT_ALIASES[upper] ?? upper;
  if (!SUBJECT_BY_CODE.has(resolved)) {
    throw new Error(`Unknown subject: ${value}`);
  }
  return resolved;
}

/** Subject record for a slug, code or alias — or undefined. */
export function findSubject(value: string): Subject | undefined {
  try {
    return SUBJECT_BY_CODE.get(subjectCode(value));
  } catch {
    return undefined;
  }
}

/** Syllabus group a subject belongs to. */
export function groupOf(code: string): SubjectGroup['code'] | undefined {
  return SUBJECT_GROUP_OF[code];
}

/* ------------------------------------------------------- display labels */

/**
 * Short subject label used by the orange chip on question cards.
 *
 * Only O-Level / entrance programmes get an abbreviation; A-Level papers show
 * the full `subjectName` (so JUPEB reads "Financial Accounting", not "ACC").
 */
export const SUBJECT_SHORT: Record<string, string> = {
  ACC: 'Accounts',
  AGR: 'Agric',
  ANH: 'Animal Husb.',
  ART: 'Fine Art',
  BKK: 'Book Keeping',
  BIO: 'Biology',
  BUS: 'Bus Stds',
  CAT: 'Catering',
  CHM: 'Chemistry',
  CIV: 'Civic Edu.',
  COM: 'Commerce',
  CRS: 'CRS',
  CSC: 'Comp Studies',
  DAT: 'Data Processing',
  DYB: 'Dyeing & Bleaching',
  ECO: 'Economics',
  ENG: 'English',
  FMT: 'Further Maths',
  FNT: 'Food & Nutrition',
  FRE: 'French',
  GEO: 'Geography',
  GOV: 'Government',
  HAU: 'Hausa',
  HEC: 'Home Economics',
  HIS: 'History',
  HOM: 'Home Mgmt',
  ICT: 'ICT',
  IGB: 'Igbo',
  IRS: 'IRS',
  LIT: 'Literature',
  MAT: 'Mathematics',
  MKT: 'Marketing',
  MUS: 'Music',
  OFP: 'Office Practice',
  PHE: 'PHE',
  PHY: 'Physics',
  TDW: 'Tech Drawing',
  TOU: 'Tourism',
  WDW: 'Woodwork',
  YOR: 'Yoruba',
};

/** Paper-code → human label, exactly as the source's `d` map. */
export const PAPER_CODE_LABELS: Record<string, string> = {
  obj: 'Objective',
  objective: 'Objective',
  theory: 'Theory',
  practical: 'Practical',
  essay: 'Essay',
  oral: 'Oral',
  '1': 'Paper I',
  '2': 'Paper II',
  '3': 'Paper III',
  part_one: 'Paper One',
  part_two: 'Paper Two',
  part_three: 'Paper Three',
};

/**
 * Human label for a paper code, with optional sitting suffix
 * (e.g. `part_three` + `b` → "Paper 3B", `theory` + `x` → "Theory · x").
 */
export function paperCodeLabel(paperCode: string, sitting = ''): string {
  const sit = sitting.trim().toLowerCase();
  if (sit && /^[a-c]$/.test(sit) && (paperCode === 'part_three' || paperCode === '3')) {
    return `Paper 3${sit.toUpperCase()}`;
  }
  const base =
    PAPER_CODE_LABELS[paperCode] ??
    paperCode.replace(/[_-]+/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());

  if (!sit) return base;
  return /^[a-c]$/.test(sit) ? `${base} ${sit.toUpperCase()}` : `${base} · ${sit}`;
}

/** Section chip text — "main" is the source's internal default and shows nothing. */
export function sectionLabel(sectionCode?: string | null): string | null {
  const t = sectionCode?.trim();
  if (!t || t.toLowerCase() === 'main') return null;
  return t;
}

/**
 * The orange subject chip on a question card.
 *
 * @param programmeCode e.g. "WAEC-SSCE"
 * @param code e.g. "ENG"
 * @param name e.g. "English Language"
 */
export function subjectChip(programmeCode: string, code: string, name?: string | null): string {
  if (!programmeCode || !isOlevelOrEntrance(programmeCode)) {
    return name?.trim() || code;
  }
  try {
    const normalised = subjectCode(code);
    return SUBJECT_SHORT[normalised] ?? normalised;
  } catch {
    return name?.trim() || code.toUpperCase();
  }
}

/**
 * Chip visibility, transcribed from question-meta.js:
 *
 *  - the blue paper-code chip never shows on JAMB papers
 *  - the green section chip only shows on A-Level papers that carry a section code
 *  - on IJMB/JUPEB the blue chip is always visible; elsewhere it waits for `lg`
 */
export function chipVisibility(programmeCode: string, sectionCode?: string | null) {
  const family = PROGRAMME_BY_CODE.get(programmeCode)?.family;
  return {
    showPaperCode: programmeCode.toUpperCase() !== 'JAMB',
    paperCodeAlwaysVisible: programmeCode === 'IJMB' || programmeCode === 'JUPEB',
    showSection: family === 'alevel' && Boolean(sectionLabel(sectionCode)),
    sectionAlwaysVisible: programmeCode === 'IJMB',
  };
}
