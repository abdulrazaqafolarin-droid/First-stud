# 04 — Design philosophy

This is an interpretation of the design decisions visible in the captured pages and stylesheet. It
is not a claim about the original team’s internal documents. Every principle below is tied to
evidence you can inspect in `reference/` or `src/styles/global.css`.

---

## The design DNA in one paragraph

StudentFirst looks like an exam archive that learned product design. The structure is deliberately
square, flat and dense — 1px borders, zero radius, 13px text, tabular numbers, no stock photography.
The colour system is a single authoritative purple against warm neutral surfaces, with small
functional tints for metadata. The interface behaves like a reference tool: every page answers
“which board, which subject, which year, which section, how many questions”, and every page offers a
next step into a paper, a topic, a PDF or a study pack. The design is not trying to be beautiful in
the decorative sense; it is trying to make a very large corpus feel navigable, credible and fast.

---

## Principle 1 — Content is the interface

The home page does not open with a lifestyle photo or an abstract illustration. It opens with a
headline, two buttons and three track rails of exam logos. The largest visual elements on a paper
page are the question text and the answer options. The largest elements on a subject page are the
year cards and the most-examined topic list.

**Evidence**

- Home hero: headline + “Start practicing” + “School news” + track rails.
- Paper page: toolbar, question cards, locked outline — no hero image.
- Subject page: year cards, ranked topics, PDF table, FAQ.
- News cards use the article image only as a thumbnail, not as a hero.

**Consequence:** the site can scale to thousands of pages without a bespoke art direction per page.
The design system is a frame; the data is the content.

---

## Principle 2 — Specificity builds trust

The site rarely says “prepare for your exams”. It says “2026 WAEC Biology Objective Past Questions
and Answers”, “2018 JAMB Biology Past Questions and Answers”, “NECO Biology 2026 Objective Past
Questions”. Counts, years, paper codes and question numbers are everywhere.

**Evidence**

- Per-board title templates in `src/lib/board.ts`.
- Paper header: eyebrow (`WAEC / GCE`), H1 (`2026 WAEC Biology Objective Past Questions`), paper
  code chip, year chip, question count.
- Subject page: “N questions · 2014–2026”.
- Topic page: “Asked in N papers · 2014–2026”.
- Question card: “Question 12 · JAMB 2018 · Objective”.

**Consequence:** a student can verify that the page is about their exact exam, not a generic quiz.
Specificity is the trust mechanism.

---

## Principle 3 — Free to try, sign in to master

The archive is open, but the complete paper is not. The first three questions are rendered in full;
the rest are a faded outline with a sign-in CTA. The gate is visible, explained and consistent.

**Evidence**

- `PaperViewer` renders `min(3, totalQuestionCount)` cards.
- `LockedSection` shows the remaining count, a blurred/faded outline and “Sign in to see all N
  questions”.
- The CTA carries `returnTo` and a `message` describing the paper.
- The PDF gate is a lighter version of the same idea: free download, email required.

**Consequence:** the value is demonstrated before the account is requested. The gate is a
conversion mechanism, not a bait-and-switch.

---

## Principle 4 — Search and cross-links over browsing

The site does not rely on a single hierarchical menu. It gives the user many ways to reach the same
paper: board → subject → year, search palette, most-examined topics, question topic chips, related
papers, PDF table, news links.

**Evidence**

- Header search opens a command palette filtered by board.
- Every exam page has a nine-tab programme sidebar, including Search.
- Question cards carry topic chips that link to topic pages.
- Topic pages cite the exact paper/year/number for each practice question.
- Subject pages rank the most-examined topics.
- News articles link to relevant exam pages.

**Consequence:** the site is a graph, not a tree. A student who lands on a topic page can reach the
paper, and a student who lands on a paper can reach the topic.

---

## Principle 5 — Square structure, soft metadata

The page skeleton is brutally square: zero-radius buttons, zero-radius cards, 1px borders, no
gradients. But the metadata chips, question cards, menus and dialogs are softly rounded. This is a
deliberate tension.

**Evidence**

- `--radius: 0` in the theme.
- Marketing buttons use `rounded-none` / no radius.
- Question cards use `rounded-lg`; option buttons `rounded-md`; chips `rounded-full` or `rounded-md`;
  dialogs `rounded-2xl`.
- Menus use `rounded-xl` with `shadow-lg`.

**Consequence:** the archive feels editorial and serious; the controls feel tactile and modern. The
user never confuses a decorative card with a button.

---

## Principle 6 — Density with breathing room

The site is information-dense, but not cramped. Body text is 13px on paper pages; cards use 8–12px
internal gaps; sections are separated by 40–64px; the max width is capped at 80–90rem.

**Evidence**

- Paper body: `text-[13px]`, `leading-relaxed`.
- Question card: `p-4`, `gap-3`, `space-y-2`.
- Section spacing: `py-10`–`py-16`.
- Container: `w-[min(100%-3rem,80rem)]` → `90rem` on large screens.

**Consequence:** a page can hold a toolbar, three long questions, a locked outline and a CTA without
feeling like a wall of text. Density is a feature for exam prep; the whitespace keeps it legible.

---

## Principle 7 — One accent, functional colour

Purple is the brand. Everything else is neutral or a muted functional tint. There is no rainbow of
category colours, no gradient hero, no decorative illustration palette.

**Evidence**

- Primary ramp: `#ebe8f7` → `#3317ac` → `#1c0d5f`.
- Metadata chips use low-saturation amber/blue/green/indigo tints.
- Error/success/warning are semantic tokens, not brand colours.
- The footer is the only large `primary-800` surface.

**Consequence:** the brand is recognisable across 6,000+ pages without art direction per page. Colour
is reserved for action and state.

---

## Principle 8 — Mobile-first, thumb-first

The mobile layout is not a compressed desktop. Programme tabs become a horizontal scrolling strip;
the header becomes a sheet; the paper toolbar sticks; buttons go full-width; the question cards
stack.

**Evidence**

- `ProgrammeTabs`: horizontal strip below `md`, sticky vertical list above.
- Header: mobile sheet trigger; desktop grid only at `lg`.
- Hero buttons: full-width on mobile, inline on `sm`.
- Paper toolbar: sticky, wraps into two rows on small screens.
- Touch targets: 44px minimum.

**Consequence:** the site is usable on a low-end phone on a slow connection, which is the actual
context for many Nigerian students.

---

## Principle 9 — Offline and low-bandwidth are product features

The site repeatedly promises “works offline”, “download the PDF”, “CBT app”, “mobile app” and an
audiobook. These are not footnotes; they are home-page sections.

**Evidence**

- Footer “Study offline” cards for CBT and mobile apps.
- Home CBT app section with screenshot gallery and install copy.
- PDF table on every subject page.
- Audiobook section for *The Lekki Headmaster*.
- “Works offline” in the shop feature list.

**Consequence:** the product is designed for intermittent connectivity and shared devices, not just
always-on broadband.

---

## Principle 10 — The same shell for every board

JAMB, WAEC, NECO, JUPEB, IJMB and the GCE variants share one page architecture. Only the copy rules
change: title order, “and Answers” suffix, intro paragraph, eyebrow, paper label.

**Evidence**

- `src/lib/board.ts` centralises the per-board copy differences.
- The same `ProgrammeTabs`, `ProgrammeSearch`, `QuestionCard`, `LockedSection` and `FaqAccordion`
  are used across boards.
- GCE variants reuse the WAEC/NECO shell with different labels.

**Consequence:** adding a board is a data change, not a redesign. The site can scale its taxonomy
without fragmenting the experience.

---

## Principle 11 — Conversion at the moment of intent

Every page has a next step, and the next step is placed where intent is highest:

- Paper page → locked section → sign in.
- Subject page → PDF table → email gate.
- Exam hub → study pack → checkout.
- Home → study packs / teachers / agents.
- Topic page → practice questions → paper.
- News article → exam page.

**Evidence**

- Locked section directly below the free questions.
- PDF table directly below the year cards.
- Study-pack pitch on the exam hub and home.
- Teacher/agent panels on the home page.
- FAQ at the bottom of subject pages, answering objections before the CTA.

**Consequence:** the site monetises without interrupting the reading experience. The gate is part of
the content flow, not a modal ambush.

---

## Principle 12 — SEO is a design constraint

The page templates are designed to produce unique, useful, indexable pages at scale: exact titles,
descriptions, canonical URLs, breadcrumb-like eyebrows, internal links, sitemaps and RSS.

**Evidence**

- 4,083 sitemap routes; 6,343 built pages.
- Per-board title/description templates.
- One H1 per page with the exact exam phrase.
- Year/section pages target long-tail queries.
- Topic pages target “most tested topics” queries.
- News taxonomy pages target category/tag/programme queries.

**Consequence:** design decisions that would hurt indexation (client-only rendering, thin pages,
duplicate titles) are avoided. The site is SSR-first.

---

## Voice and tone

| Attribute | How it shows up |
| --- | --- |
| Direct | “Teach the class. We set and mark the tests.” |
| Exam-specific | Board + subject + year + section in every heading |
| Nigerian | ₦, JAMB/WAEC/NECO/JUPEB/IJMB, “cafés, schools, reps” |
| Reassuring | “No student will be left behind!” |
| Urgent | Countdowns, “was/now”, “New”, “Coming soon” |
| Practical | “Works offline”, “Download the PDF”, “Install the app” |
| Non-corporate | Short sentences, second person, no jargon |

The voice is closer to a good teacher than a SaaS marketing team: clear, specific, slightly urgent,
never condescending.

---

## Composition patterns

### Home page rhythm

1. Hero (mission + tracks)
2. Latest news (lead + rail)
3. Study Packs (five cards, countdown, price)
4. For teachers (split panel + demo)
5. Audiobook (chapter list)
6. Popular papers (four board blocks, eight subjects each)
7. CBT app (screenshot gallery)
8. Social feed (exam news + socials)
9. Pins (O/A/Combo)
10. Agents (reseller panel)

The rhythm alternates **mission → proof → product → proof → product**. News and social proof sit
between commercial sections so the page never feels like a checkout.

### Paper page rhythm

```
eyebrow → H1 → share
toolbar (search · font size · calculator · print)
status (N questions · M free)
question card 1 (chips · stem · options · actions)
question card 2
question card 3
locked outline (fade + CTA)
```

This is a reading flow, not a dashboard. The only interruption is the gate, and it comes after the
student has already read three real questions.

### Subject page rhythm

```
eyebrow → H1 → intro
most-examined topics (ranked, with bars)
year cards (year · sections · question counts)
PDF table (year · paper · download)
FAQ
```

The page answers “what is tested”, “which years exist”, “can I download it” and “what do I get if I
sign in”, in that order.

---

## Anti-patterns the site avoids

| Anti-pattern | What the site does instead |
| --- | --- |
| Stock photography | Board logos, data, type |
| Autoplay video | Static screenshot gallery with install copy |
| Carousel | Grids and ranked lists |
| Excessive animation | 150ms state transitions, one fade-in |
| Rounded-everything | Square structure, rounded metadata |
| Dark patterns | Gate is labelled, free questions are real, price is shown |
| Fake urgency | Countdowns are tied to exam dates, “was/now” is explicit |
| Generic copy | Per-board titles and exam-specific labels |
| Infinite scroll | Paginated/indexed archives with sitemaps |
| Client-only rendering | SSR HTML for every route |

---

## The central tension

StudentFirst is simultaneously:

- **an archive** (free, comprehensive, reference-like) and
- **a business** (study packs, teacher plans, pins, agents).

The design resolves this by making the archive genuinely useful and the paid layer genuinely
additive: full papers, worked answers, offline apps, teacher tools, study packs. The free layer is
not crippled; it is a complete preview. The paid layer is the same content with the friction removed.

That is the design philosophy in one sentence: **make the corpus feel free, make the next step
obvious, and let the student decide when to pay.**
