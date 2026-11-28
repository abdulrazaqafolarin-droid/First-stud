/** Site-wide configuration: navigation, footer, social links, SEO defaults. */

export const SITE = {
  name: 'StudentFirst',
  tagline: 'Past questions, prep & school news',
  description:
    'StudentFirst helps Nigerian students prepare for JAMB, WAEC, NECO, JUPEB and IJMB with past questions, notes, and exam practice online and offline.',
  url: 'https://studentfirst.ng',
  ogImage: 'https://studentfirst.ng/og.png',
  locale: 'en_US',
  alternateLocale: 'en_NG',
  copyright: '© 2026 StudentFirst. All rights reserved.',
  email: 'studentfirstng@gmail.com',
  whatsapp: 'https://wa.me/2348105472896',
  whatsappChannel:
    'https://whatsapp.com/channel/0029VbDCowB6mYPDvvrJxI0Q',
  heroTitle: 'Past questions and prep with news for every Nigerian exam track.',
  heroTagline: 'No student will be left behind!',
  welcomeTitle: 'Welcome to StudentFirst',
  welcomeCopy: 'Building the future of exam prep in Nigeria.',
} as const;

export interface NavChild {
  href: string;
  title: string;
  copy?: string;
  icon?: string;
}

export interface NavItem {
  href?: string;
  label: string;
  copy?: string;
  badge?: string;
  children?: NavChild[];
  /** Which tracks show this item: all | alevel | olevel */
  modes?: 'all' | 'alevel' | 'olevel';
  /** Grouped dropdown label shown above the children */
  groupLabel?: string;
  groupCopy?: string;
}

export const NAV: NavItem[] = [
  { href: '/', label: 'Home' },
  {
    label: 'A-Level',
    copy: 'Direct entry programmes for university.',
    modes: 'alevel',
    groupLabel: 'A-Level',
    groupCopy: 'Direct entry programmes for university.',
    children: [
      {
        href: '/jupeb',
        title: 'JUPEB',
        copy: 'Direct entry to 200 level',
        icon: '/_astro/jupeb.C3Wmjfky.png',
      },
      {
        href: '/ijmb',
        title: 'IJMB',
        copy: 'Direct entry to 200 level',
        icon: '/_astro/ijmb.QaDkYjYS.png',
      },
    ],
  },
  {
    label: 'O-Level',
    copy: 'Past questions, practice and preparation.',
    modes: 'olevel',
    groupLabel: 'O-Level',
    groupCopy: 'Past questions, practice and preparation.',
    children: [
      {
        href: '/waec',
        title: 'WAEC / GCE',
        copy: 'SSCE and GCE past questions',
        icon: '/_astro/waec.DMWGyLx8.png',
      },
      {
        href: '/neco',
        title: 'NECO / GCE',
        copy: 'SSCE and GCE past questions',
        icon: '/_astro/neco.YvtFwLAY.png',
      },
      {
        href: '/jamb',
        title: 'JAMB',
        copy: 'UTME past questions',
        icon: '/_astro/jamb.B_tFL83B.png',
      },
      { href: '/cbt', title: 'CBT', copy: 'Timed practice, all boards' },
    ],
  },
  {
    label: 'Study Packs',
    badge: 'New',
    copy: 'Everything for your exam, or your teacher’s class.',
    modes: 'all',
    groupLabel: 'Study Packs',
    groupCopy: 'Everything for your exam, or your teacher’s class.',
    children: [
      {
        href: '/study-packs',
        title: 'Study Packs',
        copy: 'Every exam’s Study Pack, with a study group',
      },
      {
        href: '/join',
        title: 'Join your teacher’s class',
        copy: 'Type the class code your teacher gave you',
      },
      {
        href: '/teachers',
        title: 'For teachers',
        copy: 'Set tests and see who needs help',
      },
    ],
  },
  { href: '/news', label: 'News' },
  { href: '/questions', label: 'Questions' },
];

export const DASHBOARD_NAV: { href: string; label: string; icon: string }[] = [
  { href: '/dashboard', label: 'Profile', icon: 'user' },
  { href: '/dashboard/plan', label: 'My subjects', icon: 'book' },
  { href: '/dashboard/bookmarks', label: 'Bookmarks', icon: 'bookmark' },
  { href: '/dashboard/attempts', label: 'Exam attempts', icon: 'clock' },
  { href: '/dashboard/performance', label: 'Performance', icon: 'chart' },
  { href: '/dashboard/reports', label: 'My reports', icon: 'file' },
  { href: '/dashboard/orders', label: 'Orders', icon: 'receipt' },
  { href: '/dashboard/settings', label: 'Settings', icon: 'cog' },
];

export const FOOTER = [
  {
    title: 'Exams',
    groups: [
      {
        label: 'O level',
        links: [
          { href: '/waec', label: 'WAEC / GCE' },
          { href: '/neco', label: 'NECO / GCE' },
          { href: '/jamb', label: 'JAMB' },
        ],
      },
      {
        label: 'A level',
        links: [
          { href: '/jupeb', label: 'JUPEB' },
          { href: '/ijmb', label: 'IJMB' },
        ],
      },
    ],
  },
  {
    title: 'Explore',
    groups: [
      {
        label: '',
        links: [
          { href: '/courses', label: 'Subjects' },
          { href: '/shop', label: 'Shop' },
          { href: '/wordlab', label: 'WordLab' },
          { href: '/agents', label: 'Agents' },
          { href: '/news', label: 'News' },
          { href: '/questions', label: 'Questions' },
          { href: '/scoreboard', label: 'Scoreboard' },
          { href: '/faq', label: 'FAQ' },
        ],
      },
    ],
  },
  {
    title: 'Support',
    groups: [
      {
        label: '',
        links: [
          { href: 'mailto:studentfirstng@gmail.com', label: 'Email' },
          { href: 'https://wa.me/2348105472896', label: 'WhatsApp chat' },
          { href: '/help', label: 'Help centre' },
          { href: '/faq', label: 'FAQ' },
        ],
      },
    ],
  },
  {
    title: 'Legal',
    groups: [
      {
        label: '',
        links: [
          { href: '/privacy', label: 'Privacy Policy' },
          { href: '/terms', label: 'Terms of Use' },
          { href: '/cookie-policy', label: 'Cookie Policy' },
          { href: '/refund-policy', label: 'Refund Policy' },
          { href: '/disclaimer', label: 'Disclaimer' },
        ],
      },
    ],
  },
];

export const SOCIALS = [
  {
    href: 'https://whatsapp.com/channel/0029VbDCowB6mYPDvvrJxI0Q',
    label: 'WhatsApp',
    icon: 'whatsapp',
  },
  {
    href: 'https://www.facebook.com/studentfirst.ng/',
    label: 'Facebook',
    icon: 'facebook',
  },
  { href: 'https://x.com/studentFirstng', label: 'X (Twitter)', icon: 'x' },
  {
    href: 'https://www.instagram.com/studentfirstng/',
    label: 'Instagram',
    icon: 'instagram',
  },
  {
    href: 'https://www.tiktok.com/@studentfirst.acad',
    label: 'TikTok',
    icon: 'tiktok',
  },
  {
    href: 'https://www.youtube.com/@studentFirstNG',
    label: 'YouTube',
    icon: 'youtube',
  },
  { href: 'https://t.me/studentfirstng', label: 'Telegram', icon: 'telegram' },
];
