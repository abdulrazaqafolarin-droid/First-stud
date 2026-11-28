# 01 — Product and strategy

## One-line description

StudentFirst is a Nigerian exam-prep platform that combines a deep past-question archive, syllabus
and topic notes, timed CBT practice, downloadable PDFs, study packs, teacher tools and exam news for
every major Nigerian exam track.

The public tagline is exact:

> **Past questions and prep with news for every Nigerian exam track.**
>
> **No student will be left behind!**

The footer and metadata add:

> StudentFirst helps Nigerian students prepare for JAMB, WAEC, NECO, JUPEB and IJMB with past
> questions, notes, and exam practice online and offline.

---

## Audience

| Segment | Need | Surface built for them |
| --- | --- | --- |
| **O-Level candidates** (WAEC, NECO, JAMB UTME) | Pass SSCE/UTME; practise real questions by year and topic | `/waec`, `/neco`, `/jamb`, `/olevel`, subject archives, CBT |
| **A-Level / direct-entry candidates** (JUPEB, IJMB) | University foundation programme; paper-by-paper practice | `/jupeb`, `/ijmb`, `/alevel`, IJMB part-one/two/three pages |
| **Teachers and tutorial centres** | Set and mark tests from real past questions; track students | `/teachers`, `/teach`, `/teach/tests`, `/teach/classes`, `/teach/pro` |
| **Resellers / cafés / school reps** | Buy pins and resell at their own price | `/agents`, `/shop`, pins |
| **Parents and schools** | Trustworthy, affordable exam prep | Study packs, news, “No student left behind” mission |
| **News readers** | Exam dates, results, deadlines, study guides | `/news`, RSS, categories/tags/programmes |

The tone is direct and second-person. Copy speaks to a student preparing for a specific paper, not
to a generic “learner”.

---

## Product surfaces

### 1. The public archive (the acquisition engine)

Every board has:

- an exam hub (`/{exam}`) with a paper finder, subject grid, study-pack pitch, WordLab promo,
  “About the exam” block and FAQ;
- subject archives (`/{exam}/{subject}`) with year cards, most-examined topics, PDF table and FAQ;
- paper pages (`/{exam}/{subject}/{year}/{section}`) with three free questions and a locked outline;
- topic pages (`/{exam}/{subject}/topics/{slug}`) with metadata, three practice questions and, for
  144 topics, full lesson notes;
- syllabus pages (`/{exam}/syllabus` and `/{exam}/syllabus/{subject}`).

This is the SEO and trust layer. It is free, indexable and extremely granular: board × subject ×
year × section × topic.

### 2. Practice (the habit layer)

- **CBT simulator** (`/cbt`): timed, mixed-board practice.
- **CBT app** (`/cbt-app`): desktop/offline computer app with real exam tools.
- **Mobile app** (`/mobile-app`): phone practice.
- **WordLab** (`/wordlab`): vocabulary/language drills with lists, progress and revision routes.
- **Scoreboard** (`/scoreboard`): public ranking surface.
- **Questions** (`/questions`, `/questions/{uuid}`, `/questions/ask`): question browser and ask-a-
  question surface.

### 3. Paid prep (the revenue layer)

| Product | Observed price | Notes |
| --- | --- | --- |
| JAMB Study Pack 2027 | ₦2,500 (was ₦3,000) | Countdown: 108 days |
| WAEC Study Pack 2027 | ₦2,500 (was ₦3,000) | Countdown: 165 days |
| NECO Study Pack 2027 | ₦2,500 (was ₦3,000) | Countdown: 125 days |
| JUPEB Study Pack 2027 | ₦4,000 (was ₦5,000) | Countdown: 247 days |
| IJMB Study Pack 2027 | ₦4,000 (was ₦5,000) | Countdown: 199 days |
| Teacher Pro | ₦7,500 per term | Free to start |
| Pins | O-Level, A-Level, Combo | Sold through `/shop`; agents resell |
| Audiobook | The Lekki Headmaster, 12 chapters | JAMB novel, read aloud |

The pricing is framed as a discount with urgency (“2027 Study Packs”, countdowns, “was/now”). The
teacher plan is framed as a free entry point with an upgrade.

### 4. Distribution and community

- WhatsApp channel and direct WhatsApp contact.
- Social links in the footer.
- Email capture before PDF downloads.
- Agents/resellers who sell pins to cafés, schools and local reps.
- News as a retention and SEO surface, with RSS and category/tag/programme feeds.

### 5. Offline and low-bandwidth

The site repeatedly promises “works offline”, “download the PDF”, “CBT app”, “mobile app” and an
audiobook. This is a deliberate answer to Nigerian bandwidth and power constraints. The clone keeps
the PDF links, the app pages and the audiobook page copy; the native apps themselves are external.

---

## Business model (observed and inferred)

### Observed

- Study packs and Teacher Pro have prices.
- Pins are sold through `/shop`; `/agents` recruits resellers.
- PDFs are free but gated by email.
- The archive is free to browse with a three-question preview.
- The site advertises “worked answers”, “timed CBT”, “a full year” and “works offline”.

### Inferred

- **Freemium archive → account → paid pack.** The three-question preview creates a concrete value
  gap: the student can see the paper is real, then must sign in to continue.
- **Email list as an asset.** The PDF gate captures email before a free download and promises to
  email the link again.
- **Teacher SaaS as expansion revenue.** Teachers bring cohorts; the free tier seeds adoption.
- **Agent/reseller distribution.** Pins let local cafés and school reps sell without StudentFirst
  building a physical distribution network.
- **SEO compounding.** Programmatic pages target long-tail queries (“2018 JAMB Biology past
  questions”, “WAEC Civic Education most tested topics”) and link to each other.

---

## Strategy visible in the information architecture

1. **Own the long tail.** Every board, subject, year, section and topic gets a page. The sitemap is
   the product roadmap.
2. **Make the archive obviously real.** Exact counts, year ranges, paper codes, question numbers and
   topic frequencies are shown everywhere.
3. **Give value before asking for an account.** Three full questions, full topic notes on 144 pages,
   free PDFs behind a light email gate.
4. **Convert at the moment of intent.** The locked section sits directly below the free questions;
   the study-pack pitch sits on the exam hub and subject page; the PDF gate appears on download.
5. **Serve the whole exam ecosystem.** Students, teachers, resellers, cafés and news readers are all
   addressed on the home page.
6. **Reduce friction.** Zero-radius utilitarian UI, dense information, mobile-first tabs, offline
   promises, WhatsApp support.

---

## Trust signals

- “57,914 questions” and “1,850 papers” style counts.
- Year ranges per board (JAMB/WAEC/NECO 1978–2026, JUPEB 2014–2026, IJMB 2007–2026).
- “Most examined” topic rankings derived from question frequency.
- Exact paper codes (`JAMB`, `WAEC`, `NECO`, `JUPEB`, `IJMB`) and section labels.
- “Worked answers”, “timed CBT”, “a full year”, “works offline”.
- A public mission statement and a named contact email (`studentfirstng@gmail.com`).
- Social proof through news, scoreboard and WhatsApp community.

---

## Voice and tone

| Attribute | Evidence |
| --- | --- |
| Direct | “Teach the class. We set and mark the tests.” |
| Exam-specific | “2026 WAEC Biology Objective Past Questions and Answers” |
| Nigerian | ₦ pricing, JAMB/WAEC/NECO/JUPEB/IJMB, “cafés, schools, reps” |
| Reassuring | “No student will be left behind!” |
| Urgent | Countdowns, “was/now”, “New”, “Coming soon” |
| Practical | “Works offline”, “Download the PDF”, “Install the app” |

Avoided: corporate abstraction, stock-photo lifestyle copy, gamified jargon, long onboarding
funnels.

---

## What the product is not

- Not a generic MOOC or video-first LMS.
- Not a school management system (teacher tools are test-setting and class tracking).
- Not a news publisher first; news supports the exam-prep funnel.
- Not a marketplace with open contributions; content is centrally curated.

The centre of gravity is always the paper: a real past paper, a real year, a real question, a real
answer path.
