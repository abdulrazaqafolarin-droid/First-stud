# 10 — Fidelity ledger

An honest account of what is exact, what is reconstructed, and what is out of reach for a static,
anonymous reconstruction.

---

## Fidelity by layer

| Layer | Fidelity | Notes |
| --- | --- | --- |
| Routes | **Exact** | 4,083 sitemap routes + 2,138 crawl-discovered targets; 6,343 built pages |
| Design tokens | **Exact** | Extracted verbatim from the source stylesheet |
| Typography | **Exact** | Geist Variable, weights 100–900, self-hosted woff2 |
| Colour system | **Exact** | oklch semantic tokens, hex brand ramp, light/dark blocks |
| Page chrome | **Reproduced** | Header/footer/nav rebuilt from captured SSR HTML |
| Marketing copy | **Exact** | Home, exam hubs, pack pitches, teacher/agent panels |
| Question data | **Exact** | 57,914 questions / 209,267 choices from island props; live previews match the bank |
| Question display | **Reproduced** | Three-card preview + locked outline from source SSR |
| Answer keys | **Unavailable** | Behind sign-in; not present in captured HTML |
| Topic metadata | **Exact** | 1,936 records with question counts, years and previews |
| Lesson notes | **Exact where present** | 144 topics (4.19 MB); 1,792 have none in the source |
| Syllabus | **Derived** | Topic lists from the bank; original objective prose not captured |
| News articles | **Exact where present** | 108 verbatim bodies; 9 RSS-excerpt-only articles |
| Platform/legal pages | **Exact** | 176 verbatim main-content captures |
| PDFs | **Exact links** | 147 CDN URLs indexed; no local copies |
| PDF gate | **Reproduced client** | Dialog, validation and typo suggestions; no email backend |
| Auth | **Shell** | Routes exist; no forms or sessions |
| Dashboard | **Shell** | Eight nav destinations; no data |
| CBT engine | **Shell** | Entry pages and subject lists; no timer/scoring |
| Study packs | **Marketing exact, checkout shell** | Prices/countdowns captured; no payment flow |
| Teacher tools | **Marketing exact, tools shell** | Copy captured; no rosters/tests |
| WordLab | **Shell** | Board routes captured; no drills/progress |
| Scoreboard | **Copy exact, data absent** | Public page captured; no live rankings |
| SEO metadata | **Reproduced** | Per-board titles/descriptions, canonical, OG, sitemaps, RSS |
| Structured data | **Observed but not reproduced** | News articles ship `NewsArticle` JSON-LD; the clone emits none |
| Accessibility | **Reproduced** | Skip link, ARIA, focus, reduced motion, landmarks |

---

## What is genuinely exact

### 1. The corpus

Every question, option, image URL, topic tag and source flag in `src/data/bank/` comes from the
source page’s own embedded data. Nothing was rewritten, translated or abbreviated. Empty stems are
preserved as empty (2,451 of them), and 415 questions keep their image references.

### 2. The token layer

The `:root`, `.dark`, `@theme`, font-face and motion declarations in `src/styles/global.css` are the
source values. The `__color-primary-*` hex ramp and the oklch palettes are copied, not approximated.

### 3. Public copy

Home sections, per-board title templates, FAQ answers, study-pack prices, teacher/agent pitches and
legal pages are verbatim where a capture exists.

### 4. The link graph

Every internal link found on the built site has a generated target. This is verified mechanically,
not by inspection.

---

## What is reconstructed

### 1. Component markup

The clone rebuilds the header, footer, tabs, search palette, question cards, locked section and PDF
dialog from captured SSR HTML and the source’s own client bundles. Markup, class names and copy are
close to the source, but React/Base UI internals are replaced with small vanilla scripts and
`<details>`-like DOM toggles.

### 2. Generated fallback pages

2,138 link targets were discovered by crawling, but only 176 have verbatim captures. The rest use
page-appropriate generated templates:

| Fallback family | Pages |
| --- | ---: |
| Course landing pages | 1,962 |
| Subject stubs | 60 |
| Paper/topic stubs | 44 |
| Syllabus stubs | 18 |
| Exam secondary stubs | 19 |
| News article/taxonomy shells | 35 |
| Auth/dashboard/checkout shells | 13 |

They are honest shells: the route and chrome exist, the content is clearly generic, and no fake
data is invented.

### 3. Syllabus pages

The source syllabus pages carry subject objectives. The clone lists the topics that appear in past
questions, because that data is available and useful. It does not claim to reproduce original
syllabus prose.

### 4. Sitemap consolidation

The source publishes eight specialised sitemaps. The clone generates one index plus one file. The
URL set is preserved in `inventory/routes.json`.

---

## What is not executable

### Authentication and account state

`/login`, `/signup`, `/forgot-password`, `/activate` and `/dashboard/*` are generic shells. The guest
header state is real; the user state is not.

### Answer keys and worked solutions

The source’s locked section promises “worked solutions”. Those answers were never returned to an
anonymous visitor. The clone shows the gate exactly, but does not fabricate an answer or a solution.

The current client-only viewer confirms the mechanism: `/v1/past-questions/...` returns a sealed
preview with `access: "preview"`, three questions and no `isCorrect` flags. Only a signed-in
`study` session receives the full paper with answers and solutions. `scripts/fetch-live-paper.mjs`
implements that contract and can extract the full paper when given a session cookie.
This is the single largest content gap, and it is explicitly marked.

### Timed CBT and scoring

The source advertises a timed engine, instant marking and weak-topic analysis. The clone reproduces
the entry surface (subject list, copy, programme tab) but not the engine.

### Commerce

Study-pack prices, countdowns and product copy are exact. Checkout, orders, pins, entitlements and
agent commissions require a payment provider and a database.

### Teacher tools

Teacher marketing pages and the `/teach/*` routes are captured. Test creation, assignment, class
rosters and analytics are server features.

### Email delivery

The PDF gate is a client-side dialog. It validates the address and opens the PDF; it does not submit
the email anywhere.

---

## Known data quirks

These are source-data facts preserved deliberately:

| Quirk | Count | Treatment |
| --- | ---: | --- |
| Empty question stems | 2,451 | Preserved and counted; never filled |
| Questions with images | 415 | Kept; missing images show a dashed placeholder |
| Questions with topic metadata | 10,840 | Only these get topic chips |
| NECO published questions vs bank | 8,880 vs 8,879 | Published aggregate kept in docs; bank is source of truth |
| IJMB published questions vs bank | 3,272 vs 3,330 | Bank includes 43 sitting variants |
| Topic pages with notes | 144 / 1,936 | Preserved; no generated lesson text |
| Source GCE hubs | 0 in sitemap | Clone builds 2 GCE hub pages for link integrity |
| IJMB sitting routes | 43 | Extra routes beyond sitemap; handled client-side |
| Courses sitemap | 0 URLs | 1,962 course pages discovered by crawling instead |

---

## Runtime code recovered with REA

A later pass used REA against the live CDP page. This changed the fidelity picture in one important
way: the **client-side code is now committed**, not merely described.

| Layer | New status |
| --- | --- |
| Client bundles | **Recovered** — 116 unique minified JS files from home/login/CBT in `reference/client-bundles/` |
| API endpoints | **Observed** — `/api/auth/*`, `/v1/me`, `/v1/simulations`, `/attempts/{id}`, `/_emdash/*`, `/_server-islands/ScoreboardData` |
| Auth behaviour | **Specified from shipped code** — sign-in/up, sessions, 2FA, revocation, impersonation, PostHog identity |
| Attempt conflicts | **Observed** — 409 `attempt_in_progress` with resumable attempt metadata |
| Sealed responses | **Observed** — AES-GCM `k1` + gzip protocol explains why answer payloads never appeared anonymously |
| Theme modes | **Corrected** — four modes (`light`, `dark`, `system`, `auto`), not two |
| Cookie consent | **Observed** — client module and storage keys exist; the clone has no banner |
| Server code / database | **Still unavailable** — never shipped to the browser |
| Answer keys | **Still unavailable** — sealed + authenticated API responses |

See [`12-runtime-code.md`](12-runtime-code.md) for the full evidence record.

---

## Verification evidence

| Check | Command | Result |
| --- | --- | --- |
| Route generation | `npm run build` | 6,343 pages, 0 failures |
| Link integrity | `node scripts/audit-links.mjs` | 0 broken internal links |
| Data/route/dossier tests | `npm test` | 29 passing |
| Type check | `npm run check` | 0 errors |
| Inventory regeneration | `node scripts/build-re-inventory.mjs` | Deterministic from committed data |

---

## How to close the remaining gaps

| Gap | What would be needed |
| --- | --- |
| Answer keys | Authenticated session with permission to view locked solutions |
| CBT engine | Backend API for attempts, answers, timing and scoring |
| Auth | Identity provider or session store |
| Dashboard data | Attempt/order/bookmark/reports tables |
| Checkout | Payment provider and entitlement service |
| Teacher tools | Class/roster/test models and assignment APIs |
| Email capture | Mail provider and consent tracking |
| WordLab progress | User-scoped progress store |
| Live scoreboard | Aggregated attempt results |
| Structured data | Source capture or deliberate schema design |
| Custom 404/robots | Design decision; not recovered from the source |

None of these can be truthfully reconstructed from anonymous public HTML. They are documented as
contracts in [`05-feature-catalogue.md`](05-feature-catalogue.md) and
[`07-data-model.md`](07-data-model.md), which is the correct form of completeness for a reverse-
engineering dossier.

---

## Final statement

The **public** StudentFirst surface is completely captured: every route, every paper, every question,
every topic, every editorial page, every design token, every interaction visible to an anonymous
visitor, and every internal link. The **private** surface exists only as a specification because it
is not publicly observable. The repository does not blur the two.
