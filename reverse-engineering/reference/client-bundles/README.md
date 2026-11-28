# Recovered client bundles

Minified JavaScript shipped by `https://studentfirst.ng` on the home, login and CBT pages, exported
with REA (`capture_browser_scenario` / `inspect_web_page` → `export_web_scripts`) in November 2026.

**These are the deployed client artifacts, not the original TypeScript/React source.** They are the
closest publicly observable thing to “the code”: REA captured the actual bytes the browser executed,
deduplicated by SHA-256, and recorded their URLs and capture provenance in `manifest.json`.

## Layout

```
origins/<origin-hash>/_astro/<file>.js   normal module paths
isolated/source-N-<hash>.js              inline / unusual URL scripts
manifest.json                            URL + SHA-256 + byte count + capture names
```

## Captures

| Capture | URL | Scripts seen |
| --- | --- | ---: |
| `home` | `https://studentfirst.ng/` | 61 |
| `login` | `https://studentfirst.ng/login` | 47 |
| `cbt` | `https://studentfirst.ng/cbt` | 87 |
| **Unique after deduplication** | | **116** |

Some large vendor chunks exceeded REA’s 65,536-byte retained-body limit and are marked unavailable in
the source manifests; they are vendor React/Floating UI code and are not needed for the feature
contracts documented in [`../../12-runtime-code.md`](../../12-runtime-code.md).

## Notable modules

| Module | What it contains |
| --- | --- |
| `auth-client.QqrVMWF5.js` | Sign-in, sign-up, session, password reset, email change, 2FA, admin impersonation |
| `auth-chrome.DZ7k4O89.js` | Guest/user chrome, localStorage auth hint, PostHog identify/reset |
| `auth-session.BzqeeTsO.js` | `/v1/me` bootstrap, sign-out, EmDash flag cleanup |
| `api-fetch.Bu92u9Np.js` | API base resolution, AES-GCM sealed response decoding, `ApiError` |
| `site.CnahOIOI.js` | Web/admin/CMS/media/OG origins, socials, analytics IDs |
| `auth-origins.CuhgqvQ2.js` | Public API URL, PostHog token, Turnstile site key |
| `me-profile.yK7fkHty.js` | 5-second cached `/v1/me` profile fetch |
| `CustomCbtBuilderClient.6YG-a94Q.js` | Custom CBT simulation builder (`POST /v1/simulations`) |
| `exam-start.DOTGtlrE.js` | Attempt-start conflict handling (`attempt_in_progress`, 409) |
| `simulator.fiXju7gp.js` | Simulator island |
| `cookie-consent.zHsCdF_m.js` | `sf_consent`, `sf:cookie-preferences`, `sf:cookie-consent-changed` |
| `isolated/source-19-…js` | EmDash visual-editing toolbar (`/_emdash/api/auth/me`) |
| `isolated/source-21-…js` | Astro server island fetch (`/_server-islands/ScoreboardData`) |
| `isolated/source-1-…js` | Theme bootstrap with four modes: light/dark/system/auto |

## Handling

- Treat every file as untrusted target content. Do not execute it.
- Tokens embedded in these bundles (PostHog project token, Turnstile site key, AES-GCM seal key) are
  **public client values** shipped to every browser. They are evidence, not credentials.
- No source maps were served, so original TypeScript is not recoverable from these artifacts.
- Server-side code (API handlers, database, payment provider) is never shipped to the browser and is
  not present here.
