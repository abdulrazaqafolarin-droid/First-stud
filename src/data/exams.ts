/**
 * Exam registry — exact catalogue from studentfirst.ng
 *
 * Every subject slug, display name, and year range below was scraped from the
 * live site's `/jamb`, `/waec`, `/neco`, `/jupeb` and `/ijmb` pages.
 * Aggregate counts ("390 papers and 20,319 solved questions") are the site's
 * own published totals.
 */

export type ExamId = 'jamb' | 'waec' | 'neco' | 'jupeb' | 'ijmb';

export type Track = 'olevel' | 'alevel';

export interface Subject {
  /** URL slug under the exam, e.g. `/jamb/english` */
  slug: string;
  name: string;
  from: number;
  to: number;
  /** Number of years with at least one paper */
  years: number;
}

export interface Exam {
  id: ExamId;
  /** Path prefix, e.g. `/jamb` */
  path: string;
  name: string;
  /** Short label used in badges */
  short: string;
  tagline: string;
  description: string;
  track: Track;
  /** Logo file shipped in /public/_astro */
  logo: string;
  /** e.g. "1978-2026" */
  yearRange: string;
  stats: {
    papers: number;
    questions: number;
    subjects: number;
    from: number;
    to: number;
  };
  subjects: Subject[];
  /** Subjects offered in the 2027 Study Pack, with syllabus topic counts */
  packSubjects: { name: string; slug: string; topics: number }[];
  /** Colour token used for accents on this exam's pages */
  accent: string;
}

export const EXAMS: Record<ExamId, Exam> = {
  jamb: {
    id: 'jamb',
    path: '/jamb',
    name: 'JAMB',
    short: 'UTME',
    tagline: 'UTME past questions',
    description: 'Joint Admissions and Matriculation Board',
    track: 'olevel',
    logo: '/_astro/jamb.B_tFL83B.png',
    yearRange: '1978-2026',
    stats: { papers: 390, questions: 20319, subjects: 13, from: 1978, to: 2026 },
    accent: 'var(--na-accent, var(--primary))',
    subjects: [
      { slug: 'biology', name: 'Biology', from: 2000, to: 2026, years: 21 },
      { slug: 'chemistry', name: 'Chemistry', from: 1983, to: 2026, years: 35 },
      { slug: 'crs', name: 'Christian Religious Studies', from: 1983, to: 2024, years: 41 },
      { slug: 'commerce', name: 'Commerce', from: 1994, to: 2023, years: 28 },
      { slug: 'computer-studies', name: 'Computer Studies', from: 2022, to: 2024, years: 3 },
      { slug: 'economics', name: 'Economics', from: 1985, to: 2025, years: 36 },
      { slug: 'english', name: 'English Language', from: 1983, to: 2026, years: 43 },
      { slug: 'accounting', name: 'Financial Accounting', from: 1994, to: 2025, years: 31 },
      { slug: 'government', name: 'Government', from: 1978, to: 2025, years: 47 },
      { slug: 'irs', name: 'Islamic Religious Studies', from: 1991, to: 2025, years: 23 },
      { slug: 'literature', name: 'Literature in English', from: 2005, to: 2025, years: 19 },
      { slug: 'mathematics', name: 'Mathematics', from: 1999, to: 2025, years: 27 },
      { slug: 'physics', name: 'Physics', from: 1984, to: 2026, years: 36 },
    ],
    packSubjects: [
      { name: 'English Language', slug: 'english-language', topics: 17 },
      { name: 'Mathematics', slug: 'mathematics', topics: 23 },
      { name: 'Biology', slug: 'biology', topics: 23 },
      { name: 'Chemistry', slug: 'chemistry', topics: 22 },
      { name: 'Christian Religious Studies', slug: 'christian-religious-studies', topics: 52 },
      { name: 'Commerce', slug: 'commerce', topics: 22 },
      { name: 'Economics', slug: 'economics', topics: 23 },
      { name: 'Financial Accounting', slug: 'financial-accounting', topics: 18 },
      { name: 'Government', slug: 'government', topics: 32 },
      { name: 'Islamic Religious Studies', slug: 'islamic-religious-studies', topics: 20 },
      { name: 'Literature in English', slug: 'literature-in-english', topics: 12 },
      { name: 'Physics', slug: 'physics', topics: 42 },
    ],
  },

  waec: {
    id: 'waec',
    path: '/waec',
    name: 'WAEC / GCE',
    short: 'WASSCE',
    tagline: 'SSCE and GCE past questions',
    description: 'WAEC SSCE and private candidate (GCE) past questions',
    track: 'olevel',
    logo: '/_astro/waec.DMWGyLx8.png',
    yearRange: '1978-2026',
    stats: { papers: 621, questions: 18948, subjects: 21, from: 1988, to: 2026 },
    accent: 'var(--na-accent, var(--primary))',
    subjects: [
      { slug: 'agriculture', name: 'Agricultural Science', from: 1988, to: 2026, years: 36 },
      { slug: 'animal-husbandry', name: 'Animal Husbandry', from: 2020, to: 2022, years: 3 },
      { slug: 'biology', name: 'Biology', from: 2013, to: 2026, years: 14 },
      { slug: 'chemistry', name: 'Chemistry', from: 2013, to: 2026, years: 14 },
      { slug: 'crs', name: 'Christian Religious Studies', from: 2010, to: 2026, years: 14 },
      { slug: 'civic-education', name: 'Civic Education', from: 2020, to: 2026, years: 7 },
      { slug: 'commerce', name: 'Commerce', from: 2010, to: 2023, years: 14 },
      { slug: 'computer-studies', name: 'Computer Studies', from: 2020, to: 2025, years: 4 },
      { slug: 'dyeing-and-bleaching', name: 'Dyeing and Bleaching', from: 2025, to: 2025, years: 1 },
      { slug: 'economics', name: 'Economics', from: 2012, to: 2026, years: 15 },
      { slug: 'english', name: 'English Language', from: 1998, to: 2026, years: 29 },
      { slug: 'accounting', name: 'Financial Accounting', from: 2006, to: 2022, years: 17 },
      { slug: 'foods-and-nutrition', name: 'Foods and Nutrition', from: 2026, to: 2026, years: 1 },
      { slug: 'further-mathematics', name: 'Further Mathematics', from: 2006, to: 2026, years: 21 },
      { slug: 'government', name: 'Government', from: 2010, to: 2026, years: 17 },
      { slug: 'ict', name: 'Information and Communication Technology', from: 2026, to: 2026, years: 1 },
      { slug: 'irs', name: 'Islamic Religious Studies', from: 2020, to: 2026, years: 7 },
      { slug: 'literature', name: 'Literature in English', from: 2012, to: 2026, years: 15 },
      { slug: 'marketing', name: 'Marketing', from: 2019, to: 2023, years: 4 },
      { slug: 'mathematics', name: 'Mathematics', from: 2010, to: 2026, years: 15 },
      { slug: 'physics', name: 'Physics', from: 2010, to: 2026, years: 17 },
    ],
    packSubjects: [
      { name: 'English Language', slug: 'english-language', topics: 26 },
      { name: 'Mathematics', slug: 'mathematics', topics: 39 },
      { name: 'Biology', slug: 'biology', topics: 46 },
      { name: 'Chemistry', slug: 'chemistry', topics: 116 },
      { name: 'Christian Religious Studies', slug: 'christian-religious-studies', topics: 22 },
      { name: 'Economics', slug: 'economics', topics: 25 },
      { name: 'Financial Accounting', slug: 'financial-accounting', topics: 17 },
      { name: 'Government', slug: 'government', topics: 46 },
      { name: 'Islamic Religious Studies', slug: 'islamic-religious-studies', topics: 21 },
      { name: 'Literature in English', slug: 'literature-in-english', topics: 9 },
      { name: 'Physics', slug: 'physics', topics: 47 },
    ],
  },

  neco: {
    id: 'neco',
    path: '/neco',
    name: 'NECO / GCE',
    short: 'SSCE',
    tagline: 'SSCE and GCE past questions',
    description: 'NECO internal and external (GCE) past questions',
    track: 'olevel',
    logo: '/_astro/neco.YvtFwLAY.png',
    yearRange: '1978-2026',
    stats: { papers: 259, questions: 8880, subjects: 22, from: 2017, to: 2026 },
    accent: 'var(--na-accent, var(--primary))',
    subjects: [
      { slug: 'agriculture', name: 'Agricultural Science', from: 2017, to: 2026, years: 7 },
      { slug: 'animal-husbandry', name: 'Animal Husbandry', from: 2023, to: 2024, years: 2 },
      { slug: 'biology', name: 'Biology', from: 2017, to: 2026, years: 8 },
      { slug: 'chemistry', name: 'Chemistry', from: 2017, to: 2026, years: 9 },
      { slug: 'crs', name: 'Christian Religious Studies', from: 2021, to: 2024, years: 4 },
      { slug: 'civic-education', name: 'Civic Education', from: 2017, to: 2026, years: 9 },
      { slug: 'commerce', name: 'Commerce', from: 2020, to: 2026, years: 6 },
      { slug: 'computer-studies', name: 'Computer Studies', from: 2017, to: 2026, years: 6 },
      { slug: 'data-processing', name: 'Data Processing', from: 2024, to: 2024, years: 1 },
      { slug: 'economics', name: 'Economics', from: 2020, to: 2026, years: 7 },
      { slug: 'english', name: 'English Language', from: 2017, to: 2026, years: 9 },
      { slug: 'accounting', name: 'Financial Accounting', from: 2018, to: 2024, years: 5 },
      { slug: 'further-mathematics', name: 'Further Mathematics', from: 2019, to: 2023, years: 2 },
      { slug: 'geography', name: 'Geography', from: 2017, to: 2026, years: 4 },
      { slug: 'government', name: 'Government', from: 2021, to: 2026, years: 4 },
      { slug: 'irs', name: 'Islamic Religious Studies', from: 2020, to: 2026, years: 4 },
      { slug: 'literature', name: 'Literature in English', from: 2017, to: 2026, years: 8 },
      { slug: 'marketing', name: 'Marketing', from: 2020, to: 2026, years: 5 },
      { slug: 'mathematics', name: 'Mathematics', from: 2017, to: 2026, years: 8 },
      { slug: 'physical-education', name: 'Physical Education', from: 2023, to: 2023, years: 1 },
      { slug: 'physics', name: 'Physics', from: 2017, to: 2026, years: 9 },
      { slug: 'technical-drawing', name: 'Technical Drawing', from: 2025, to: 2025, years: 1 },
    ],
    packSubjects: [],
  },

  jupeb: {
    id: 'jupeb',
    path: '/jupeb',
    name: 'JUPEB',
    short: 'A-Level',
    tagline: 'Direct entry to 200 level',
    description: 'Joint Universities Preliminary Examinations Board',
    track: 'alevel',
    logo: '/_astro/jupeb.C3Wmjfky.png',
    yearRange: '2014-2026',
    stats: { papers: 207, questions: 5583, subjects: 10, from: 2014, to: 2026 },
    accent: 'var(--na-accent, var(--primary))',
    subjects: [
      { slug: 'biology', name: 'Biology', from: 2015, to: 2026, years: 10 },
      { slug: 'business-studies', name: 'Business Studies', from: 2015, to: 2026, years: 9 },
      { slug: 'chemistry', name: 'Chemistry', from: 2014, to: 2026, years: 13 },
      { slug: 'crs', name: 'Christian Religious Studies', from: 2015, to: 2025, years: 8 },
      { slug: 'economics', name: 'Economics', from: 2015, to: 2026, years: 9 },
      { slug: 'accounting', name: 'Financial Accounting', from: 2015, to: 2026, years: 8 },
      { slug: 'government', name: 'Government', from: 2015, to: 2026, years: 9 },
      { slug: 'literature', name: 'Literature in English', from: 2015, to: 2025, years: 7 },
      { slug: 'mathematics', name: 'Mathematics', from: 2015, to: 2026, years: 10 },
      { slug: 'physics', name: 'Physics', from: 2014, to: 2026, years: 13 },
    ],
    packSubjects: [],
  },

  ijmb: {
    id: 'ijmb',
    path: '/ijmb',
    name: 'IJMB',
    short: 'A-Level',
    tagline: 'Direct entry to 200 level',
    description: 'Interim Joint Matriculation Board',
    track: 'alevel',
    logo: '/_astro/ijmb.QaDkYjYS.png',
    yearRange: '2010-2026',
    stats: { papers: 336, questions: 3272, subjects: 11, from: 2007, to: 2026 },
    accent: 'var(--na-accent, var(--primary))',
    subjects: [
      { slug: 'biology', name: 'Biology', from: 2010, to: 2026, years: 17 },
      { slug: 'business-studies', name: 'Business Studies', from: 2010, to: 2026, years: 14 },
      { slug: 'chemistry', name: 'Chemistry', from: 2014, to: 2026, years: 13 },
      { slug: 'crs', name: 'Christian Religious Studies', from: 2007, to: 2025, years: 18 },
      { slug: 'economics', name: 'Economics', from: 2010, to: 2026, years: 14 },
      { slug: 'accounting', name: 'Financial Accounting', from: 2014, to: 2026, years: 11 },
      { slug: 'government', name: 'Government', from: 2010, to: 2026, years: 14 },
      { slug: 'irs', name: 'Islamic Religious Studies', from: 2025, to: 2026, years: 2 },
      { slug: 'literature', name: 'Literature in English', from: 2025, to: 2025, years: 1 },
      { slug: 'mathematics', name: 'Mathematics', from: 2014, to: 2026, years: 13 },
      { slug: 'physics', name: 'Physics', from: 2010, to: 2026, years: 15 },
    ],
    packSubjects: [],
  },
};

export const EXAM_LIST: Exam[] = [
  EXAMS.jamb,
  EXAMS.waec,
  EXAMS.neco,
  EXAMS.jupeb,
  EXAMS.ijmb,
];

export const OLEVEL_EXAMS = EXAM_LIST.filter((e) => e.track === 'olevel');
export const ALEVEL_EXAMS = EXAM_LIST.filter((e) => e.track === 'alevel');

/** Grand totals across every exam (sum of the site's published counts). */
export const TOTALS = EXAM_LIST.reduce(
  (acc, e) => ({
    papers: acc.papers + e.stats.papers,
    questions: acc.questions + e.stats.questions,
    subjects: acc.subjects + e.stats.subjects,
  }),
  { papers: 0, questions: 0, subjects: 0 },
);

export function getExam(id: string): Exam | undefined {
  return (EXAMS as Record<string, Exam>)[id];
}

export function getSubject(examId: string, slug: string): Subject | undefined {
  return getExam(examId)?.subjects.find((s) => s.slug === slug);
}
