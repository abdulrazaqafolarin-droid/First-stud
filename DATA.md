# Data reference

All data is generated into `src/data/`. Nothing in `src/data/bank` or `src/data/topics` is imported
into a client bundle — Astro reads those files with `fs.readFileSync` in frontmatter at build time.

## Question bank — `src/data/bank/`

`_manifest.json` lists each board with `routes` and `questions`; `stats` holds the global totals.
`<exam>.json` maps a paper route to:

```ts
interface PaperQuestions {
  route: string;              // "/jamb/biology/2018/objective"
  exam: string;
  subject: string;            // slug
  year: number;
  section: string;
  paperCode: string;          // "obj", "part_three", ...
  totalQuestionCount: number; // authoritative
  lockedQuestionCount: number;
  sections: { code, title, sortOrder }[];
  questions: Question[];
}
```

`Question` is intentionally compact:

| Field | Meaning |
| --- | --- |
| `n` | display number in the paper |
| `sc` | section code |
| `rt` | response type (`mcq`, `essay`, …) |
| `h` | stem HTML; LaTeX runs are wrapped in the sentinels from `types.ts` |
| `ch` | choices `{l, h}` |
| `ss`, `is` | shared stimulus / item stem |
| `tp`, `tc` | topic titles and slugs (present only on some records) |
| `src` | `preview` (full record) or `locked` (stem-only outline) |

The 43 extra IJMB sitting routes are keyed as `/ijmb/<subject>/<year>/part_three?sitting=a|b`.

## Topics — `src/data/topics/`

One JSON per `/{exam}/{subject}/topics/{slug}` route:

```ts
{
  route, exam, subject, slug,
  title, description, eyebrow, h1,
  questions: number | null,
  years: [first, last] | null,
  examYears: number | null,       // count of years the topic appeared
  content: string | null,         // exact SSR lesson HTML
  preview: { year, section, sitting, n }[] // three source preview questions
}
```

The preview references are resolved back into the bank at build time, so the topic page reuses the
same question card component as a paper page.

## Link targets — `src/data/link-routes.json`

Every internal URL found in the generated HTML that was not already in the sitemap inventory. The
subject, topic, syllabus and static catch-all routes consume this list so no link in the built site
points at a missing page.

## Verbatim secondary pages — `src/data/secondary/`

176 JSON files hold the exact main-content HTML of every news article, category, school, platform
and legal page. Shape: `{ route, title, description, h1, content }`. `src/lib/secondary.ts` maps a
route to its file. The news and static catch-all pages render `content` directly; when a capture is
missing they fall back to generated summaries. `/papers-archive` is the one source 404 and uses the
fallback.

## Generated catalogues — `src/data/generated/`

- `papers.ts` — `PAPERS[exam][subject][year] = section[]`; 1,017 subject-years, 1,820 sections.
- `routes.ts` — all 4,083 source routes.
- `topics.ts` — the 1,936 topic route list.
- `news.ts` — 30 RSS items and 114 article/category/school routes.
- `syllabus.ts` — 138 syllabus routes.
- `_stats.json` — scrape totals.

## Hand-maintained inventories

- `src/data/exams.ts` — five main boards, subjects, year ranges, published totals.
- `src/data/site.ts` — site identity, navigation, footer, social links.
- `src/data/registry.ts` — programmes, subject codes/short names and chip-visibility rules.
- `src/data/pdf-index.json` — 73 subject-year PDF buckets; URL template:
  `https://media.studentfirst.ng/pq-pdf/{PROGRAMME}/{CODE}/{year}/{file}.pdf`.
- `src/data/ijmb-rows.json` — exact IJMB year-card rows, including A/B sittings and the
  subject-specific row order (e.g. Economics lists Paper Three between One and Two).

## Scrapers

| Script | Output |
| --- | --- |
| `scripts/build_data.py` | `src/data/generated/*` |
| `scripts/scrape-papers.mjs` | `research/questions/**` (island questions) |
| `scripts/scrape-static-locked.mjs` | locked outline questions |
| `scripts/build-questions.mjs` | `src/data/bank/*` |
| `scripts/scrape-topics.mjs` | `src/data/topics/**` |
| `scripts/scrape-ijmb-sittings.mjs` | sitting variant papers |
| `scripts/scrape-secondary.mjs` | `src/data/secondary/**` |
| `scripts/build-pdf-index.mjs` | `src/data/pdf-index.json` |

All scrapers are idempotent; the topic and paper scrapers support resume/skip-existing modes.
