# 03 — Design system

## Source and toolchain

| Property | Value |
| --- | --- |
| CSS framework | Tailwind CSS **v4.3.3** |
| Token source | `https://studentfirst.ng/_astro/home.BcZXo89X.css` |
| Typeface | **Geist Variable** (100–900), self-hosted `woff2` |
| Colour space | **oklch** for semantic tokens; hex for the brand ramp |
| Radius | `--radius: 0` |
| Default transition | `0.15s cubic-bezier(0.4, 0, 0.2, 1)` |
| Dark mode | class-based (`html.dark`), pre-paint bootstrap |
| Icons | Lucide-style line icons, `currentColor` |
| Logos | Board PNGs (`jamb`, `waec`, `neco`, `jupeb`, `ijmb`) |

The full extracted token layer is in
[`reference/design-tokens-extracted.css`](reference/design-tokens-extracted.css) and mirrored in
`src/styles/global.css`.

---

## Colour

### Brand ramp (hex, verbatim)

| Token | Hex | Use |
| --- | --- | --- |
| `--color-primary-50` | `#ebe8f7` | Tinted backgrounds, hover washes |
| `--color-primary-100` | `#c0b7e5` | Borders on tinted surfaces |
| `--color-primary-400` | `#5c45bd` | Secondary accent |
| `--color-primary-500` | `#3317ac` | Primary action, links, focus |
| `--color-primary-800` | `#1c0d5f` | Footer background |

### Semantic light theme

| Token | Value | Role |
| --- | --- | --- |
| `--background` | `oklch(100% 0 0)` | Page |
| `--foreground` | `oklch(28% 0.012 277)` | Body text |
| `--card` | `oklch(100% 0 0)` | Cards/panels |
| `--popover` | `oklch(100% 0 0)` | Menus/dialogs |
| `--primary` | `oklch(37.4% 0.2113 277.064)` | Primary action |
| `--primary-foreground` | `oklch(100% 0 0)` | Text on primary |
| `--primary-accent` | `oklch(28% 0.0794 277.027)` | Deep accent |
| `--secondary` | `oklch(96.52% 0.0122 276.099)` | Secondary surface |
| `--muted` | `oklch(97.11% 0.0081 278.638)` | Section wash |
| `--muted-foreground` | `oklch(49.9% 0.0207 278.681)` | Secondary text |
| `--accent` | `oklch(95.42% 0.0204 276.957)` | Hover/active wash |
| `--border` | `oklch(91.02% 0.0097 273.348)` | 1px rules |
| `--input` | `oklch(91.02% 0.0097 273.348)` | Field borders |
| `--ring` | `oklch(37.4% 0.2113 277.064)` | Focus ring |
| `--error` | `oklch(55.02% 0.22 27.0301)` | Errors |
| `--info` | `--color-sky-300` | Info |
| `--success` | `--color-green-300` | Success |
| `--warning` | `--color-amber-300` | Warning |

### Semantic dark theme

| Token | Value | Role |
| --- | --- | --- |
| `--background` | `oklch(23.5% 0.004 70)` | Warm near-black |
| `--foreground` | `oklch(87% 0.004 80)` | Off-white text |
| `--card` | `oklch(27.5% 0.004 70)` | Raised panel |
| `--popover` | `oklch(28.5% 0.004 70)` | Menus |
| `--primary` | `oklch(46% 0.13 277)` | Lighter purple |
| `--primary-foreground` | `oklch(90% 0.006 277)` | Text on primary |
| `--primary-accent` | `oklch(70% 0.1 277)` | Links |
| `--secondary` | `oklch(30% 0.004 70)` | Secondary surface |
| `--muted` | `oklch(29% 0.004 70)` | Section wash |
| `--muted-foreground` | `oklch(68% 0.005 80)` | Secondary text |
| `--border` | `oklch(100% 0 0 / 0.09)` | Hairline |
| `--input` | `oklch(100% 0 0 / 0.13)` | Field border |
| `--ring` | `oklch(65% 0.12 277)` | Focus |
| `--primary-text` | `oklch(78% 0.09 277)` | Text links |
| `--sf-panel` | `var(--popover)` | Panels |

The dark palette is intentionally **warm** (hue 70–80, very low chroma), not blue-black. The light
palette is neutral white with a cool purple accent.

### Functional colour roles

| Role | Light | Dark |
| --- | --- | --- |
| Page | White | `oklch(23.5% 0.004 70)` |
| Body text | Near-black purple-gray | Warm off-white |
| Primary CTA | `#3317ac` / oklch 37.4% | oklch 46% |
| Hover wash | `--muted` / `--accent` | `--accent` |
| Hairline | 91% neutral | 9% white |
| Focus | 2px primary, 2px offset | 2px lighter purple |
| Selection | 22% primary mix | 22% primary mix |

### Subject/paper metadata colours

Question cards and paper pages use a small metadata palette independent of the semantic tokens:

| Chip | Colour family | Meaning |
| --- | --- | --- |
| Subject | Orange/amber tint | Subject name |
| Year | Purple tint | Exam year |
| Paper code | Blue tint | `JAMB`, `WAEC`, `NECO`, `JUPEB`, `IJMB` |
| Section | Green tint | `Objective`, `Theory`, `Practical`, `Essay`, `Oral` |
| Topic | Indigo tint | Topic name; links to topic page |
| “Most examined” strip | Indigo wash | High-frequency topic promo |

This gives the dense question cards a scannable colour code without breaking the purple brand.

---

## Typography

### Family and features

```css
font-family: "Geist Variable", Geist, ui-sans-serif, sans-serif, system-ui;
font-feature-settings: "cv02", "cv03", "cv04", "cv11";
-webkit-font-smoothing: antialiased;
```

Geist is a neo-grotesque with a tall x-height and tight apertures. It reads as modern, technical and
neutral — closer to a product UI than a textbook. The alternate glyphs (`cv02`, `cv03`, `cv04`,
`cv11`) give the site its slightly distinctive `a`, `g`, `l` and `1`.

### Observed scale

| Role | Size / line-height | Weight | Treatment |
| --- | --- | --- | --- |
| Hero H1 | 30 → 44px / 1.12–1.15 | 400 | Tight tracking, `text-pretty` |
| Section H2 | 20 → 24px / 1.25 | 600 | Tight tracking |
| Page H1 | 20 → 28px / 1.25 | 600 | Tight tracking |
| Card title | 14–16px / 1.375 | 600 | Tight |
| Body | 13–16px / 1.5–1.625 | 400 | Normal |
| Small body | 12–13px / 1.5 | 400 | Muted |
| Metadata | 11–12px | 500–600 | Often uppercase |
| Eyebrow | 11–12px | 600–700 | Uppercase, `tracking-[0.08em]`–`[0.14em]` |
| Numbers | Tabular | 600 | `tabular-nums` for ranks/counts |
| Button | 14px | 600 | Medium/semibold |

The site uses **few weights**: 400 for reading, 500 for labels, 600 for headings and actions, 700
only for tiny uppercase eyebrows. It does not use 800/900 display weights.

### Typesetting rules

- Headings are **tight-tracked** (`tracking-tight`) and often `text-pretty`/`text-balance`.
- Body copy is **muted** for secondary information and **foreground** for the main sentence.
- Numbers in rankings, counts and years are **tabular** so columns align.
- Uppercase is reserved for eyebrows, badges and metadata — never paragraphs.
- Links are underlined only in prose; navigation links rely on colour and hover.
- The paper body is **13px** with `overflow-wrap: anywhere`; long equations and URLs never break the
  layout.

---

## Layout and spacing

### Containers

| Context | Max width | Padding |
| --- | --- | --- |
| Marketing/home | `90rem` (1440px) | 24 → 48px |
| Standard page | `80rem` (1280px) | 24 → 48px |
| Narrow prose | `36rem` (576px) | 16 → 24px |
| Wide archive | `96rem` | 24 → 48px |
| Paper/topic shell | `80rem` | 20 → 32px |

The home page uses `w-[min(100%-3rem,80rem)]` on mobile and `w-[min(100%-6rem,90rem)]` on large
screens. This is a fluid, gutter-based system, not a fixed 12-column grid.

### Grid patterns

- **Home hero:** 1 column → `1fr / 1.25fr` split at `lg`.
- **Exam hub:** content + sticky programme aside at `md` (`224px`/`256px` + fluid main).
- **Subject page:** same two-column shell; year cards in 2–4 columns.
- **Paper page:** same shell; question cards stacked; toolbar sticky.
- **News index:** lead story + 2-column rail; article grid 1 → 2 → 3 columns.
- **Footer:** 1 column → 12-column grid (`4 / 2 / 2 / 2 / 2`).

### Spacing rhythm

| Token | Value | Use |
| --- | --- | --- |
| Section padding | `py-10` / `py-12` / `py-14` / `py-16` | 40–64px |
| Card padding | `p-3` / `p-4` / `p-5` / `p-6` | 12–24px |
| Stack gap | `gap-2` / `gap-3` / `gap-4` / `gap-6` | 8–24px |
| Inline gap | `gap-1.5` / `gap-2` | 6–8px |
| Divider | `border-b` / `border-t` | 1px |

The density is high: 13px body text, 8–12px gaps inside cards, 1px borders instead of shadows. The
page still breathes because sections are separated by 40–64px and the max width is capped.

### Radius

| Element | Radius |
| --- | --- |
| Buttons (marketing/paper) | **0** |
| Cards/panels (structure) | **0** |
| Inputs | `0.375rem`–`0.5rem` |
| Chips/badges | `0.375rem`–`9999px` |
| Question cards | `0.5rem` (`rounded-lg`) |
| Menus/popovers | `0.5rem`–`0.75rem` |
| Dialog | `1rem` (`rounded-2xl`) |
| Avatars | `9999px` |

This is a **mixed-radius** system: the page skeleton is brutally square, while interactive metadata
and overlays are softly rounded. The contrast is intentional — it keeps the archive feeling
editorial and the controls feeling clickable.

### Borders and shadows

- 1px `var(--border)` is the default separator everywhere.
- Shadows are rare: `shadow-sm` on question cards, `shadow-xl` on dialogs, `shadow-lg` on menus.
- No decorative gradients. The only gradients are functional fades in the locked-question overlay
  and the skeleton shimmer.

---

## Motion

| Motion | Spec |
| --- | --- |
| Default transition | `0.15s cubic-bezier(0.4, 0, 0.2, 1)` |
| Hover colour/background | 150ms |
| Dropdown/menu | `0.16s ease`, opacity + translateY(4–8px) |
| Page/card enter | `fade-in-up 0.4s cubic-bezier(0.4, 0, 0.2, 1)` |
| Shimmer | `1.6s` infinite translateX |
| Reduced motion | All animations/transitions forced to `0.01ms`; smooth scroll off |

Motion is used for **state confirmation**, not decoration: menu reveal, card hover, focus ring,
locked-section fade. There are no parallax, autoplay or scroll-jacking effects.

---

## Iconography

- Line icons with a consistent 1.5–2px stroke, rendered at 14–20px.
- `currentColor` so they inherit link/button state.
- Icons are paired with text except for icon-only controls, which carry `aria-label`.
- Board logos are full-colour PNGs, displayed at 24–40px, with a light/dark pair where needed.
- The logo is a purple square mark plus the “StudentFirst” wordmark; the favicon and OG image reuse
  the mark.

---

## Imagery

| Image type | Treatment |
| --- | --- |
| Board logos | Full colour, no background |
| News thumbnails | 16:9, `object-cover`, 1px border, no radius on cards |
| CBT screenshots | Device-framed gallery, 3-up |
| Audiobook | Chapter list with play controls, no cover art hero |
| Question diagrams | Inline `<img>` inside `.prose-sf`, max-width 100%, 4px radius |
| Missing images | Dashed placeholder with “Image unavailable” text |

There is no stock photography, no lifestyle hero image and no decorative illustration system. The
visual identity is carried by type, colour and data.

---

## Component inventory

| Component | Shape | Behaviour |
| --- | --- | --- |
| Header | 80px bar, 1px bottom border | Sticky? No; mega-menu on desktop, sheet on mobile |
| Logo | Mark + wordmark, max 150px | Links home |
| Pill nav | Rounded-full container, 36–40px tall | Hover/focus opens dropdown |
| Mega-menu | Rounded-xl panel, 1px border, shadow-lg | 2-column items with icon, title, copy |
| Auth buttons | Ghost + primary, 36px | Guest/user states |
| Theme toggle | Icon button, 36px | Light/dark, persisted |
| Mobile sheet | Full-height panel from right | Focus trap, Escape, scroll lock |
| Programme tabs | Mobile horizontal strip / desktop sticky list | Active state, “See all” grid |
| Search palette | Centered dialog, rounded-xl | Filter, keyboard nav, empty state |
| Paper finder | 3 selects + button | Navigates to paper |
| Year card | 1px border, square | Subject, year, section links |
| Subject card | 1px border, square | Name, paper count, years |
| Question card | Rounded-lg, 1px border, shadow-sm | Chips, stem, options, actions |
| Option button | Rounded-md, 1px border | `aria-pressed`, selected state |
| Locked section | Faded outline + gradient | CTA to sign in |
| FAQ accordion | 1px border rows | Expand/collapse, `aria-expanded` |
| PDF table | 1px border rows | Download links open gate |
| PDF gate dialog | Rounded-2xl, centered | Email validation, open PDF |
| News card | 1px border, image top | Category, title, excerpt, date |
| Study-pack card | 1px border, price row | Countdown, was/now, CTA |
| Pin card | 1px border, featured variant | O/A/Combo |
| Footer | `primary-800`, 4 columns | Brand, links, socials, app cards |

---

## Dark mode

- Class-based: `<html class="dark">`.
- Pre-paint script reads `localStorage.sf-theme`; valid values are `light`, `dark`, `system` and
  `auto` (see [`12-runtime-code.md`](12-runtime-code.md)).
- `system` follows `prefers-color-scheme`; `auto` is dark from 19:00 to 06:00 and light otherwise.
  The default is `auto` for signed-in students and `light` for guests.
- `html.dataset.theme` records the chosen mode and `color-scheme` follows the resolved mode so form
  controls and scrollbars match.
- The footer switches from `primary-800` to a warm `oklch(0.205 0.004 70)` panel with a subtle top
  border.
- Question/option surfaces use `card`/`popover` tokens, not hard-coded white.
- The clone currently implements the light/dark toggle (persisted); the `system`/`auto` modes are
  documented but not yet implemented.

---

## Accessibility

| Concern | Implementation |
| --- | --- |
| Skip link | “Skip to content” → `#main-content`, visible on focus |
| Landmarks | `<header>`, `<main>`, `<footer>`, `<nav aria-label>` |
| Headings | One H1 per page; sections use H2/H3 |
| Focus | 2px `--ring`, 2px offset, visible on all interactive elements |
| Menus | `aria-expanded`, `aria-controls`, Escape closes, focus returns |
| Tabs | `aria-current="page"` for the active programme tab |
| Accordion | `aria-expanded` + `aria-controls`, content `hidden` when closed |
| Dialog | `aria-labelledby`, focus trap, Escape, backdrop click |
| Images | Alt text from source; decorative images `alt=""` |
| Icons | `aria-hidden` when paired with text; `aria-label` when alone |
| Motion | `prefers-reduced-motion` honoured globally |
| Colour | Text/background contrast targets WCAG AA; focus ring is high-contrast |
| Touch | 44px minimum targets on mobile controls |
| Zoom | Layout remains usable at 200%; no fixed-height text containers |

The paper body is the hardest accessibility surface: it contains arbitrary HTML, tables, images and
maths. The `.prose-sf` rules normalise block spacing, allow horizontal scrolling for display maths,
and wrap long content without clipping.

---

## Responsive behaviour

Tailwind’s default breakpoints are used:

| Breakpoint | Width | Key changes |
| --- | --- | --- |
| base | < 640px | Single column, horizontal programme tabs, sheet nav |
| `sm` | 640px | 2-column grids, larger padding |
| `md` | 768px | Sticky vertical programme aside, 2-column layouts |
| `lg` | 1024px | 3-column grids, desktop header grid, hero split |
| `xl` | 1280px | Wider containers, 4-column year grids |
| `2xl` | 1536px | Max-width caps |

Container queries (`@xs`, `@lg`, `@3xl`, `@5xl`) are used inside cards so a card can reflow based on
its own width, not the viewport. This is why the same year card works in a 2-column subject page and
a 4-column archive.

---

## Design-system invariants

1. **No invented colours.** Every colour comes from the token layer or a Tailwind palette alias
   already used by the source.
2. **No radius on structure.** Page sections, cards and marketing buttons stay square.
3. **One accent.** Purple is the only brand accent; metadata chips use muted functional tints.
4. **Borders over shadows.** 1px rules define structure; shadows are reserved for overlays.
5. **Density is a feature.** 13px body text and 8–12px gaps are deliberate.
6. **Motion confirms, never entertains.** 150ms default, no scroll effects.
7. **Dark mode is a first-class theme.** Every token has a dark value; no hard-coded white panels.
8. **Accessibility is structural.** Skip link, focus rings, landmarks and reduced motion are part of
   the base layer, not an afterthought.
