# StudentFirst clone

A complete static reconstruction of [studentfirst.ng](https://studentfirst.ng): every route, every
past-question paper, every topic page, and the whole public question archive.

> **Reverse-engineering dossier:** the full product, feature, design-philosophy, content and
> behaviour record is in [`reverse-engineering/`](reverse-engineering/README.md). The clone is the
> executable proof; the dossier is the explanation.

```bash
npm install
npm run build     # 6,343 static pages
npm test          # 29 tests
npm run check     # 0 TypeScript errors
```

The output is in `dist/`. Every one of the 4,083 routes in the source sitemap has a generated page,
plus every internal link target discovered in the built site — there are zero broken internal links.

## What is in it

| Surface | Pages | Source |
| --- | ---: | --- |
| Past-question papers | 1,820 sitemap / 1,850 bank routes | sitemap + island/static scrape |
| Topic pages | 1,936 (144 with lesson notes) | topic-page scrape |
| Subject archives | 90 source / 150 built | subject pages + stubs |
| News, articles, schools | 114 source / 117 built | RSS + news sitemap |
| Syllabus hub and subjects | 138 source / 156 built | syllabus sitemap |
| Course landing pages | 1,962 | crawl-discovered link targets |
| Exam hubs, CBT, study packs, legal, questions | rest | route inventory |

Question bank: **57,914 questions / 209,267 choices** across **1,850 paper routes** (the extra 30
routes are IJMB part-three A/B sittings that the sitemap omits but the subject cards link to).
All 1,936 topic pages carry metadata and three real practice questions; **144** of them (132 JAMB,
12 JUPEB) carry **4.19 MB** of verbatim lesson HTML. News articles and platform pages ship verbatim
main-content captures for 176 routes.

## Fidelity notes

- Design tokens (Tailwind 4.3.3 oklch palette, Geist font, radius 0) were extracted verbatim from
  the live `/_astro/home.*.css` and ship in `src/styles/global.css`.
- Every title, description, heading and label follows the source's *per-board* templates. These
  are not uniform: JAMB omits section names in titles, NECO omits "and Answers", the two GCE
  variants have their own suffixes, and IJMB uses Roman numerals on paper pages but Arabic numerals
  on subject cards.
- Papers show the first three questions in full and the remainder as the source's faded locked
  outline. This is the source's own public behaviour, not a clone limitation. Locked questions have
  stems only; answers and solutions require a StudentFirst account and are not available
  anonymously.
- `npm run fetch:paper -- /jamb/accounting/1994/objective` fetches the live paper API, decrypts the
  sealed `k1` response, and reports how many questions, correct choices and solutions came back.
  Anonymous access is preview-only; pass `SF_COOKIE` with a signed-in study session for the full
  paper.
- IJMB part-three pages with two sittings ship both question sets in one static document and select
  the right one from `?sitting=a|b` on load; without a query the source's "Keep practising" chooser
  is shown.
- PDF links point at `media.studentfirst.ng` and are gated by the same email dialog as the source.
  The dialog stores no data and opens the PDF on submit.

## Layout

```
src/
  components/     header, footer, question cards, FAQ, tabs, PDF gate, ...
  data/
    bank/           question bank (JSON) + manifest + types
    topics/         1,936 scraped topic JSON files
    generated/      routes, papers, topics, news, syllabus (from scripts/build_data.py)
    ijmb-rows.json  exact year-card rows scraped from IJMB subject pages
    pdf-index.json  PDF inventory from the source PDF index pages
  layouts/        BaseLayout (head/SEO/theme/chrome)
  lib/            board copy, catalogue, paper/topic loaders, rich text, slugs, programme tabs
  pages/          Astro routes (see ARCHITECTURE.md)
scripts/          scrapers and data builders
research/         raw source captures (gitignored)
tests/            Vitest suites
```

## Regenerating data

The repository ships all generated data, so a build needs no network access. To refresh from the
live site:

```bash
python scripts/build_data.py
node scripts/scrape-papers.mjs --resume
node scripts/scrape-static-locked.mjs
node scripts/build-questions.mjs
node scripts/scrape-topics.mjs --host-ip 104.21.19.98
node scripts/scrape-ijmb-sittings.mjs
node scripts/scrape-secondary.mjs
node scripts/build-pdf-index.mjs
npm run build && node scripts/audit-links.mjs && npm run build
```

`--host-ip` pins DNS to a Cloudflare edge; the local resolver at `192.168.17.165` is unreliable.
`research/` is deliberately gitignored — it holds ~100 MB of raw HTML.

## Documentation

- [`reverse-engineering/README.md`](reverse-engineering/README.md) — start here for the full dossier.
- [`reverse-engineering/05-feature-catalogue.md`](reverse-engineering/05-feature-catalogue.md) —
  every feature and its fidelity status.
- [`reverse-engineering/04-design-philosophy.md`](reverse-engineering/04-design-philosophy.md) —
  the design ideas behind the site.
- [`reverse-engineering/10-fidelity-ledger.md`](reverse-engineering/10-fidelity-ledger.md) — what is
  exact, reconstructed and server-only.
- [`reverse-engineering/12-runtime-code.md`](reverse-engineering/12-runtime-code.md) — REA-recovered
  client code, API contracts and 116 shipped JS bundles.
- [`DATA.md`](DATA.md) — data schemas; [`ARCHITECTURE.md`](ARCHITECTURE.md) — route map.
