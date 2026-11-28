# 09 — SEO and metadata

The source site is an SEO machine: programmatic pages, exact titles, canonical URLs, sitemaps and
RSS. The clone preserves the observable metadata rules.

---

## Global metadata

Emitted by `src/layouts/BaseLayout.astro` on every page:

| Tag | Value |
| --- | --- |
| `charset` | `utf-8` |
| `viewport` | `width=device-width, initial-scale=1` |
| `lang` | `en` |
| `title` | Page title, optionally suffixed with ` · StudentFirst` |
| `description` | Page description (site default when not supplied) |
| `canonical` | Absolute URL from `SITE.url` + canonical path |
| `icon` | `/logo.svg` |
| `theme-color` | `#3317ac` |
| `generator` | Astro |
| `og:type` | `website` |
| `og:site_name` | `StudentFirst` |
| `og:title` / `og:description` / `og:url` / `og:image` | Mirrors the page metadata |
| `og:locale` | `en_US` |
| `twitter:card` | `summary_large_image` |
| `twitter:title` / `description` / `image` | Mirrors Open Graph |
| `robots` | `noindex, nofollow` only when `noindex` is set |
| RSS alternate | `/news/rss.xml` |
| `preconnect` | `https://media.studentfirst.ng` |
| KaTeX assets | Loaded only on pages that render maths |

Default site title: **`StudentFirst – Past questions, prep & school news`**.

Default description: **“StudentFirst helps Nigerian students prepare for JAMB, WAEC, NECO, JUPEB
and IJMB with past questions, notes, and exam practice online and offline.”**

Default OG image: `https://studentfirst.ng/og.png`.

---

## Per-board copy rules

The source is inconsistent across boards. `src/lib/board.ts` transcribes the differences rather than
normalising them, because search result titles are part of the observed product.

| Board | Plain label | Eyebrow | Title suffix | Says “and Answers” | Intro paragraph | PDF index |
| --- | --- | --- | --- | --- | --- | --- |
| JAMB | JAMB | JAMB | Yes | Yes | Yes | Yes |
| WAEC | WAEC | WAEC / GCE | No | Yes | Yes | Yes |
| NECO | NECO | NECO / GCE | Yes | **No** | **No** | Yes |
| JUPEB | JUPEB | JUPEB | No | Yes | Yes | Yes |
| IJMB | IJMB | IJMB | No | Yes | Yes | Yes |
| WAEC GCE | WAEC GCE | WAEC GCE | Yes | Yes | Yes | No |
| NECO GCE | NECO GCE | NECO GCE | No | **No** | **No** | No |

### Paper title templates

| Board | Template | Example |
| --- | --- | --- |
| JAMB | `{year} JAMB {subject} Past Questions and Answers` | `2018 JAMB Biology Past Questions and Answers · StudentFirst` |
| WAEC | `{year} WAEC {subject} {section} Past Questions and Answers` | `2026 WAEC Biology Objective Past Questions and Answers` |
| NECO | `NECO {subject} {year} {section} Past Questions` | `NECO Biology 2026 Objective Past Questions · StudentFirst` |
| JUPEB | `{year} JUPEB {subject} {section} Past Questions and Answers` | `2026 JUPEB Biology Theory Past Questions and Answers` |
| IJMB | `{year} IJMB {subject} {section} Past Questions and Answers` | `2026 IJMB Biology Paper II Past Questions and Answers` |
| WAEC GCE | `{year} WAEC GCE {subject} {section} Past Questions and Answers` | `2024 WAEC GCE Biology Objective Past Questions and Answers · StudentFirst` |
| NECO GCE | `NECO GCE {subject} {year} {section} Past Questions` | `NECO GCE Financial Accounting 2025 Objective Past Questions` |

Only JAMB and NECO append ` · StudentFirst` to paper titles.

### Paper heading template

```
{plain} {subject} {year} {sectionLabel} Past Questions[ and Answers]
```

Where `sectionLabel` is `Objective`, `Theory`, `Practical`, `Essay`, `Oral`, `Paper I`, `Paper II`,
`Paper III (Practical)`, or `Paper IIIA`/`IIIB` for IJMB sittings.

### Subject title templates

| Board | Template |
| --- | --- |
| JAMB/WAEC/JUPEB/IJMB | `{board} {subject} Past Questions and Answers ({from}–{to})` |
| NECO | `{board} {subject} Past Questions ({from}–{to}) · StudentFirst` |
| WAEC GCE | `… · StudentFirst` |

JAMB and WAEC subject titles do **not** take the suffix; NECO and WAEC GCE do.

Subject title suffix by board: `neco`, `waec-gce` only.

### Description templates

- **JAMB/WAEC/JUPEB/IJMB/WAEC GCE:**
  `{year} {board} {subject} {section} past questions and answers: all {total} questions, each with
  the correct answer and a step-by-step explanation. Practise free on StudentFirst.`
  (JAMB omits the section word.)
- **NECO/NECO GCE:**
  `{board} {subject} {year} {section}: all {total} questions with answers and worked explanations.
  Practise online on StudentFirst.`
- **Subject page:** includes question count, paper count, year range, PDF availability where
  relevant, and the worked-explanation promise.
- **Topic page:** `{questions} {board} {subject} past questions on {topic} from {from}–{to}, with
  answers and explanations. Practise them all in one place on StudentFirst.`

### Subject intro rules

Printed only for boards with `intro: true` and at least one paper. Format:

```
{questions} {board} {subject} past questions and answers from {papers} papers ({from}–{to}),
covering {sections…} papers. Every question has the correct answer and a step-by-step explanation.
Practise free online, by year or by topic.
```

NECO, NECO GCE and empty subjects omit the intro entirely.

---

## Canonical and indexation rules

- One canonical URL per route, no query strings (the IJMB sitting query is a client-only variant).
- Lowercase hyphenated slugs; trailing slashes ignored by Astro config.
- `noindex` is supported by the layout but not currently applied to the auth/dashboard shells; those
  routes are included in the sitemap filter only for `/login` and `/register`.
- `/papers-archive` carries `rel="nofollow"` in the footer because it is an archive crawl page.
- Sign-in links from paper/question cards carry `rel="nofollow"`.

---

## Sitemaps

### Source

| Sitemap | URLs |
| --- | ---: |
| `sitemap-0.xml` | 77 |
| `sitemap-courses.xml` | 0 |
| `sitemap-exam-discussions.xml` | 5 |
| `sitemap-news.xml` | 114 |
| `sitemap-past-questions.xml` | 3,846 |
| `sitemap-programmes.xml` | 38 |
| `sitemap-questions.xml` | 21 |
| `sitemap-syllabus.xml` | 138 |

### Clone

`astro.config.mjs` uses `@astrojs/sitemap` with `site: https://studentfirst.ng`. The build emits:

- `/sitemap-index.xml`
- `/sitemap-0.xml` (all generated pages, excluding `/login` and `/register`)

The source’s eight sitemaps were consolidated into one generated sitemap; the URL inventory is
preserved in `inventory/routes.json`.

---

## RSS

`/news/rss.xml` exposes the 30 latest news items with:

- title, link, description/excerpt;
- `pubDate`;
- category;
- image enclosure where available.

The RSS feed is linked from every page via `<link rel="alternate" type="application/rss+xml">`.

---

## Internal linking for SEO

Every page template is designed to distribute link equity:

| From | To |
| --- | --- |
| Home | Exams, study packs, CBT, news, shop, teachers, agents |
| Exam hub | All subjects, syllabus, simulator, study pack, news, questions, search |
| Subject | Papers, topics, PDFs, FAQ, syllabus |
| Paper | Questions, topics, sign-in, change paper |
| Question | Topic pages, ask-a-question, sign-in |
| Topic | Papers, syllabus, notes, course pages |
| News article | Exam pages, category/tag/programme feeds |
| Footer | Legal, support, socials, hidden archive |

The link audit checks all 6,343 generated pages for internal targets and currently reports zero
broken links.

---

## Metadata gaps

| Item | Status | Notes |
| --- | --- | --- |
| JSON-LD structured data | Observed on news articles, not emitted by the clone | Live article HTML contains `NewsArticle` schema (headline, dates, author, publisher, `mainEntityOfPage`) |
| Custom 404 page | Not present | The source 404 was captured but not reproduced as a branded page |
| `robots.txt` | Not present | Not in the source snapshot; Astro does not generate one |
| Per-page `noindex` on auth | Partial | Layout supports it; auth shells do not opt in |
| Canonical for IJMB sitting variants | Single canonical | `?sitting=` is client-only, so the canonical paper URL is shared |
| Sitemap parity | Consolidated | Source had 8 sitemaps; clone generates 1 index + 1 file |

These are honest gaps, not hidden behaviours. They are recorded here so a future implementation can
close them deliberately.

---

## Metadata formula summary

```
title        = perBoardTemplate(board, subject, year, section) [+ " · StudentFirst"]
description  = perBoardDescription(board, subject, year, section, total)
canonical    = "https://studentfirst.ng" + path
og/twitter   = title + description + canonical + og.png
h1           = "{plain} {subject} {year} {section} Past Questions[ and Answers]"
eyebrow      = boardCopy(board).eyebrow
```

One invisible `sr-only` span in headings supplies the board/suffix for screen readers without
changing the visual title. This keeps SEO text and accessible text aligned.
