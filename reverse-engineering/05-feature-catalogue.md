# 05 — Feature catalogue

Every feature observed on the public site — **123 in total** — with its observable contract and its
status in the clone. The status labels are defined in the
[dossier README](README.md#status-legend).

> **Reading the status column:** **Exact** and **Reproduced** are executable in this repository.
> **Shell** means the route and public copy exist but the action needs a backend. **Documented**
> means the feature is server-only or credential-gated and is specified here rather than executed.

---

## A. Discovery and navigation

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| A1 | Header mega-menu | Every page | Hover/focus/click opens a dropdown; Escape closes and returns focus; `aria-expanded` tracks state | **Reproduced** | `src/components/layout/Header.astro` |
| A2 | Track switching | Header | A-Level/O-Level items filter by page track; Study Packs/News/Questions stay | **Reproduced** | `html[data-track]` rules in `global.css`; `NAV.modes` |
| A3 | Mobile sheet | Header | Trigger toggles a full nav sheet; `aria-expanded`; same link tree | **Reproduced** | Header script |
| A4 | Theme toggle | Header | Light/dark; persisted in `localStorage.sf-theme`; pre-paint to avoid flash | **Reproduced** | `BaseLayout.astro` bootstrap |
| A5 | Footer | Every page | Four columns, brand block, “Study offline” app cards, social row, hidden papers-archive link | **Reproduced** | `src/components/layout/Footer.astro` |
| A6 | Programme tabs | Exam, subject, paper, topic, syllabus | Nine tabs; horizontal strip on mobile, sticky list on desktop; active `aria-current`; “See all” grid | **Reproduced** | `src/components/programme/ProgrammeTabs.astro` |
| A7 | Paper finder | Exam hub | Subject/year/section selects; “Find paper” navigates to the chosen paper | **Reproduced** | `src/pages/[exam]/index.astro` script |
| A8 | Search palette | Exam pages | Dialog over the board’s papers; filters by title/subject/year; keyboard navigation; empty state | **Reproduced** | `src/components/programme/ProgrammeSearch.astro` |
| A9 | Subject grid | Exam hub | Every subject with paper count and year range | **Reproduced** | Exam hub |
| A10 | Year cards | Subject page | Year + section links + question counts; IJMB part ordering | **Reproduced** | `src/lib/subject.ts` |
| A11 | Most-examined topics | Subject, paper, syllabus | Ranked topics with counts/bars; links to topic pages | **Reproduced** (computed from bank) | `src/lib/catalog.ts` |
| A12 | Eyebrow / breadcrumb cue | Every page | Board + subject + section label above the H1 | **Reproduced** | Page templates |
| A13 | Hidden papers archive | `/papers-archive` | `rel="nofollow"` link in footer; page explains the archive | **Shell** | Footer; catch-all |
| A14 | Sitemap + RSS | `/sitemap-index.xml`, `/news/rss.xml` | XML routes for crawlers | **Reproduced** | Astro sitemap; RSS endpoint |
| A15 | Legal/support pages | `/privacy`, `/terms`, `/faq`, `/help`, … | Verbatim policy/help copy | **Reproduced** | `src/data/secondary/` |

---

## B. Paper reading

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| B1 | Paper header | `/{board}/{subject}/{year}/{section}` | Eyebrow, H1 with board/subject/year/section, share button | **Reproduced** | Paper page |
| B2 | Three-question preview | Paper page | First `min(3, total)` questions rendered in full | **Reproduced** | `PaperViewer` |
| B3 | Question metadata chips | Question card | Subject, year, paper code, section, topic; topic chips link out | **Reproduced** | `QuestionCard.astro` |
| B4 | Maths rendering | Question stem/options | LaTeX rendered with KaTeX at build time | **Reproduced** | `src/lib/rich.ts`; `public/katex/` |
| B5 | Question images | Question card | Inline images from the media CDN; dashed placeholder if missing | **Reproduced** | 415 questions with images |
| B6 | Answer options | Question card | Lettered options, `aria-pressed`, selected styling | **Reproduced markup; inert** | Options are buttons with no scoring handler |
| B7 | Locked outline | Paper page | Remaining questions faded/blurred with a gradient; count shown | **Reproduced** | `LockedSection.astro` |
| B8 | Sign-in CTA | Paper/question | “Sign in for solution”; `returnTo` + message; `rel="nofollow"` | **Reproduced** | `QuestionCard`, `LockedSection` |
| B9 | Share paper | Paper header | Web Share API, clipboard fallback, “Link copied” label | **Reproduced** | Paper page script |
| B10 | Share question | Question card | Button exists with paper/number data | **Shell** | No handler in clone |
| B11 | Calculator | Paper toolbar | Button with `aria-expanded` | **Shell** | No calculator panel in clone |
| B12 | Print suppression | Paper body | Print CSS hides the question body and shows a “visit online” note | **Reproduced** | `print:hidden` rules |
| B13 | Empty paper state | Paper page | “This paper has no published questions yet” + browse another | **Reproduced** | `PaperViewer` |
| B14 | IJMB sitting chooser | IJMB part-three | No query → chooser; `?sitting=a|b` → selected paper, title/H1 updated | **Reproduced** | Paper page script; `ijmb-rows.json` |
| B15 | Board-specific copy | All paper pages | JAMB/WAEC/NECO/JUPEB/IJMB/GCE title, heading, intro, suffix rules | **Reproduced** | `src/lib/board.ts` |

---

## C. Topics, notes and syllabus

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| C1 | Topic metadata | `/{board}/{subject}/topics/{slug}` | Title, description, eyebrow, question count, year span | **Reproduced** | `src/data/topics/` |
| C2 | Lesson notes | 144 topic pages | Verbatim lesson HTML (4.19 MB), styled by `.prose-sf` | **Reproduced** | 132 JAMB + 12 JUPEB topics |
| C3 | Topic practice | Every topic page | Three real past questions with paper/year/number citations | **Reproduced** | `TopicPractice` in topic page |
| C4 | Topic → paper links | Topic page | Each preview cites and links its paper | **Reproduced** | Topic page |
| C5 | Syllabus hub | `/{board}/syllabus` | Subject list, including science/arts/commercial groups | **Reproduced** | `[exam]/syllabus.astro` |
| C6 | Syllabus subject page | `/{board}/syllabus/{subject}` | Topic list with question counts; links to topic pages | **Reproduced** (derived from bank) | `[exam]/syllabus/[subject].astro` |
| C7 | Notes index | `/{board}/notes` | Subjects with up to 8 topic links | **Reproduced** | `[exam]/notes.astro` |
| C8 | Novels tab | `/{board}/notes/{english|literature}/novel` | Route exists in the programme tabs | **Shell** | Catch-all page; novel content not captured |
| C9 | Oral English words | `/oral-words` | Public oral-word reference page | **Reproduced** | Secondary capture |
| C10 | WordLab | `/wordlab`, `/{board}/wordlab`, lists/progress/revision | Vocabulary/language drills | **Shell** | Board pages captured; progress needs an account |
| C11 | “Most examined” footer strip | Question card | Indigo strip naming the topic + question count + “Practise →” | **Reproduced** | `QuestionCard.astro` |

---

## D. Practice, assessment and media

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| D1 | CBT simulator | `/{board}/simulator`, `/cbt` | Timed mock from real past questions | **Shell** | Subject list + copy; no timer engine |
| D2 | CBT app | `/cbt-app` | Marketing page, screenshots, install/offline copy | **Reproduced marketing** | Secondary capture |
| D3 | Mobile app | `/mobile-app` | Marketing page, download links | **Reproduced marketing** | Secondary capture |
| D4 | Timed attempts | Dashboard/attempts | Start, submit, time remaining, auto-submit | **Documented** | Public copy only |
| D5 | Answer storage | Attempts | Per-question answers saved to an account | **Documented** | Public copy only |
| D6 | Scoring and feedback | Attempts | Instant score, correct answers, explanations | **Documented** | “Marked instantly” copy |
| D7 | Performance analytics | `/dashboard/performance` | Weak topics, score trends | **Documented** | Dashboard nav + teacher copy |
| D8 | Scoreboard | `/scoreboard` | Public ranking surface | **Reproduced copy; no live data** | Secondary capture |
| D9 | Bookmarks | `/dashboard/bookmarks` | Save questions/papers | **Documented** | Dashboard nav |
| D10 | Question board | `/questions`, `/questions/{uuid}` | Browse/ask questions; answers link to papers | **Reproduced copy + 23 captures** | Secondary captures |
| D11 | Ask a question | `/questions/ask` | Submission form | **Shell** | Route exists; no backend |
| D12 | Videos | `/videos` | Video lesson index | **Reproduced copy** | Secondary capture |
| D13 | Audiobook | Home section | *The Lekki Headmaster*, 12 chapters, play controls | **Shell** | Chapter list/copy; audio delivery external |
| D14 | Exam reports | `/neco/{subject}/exam-report/gce-2026` | NECO GCE exam report pages | **Reproduced** | 5 secondary captures |

---

## E. Accounts and personalisation

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| E1 | Login | `/login` | Email/password sign-in, return-to | **Shell** | Route + guest header |
| E2 | Sign-up | `/signup` | Account creation | **Shell** | Route + guest header |
| E3 | Forgot password | `/forgot-password` | Reset request | **Shell** | Route |
| E4 | Activate account | `/activate` | Email activation | **Shell** | Route |
| E5 | Profile | `/dashboard` | Account profile | **Shell** | Dashboard nav |
| E6 | My subjects | `/dashboard/plan` | Selected subjects/plan | **Shell** | Dashboard nav |
| E7 | Bookmarks | `/dashboard/bookmarks` | Saved items | **Shell** | Dashboard nav |
| E8 | Exam attempts | `/dashboard/attempts` | Attempt history | **Shell** | Dashboard nav |
| E9 | Performance | `/dashboard/performance` | Weak topics/trends | **Shell** | Dashboard nav |
| E10 | Reports | `/dashboard/reports` | Generated reports | **Shell** | Dashboard nav |
| E11 | Orders | `/dashboard/orders` | Purchase history | **Shell** | Dashboard nav |
| E12 | Settings | `/dashboard/settings` | Account preferences | **Shell** | Dashboard nav |
| E13 | Auth-aware header | Every page | Guest: Sign in/Create account; user: dashboard/avatar | **Shell (guest state only)** | Header |
| E14 | Theme persistence | Every page | `sf-theme` survives navigation/reload | **Reproduced** | BaseLayout |

---

## F. Commerce and distribution

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| F1 | Study-pack cards | Home, `/study-packs` | Five boards, countdown, was/now price, CTA | **Reproduced** | Home `packs` array |
| F2 | Study-pack landing pages | `/study-packs/{board}-2027` | Subject list, “Topic 1 free on launch”, CTA | **Reproduced marketing** | Exam hub + captures |
| F3 | Checkout / order | `/study-packs/order` | Select pack, pay, receive entitlement | **Shell** | Route + copy; no payment provider |
| F4 | Pins | `/shop` | O-Level, A-Level, Combo | **Reproduced marketing** | Home pins + shop capture |
| F5 | Shop | `/shop` | Product catalogue | **Reproduced copy** | Secondary capture |
| F6 | Agents | `/agents` | Reseller pitch: buy a pack, set your price, cafés/schools/reps | **Reproduced marketing** | Home + capture |
| F7 | Teacher Pro | `/teach/pro`, `/teachers` | ₦7,500/term; free to start | **Reproduced marketing** | Home + captures |
| F8 | PDF email gate | Subject/PDF pages | Click download → dialog prefilled with paper name → email → open CDN PDF | **Reproduced client; no email backend** | `PdfGate.astro` |
| F9 | PDF downloads | Subject/PDF pages | 147 files across 73 buckets, direct CDN URLs | **Reproduced** | `pdf-index.json` |
| F10 | WhatsApp/social | Header/footer/home | Channel, chat, Facebook, X, Instagram, TikTok, YouTube | **Reproduced** | `SITE`/`SOCIALS` |
| F11 | Join class | `/join` | Enter a teacher’s class code | **Shell** | Route + capture |
| F12 | Study group | Study-pack copy | “with a study group” | **Documented** | Public copy only |

---

## G. News and editorial

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| G1 | News index | `/news` | Lead story, latest rail, category navigation | **Reproduced** | `news/index.astro` |
| G2 | Article page | `/news/{slug}` | Verbatim main-content HTML | **Reproduced (108 full bodies)** | `src/data/secondary/` |
| G3 | RSS-only articles | 9 articles | Title/excerpt/date only | **Reproduced excerpt** | RSS items without a capture |
| G4 | Category feed | `/news/category/{slug}` | Filtered article list | **Reproduced shell** | 8 categories |
| G5 | Tag feed | `/news/tag/{slug}` | Filtered article list | **Reproduced shell** | 11 tags |
| G6 | Programme feed | `/news/programme/{slug}` | Board-filtered news | **Reproduced shell** | 6 programmes |
| G7 | Schools | `/news/schools` | School news index | **Reproduced** | Secondary capture |
| G8 | RSS | `/news/rss.xml` | 30 latest items | **Reproduced** | RSS endpoint |
| G9 | Article images | News cards/articles | Source image URLs | **Reproduced** | `news.ts` |

---

## H. Teacher tools

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| H1 | Teachers marketing | `/teachers` | “Teach the class. We set and mark the tests.” | **Reproduced** | Home + capture |
| H2 | Teach landing | `/teach` | Teacher product overview | **Reproduced** | Secondary capture |
| H3 | Tests list | `/teach/tests` | Existing tests | **Shell** | Route + capture |
| H4 | New test | `/teach/tests/new` | Set a test from past questions | **Shell** | Route + capture |
| H5 | Classes | `/teach/classes` | Class roster | **Shell** | Route + capture |
| H6 | Teacher Pro | `/teach/pro` | Plan details | **Reproduced marketing** | Capture |
| H7 | Class analytics | Dashboard | Weakest topics, per-student results | **Documented** | “Marked instantly, with the class’s weakest topics” |
| H8 | Assign subject | Dashboard | Assign and follow students (coming soon) | **Documented** | Home copy |

---

## I. System, SEO and accessibility

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| I1 | SSR every route | All | Full HTML at request/build time | **Reproduced** | Astro static build |
| I2 | Sitemap | `/sitemap-index.xml` | All routes | **Reproduced** | Astro sitemap |
| I3 | Canonical URLs | All | Absolute canonical per page | **Reproduced** | BaseLayout |
| I4 | Open Graph/Twitter | All | Title, description, image, locale | **Reproduced** | BaseLayout |
| I5 | Per-board titles | All | Board-specific templates and suffix rules | **Reproduced** | `board.ts` |
| I6 | JSON-LD | News articles | `NewsArticle` schema in source HTML | **Not implemented** | Live article captures contain JSON-LD; clone emits none |
| I7 | Dark mode | All | Class-based, persisted, pre-paint | **Reproduced** | BaseLayout + tokens |
| I8 | Reduced motion | All | Animations/transitions reduced | **Reproduced** | `global.css` |
| I9 | Skip link/focus | All | Skip to content, 2px focus ring | **Reproduced** | BaseLayout/Header |
| I10 | Link integrity | Build | Every internal href has a page | **Reproduced** | `scripts/audit-links.mjs` |
| I11 | 404 page | `/404` | Not-found page | **Not captured** | No custom 404 in the snapshot |
| I12 | Cookie consent | All | Consent manager | **Not implemented** | Policy page exists; no banner captured |
| I13 | Analytics | All | Product analytics | **Not captured** | Not part of the public artifact |

---

## J. Runtime/client features recovered with REA

These rows come from the shipped client bundles documented in
[`12-runtime-code.md`](12-runtime-code.md), not from page copy. The client code is real; the server
behind it is not publicly available.

| ID | Feature | Surface | Observable behaviour | Status | Evidence |
| --- | --- | --- | --- | --- | --- |
| J1 | Email auth client | `/api/auth/*` | Sign-in, sign-up, sign-out, update user, email/password change, verify email, delete user | **Documented** | `auth-client.QqrVMWF5.js` |
| J2 | Session bootstrap | `/v1/me`, `getSession` | 5-second cached profile fetch with `getSession()` fallback | **Documented** | `me-profile`, `auth-session` |
| J3 | Auth chrome + analytics identity | Header | `data-auth`, localStorage hint, PostHog identify/reset, custom event | **Documented** | `auth-chrome.DZ7k4O89.js` |
| J4 | Session security | `/api/auth/*` | 2FA, revoke session(s), revoke other sessions, admin impersonation | **Documented** | `auth-client.QqrVMWF5.js` |
| J5 | Sealed API responses | API client | AES-GCM `k1` decrypt, optional gzip, `{sealed:1,kid,iv,data,z}` | **Documented** | `api-fetch.Bu92u9Np.js` |
| J6 | Attempt-conflict resume | Attempt start | 409 `attempt_in_progress` carries id/program/kind/subject; redirects to `/attempts/{id}` | **Documented** | `exam-start.DOTGtlrE.js` |
| J7 | Custom CBT builder | `/v1/simulations` | POST program/subjects/year/duration/customCbt; analytics `custom_cbt_started` | **Documented** | `CustomCbtBuilderClient.6YG-a94Q.js` |
| J8 | Attempt pages | `/attempts/{id}` | Timed attempt, simulation, practice pack and exam kinds | **Documented** | `exam-start`, `simulator` island |
| J9 | Scoreboard server island | `/_server-islands/ScoreboardData` | Signed server-rendered island filled after page load | **Documented** | `isolated/source-21-…js` |
| J10 | Analytics + session replay | All pages | PostHog capture/identify/reset, session replay, GA ID | **Documented** | `posthog-capture`, `SessionReplay` |
| J11 | Cookie consent module | All pages | `sf_consent` (`essential`/`all`), preference and change events | **Documented** | `cookie-consent.zHsCdF_m.js` |
| J12 | EmDash CMS toolbar | `/_emdash/*` | Editor flag, role >= 30 gate, `?_edit=1`, admin login redirect | **Documented** | `isolated/source-19-…js` |
| J13 | Auto/evening theme | All pages | Four theme modes; `auto` dark 19:00–06:00, default for students | **Shell** | `isolated/source-1-…js` |
| J14 | Exam live pill | Home/exam pages | now/today/tomorrow/ended states with discussion CTAs | **Documented** | `exam-live.BV3dIjyL.js` |

---

## What the clone deliberately does not fake

These are the features a static build cannot honestly execute:

- **Authentication and sessions.** No fake login, no fake account state, no fake dashboard data.
- **Answer keys and worked solutions.** They are behind the sign-in gate and were not available
  anonymously. The clone shows the gate, not invented answers.
- **Timed CBT engine.** The clone shows the simulator entry and subject list; it does not pretend to
  time, score or store an attempt.
- **Payments and entitlements.** Prices and pack pages are reproduced; checkout is a shell.
- **Teacher rosters and analytics.** The marketing and route shells exist; no student data is
  invented.
- **Email delivery.** The PDF gate validates and opens the CDN file; it does not send email.
- **Live scoreboard/WordLab progress.** The public copy exists; the data does not.

Everything else — the archive, the design system, the page templates, the navigation, the search,
the previews, the locked section, the PDF gate, the news, the legal pages and the link graph — is
executable in this repository.

---

## Feature completeness summary

The table below normalises the fine-grained statuses into four buckets. The precise per-feature
labels are in [`inventory/features.json`](inventory/features.json).

| Category | Reproduced / Exact | Shell | Documented | Not implemented / not captured |
| --- | ---: | ---: | ---: | ---: |
| Discovery/navigation | 14 | 1 | 0 | 0 |
| Paper reading | 12 | 2 | 0 | 0 |
| Topics/syllabus | 9 | 1 | 0 | 0 |
| Practice/media | 6 | 3 | 5 | 0 |
| Accounts | 1 | 13 | 0 | 0 |
| Commerce | 9 | 2 | 1 | 0 |
| News | 9 | 0 | 0 | 0 |
| Teacher tools | 3 | 3 | 2 | 0 |
| System/SEO | 9 | 0 | 0 | 4 |
| Runtime/client (REA) | 0 | 1 | 13 | 0 |
| **Total** | **72** | **26** | **21** | **4** |

The “Documented” rows are not failures of the clone; they are the parts of the product that only
exist on a server. The dossier specifies them so a future backend implementation has a contract.
