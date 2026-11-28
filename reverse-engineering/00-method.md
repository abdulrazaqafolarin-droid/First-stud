# 00 — Method, provenance and confidence

## Snapshot

| Field | Value |
| --- | --- |
| Target | `https://studentfirst.ng` |
| Capture window | 27–28 November 2026 |
| Rendered with | Server-rendered HTML plus the site’s own client bundles |
| Source stylesheet | `/_astro/home.BcZXo89X.css` (hash later disappeared after a site rebuild) |
| Sitemap files | 8 (`sitemap-0`, `sitemap-courses`, `sitemap-exam-discussions`, `sitemap-news`, `sitemap-past-questions`, `sitemap-programmes`, `sitemap-questions`, `sitemap-syllabus`) |
| Sitemap URL count | 4,239 rows → **4,083 unique routes** after de-duplication |
| Question-bank snapshot | 1,850 routes, 57,914 questions, 209,267 choices |
| Editorial snapshot | 30 RSS items, 114 news sitemap routes, 176 captured pages |
| Network constraint | Cloudflare-fronted origin; captures used a pinned edge IP (`104.21.19.98`) where DNS/egress was unreliable |

The site is a moving target. Everything here describes the November 2026 snapshot. Later content,
redesigns or backend changes will not be reflected unless the capture is repeated.

---

## Capture pipeline

### 1. Route discovery

1. Fetch all eight sitemaps and the RSS feed.
2. Normalise URLs (strip trailing slashes, fragments and query strings) and de-duplicate.
3. Walk the rendered pages and collect every `href="/…"` target, including links that are not in any
   sitemap (topic promos, course pages, WordLab sub-routes, GCE syllabus pages, auth routes).
4. Store the union in `src/data/generated/routes.ts` (sitemap routes) and
   `src/data/link-routes.json` (crawl-only targets).

This is why the source route count (4,083) and the built page count (6,343) differ. The sitemaps are
incomplete: the site links to ~2,138 pages it never lists. The clone generates both sets.

### 2. Page capture

Each public page type was captured as rendered HTML:

- home, exam hubs, subject archives, paper pages, topic pages, syllabus pages;
- news index, articles, category/tag/programme/school pages;
- legal and platform pages (FAQ, help, shop, agents, teachers, CBT, apps, scoreboard, WordLab);
- auth and dashboard routes where they returned public chrome.

The raw captures used for the dossier are under `reference/samples/`. The larger research corpus
(~120 MB) is intentionally excluded from git; only the curated artifacts and the normalised data are
committed.

### 3. Question-bank extraction

Paper pages embed the full paper as SSR JSON inside the page (the `PastQuestionViewer` island props).
The extractor:

1. Parses the embedded paper object.
2. Normalises it into one record per paper route.
3. Keeps the original HTML stems, option HTML, image URLs, topic metadata and source flags.
4. Records section kind (`objective`, `theory`, `practical`, `essay`, `oral`, `part_one`…`part_three`).
5. Writes one JSON file per board under `src/data/bank/`.

No question text is generated or paraphrased. Empty stems are preserved rather than invented; they
are counted and surfaced in the fidelity ledger.

### 4. Topic extraction

Every topic page exposes:

- title, description, eyebrow, H1;
- the subject’s question count and year span;
- three preview question references (paper route, question number, year);
- optional lesson HTML (only 144 topics have it).

The lesson HTML is stored verbatim. Topic pages without notes are still real pages: they render the
metadata, the three practice questions and the sign-in CTA.

### 5. Editorial capture

News articles and platform/legal pages are stored as normalised main-content HTML, not full page
chrome. This keeps the clone’s own header, footer, theme and accessibility consistent while
preserving the source copy. 176 pages are captured; 108 are news articles, 1 is the schools index,
and the rest are platform/legal/exam pages.

### 6. Design-token extraction

The source stylesheet is a Tailwind CSS v4 build. The token layer was extracted verbatim into
`src/styles/global.css`:

- the `@theme` block (primary ramp, semantic colours, fonts, radius, animations);
- the `:root` light block;
- the `.dark` block;
- the Geist Variable `@font-face`;
- the component utilities used by the captured markup.

`reference/design-tokens-extracted.css` is a frozen copy of that file. The original hashed CSS file
is no longer served, so the token layer — not the entire minified stylesheet — is the durable
artifact.

### 7. Verification

| Check | Method | Result |
| --- | --- | --- |
| Route coverage | Compare sitemap union against generated paths | 4,083 / 4,083 |
| Link integrity | Build, extract every internal `href`, compare with generated paths, repeat | 0 broken |
| Question totals | Sum bank records and compare with source counters | 57,914 / 209,267 |
| Topic coverage | Compare topic index against generated topic pages | 1,936 / 1,936 |
| Metadata | Spot-check title/description templates per board | matches per-board rules |
| Type safety | `astro check` | 0 errors |
| Unit/data tests | Vitest | 29 passing (21 library/data + 8 dossier) |

The link audit is reproducible: `node scripts/audit-links.mjs` rebuilds the target set from `dist/`
and fails on any internal link without a generated page.

---

## Runtime pass with REA

After the static capture, a second pass used REA against the live page through a loopback Chrome
Debugging Protocol endpoint:

- `analyze_web_bundle` recovered 61 scripts, 3 endpoint candidates and 5 inferences.
- `capture_browser_scenario` on `/login` and `/cbt` captured their shipped module graphs.
- `export_web_scripts` wrote the bytes to disk; deduplication by SHA-256 produced 116 unique files,
  committed in `reference/client-bundles/`.

This yielded the API endpoints, auth flows, sealed-response protocol, attempt-conflict handling,
theme modes and analytics/CMS contracts documented in [`12-runtime-code.md`](12-runtime-code.md).
It did not yield server source, source maps or authenticated data.

---

## Confidence levels

| Level | Definition | Example |
| --- | --- | --- |
| **Observed** | Directly present in captured HTML, JSON or CSS. | “The paper page renders the first three questions in full.” |
| **Inferred** | Strongly implied by URLs, copy, component props or client bundles, but not executed. | “`/dashboard/orders` is an order-history screen.” |
| **Specified** | A contract written to make the behaviour reproducible, based on observed inputs/outputs. | “The PDF gate validates email format before opening the CDN URL.” |
| **Unknown** | Cannot be established anonymously. | “Whether a signed-in user sees worked solutions for every question.” |

Feature tables use these levels alongside the implementation status. Nothing server-only is labelled
**Exact**.

---

## What was not captured

- Authenticated pages and their data (dashboard, attempts, bookmarks, orders, class management).
- Answer keys and worked solutions behind the sign-in gate.
- Payment-provider flows and receipts.
- Email delivery, activation links and password-reset tokens.
- Teacher/student rosters and WordLab progress.
- Any admin or moderation surface.

These are documented from public chrome, URL structure and copy. Where the public site exposes a
route but no content (for example `/login`), the clone renders a clearly generic shell rather than
inventing a fake account system.

---

## Reproducing the capture

The committed scripts are the reproducible part:

```bash
node scripts/build-re-inventory.mjs   # inventory from committed data
node scripts/audit-links.mjs          # link integrity from dist/
npm test                              # data + route invariants
```

The original network scrapers are not required to build the clone; their outputs are committed. If
the capture is repeated, keep the same rules:

1. Never invent question text, options, dates or counts.
2. Preserve empty stems and mark them.
3. Store source HTML verbatim; normalise only the page chrome.
4. Treat every discovered internal link as a route that must exist.
5. Record the snapshot date and source hash in the inventory.
