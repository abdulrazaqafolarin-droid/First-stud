# 06 — Content inventory

This is a census of the content captured from studentfirst.ng. Numbers come from
`scripts/build-re-inventory.mjs`; the machine-readable version is in
[`inventory/`](inventory/).

---

## Exam census

| Exam | Track | Published years | Published papers | Published questions | Bank routes | Bank questions | Subjects | Topic pages | Notes | PDF files |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| JAMB | O-Level | 1978–2026 | 390 | 20,319 | 390 | 20,319 | 13 | 330 | 132 | 12 |
| WAEC / GCE | O-Level | 1978–2026 | 621 | 18,948 | 621 | 18,948 | 21 | 555 | 0 | 27 |
| NECO / GCE | O-Level | 1978–2026 | 259 | 8,880 | 259 | 8,879 | 22 | 527 | 0 | 22 |
| JUPEB | A-Level | 2014–2026 | 207 | 5,583 | 207 | 5,583 | 10 | 272 | 12 | 62 |
| IJMB | A-Level | 2010–2026 | 336 | 3,272 | 352 | 3,330 | 11 | 20 | 0 | 24 |
| WAEC GCE | O-Level | 2024–2025 | — | — | 11 | 528 | 9 | 168 | 0 | 0 |
| NECO GCE | O-Level | 2024–2025 | — | — | 10 | 327 | 4 | 64 | 0 | 0 |
| **Total** | | **1978–2026** | **1,813+** | **57,002+** | **1,850** | **57,914** | **90+13** | **1,936** | **144** | **147** |

Notes:

- “Published papers/questions” are the aggregate totals printed on the source site.
- “Bank routes/questions” are what the archive actually exposes. The difference is mostly the 43
  IJMB A/B sitting variants and one NECO question count discrepancy in the source data.
- JAMB, WAEC, NECO, JUPEB and IJMB have 90 canonical subject archives in the sitemaps. The GCE
  variants add 13 more subject routes (9 + 4), making 103 distinct subject boards.
- The clone builds 150 subject pages: 90 canonical + 60 crawl-discovered stubs.

---

## Subject catalogue

Full slugs, names, year ranges and counts are in
[`inventory/subjects.json`](inventory/subjects.json). Summary:

### JAMB — 13 subjects

Biology, Chemistry, Christian Religious Studies, Commerce, Computer Studies, Economics, English
Language, Financial Accounting, Government, Islamic Religious Studies, Literature in English,
Mathematics, Physics.

### WAEC — 21 subjects

Agricultural Science, Animal Husbandry, Biology, Chemistry, Christian Religious Studies, Civic
Education, Commerce, Computer Studies, Dyeing and Bleaching, Economics, English Language, Financial
Accounting, Foods and Nutrition, Further Mathematics, Government, ICT, Islamic Religious Studies,
Literature in English, Marketing, Mathematics, Physics.

### NECO — 22 subjects

Agricultural Science, Animal Husbandry, Biology, Chemistry, Christian Religious Studies, Civic
Education, Commerce, Computer Studies, Data Processing, Economics, English Language, Financial
Accounting, Further Mathematics, Geography, Government, Islamic Religious Studies, Literature in
English, Marketing, Mathematics, Physical Education, Physics, Technical Drawing.

### JUPEB — 10 subjects

Biology, Business Studies, Chemistry, Christian Religious Studies, Economics, Financial Accounting,
Government, Literature in English, Mathematics, Physics.

### IJMB — 11 subjects

Biology, Business Studies, Chemistry, Christian Religious Studies, Economics, Financial Accounting,
Government, Islamic Religious Studies, Literature in English, Mathematics, Physics.

### GCE variants

- **WAEC GCE (9):** Agriculture, Biology, Civic Education, Economics, English, Further Mathematics,
  Literature, Mathematics, Physics.
- **NECO GCE (4):** Accounting, Civic Education, Commerce, Marketing.

---

## Question bank

| Metric | Count |
| --- | ---: |
| Paper routes with question data | 1,850 |
| Questions | 57,914 |
| Answer choices | 209,267 |
| Questions with images | 415 |
| Questions with topic metadata | 10,840 |
| Empty stems preserved | 2,451 |
| Distinct years | 49 (1978–2026) |

### By question type

| Type | Count | Share |
| --- | ---: | ---: |
| `mcq` | 49,834 | 86.0% |
| `open_ended` | 5,816 | 10.0% |
| `theory` | 2,006 | 3.5% |
| `mixed` | 258 | 0.4% |

Multiple-choice dominates, which matches the CBT-first product. Theory/open-ended questions are
concentrated in WAEC/NECO/JUPEB essay papers.

### By paper section

| Section | Papers | Boards |
| --- | ---: | --- |
| `objective` | 876 | JAMB, WAEC, NECO, GCE |
| `theory` | 434 | WAEC, NECO, JUPEB |
| `part_one` | 124 | IJMB |
| `part_two` | 122 | IJMB |
| `part_three` | 106 | IJMB (includes A/B sittings) |
| `practical` | 113 | WAEC, NECO, JUPEB |
| `essay` | 37 | WAEC, NECO |
| `oral` | 38 | JAMB |

### By exam

| Exam | Routes | Questions |
| --- | ---: | ---: |
| JAMB | 390 | 20,319 |
| WAEC | 621 | 18,948 |
| NECO | 259 | 8,879 |
| JUPEB | 207 | 5,583 |
| IJMB | 352 | 3,330 |
| WAEC GCE | 11 | 528 |
| NECO GCE | 10 | 327 |

### IJMB dual sittings

IJMB part-three papers have two sittings (A and B) behind one canonical route. The source subject
cards link to `?sitting=a` and `?sitting=b` variants. 13 subject-year combinations produce **43
extra sitting routes** beyond the sitemap. The clone pre-renders both panels and switches them from
the query string at runtime.

---

## Topics and notes

| Metric | Count |
| --- | ---: |
| Topic pages | 1,936 |
| Topic pages with three preview questions | 1,936 (100%) |
| Topic pages with full lesson notes | 144 (7.4%) |
| Lesson HTML volume | 4.19 MB |
| Largest single lesson | 108,486 characters |
| Smallest single lesson | 6,566 characters |

### Topics by exam

| Exam | Topics | With notes |
| --- | ---: | ---: |
| JAMB | 330 | 132 |
| WAEC | 555 | 0 |
| NECO | 527 | 0 |
| JUPEB | 272 | 12 |
| IJMB | 20 | 0 |
| WAEC GCE | 168 | 0 |
| NECO GCE | 64 | 0 |

The uneven distribution is a source fact, not a scrape failure: the site publishes full notes almost
exclusively for JAMB (and a few JUPEB) topics. Every other topic page is a metadata + practice page:
question count, year span, three real questions and a sign-in CTA.

---

## News and editorial

| Metric | Count |
| --- | ---: |
| RSS items | 30 |
| News sitemap routes | 114 |
| Captured news articles | 108 |
| Captured schools index | 1 |
| News categories | 3 in RSS (Study guides 28, Deadlines 1, O-Level 1) |
| Built category pages | 8 |
| Built tag pages | 11 |
| Built programme pages | 6 |
| Built news articles | 117 (108 full bodies + 9 RSS excerpts) |
| Total editorial/platform captures | 176 |

### Secondary captures by surface

| Surface | Captures |
| --- | ---: |
| News articles | 108 |
| News schools | 1 |
| Questions (index, ask, 21 UUID pages) | 23 |
| NECO GCE exam reports | 5 |
| Teach / Teachers | 6 |
| Help | 2 |
| Study packs / packs | 3 |
| Exam-level news/wordlab pages | 11 |
| Other platform pages (FAQ, shop, agents, CBT, apps, legal, scoreboard, …) | 19 |

The 176 captures are stored under `src/data/secondary/` as normalised main-content HTML. They are
rendered inside the clone’s own page chrome.

---

## Syllabus

| Metric | Count |
| --- | ---: |
| Source syllabus routes | 138 |
| Built syllabus pages | 156 |
| JAMB | 26 built |
| WAEC | 39 built |
| NECO | 40 built |
| JUPEB | 21 built |
| IJMB | 15 built |
| WAEC GCE | 10 built |
| NECO GCE | 5 built |

Syllabus subject pages are generated from the topic index: they list the topics that appear in past
questions with their question counts. The original site also labels science/arts/commercial groups
for some boards.

---

## PDFs

| Metric | Count |
| --- | ---: |
| Subject-year buckets | 73 |
| PDF files | 147 |
| JAMB | 12 buckets / 12 files |
| WAEC | 12 / 27 |
| NECO | 10 / 22 |
| JUPEB | 30 / 62 |
| IJMB | 9 / 24 |

CDN pattern:

```
https://media.studentfirst.ng/pq-pdf/{PROGRAMME}/{CODE}/{YEAR}/{FILE}.pdf
```

Programme codes: `JAMB`, `WAEC-SSCE`, `NECO-INT`, `JUPEB`, `IJMB`. The PDF index is committed at
`src/data/pdf-index.json`; every download link passes through the email gate.

---

## Courses

1,962 `/courses/{exam}-{subject}-2027/{topic}` landing pages were discovered by crawling topic-page
promos. They are not in any sitemap. The clone generates all of them from `link-routes.json`.

---

## Routes and pages

| Metric | Count |
| --- | ---: |
| Unique source routes | 4,083 |
| Crawl-discovered link targets | 2,138 |
| Built pages | 6,343 |
| Broken internal links | 0 |
| Generated test cases | 29 passing |

The full URL lists are in [`inventory/routes.json`](inventory/routes.json).

---

## Content provenance

| Tier | Source | Committed location | Mutability |
| --- | --- | --- | --- |
| P1 — verbatim data | SSR JSON from paper pages | `src/data/bank/` | Never edited |
| P2 — verbatim notes | Topic page lesson HTML | `src/data/topics/` | Never edited |
| P3 — verbatim copy | News/platform page main content | `src/data/secondary/` | Never edited |
| P4 — generated indexes | Sitemaps + RSS + crawl | `src/data/generated/`, `link-routes.json` | Regenerable |
| P5 — hand-transcribed | Exam registry, board copy, nav/footer, IJMB rows | `src/data/exams.ts`, `src/lib/board.ts`, `src/data/site.ts`, `ijmb-rows.json` | Reviewed |
| P6 — reconstructed templates | Page components and styles | `src/pages/`, `src/components/`, `src/styles/` | Owned by the clone |

Nothing in P1–P3 is paraphrased. Where data is missing (empty stems, absent notes, un-captured
answers), the gap is preserved and counted.

---

## Content integrity rules

1. Every sitemap route has a generated page.
2. Every internal link target has a generated page.
3. Every question retains its original number, stem HTML, options and source flag.
4. Empty stems are kept, not filled.
5. Topic preview questions cite a real paper route and question number.
6. PDF links point to the original CDN, not local copies.
7. News articles use captured bodies where available and RSS excerpts otherwise.
8. Counts in the UI are computed from the committed data, not hard-coded per page.
9. The inventory is regenerable from committed files with one command.
10. The link audit must report zero broken internal links.
