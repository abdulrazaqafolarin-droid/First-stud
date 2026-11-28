# 02 — Information architecture

## The route grammar

StudentFirst is a programmatic site. Almost every URL is generated from the same five-part grammar:

```
/{board}/{subject}/{year}/{section}          paper
/{board}/{subject}/topics/{topic}            topic
/{board}/syllabus/{subject}                  syllabus
/{board}/{surface}                           exam-level surface
/{surface}/{slug}                            site-level surface
```

### Canonical exam URLs

| Pattern | Example | Meaning |
| --- | --- | --- |
| `/{board}` | `/jamb` | Exam hub |
| `/{board}/{subject}` | `/jamb/biology` | Subject archive |
| `/{board}/{subject}/{year}/{section}` | `/jamb/biology/2018/objective` | One paper |
| `/{board}/{subject}/topics/{slug}` | `/jamb/biology/topics/cell-structure` | One topic |
| `/{board}/syllabus` | `/waec/syllabus` | Syllabus hub |
| `/{board}/syllabus/{subject}` | `/waec/syllabus/biology` | Subject syllabus |
| `/{board}/simulator` | `/jamb/simulator` | Timed practice entry |
| `/{board}/questions` | `/neco/questions` | Board question browser |
| `/{board}/notes` | `/jupeb/notes` | Notes index |
| `/{board}/news` | `/ijmb/news` | Board-filtered news |
| `/{board}/wordlab` | `/waec/wordlab` | WordLab for the board |
| `/{board}/search` | `/jamb/search` | Board search |
| `/{board}/past-questions-pdf` | `/jamb/past-questions-pdf` | PDF download hub |

### Site-level URLs

| Pattern | Examples | Meaning |
| --- | --- | --- |
| `/` | `/` | Home |
| `/news` | `/news` | News index |
| `/news/{slug}` | `/news/most-tested-topics-waec-civic-education` | Article |
| `/news/category/{slug}` | `/news/category/study-guides` | Category feed |
| `/news/tag/{slug}` | `/news/tag/jamb` | Tag feed |
| `/news/programme/{slug}` | `/news/programme/waec` | Programme feed |
| `/news/schools` | `/news/schools` | School news |
| `/news/rss.xml` | `/news/rss.xml` | RSS |
| `/questions` | `/questions` | Question index |
| `/questions/{uuid}` | `/questions/25338027-…` | Public question page |
| `/questions/ask` | `/questions/ask` | Ask a question |
| `/study-packs` | `/study-packs` | Pack index |
| `/study-packs/{board}-2027` | `/study-packs/jamb-2027` | Pack landing page |
| `/study-packs/order` | `/study-packs/order` | Order flow |
| `/courses` | `/courses` | Subject/course directory |
| `/courses/{board}-{subject}-2027/{topic}` | `/courses/jamb-biology-2027/cell-structure` | Course/topic landing page |
| `/login`, `/signup`, `/forgot-password`, `/activate` | — | Auth |
| `/dashboard` + 7 children | `/dashboard/attempts` | Account area |
| `/teachers`, `/teach/*` | `/teach/tests/new` | Teacher tools |
| `/agents`, `/shop`, `/join` | — | Reseller/commerce |
| `/cbt`, `/cbt-app`, `/mobile-app`, `/videos`, `/oral-words` | — | Practice/app surfaces |
| `/wordlab` + sub-routes | `/wordlab/lists` | Vocabulary |
| `/scoreboard` | — | Rankings |
| `/papers-archive` | — | Hidden crawl/archive page |
| `/privacy`, `/terms`, `/cookie-policy`, `/refund-policy`, `/disclaimer`, `/faq`, `/help` | — | Legal/support |

### Boards

| ID | Label | Track | Hub in sitemap? | GCE variant |
| --- | --- | --- | --- | --- |
| `jamb` | JAMB | O-Level | Yes | — |
| `waec` | WAEC / GCE | O-Level | Yes | `waec-gce` |
| `neco` | NECO / GCE | O-Level | Yes | `neco-gce` |
| `jupeb` | JUPEB | A-Level | Yes | — |
| `ijmb` | IJMB | A-Level | Yes | — |
| `waec-gce` | WAEC GCE | O-Level | No separate hub | Papers/subjects only |
| `neco-gce` | NECO GCE | O-Level | No separate hub | Papers/subjects only |

The clone builds seven hubs because `BOARDS` includes the GCE variants; the source sitemap only
lists five. The GCE variants are reached from the WAEC/NECO subject cards and syllabus links.

---

## Page-type census

### Source sitemap (4,083 unique routes)

| Type | Count | Examples |
| --- | ---: | --- |
| Paper | 1,825 | `/waec/biology/2026/objective` |
| Topic | 1,936 | `/neco/physics/topics/heat-energy` |
| Subject archive | 90 | `/jupeb/chemistry` |
| Syllabus | 138 | `/ijmb/syllabus/biology` |
| Exam hub | 5 | `/jamb`, `/waec`, `/neco`, `/jupeb`, `/ijmb` |
| Exam secondary | 30 | `/jamb/news`, `/waec/wordlab`, `/neco/biology/exam-report/gce-2026` |
| News | 4 | `/news`, `/news/latest`, `/news/schools`, `/news/season` |
| Question | 23 | `/questions`, `/questions/{uuid}`, `/questions/ask` |
| Study pack | 2 | `/study-packs`, `/study-packs/order` |
| Course | 1 | `/courses` |
| Static | 27 | `/faq`, `/shop`, `/agents`, `/teachers`, `/cbt`, … |
| Home | 2 | `""` and `/` |

### Built site (6,343 pages)

| Type | Count | Why it differs from source |
| --- | ---: | --- |
| Paper | 1,847 | +22 crawl-discovered paper-shaped routes |
| Topic | 1,958 | +22 crawl-discovered topic pages |
| Subject archive | 150 | +60 crawl-discovered subject pages |
| Syllabus | 156 | +18 GCE syllabus pages |
| Exam hub | 7 | +2 GCE hubs |
| Exam secondary | 49 | +19 crawl-discovered board surfaces |
| News article | 117 | 108 captures + 9 RSS-only articles |
| News taxonomy | 26 | 8 categories + 11 tags + 6 programmes + 1 schools |
| News hub | 1 | `/news` |
| Question | 26 | +3 crawl-discovered question pages |
| Course | 1,962 | +1,961 topic/course landing pages |
| Study pack | 9 | 2 source + 7 board packs |
| Static | 34 | +7 crawl-discovered platform pages |
| Home | 1 | `/` |
| **Total** | **6,343** | |

The gap is the point: the sitemap is incomplete, and the clone follows every internal link.

---

## Navigation model

### Header

The header is a 20-unit-high bar with a three-column desktop grid:

```
[ logo ]                        [ pill nav ]                        [ Ask a question ] [ auth ] [ theme ]
```

| Item | Type | Children / behaviour |
| --- | --- | --- |
| Home | link | `/` |
| A-Level | mega-menu | JUPEB, IJMB (with logos and “Direct entry to 200 level”) |
| O-Level | mega-menu | WAEC / GCE, NECO / GCE, JAMB, CBT |
| Study Packs | mega-menu, “New” badge | Study Packs, Join your teacher’s class, For teachers |
| News | link | `/news` |
| Questions | link | `/questions` |

Track modes: the header filters items by the page’s `track` prop (`all`, `alevel`, `olevel`). The
A-Level menu is hidden on O-Level pages and vice versa; Study Packs, News and Questions appear on
all tracks.

Right side:

- “Ask a question” ghost button → `/questions/ask`.
- Guest state: “Sign in” and “Create account”.
- User state: dashboard avatar/menu (server-only).
- Theme toggle: light/dark, persisted in `localStorage` under `sf-theme`.
- Mobile: sheet trigger with the same nav tree.

### Programme tabs (every exam/paper page)

A nine-item `<aside>` that becomes a horizontal scrolling strip on mobile and a sticky vertical list
from `md` up:

1. Past Questions → `/{board}`
2. Simulator → `/{board}/simulator`
3. Syllabus → `/{board}/syllabus`
4. Study Pack → `/study-packs/{board}-2027`
5. Novels → `/{board}/notes/{english|literature}/novel`
6. WordLab → `/{board}/wordlab`
7. News → `/{board}/news`
8. Questions → `/{board}/questions`
9. Search → `/{board}/search`

A “See all” toggle expands the list into a grid. The active tab is marked `aria-current="page"`.

### Footer

Four columns plus a brand block:

| Column | Links |
| --- | --- |
| **Exams** | O level: WAEC / GCE, NECO / GCE, JAMB. A level: JUPEB, IJMB. |
| **Explore** | Subjects, Shop, WordLab, Agents, News, Questions, Scoreboard, FAQ |
| **Support** | Email, WhatsApp chat, Help centre, FAQ |
| **Legal** | Privacy Policy, Terms of Use, Cookie Policy, Refund Policy, Disclaimer |

Brand block: logo, mission copy, “Study offline” download cards for the CBT app and mobile app,
social row (WhatsApp channel, Facebook, X, Instagram, TikTok, YouTube).

The footer also contains a visually hidden `rel="nofollow"` link to `/papers-archive` (“All past
question papers with answers”) — an archive page that is not in the visible navigation.

### Dashboard navigation (server-only, specified)

`/dashboard` with eight sections:

1. Profile
2. My subjects
3. Bookmarks
4. Exam attempts
5. Performance
6. My reports
7. Orders
8. Settings

The clone renders the route shell but not the authenticated data.

---

## Sitemaps and feeds

| Sitemap | URLs | Contents |
| --- | ---: | --- |
| `sitemap-0.xml` | 77 | Core static pages |
| `sitemap-courses.xml` | 0 | Empty in the snapshot |
| `sitemap-exam-discussions.xml` | 5 | Exam discussion pages |
| `sitemap-news.xml` | 114 | News index, articles, schools |
| `sitemap-past-questions.xml` | 3,846 | Papers, topics, subject archives |
| `sitemap-programmes.xml` | 38 | Programme/board pages |
| `sitemap-questions.xml` | 21 | Public question pages |
| `sitemap-syllabus.xml` | 138 | Syllabus hubs and subjects |
| **Total rows** | **4,239** | **4,083 unique** |

Plus:

- `/news/rss.xml` — 30 latest articles.
- `/sitemap-index.xml` — sitemap index.
- `/robots.txt` — crawl rules.

The clone ships an Astro-generated sitemap, the RSS endpoint and the same URL families.

---

## Internal-linking rules

The site is a link graph, not a set of isolated pages. The recurring edges:

1. **Home → track → board.** The hero rails link to `/alevel`, `/olevel`, `/jamb`, `/cbt`.
2. **Board hub → subject grid → subject archive.** Every subject card links to
   `/{board}/{subject}`.
3. **Subject archive → year cards → paper.** Each year card links to the paper’s sections.
4. **Subject archive → most-examined topics → topic page.** Ranked by question frequency.
5. **Paper → question cards → topic chips → topic page.** Each question’s topic chips link to the
   matching topic.
6. **Paper → locked section → sign-in.** The conversion edge.
7. **Topic → practice questions → paper.** Each preview question cites its paper/year/number.
8. **Topic → syllabus anchor.** Where a syllabus match exists.
9. **Subject → PDF table → CDN PDF.** Gated by email.
10. **Subject → FAQ → help/contact.**
11. **Board hub → study pack → checkout.**
12. **News → category/tag/programme → article.**
13. **Footer → legal/support/commerce.**
14. **Hidden `/papers-archive` → all papers.**

The link audit enforces that every one of these targets exists. Current result: **6,343 pages, 0
broken internal links**.

---

## URL design rules

- **Lowercase, hyphenated slugs.** `further-mathematics`, `civic-education`,
  `accounts-of-not-for-profit-making-organizations`.
- **No trailing slash** in canonical output.
- **No query strings in canonical URLs.** The IJMB sitting chooser uses `?sitting=a|b` client-side,
  but the canonical paper route is the unsuffixed path.
- **Year is numeric.** `2018`, `2026`.
- **Section is the paper code.** `objective`, `theory`, `practical`, `essay`, `oral`, `part_one`,
  `part_two`, `part_three`.
- **Board prefix is stable.** `/waec-gce/...` and `/neco-gce/...` are distinct boards, not query
  variants of `/waec` and `/neco`.
- **UUIDs for public questions.** `/questions/{uuid}` is opaque and stable; the slug is not used.

---

## Content hierarchy summary

```
Home
├── A-Level
│   ├── JUPEB
│   │   ├── subject archive
│   │   │   ├── year card → paper
│   │   │   ├── most-examined topics → topic
│   │   │   └── PDF table → CDN PDF
│   │   ├── syllabus → subject syllabus
│   │   ├── simulator / questions / notes / news / wordlab / search
│   │   └── study pack
│   └── IJMB (same, plus part_one/two/three and A/B sittings)
├── O-Level
│   ├── WAEC / GCE
│   ├── NECO / GCE
│   └── JAMB
├── CBT
├── Study Packs
├── News
├── Questions
├── Shop / Agents / Teachers / WordLab / Scoreboard
└── Legal / Help / Apps
```

The hierarchy is deliberately shallow: every paper is at most four segments from the root, and every
topic is five. A student can go from a Google result to a question in one click.
