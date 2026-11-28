# 07 — Data model

The clone is data-driven. Every page is a projection of committed JSON. This document describes the
schemas, their meanings and the rules that keep them consistent.

---

## Storage layers

| Layer | Format | Read at | Purpose |
| --- | --- | --- | --- |
| Question bank | `src/data/bank/<exam>.json` | Build, via `fs.readFileSync` | Full paper records and questions |
| Topics | `src/data/topics/<exam>/<subject>/<slug>.json` | Build | Topic metadata, notes, preview refs |
| Secondary pages | `src/data/secondary/<hash>.json` | Build | Verbatim editorial/platform HTML |
| Generated indexes | `src/data/generated/*.ts` | Build | Routes, papers, topics, news, syllabus |
| Hand-authored registry | `src/data/exams.ts`, `site.ts`, `registry.ts`, `board.ts` | Build | Exam/nav/meta/copy rules |
| Auxiliary JSON | `link-routes.json`, `pdf-index.json`, `ijmb-rows.json`, `link-routes.json` | Build | Link targets, PDFs, IJMB cards |
| Dossier inventory | `reverse-engineering/inventory/*.json` | Offline | Counts/exams/routes/tokens |

All application data is committed. No runtime database or API is required to build the site.

---

## Question bank

### File layout

```
src/data/bank/
├── jamb.json          390 paper routes
├── waec.json          621
├── neco.json          259
├── jupeb.json         207
├── ijmb.json          352
├── waec-gce.json       11
├── neco-gce.json       10
├── _manifest.json     aggregate stats
└── _bank-stats.json   duplicate stats for tooling
```

Each file is a `Record<route, PaperQuestions>`.

### `PaperQuestions`

| Field | Type | Meaning |
| --- | --- | --- |
| `route` | string | Canonical URL, also the lookup key |
| `exam` | string | Board slug: `jamb`, `waec`, `waec-gce`, `neco`, `neco-gce`, `jupeb`, `ijmb` |
| `subject` | string | Subject slug, e.g. `mathematics` |
| `year` | number | Exam year |
| `section` | string | URL section, e.g. `objective`, `part_two` |
| `program` | string | Source programme label, e.g. `JAMB`, `NECO-INT` |
| `subjectCode` | string | Official code, e.g. `MAT` |
| `subjectName` | string | Display name, e.g. `Mathematics` |
| `paperCode` | string | Source paper code, e.g. `objective` |
| `kind` | string | `past` for real sittings |
| `durationMinutes` | number \| null | Published exam duration |
| `instructions` | string | Free-text paper instructions |
| `access` | string | `preview` when the paper is sampleable |
| `totalQuestionCount` | number | Questions in the full source paper |
| `lockedQuestionCount` | number | Questions behind the source gate |
| `sections` | `PaperSection[]` | Section headers with code/title/sortOrder |
| `questions` | `Question[]` | All captured questions, including locked records |

**Important:** the bank contains locked records too. They are not published by the clone’s viewer;
`src` marks where each record came from. The presence of a locked record is not the same as having
its answer key — answer data was never anonymously available.

### `PaperSection`

| Field | Type | Meaning |
| --- | --- | --- |
| `code` | string | Section code used by `question.sc`, e.g. `001` |
| `title` | string \| null | Section title, e.g. `Nature of Accounting and Double Entry` |
| `sortOrder` | number | Display order |

### `Question`

| Field | Type | Meaning |
| --- | --- | --- |
| `n` | number | 1-based display number in the paper |
| `sc` | string \| null | Section code, matches `sections[].code` |
| `rt` | string | `mcq`, `open_ended`, `theory`, `mixed` |
| `h` | string | Stem HTML, with maths sentinels |
| `ch` | `Choice[]` | Options; empty for free-response items |
| `ss` | string | Shared stimulus (passage/diagram) for a question group |
| `is` | string | Per-item stem following the shared stimulus |
| `tp` | string[] | Human-readable topic names |
| `tc` | string[] | Topic slugs |
| `pg` | string \| null | Group id for items sharing a stimulus |
| `src` | `preview` \| `locked` \| `locked-outline` | Where the record came from |

### `Choice`

| Field | Type | Meaning |
| --- | --- | --- |
| `l` | string | Option letter: `A`, `B`, `C`, `D`, `E`, … |
| `h` | string | Option body HTML with maths sentinels |

### Maths sentinels

LaTeX runs are stored with C0 control characters so `$` in currency prose is never mistaken for
maths:

| Constant | Character | Meaning |
| --- | --- | --- |
| `MATH_OPEN` | `\u0001` | Opens a maths run |
| `MATH_CLOSE` | `\u0002` | Closes a maths run |
| `MATH_DISPLAY` | `\u0003` | Immediately after open → display/block maths |

```
 MATH_OPEN + <latex> + MATH_CLOSE                       → inline maths
 MATH_OPEN + MATH_DISPLAY + <latex> + MATH_CLOSE        → display maths
```

`src/lib/rich.ts` splits on these sentinels and hands the enclosed LaTeX to KaTeX at build time.

---

## Topics

One file per topic route:

```
src/data/topics/<exam>/<subject>/<slug>.json
```

| Field | Type | Meaning |
| --- | --- | --- |
| `route` | string | `/{exam}/{subject}/topics/{slug}` |
| `exam` | string | Board slug |
| `subject` | string | Subject slug |
| `slug` | string | Topic slug |
| `title` | string | SEO title |
| `description` | string | SEO description with question count and year span |
| `eyebrow` | string | Page eyebrow |
| `h1` | string | On-page heading |
| `questions` | number | Topic question count across the subject |
| `years` | [number, number] | First and last year the topic appears |
| `content` | string \| null | Verbatim lesson HTML; null for 1,792 topics |
| `preview` | `TopicPreviewRef[]` | Exactly three real question refs |
| `examYears` | number | Number of distinct years with this topic |

### `TopicPreviewRef`

| Field | Type | Meaning |
| --- | --- | --- |
| `year` | number | Paper year |
| `section` | string | Paper section slug |
| `sitting` | string | Empty or `a`/`b` for IJMB |
| `n` | number | Question number in that paper |

The topic page resolves each ref through the question bank to render the real question.

---

## Secondary pages

```
src/data/secondary/<generated-name>.json
```

| Field | Type | Meaning |
| --- | --- | --- |
| `route` | string | Source route |
| `title` | string | Captured title |
| `description` | string | Captured meta description |
| `h1` | string | Captured page heading |
| `content` | string | Normalised main-content HTML, verbatim |

The clone wraps `content` in its own `BaseLayout`, so the chrome (header, footer, theme, focus) is
consistent with the rest of the site while the body stays source-exact.

---

## News

`src/data/generated/news.ts` exports:

### `NewsItem`

| Field | Type | Meaning |
| --- | --- | --- |
| `slug` | string | URL slug |
| `title` | string | Article title |
| `excerpt` | string | RSS description |
| `category` | string | `Study guides`, `Deadlines`, `O-Level` |
| `date` | string | Human-readable date |
| `pubDate` | string | RSS pub date |
| `href` | string | Canonical `/news/...` route |
| `image` | string | Thumbnail URL |

`NEWS_ROUTES: string[]` holds the 114 sitemap routes. The catch-all news page also consumes
`link-routes.json` for category/tag/programme/school routes.

---

## Exam registry

`src/data/exams.ts` defines the five primary boards:

| Field | Type | Meaning |
| --- | --- | --- |
| `id` | `ExamId` | `jamb` \| `waec` \| `neco` \| `jupeb` \| `ijmb` |
| `path` | string | URL prefix |
| `name` | string | Display name |
| `short` | string | Badge label, e.g. `UTME` |
| `tagline`, `description` | string | Public copy |
| `track` | `olevel` \| `alevel` | Navigation mode |
| `logo` | string | Board logo asset |
| `yearRange` | string | Published year range |
| `stats` | object | `papers`, `questions`, `subjects`, `from`, `to` |
| `subjects` | `Subject[]` | slug, name, from, to, years |
| `packSubjects` | object[] | Study-pack subject + topic count |
| `accent` | string | Accent token |

GCE variants are registered in `src/lib/catalog.ts` `BOARDS` and served by the same page templates.

---

## IJMB rows

`src/data/ijmb-rows.json`:

```
{
  "accounting": {
    "2014": [
      { "label": "Paper One", "href": "/ijmb/accounting/2014/part_one", "questions": 6 },
      { "label": "Paper Two", "href": "/ijmb/accounting/2014/part_two", "questions": 4 }
    ],
    ...
  },
  ...
}
```

Used by the IJMB subject page to render year cards in Paper One / Paper Two / Paper Three order
instead of alphabetical section order.

---

## PDF index

`src/data/pdf-index.json`:

```
{
  "<exam>": {
    "<subject-slug>": {
      "<year>": [
        { "label": "Objective", "file": "objective", "section": "objective",
          "sitting": null, "code": "BIO" }
      ]
    }
  }
}
```

Download URL:

```
https://media.studentfirst.ng/pq-pdf/{programmeCode}/{code}/{year}/{file}.pdf
```

`programmeCode` mapping: `jamb → JAMB`, `waec → WAEC-SSCE`, `neco → NECO-INT`, `jupeb → JUPEB`,
`ijmb → IJMB`.

---

## Route and link indexes

| File | Shape | Purpose |
| --- | --- | --- |
| `src/data/generated/routes.ts` | `ROUTES: string[]` | 4,083 unique sitemap routes |
| `src/data/link-routes.json` | `string[]` | 2,138 crawl-only link targets |
| `src/data/generated/papers.ts` | `PAPERS` | Subject-year/section index derived from the bank |
| `src/data/generated/topics.ts` | `TOPICS_ROUTES` | 1,936 topic routes |
| `src/data/generated/syllabus.ts` | `SYLLABUS_ROUTES: string[]` | 138 syllabus routes |
| `src/data/generated/_stats.json` | object | Generated totals |

`PAPERS` and `TOPICS_ROUTES` are build-time conveniences; the question bank and topic files remain
the source of truth.

---

## Dossier inventory

Generated by `scripts/build-re-inventory.mjs`:

| File | Contents |
| --- | --- |
| `counts.json` | Source/built counts, bank stats, topic/news/PDF/secondary stats |
| `exams.json` | Per-exam route/paper/topic/bank/PDF counts |
| `routes.json` | `source`, `built`, `linkTargets` URL arrays |
| `subjects.json` | Per-exam subject and study-pack catalogues |
| `design-tokens.json` | Theme/light/dark declarations and motion values |

These files are derived, never hand-edited.

---

## Server-only entities (specified, not committed)

The public site implies these backend records. They are described here so a future implementation
has a contract; no fake data is committed for them.

### Account

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Inferred from `/questions/{uuid}` style |
| `email` | string | Captured by the PDF gate and auth forms |
| `name` | string | Display name |
| `verified` | boolean | `/activate` flow |
| `plan` | string | Free / Study Pack / Teacher Pro |
| `createdAt` | datetime | Inferred |

### Attempt

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Attempt id |
| `userId` | uuid | Owner |
| `paperRoute` | string | FK to a paper |
| `answers` | `{ n: number, choice: string }[]` | Per-question answers |
| `startedAt`, `submittedAt` | datetime | Timing |
| `score` | number | Derived |
| `durationSeconds` | number | Timed CBT |

### Order and entitlement

| Field | Type | Notes |
| --- | --- | --- |
| `id` | uuid | Order id |
| `userId` | uuid | Buyer |
| `product` | string | Study pack / pin |
| `amount` | number | ₦ price |
| `status` | string | pending / paid / refunded |
| `entitlement` | string | What the user unlocked |

### Bookmark, report, class

- Bookmark: `userId`, `paperRoute`, `questionNumber`, `createdAt`.
- Report: `userId`, `questionRef`, `reason`, `status`.
- Class: `teacherId`, `code`, `students[]`, `assignedSubjects[]`, `tests[]`.

All of these are **inferred** from URLs and public copy. They are not present in the repository.

---

## Backend endpoint contract (observed in client code)

REA recovered these from the shipped client bundles; see
[`12-runtime-code.md`](12-runtime-code.md) for evidence IDs.

| Group | Endpoints | Notes |
| --- | --- | --- |
| Auth | `/api/auth/{get-session,sign-in/email,sign-up/email,sign-out,update-user,change-email,change-password,verify-email,delete-user,revoke-session,revoke-sessions,revoke-other-sessions,two-factor/*,admin/impersonate-user,admin/stop-impersonating}` | Cookie sessions, `credentials: include` |
| Profile | `/v1/me` | 5-second client cache |
| Questions | `/v1/past-questions/{program}/{subject}/{year}/{section}?offset=&limit=&track=` | Sealed; anonymous preview, study session for full paper |
| CBT | `/v1/simulations` (`POST`), `/attempts/{id}` | Custom builder + in-progress resume |
| CMS | `/_emdash/api/auth/me`, `/_emdash/api/visual-editing/toolbar-labels` | Role >= 30 editor gate |
| Islands | `/_server-islands/ScoreboardData?e=…&p=…&s=` | Signed Astro server island |
| Comments | `/api/news/comment-identity`, `/_emdash/api/comments/posts/{id}` | Turnstile-gated, identity required |

API responses may be sealed: `{ sealed: 1, kid: "k1", iv, data, z }` with AES-GCM decryption and
optional gzip. `ApiError` carries `status`, `code`, `attemptId`, `inProgressProgram`,
`inProgressKind` and `inProgressSubjectName`.

No server handlers, schemas or answer records were recovered; only the client-facing contract.

---

## Data invariants

Enforced by `npm test`:

1. Every paper route in the bank is present in the generated paper index.
2. Every topic preview ref resolves to a real paper and question number.
3. Every route in `link-routes.json` is generated by some page.
4. The built site has no internal `href` without a target.
5. Bank aggregate stats match the sum of records.
6. Per-exam counts match the published totals where the source publishes them.

Enforced by `node scripts/audit-links.mjs`:

- Full crawl of `dist/`, extraction of all internal links, comparison against generated paths,
  zero failures.

---

## Why JSON, not a database

- The archive is immutable after capture; a database would add moving parts with no benefit.
- The data is auditable in the repo: every question is a line in a committed JSON file.
- The build is reproducible offline.
- Page generation needs random access by route, which a `Record<route, record>` provides.
- 57,914 questions are manageable as ~20 MB of JSON; the build reads them once.

The trade-off is that dynamic features (auth, attempts, scores) cannot be added to the static build.
They are documented as a separate backend contract rather than faked in JSON.
