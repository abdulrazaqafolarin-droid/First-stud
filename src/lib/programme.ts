/**
 * The nine programme tabs shown in the `<aside>` of every exam page.
 *
 * Transcribed from the source's `ProgrammeTabsNav` props on
 * /jamb/biology/2018/objective, /waec/mathematics/2016/objective and
 * /ijmb/accounting/2014/part_one. Only the "Novels" tab changes per board:
 * JAMB reads the English novel, every other board reads Literature.
 */

/** One tab in the programme sidebar. */
export interface ProgrammeTab {
  id: string;
  label: string;
  href: string;
  /** Icon name understood by `@components/ui/Icon.astro`. */
  icon: string;
  active?: boolean;
}

const NOVEL_SUBJECT: Record<string, string> = {
  jamb: 'english',
  waec: 'literature',
  'waec-gce': 'literature',
  neco: 'literature',
  'neco-gce': 'literature',
  jupeb: 'literature',
  ijmb: 'literature',
};

export interface ProgrammeTabOptions {
  /** Active tab id — e.g. "past-question", "syllabus", "search". */
  active?: string;
  /** Extra tabs appended after the standard set. */
  extra?: ProgrammeTab[];
}

/** Build the tab set for one exam board. */
export function programmeTabs(exam: string, options: ProgrammeTabOptions = {}): ProgrammeTab[] {
  const { active = 'past-question', extra = [] } = options;
  const novelSubject = NOVEL_SUBJECT[exam] ?? 'literature';

  const tabs: ProgrammeTab[] = [
    {
      id: 'past-question',
      label: 'Past Questions',
      href: `/${exam}`,
      icon: 'clipboard-list',
    },
    {
      id: 'simulator',
      label: 'Simulator',
      href: `/${exam}/simulator`,
      icon: 'device-desktop-analytics',
    },
    {
      id: 'syllabus',
      label: 'Syllabus',
      href: `/${exam}/syllabus`,
      icon: 'book-2',
    },
    {
      id: 'courses',
      label: 'Study Pack',
      href: `/study-packs/${exam}-2027`,
      icon: 'school',
    },
    {
      id: 'novels',
      label: 'Novels',
      href: `/${exam}/notes/${novelSubject}/novel`,
      icon: 'book',
    },
    {
      id: 'wordlab',
      label: 'WordLab',
      href: `/${exam}/wordlab`,
      icon: 'vocabulary',
    },
    {
      id: 'news',
      label: 'News',
      href: `/${exam}/news`,
      icon: 'news',
    },
    {
      id: 'questions',
      label: 'Questions',
      href: `/${exam}/questions`,
      icon: 'message-circle-question',
    },
    {
      id: 'search',
      label: 'Search',
      href: `/${exam}/search`,
      icon: 'search',
    },
  ];

  return [...tabs.map((t) => ({ ...t, active: t.id === active })), ...extra];
}

/** The programme label the source passes to `ProgrammeTabsNav`. */
export function programmeLabel(exam: string): string {
  return exam.toUpperCase().replace('-GCE', '-GCE');
}
