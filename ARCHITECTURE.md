# Architecture

Astro 5 static site, Tailwind CSS 4, TypeScript. React is installed but no component needs client
rendering: every hydrated source island is reproduced with server-rendered markup plus a small
vanilla script.

## Route map

```
src/pages/
  index.astro                                      home
  [exam]/index.astro                               7 exam hubs
  [exam]/[subject]/index.astro                     90 subject archives (including stubs)
  [exam]/[subject]/[year]/[section].astro           1,820 paper pages
  [exam]/[subject]/topics/[slug].astro              1,936 topic pages
  [exam]/news|simulator|questions|notes|
        past-questions-pdf|syllabus.astro           per-exam secondary pages
  [exam]/syllabus/[subject].astro                   138 syllabus pages
  news/index.astro, news/[...slug].astro            114 news pages (verbatim bodies)
  [...slug].astro                                   63 remaining static routes
```

Astro's static-file precedence means specific routes win over the catch-all; the catch-all filters
out every route owned by another page, so no output path is generated twice.

## Shared libraries

- `src/lib/board.ts` — the source's per-board copy rules. All titles, descriptions, eyebrows, h1
  suffixes and section labels come from here. `boardCopy(exam)` returns `plain`, `eyebrow`,
  `titleSuffix`, `answers`, `intro`, `pdf`.
- `src/lib/catalog.ts` — boards, subject names, board stats, topic counts, `mostExaminedTopics`.
- `src/lib/subject.ts` — year cards and aggregates; reads `ijmb-rows.json` for IJMB's A/B sittings.
- `src/lib/papers.ts` — static paper enumeration, bank lookup (cached per board), paper labels.
- `src/lib/topics.ts` — topic JSON loader.
- `src/lib/rich.ts` — renders sentinel-wrapped LaTeX with KaTeX at build time.
- `src/lib/programme.ts` — the nine-tab programme sidebar.
- `src/lib/slug.ts` — topic slugs and return-to encoding.

## Components

- `layouts/BaseLayout.astro` — document shell, SEO, theme/track bootstrap, header and footer.
  `titleSuffix={false}` is used where the source title already contains (or omits) " · StudentFirst".
- `components/questions/` — `QuestionCard` (stem, chips, choices, sign-in CTA, most-examined strip),
  `LockedSection` (faded outline), `LockedQuestionCard`.
- `components/papers/PaperViewer.astro` — paper body shared by normal pages and the IJMB sitting
  chooser.
- `components/faq/FaqAccordion.astro` — the six subject FAQ items.
- `components/pdf/` — subject PDF table and the email gate dialog.
- `components/programme/` — sidebar tabs and search palette.

## IJMB sittings

The sitemap has one `part_three` route per subject-year, but subject cards link to
`?sitting=a|b` when two sittings exist. `getStaticPaths` marks those 13 routes as dual. Their page
ships a chooser (the source's no-query view) plus both paper panels; a script reads the query and
reveals the selected panel, updating the heading and `<title>`. Single-sitting routes show their
paper directly, exactly as the source does.

## SEO

Each page supplies its own exact title/description. `BaseLayout` adds ` · StudentFirst` only when
the source does; canonical URLs, OpenGraph and Twitter cards are emitted for every route. The
sitemap integration produces `sitemap-index.xml` from the built pages. The source ships
`NewsArticle` JSON-LD on news articles; the clone does not emit structured data. The RSS feed is
linked from every page.

## Tests

`tests/library.test.ts` covers board copy, labels, rich-text sentinels, slugs and chip rules.
`tests/data.test.ts` validates bank integrity, topic coverage, sitting variants, all 4,083 source
routes, and that every discovered internal link target has a generated page.
`tests/re-dossier.test.ts` validates the reverse-engineering inventory, feature catalogue, design
tokens and source artifacts. `npm test` runs all three (29 tests) in about 15 seconds.
