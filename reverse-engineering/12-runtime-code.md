# 12 — Runtime code recovered with REA

This chapter records what REA recovered from the **live browser runtime** of studentfirst.ng. The
previous chapters describe the static archive; this one describes the client-side machinery behind
auth, attempts, analytics and admin.

All findings here are **observed in shipped JavaScript**, not inferred from page copy. The actual
minified bytes are committed in [`reference/client-bundles/`](reference/client-bundles/).

---

## How it was obtained

| Step | REA operation | Result |
| --- | --- | --- |
| 1 | Launch Chrome at `https://studentfirst.ng/` with a loopback CDP endpoint | One page target |
| 2 | `list_browser_targets` | Target `18CCBCA1…`, origin `https://studentfirst.ng` |
| 3 | `analyze_web_bundle` on that target | 61 scripts observed, 60 parsed, 64,292 AST nodes, 3 endpoint candidates, 5 inferences |
| 4 | `inspect_web_page` + export evidence + `export_web_scripts` | 61 home scripts exported |
| 5 | `capture_browser_scenario` on `/login` with `network.response_body` | 47 scripts, including `auth-client` (37,685 bytes) |
| 6 | `capture_browser_scenario` on `/cbt` | 87 scripts, including the CBT builder and simulator islands |
| 7 | Deduplicate by SHA-256 | **116 unique client files**, committed |

Key Evidence IDs (same REA session):

| Evidence | Operation |
| --- | --- |
| `ev_866f3e88…` | `analyze_web_bundle` parent |
| `ev_d70e59d1…` | endpoint rows view |
| `ev_84cc9683…` | passive home page inspection |
| `ev_b4ce9bc3…` | `/login` browser scenario |
| `ev_8ca664f3…` | `/cbt` browser scenario |
| `ev_51c115d4…` | home script export |

REA explicitly limits these findings: static bundle analysis does not execute JavaScript, static
endpoint candidates do not prove runtime reachability, and server-side behavior remains unknown.

---

## Service origins

From `site.CnahOIOI.js` and `auth-origins.CuhgqvQ2.js`:

| Origin | URL |
| --- | --- |
| Web | `https://studentfirst.ng` |
| API | `https://api.studentfirst.ng` |
| Admin | `https://admin.studentfirst.ng` |
| CMS / visual editor | `https://studentfirst.ng/_emdash/admin` |
| Media | `https://media.studentfirst.ng` |
| OG image service | `https://og.studentfirst.ng` |
| Desktop updater | `https://downloads.studentfirst.ng/desktop/updates.json` |
| Analytics | `https://us.i.posthog.com`, GA `G-1SKGR4YHTX` |
| Turnstile | site key `0x4AAAAAAE9refTQoiG32j40` |
| PostHog | project token `phc_uAsXpgncvoQu8Lh3SuY2CMB7tpPWN2CUrFWUfDADfnhW` |
| Mobile scheme | `studentfirst` (no store URLs configured in this build) |

These are public client constants, not secret credentials.

---

## Endpoint contract

### Observed by `analyze_web_bundle`

| Endpoint | Mechanism | Meaning |
| --- | --- | --- |
| `/_emdash/api/visual-editing/toolbar-labels` | `fetch` | EmDash editor toolbar label strings |
| `/_emdash/api/auth/me` | `fetch` | CMS editor identity check (`role >= 30` unlocks edit mode) |
| `/_server-islands/ScoreboardData?e=…&p=…&s=` | `fetch` | Astro server island that fills the scoreboard |

The scoreboard island URL carries an encrypted `e` parameter, a props parameter `p`, and a signature
slot `s`. The clone cannot reproduce the signed call; it reproduces the page shell.

### Recovered from shipped modules

| Endpoint | Module | Purpose |
| --- | --- | --- |
| `/api/auth/get-session` | `auth-client` | Current session |
| `/api/auth/sign-in/email` | `auth-client` | Email/password sign-in |
| `/api/auth/sign-up/email` | `auth-client` | Email/password registration |
| `/api/auth/sign-out` | `auth-client` | Sign out |
| `/api/auth/update-user` | `auth-client` | Profile update |
| `/api/auth/change-email` | `auth-client` | Email change |
| `/api/auth/change-password` | `auth-client` | Password change |
| `/api/auth/verify-email` | `auth-client` | Email verification / activation |
| `/api/auth/delete-user` | `auth-client` | Account deletion |
| `/api/auth/revoke-session`, `…/revoke-sessions`, `…/revoke-other-sessions` | `auth-client` | Session management |
| `/api/auth/two-factor/*` | `auth-client` | 2FA enable/disable/verify |
| `/api/auth/update-session` | `auth-client` | Session refresh |
| `/api/auth/admin/impersonate-user`, `/api/auth/admin/stop-impersonating` | `auth-client` | Admin impersonation |
| `/v1/me` | `me-profile` | Lightweight profile (5-second client cache) |
| `/v1/simulations` | `CustomCbtBuilderClient` | `POST` — create a custom timed simulation |
| `/attempts/{id}` | `exam-start`, builder | Navigate to / resume an in-progress attempt |
| `/onboarding`, `/onboarding?…` | `onboarding` | Post-signup flow |
| `/activate/*` | `onboarding` | Activation links |
| `/checkout/*`, `/shop/*`, `/dashboard/orders` | `onboarding` | Purchase flow |
| `/login/device` | `auth-pages` | Device login flow |

The auth API shape is consistent with Better Auth: `/api/auth/{operation}` with cookie-based
sessions (`credentials: 'include'`).

---

## Sealed API responses

`api-fetch.Bu92u9Np.js` reveals a response-sealing protocol:

1. The client sends `Accept: application/json`, `X-SF-Client: web`, `credentials: include`, and
   `cache: no-store` by default.
2. When it wants a sealed response it adds `X-SF-Seal: gzip` (only where `DecompressionStream`
   exists).
3. A sealed body is an object `{ sealed: 1, kid: "k1", iv: <base64>, data: <base64>, z: true|false }`.
4. The client imports a base64 AES-GCM key for `kid = k1`, decrypts with the supplied IV, optionally
   gunzips with `DecompressionStream("gzip")`, and parses UTF-8 JSON.
5. Unsealed JSON is returned as-is.

Errors are an `ApiError` class carrying:

- `status` (HTTP status),
- `code` (e.g. `attempt_in_progress`),
- `attemptId`,
- `inProgressProgram`, `inProgressKind`, `inProgressSubjectName`.

The last three come from an `error.attempt` object and let the client resume a conflicting attempt.

**Interpretation:** the API can hide answer/attempt payloads from casual inspection while still
serving them to the official client. This explains why anonymous scraping never exposed answer keys:
they were not in the SSR HTML, and the API responses are sealed and authenticated. It is not proof
that a specific answer exists for every question.

---

## Auth chrome and session lifecycle

`auth-chrome.DZ7k4O89.js` + `auth-session.BzqeeTsO.js`:

| Key | Value |
| --- | --- |
| `sf-auth-hint` | `"1"` when a prior signed-in state is known |
| `sf-auth-initials` | Up to two initials from the display name |
| `sf-auth-image` | Avatar URL |
| `sf-auth-user` | JSON `{id, name, email, image}` |
| `sf:auth-chrome` | Custom event with `{ user }` detail |
| `window.__sfAuthReady`, `window.__sfAuthUser` | Global readiness/user snapshot |
| `emdash-editor`, `emdash-toolbar-dismissed`, `emdash-toolbar-labels` | CMS editor flags, cleared on sign-out |

Flow:

1. If `<html data-auth="user">`, call `/v1/me`; on failure fall back to `getSession()`.
2. On success, set the chrome state, write localStorage, call `posthog.identify(id, {email, name})`,
   and report client signals once.
3. On sign-out (`[data-auth-sign-out]`), disable the button, reset analytics with `posthog.reset()`,
   clear editor flags, call `signOut()`, and navigate to `/`.
4. On Astro page swaps, the auth hint can reapply `data-auth="user"` before the next load.

This is a real, fully implemented client auth layer. The clone’s guest-only chrome is a static
approximation of it.

---

## CBT and attempt engine

`CustomCbtBuilderClient.6YG-a94Q.js` posts to `/v1/simulations`:

```json
{
  "program": "JAMB",
  "subjects": [{ "code": "BIO", "count": 10 }],
  "year": 2026 | "random",
  "durationMinutes": 30,
  "customCbt": true
}
```

It emits a `custom_cbt_started` analytics event with programme, subject count and question count.
Validation errors say “not enough questions for {CODE}”.

`exam-start.DOTGtlrE.js` handles a `409` with code `attempt_in_progress`: it extracts `attemptId`,
program, kind and subject name and redirects to `/attempts/{id}` so the student resumes rather than
starting a second attempt. In-progress kinds are `simulation`, `pack` (labelled “practice pack”) and
`exam`.

`simulator.fiXju7gp.js` is the simulator island. It confirms the simulator is a real interactive
feature, not just a marketing page.

---

## Question delivery API

The paper page is a client-only React island (`PastQuestionViewer`). Its props contain
`paperApiPath` and `firstPageLimit`, but no questions:

```json
{
  "paperApiPath": "/v1/past-questions/JAMB/accounting/1994/objective",
  "firstPageLimit": 10,
  "topic": null
}
```

The island then calls:

```
GET https://api.studentfirst.ng/v1/past-questions/JAMB/accounting/1994/objective?offset=0&limit=10&track=1
```

The response is sealed with the same AES-GCM `k1` envelope described above. Decrypting the
anonymous response for JAMB Accounting 1994 gives:

| Field | Value |
| --- | --- |
| `access` | `preview` |
| `totalQuestionCount` | 50 |
| `lockedQuestionCount` | 47 |
| `questions` | 3 |
| `choices[].isCorrect` | absent |
| `solution` / `explanation` | empty |

When `access === "study"` and `questions.length < totalQuestionCount`, the client makes a second
request with `?track=null` to load the whole paper, including `isCorrect` and worked solutions. That
is why the page can show “Sign in free to study all 50, with answers and solutions.”

### What the repo already contains

The 57,914-question bank was captured from the older paper-page island props, not from the API:

- `PastQuestionViewer.initialPaper` — 3 preview questions;
- `LockedQuestionCards.paper` — 5 fully structured locked questions;
- `LockedQuestionCards` outline — the remaining stems and choices as `locked-outline`.

So the **questions, options and topics are real and complete**, but the bank deliberately has no
answer key. A live check of the anonymous API for JAMB Accounting 1994 returned the same 3 preview
questions and all 12 choices as `src/data/bank/jamb.json`, byte-for-byte after HTML normalisation.

### Fetching a paper yourself

```bash
npm run fetch:paper -- /jamb/accounting/1994/objective
```

Output (anonymous):

```json
{
  "access": "preview",
  "totalQuestionCount": 50,
  "lockedQuestionCount": 47,
  "questionsReturned": 3,
  "correctChoices": 0,
  "solutions": 0
}
```

With a signed-in study session:

```bash
SF_COOKIE='sf.session=…' npm run fetch:paper -- /jamb/accounting/1994/objective --full
```

The script decrypts the sealed response and reports `correctChoices` and `solutions`. Without a
cookie the server enforces the preview slice; no client-side parameter bypasses it.

## Theme system (correction to earlier chapters)

The home page’s inline bootstrap (`isolated/source-1-…js`) supports **four** theme choices, not two:

| Choice | Behaviour |
| --- | --- |
| `light` | Always light |
| `dark` | Always dark |
| `system` | Follow `prefers-color-scheme` |
| `auto` | Dark from 19:00 (7 pm) to 06:00, otherwise light |

Default when no choice is stored:

- signed-in students → `auto` (evening dark mode),
- guests → `light`.

`<html data-auth>` is set before the script runs (cookie or auth hint). The script sets
`html.classList`, `html.style.colorScheme` and `html.dataset.theme`. This replaces the simpler
light/dark-only description in `03-design-system.md` and `08-behaviour-specifications.md`.

---

## Analytics, consent and replay

| Module | Finding |
| --- | --- |
| `posthog-capture.DXI-AWEl.js` | Thin wrapper: `window.posthog?.capture(event, props)` |
| `auth-chrome` | `posthog.identify` on sign-in, `posthog.reset` on sign-out |
| `SessionReplay.astro…js` | Session replay client is loaded |
| `cookie-consent.zHsCdF_m.js` | Consent values `essential` / `all`; keys `sf_consent`, `sf:cookie-preferences`, `sf:cookie-consent-changed` |
| `site.CnahOIOI.js` | GA ID `G-1SKGR4YHTX`; Plausible/Umami slots configured but empty |

Earlier documentation said no consent manager was observed. That was wrong: the consent **module**
is shipped, with the keys listed above. Its UI banner was not captured, so the visual behaviour
remains unknown.

---

## CMS / EmDash

`isolated/source-19-…js` mounts a floating EmDash toolbar only when `localStorage.emdash-editor`
is set and `emdash-toolbar-dismissed` is not. Clicking “Edit mode” calls `/_emdash/api/auth/me` with
`X-EmDash-Request: 1`; a user with `role >= 30` gets `?_edit=1` appended to the URL, an authenticated
non-editor clears the stale flag, and a guest is sent to `/_emdash/admin/login`.

This is the CMS layer behind the editorial pages. It is server-side and credential-gated.

---

## Exam live pill

`exam-live.BV3dIjyL.js` computes a live exam banner from a schedule:

| State | Copy |
| --- | --- |
| `now` | `{subject} is on now` → “Join the discussion” |
| `today` | `{subject} is today` → “Join the discussion” |
| `tomorrow` | `{subject} is tomorrow` → “Join the discussion” |
| `ended` | `Wrote {subject}?` → “Tell others how it went” |

It picks the earliest `now`/`today`/`tomorrow` paper, otherwise the most recently ended one, and
links to the matching exam report. This explains the “ExamLivePill” and exam-report modules seen on
the home page.

---

## What REA could not recover

| Item | Reason |
| --- | --- |
| Original TypeScript/React source | No source maps served; only minified deploy artifacts |
| Server-side API handlers | Never shipped to the browser |
| Database schema | Only inferred from client error fields |
| Answer keys | Sealed + authenticated API responses; anonymous access unavailable |
| Payment provider internals | Only checkout/onboarding URL strings are client-visible |
| Scoreboard data | Astro server island requires signed parameters |
| CMS editor UI | Credential-gated (`role >= 30`) |
| Consent banner markup | Module shipped, UI not captured in this scenario |

---

## Update to the fidelity statement

The public **client** code is now in the repository, not merely documented. What remains unavailable
is the **server** code and authenticated data. The boundary is therefore:

- **Recovered and committed:** all 116 unique client bundles from home/login/CBT, plus exact API
  endpoint names, auth flows, sealed-response protocol, attempt conflict handling, theme modes,
  analytics and CMS gating.
- **Specified but not present:** server handlers, database, payment provider, answer keys and
  authenticated state.

This is the maximum that public runtime evidence can yield. No further server source can be obtained
from the browser without credentials to the admin/API surface.
