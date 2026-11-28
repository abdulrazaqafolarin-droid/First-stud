
  ;(() => {
    if (window.__sfCompat) return
    window.__sfCompat = true

    try {
      if (typeof Object.hasOwn !== "function") {
        Object.defineProperty(Object, "hasOwn", {
          value: (obj, key) =>
            Object.prototype.hasOwnProperty.call(Object(obj), key),
          configurable: true,
          writable: true,
        })
      }
      if (
        typeof HTMLElement !== "undefined" &&
        !("popover" in HTMLElement.prototype)
      ) {
        const nativeMatches = Element.prototype.matches
        Element.prototype.matches = function (selector) {
          try {
            return nativeMatches.call(this, selector)
          } catch (err) {
            if (
              typeof selector === "string" &&
              selector.indexOf(":popover-open") !== -1
            ) {
              return false
            }
            throw err
          }
        }
      }
    } catch {
      /* never block the page */
    }

    // Phones/tablets: no page-change animation. Mobile Chrome aborts native
    // view transitions whenever the address bar shows/hides mid-navigation
    // ("Viewport size changed", "Prepaint layout check failed"), so the page
    // snaps in and looks like a layout shift. Hiding startViewTransition before
    // Astro's router loads makes it skip them; "swap" = replace instantly.
    try {
      if (window.matchMedia("(max-width: 767px), (pointer: coarse)").matches) {
        Object.defineProperty(document, "startViewTransition", {
          value: undefined,
          configurable: true,
        })
        document.addEventListener("astro:before-preparation", () => {
          const meta = document.querySelector(
            'meta[name="astro-view-transitions-fallback"]'
          )
          if (meta) meta.setAttribute("content", "swap")
        })
      }
    } catch {
      /* keep default transitions */
    }

    const CHUNK_ERR =
      /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|Failed to load module script/i
    const KEY = "sf-chunk-reload-at"

    function reloadForStaleChunk(reason) {
      const message =
        reason && typeof reason === "object" && "message" in reason
          ? String(reason.message || "")
          : typeof reason === "string"
            ? reason
            : ""
      if (!message || !CHUNK_ERR.test(message)) return false
      try {
        const last = Number(sessionStorage.getItem(KEY) || 0)
        if (Date.now() - last < 60000) return false
        sessionStorage.setItem(KEY, String(Date.now()))
      } catch {
        return false // no storage: cannot guard against loops, so don't reload
      }
      window.location.reload()
      return true
    }

    window.addEventListener("vite:preloadError", (event) => {
      if (reloadForStaleChunk(event.payload)) event.preventDefault()
    })
    window.addEventListener("unhandledrejection", (event) => {
      if (reloadForStaleChunk(event.reason)) event.preventDefault()
    })
    window.addEventListener("error", (event) => {
      reloadForStaleChunk(event.error)
    })
  })()
