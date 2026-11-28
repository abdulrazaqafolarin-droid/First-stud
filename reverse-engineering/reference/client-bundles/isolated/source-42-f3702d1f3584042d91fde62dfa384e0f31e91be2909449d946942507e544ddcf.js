(function(){const apiKey = "phc_uAsXpgncvoQu8Lh3SuY2CMB7tpPWN2CUrFWUfDADfnhW";
const apiHost = "https://us.i.posthog.com";
const isDevelopment = false;
const tracingHeaderHosts = ["api.studentfirst.ng"];

  ;(() => {
    if (window.__sfPosthogInit) return
    window.__sfPosthogInit = true

    if (!apiKey) {
      if (isDevelopment) {
        throw new Error(
          "PUBLIC_POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once PUBLIC_POSTHOG_PROJECT_TOKEN is configured"
        )
      }
      return
    }

    if (!apiHost) {
      if (isDevelopment) {
        throw new Error(
          "PUBLIC_POSTHOG_HOST variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once PUBLIC_POSTHOG_HOST is configured"
        )
      }
      return
    }

    function hasAnalyticsConsent() {
      try {
        const match = document.cookie.match(/(?:^|; )sf_consent=([^;]*)/)
        if (match && decodeURIComponent(match[1]) === "all") return true
        return localStorage.getItem("sf_consent") === "all"
      } catch {
        return false
      }
    }

    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host+"/static/array.js",window.__sfPosthogLoad=function(){(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r)};var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],Object.defineProperty(u,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e}}),Object.defineProperty(u.people,"toString",{configurable:!0,enumerable:!0,writable:!0,value:function(){return u.toString(1)+".people (stub)"}}),o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group updateEarlyAccessFeatureEnrollment getEarlyAccessFeatures getActiveMatchingSurveys getSurveys getNextSurveyStep onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[])

    const consented = hasAnalyticsConsent()
    posthog.init(apiKey, {
      api_host: apiHost,
      defaults: "2026-01-30",
      opt_out_capturing_by_default: !consented,
      persistence: "localStorage+cookie",
      // Soft nav (ClientRouter) updates history — count those as pageviews.
      capture_pageview: "history_change",
      // Local dev errors (HMR, jsx-dev-runtime) are not student errors.
      capture_exceptions: isDevelopment
        ? false
        : {
            capture_unhandled_errors: true,
            capture_unhandled_rejections: true,
            capture_console_errors: false,
          },
      // Target the API host only — using the web hostname breaks local CORS
      // because web + API both resolve to `localhost` (different ports).
      tracing_headers: tracingHeaderHosts,
      logs: {
        serviceName: "studentfirst-web",
        environment: isDevelopment ? "development" : "production",
      },
      // No survey UI on the site; surveys.js was 49 KB on every page view.
      disable_surveys: true,
      // Session replay is our own (docs/session-replay.md): PostHog's
      // recorder would download its script and record twice for nothing.
      disable_session_recording: true,
    })

    // Half our students are on 3G or slower: fetch the 115 KB library only
    // after the page has loaded and gone idle, so it never competes with the
    // page's own content. Calls made before then wait in the stub's queue.
    const loadLibrary = () => {
      const run = window.__sfPosthogLoad
      window.__sfPosthogLoad = undefined
      if (run) run()
    }
    const whenIdle = () =>
      "requestIdleCallback" in window
        ? window.requestIdleCallback(loadLibrary, { timeout: 4000 })
        : setTimeout(loadLibrary, 1500)
    if (document.readyState === "complete") whenIdle()
    else window.addEventListener("load", whenIdle, { once: true })
  })()
})();