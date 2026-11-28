# 08 — Behaviour specifications

Interaction contracts for the components that do something. Each spec describes the observable
behaviour, the states, the keyboard model and the failure/no-JavaScript fallback. Where the clone
differs from the source, the difference is called out.

---

## 1. Theme bootstrap and toggle

**Trigger:** `<button>` in the header, available on every page.

**State:** `light | dark | system | auto`, stored as `localStorage.sf-theme`.

**Bootstrap (pre-paint, recovered from the live inline script):**

1. Read `localStorage.sf-theme`; accept only the four valid choices.
2. If absent, default to `auto` when `<html data-auth="user">`, otherwise `light`.
3. Resolve `system` via `matchMedia('(prefers-color-scheme: dark)')`.
4. Resolve `auto` as dark when the local hour is `>= 19` or `< 6` (7 pm–6 am).
5. Toggle `class="dark"` on `<html>`, set `html.style.colorScheme` and `html.dataset.theme`.
6. Do this in an inline script in `<head>` so the first paint is correct.

**Toggle (clone):** flips light/dark and persists the value. The `system`/`auto` modes are specified
but not implemented in the clone.

**Fallback:** without JavaScript the site renders in light mode; all content remains readable.

**Reduced motion:** theme transition is instant; no flash or fade.

---

## 2. Desktop mega-menu

**Triggers:** “A-Level”, “O-Level”, “Study Packs”.

**Open:** `mouseenter` on the wrapper, keyboard `focus` on the trigger, or click.

**Close:** `mouseleave`, second click, `Escape`, or focus moving away.

**ARIA:** trigger has `aria-expanded` and `aria-haspopup`; menu has a label.

**Keyboard:** Tab reaches every child link; Escape closes and returns focus to the trigger.

**Content:** icon, title, one-line copy per item; group label + copy above the grid; “New” badge on
Study Packs.

**Track filtering:** items with `data-nav-modes` are hidden unless their mode matches
`html[data-track]`.

---

## 3. Mobile nav sheet

**Trigger:** hamburger button, visible below `lg`.

**Open:** toggle `hidden` off the sheet, set `aria-expanded="true"`.

**Close:** trigger again, link click, or `Escape` (native dialog semantics where used).

**Content:** same nav tree as desktop, plus auth and theme controls.

**Fallback:** without JavaScript the sheet is hidden but the footer links remain usable.

---

## 4. Programme tabs

**Layout:** horizontal scrolling strip below `md`; sticky vertical list from `md`.

**Active tab:** `aria-current="page"`, primary text + underline/background.

**“See all” toggle:**

1. Button has `aria-expanded`.
2. Click toggles `hidden` on `[data-programme-grid]`.
3. All grid-toggle buttons on the page receive the same `aria-expanded` state.

**Novel tab target:** `/{board}/notes/english/novel` for JAMB, `/{board}/notes/literature/novel` for
all other boards.

**Fallback:** every tab is a normal `<a>`; navigation works without JavaScript.

---

## 5. Search palette

**Trigger:** “Search” tab/button on exam pages.

**Index:** embedded as `<script type="application/json">` with entries `{ t, m, href }` — title,
metadata, target.

**Open:**

1. Unhide the dialog and switch it to flex.
2. Clear the input.
3. Reset active index to 0.
4. Render the first 40 entries.
5. Focus the input.

**Typing:**

1. Trim and lowercase the query.
2. Filter `entry.q.includes(needle)`.
3. Cap results at 40.
4. Highlight the active row with `bg-accent`.
5. Toggle the empty-state message.

**Keyboard:**

| Key | Behaviour |
| --- | --- |
| `ArrowDown` | Move active index down, clamped |
| `ArrowUp` | Move active index up, clamped at 0 |
| `Enter` | Navigate to the active result |
| `Escape` | Close |

**Close:** close button, backdrop click, or Escape.

**Fallback:** every entry is an `<a>` in the server-rendered index where crawlers can see it; the
dialog is progressive enhancement.

---

## 6. Paper finder

**Form:** three `<select>`s — subject, year, section — plus “Find paper”.

**Index:** `paper-index` JSON: `subject → year → section[]`.

**Cascade:**

1. On subject change, rebuild the year options from that subject’s years, newest first; keep the
   previous year if still valid; then rebuild section options.
2. On year change, rebuild section options from `index[subject][year]`, labelled with spaces
   (`part_one` → `part one`).
3. If no subject/year is selected, show “Any year” / “Any section”.

**Submit:**

| Selection | Destination |
| --- | --- |
| No subject | `/{board}` |
| Subject, no year | `/{board}/{subject}` |
| Subject + year, no section | `/{board}/{subject}/{year}/{firstSection}` (falls back to `objective`) |
| All three | `/{board}/{subject}/{year}/{section}` |

**Fallback:** the form is a real GET form with named selects; without JavaScript the browser submits
query parameters instead of a clean URL.

---

## 7. FAQ accordion

**Structure:** independent items, not a single-open accordion.

**Trigger:** button with `aria-expanded`, `aria-controls`, numbered label and chevron.

**Toggle:**

1. Read current `aria-expanded`.
2. Flip it.
3. Set `data-open`/`data-closed` on the item and panel.
4. Set `panel.hidden` accordingly.
5. Chevron rotates 180° via `group-aria-expanded`.

**Initial state:** all panels closed (`data-closed`, `hidden`).

**Fallback:** if JavaScript is disabled, panels are hidden. The answer text is still present in the
DOM and can be exposed with a CSS override.

---

## 8. PDF email gate

**Trigger:** any link carrying `data-pq-pdf` plus programme/subject/year/paper data.

**On click:**

1. Prevent default navigation.
2. Store the CDN `href` as `pendingHref`.
3. Fill the dialog’s paper label with
   `{programme} {subject name} {year} {paper} PDF`.
4. Hide any previous error.
5. `dialog.showModal()`.

**Dialog contents:** heading “Get your free PDF”, sentence with the paper name, email field, optional
marketing checkbox, close button, submit.

**Typo suggestions:** on input, detect common domain misspellings (`gmial`, `gmai`, `gmail`,
`yahooo`, `hotmial`, `outlok`) and offer a corrected address in a small strip; clicking it replaces
the field and refocuses.

**Submit:**

1. `preventDefault`.
2. `form.reportValidity()`; stop if invalid.
3. Open `pendingHref` in a new tab with `noopener,noreferrer`.
4. Close the dialog.

**Close:** close button, Escape, or native dialog cancel.

**Fallback:** the underlying `<a href>` still points at the PDF, so downloads work without
JavaScript.

**Not implemented:** no network request is made with the email address. The clone does not claim to
subscribe the user or email the link.

---

## 9. Question preview and locked section

**Preview rule:** render `min(3, totalQuestionCount)` questions in full.

**Question card:**

- Chips appear only when the corresponding registry rule allows it (`chipVisibility`).
- `sc` maps to `sections[].title`; `rt` maps to the type label.
- Topic chips link to `/{exam}/{subject}/topics/{slug}`.
- Options are lettered `<button>`s with `aria-pressed="false"`; selecting one toggles visual state
  but does **not** reveal an answer.
- “Sign in for solution” links to `/login?returnTo={route}&message=sign_in_to_continue`.
- “Ask about this question” links to `/questions/ask`.
- “Share this question” is present but inert in the clone.
- The “Most examined” strip appears when the card’s topic is the subject’s most frequent topic, and
  links to that topic page.

**Locked section:**

- Heading: `{totalQuestionCount - previewCount} more questions in this paper`.
- Copy: “Sign in free to answer them and see every worked solution.”
- The outline is clipped at `max-height: 28rem` and `aria-hidden="true"`.
- A backdrop blur plus a bottom gradient fades the outline.
- Primary CTA: “Sign in to study all {remaining} questions”.
- A visually hidden secondary link keeps the sign-in target reachable by keyboard.
- `returnTo` and `message` query parameters preserve intent.

**Print:** the preview body is hidden in print (`print:hidden`) and a note directs the reader to the
web version. This mirrors the source’s content-protection behaviour.

---

## 10. IJMB sitting chooser

**Canonical route:** one paper route covers both sittings.

**No query:** render a chooser listing Sitting A and Sitting B.

**With `?sitting=a|b`:**

1. Find `[data-sitting-panel="a|b"]`.
2. Hide `[data-sitting-chooser]`.
3. Unhide the selected panel.
4. Replace the visible text node in `<h1>` with the sitting heading.
5. Replace `document.title` with the sitting-specific title.

**Fallback:** both panels are server-rendered, so a crawler sees both sittings. Without JavaScript the
chooser remains visible and links include the query.

**Data source:** `ijmb-rows.json` plus 43 sitting variants in the bank.

---

## 11. Share paper

**Trigger:** share button in the paper header.

**Behaviour:**

1. Prefer `navigator.share({ title, url })`.
2. If unavailable, copy the URL with `navigator.clipboard.writeText`.
3. On success, set the button’s `aria-label` to “Link copied”.
4. On rejection (user dismissed), do nothing.

**Fallback:** the page URL itself is shareable; the button is enhancement.

---

## 12. Header/auth state

**Guest:** “Ask a question”, “Sign in”, “Create account”.

**User (server-only):** dashboard link, avatar menu, sign out.

The clone renders only the guest state. `/login`, `/signup`, `/forgot-password` and `/activate` are
generic route shells; they do not contain real forms or validation.

---

## 13. News taxonomy pages

**Routes:** `/news/category/{slug}`, `/news/tag/{slug}`, `/news/programme/{slug}`, `/news/schools`.

**Behaviour:** list matching articles from `NEWS`; when a captured body exists, render it verbatim;
otherwise render a generated list plus copy.

**Fallback:** every taxonomy page is static and indexable.

---

## 14. Empty and error states

| Situation | Behaviour |
| --- | --- |
| Paper has no questions | “This paper has no published questions yet” + browse another paper |
| Search has no matches | Empty-state message under the input |
| Topic has no notes | Metadata + 3 practice questions + sign-in CTA; no invented prose |
| Syllabus subject has no topics | “coming soon” + link to past questions |
| PDF board has no files | “No PDFs are published for {board}” + online practice link |
| News taxonomy is empty | Generated list/explanation, never a blank page |
| Unknown route | Astro 404 (no custom page was captured) |
| Internal link audit fails | `scripts/audit-links.mjs` exits non-zero with the missing paths |

---

## 15. Accessibility contract

| Interaction | Requirement |
| --- | --- |
| Focus | Visible 2px ring, 2px offset, on every interactive element |
| Skip link | First focusable element; jumps to `#main-content` |
| Menus/dialogs | `aria-expanded`, `aria-controls`, `aria-labelledby`, Escape, focus return |
| Accordion | `aria-expanded` + `aria-controls`; panels `hidden` when closed |
| Tabs | `aria-current="page"` on the active tab |
| Buttons | `type="button"` unless submitting; `aria-label` when icon-only |
| Images | Descriptive alt, or `alt=""` when decorative |
| Motion | `prefers-reduced-motion` disables animation and smooth scroll |
| Touch | 44px minimum target, no hover-only controls |
| Reading order | DOM order matches visual order; no CSS reordering of meaningful content |
| Language | `lang="en"` on `<html>` |

---

## 16. Known inert controls

These controls exist because the source exposes them, but the static clone has no behaviour behind
them:

| Control | Location | Why inert |
| --- | --- | --- |
| Calculator toggle | Paper toolbar | No calculator panel was captured |
| Share question | Question card | Source shares via an authenticated island |
| Print button (source) | Paper toolbar | Source toolbar had print controls; clone suppresses printing via CSS instead |
| Answer selection | Question card | No answer key or scoring endpoint available |
| All dashboard actions | `/dashboard/*` | Require a backend |
| Checkout | `/study-packs/order` | Requires payment provider |
| Ask/question submission | `/questions/ask` | Requires a backend |

They are listed here rather than hidden so the fidelity ledger stays honest.
