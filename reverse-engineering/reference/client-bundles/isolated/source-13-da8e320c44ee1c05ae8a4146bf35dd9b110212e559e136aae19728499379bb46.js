
      ;(() => {
        if (window.__sfNavProgress) return
        window.__sfNavProgress = true

        const reduce = () =>
          window.matchMedia("(prefers-reduced-motion: reduce)").matches

        let progress = 0
        let trickle = 0
        let finishTimer = 0
        let hangTimer = 0

        function bar() {
          let el = document.getElementById("sf-nav-progress")
          if (!el) {
            el = document.createElement("div")
            el.id = "sf-nav-progress"
            el.className = "sf-nav-progress"
            el.setAttribute("aria-hidden", "true")
            document.documentElement.appendChild(el)
          }
          return el
        }

        function finishProgress() {
          if (trickle) {
            window.clearInterval(trickle)
            trickle = 0
          }
          if (finishTimer) {
            window.clearTimeout(finishTimer)
            finishTimer = 0
          }
          if (hangTimer) {
            window.clearTimeout(hangTimer)
            hangTimer = 0
          }
          document.documentElement.removeAttribute("data-sf-nav-pending")
          document.documentElement.removeAttribute("aria-busy")
          const el = document.getElementById("sf-nav-progress")
          if (!el || !el.classList.contains("is-active")) return
          progress = 100
          el.style.width = "100%"
          el.classList.add("is-done")
          finishTimer = window.setTimeout(() => {
            el.classList.remove("is-active", "is-done")
            el.style.width = "0%"
            progress = 0
            finishTimer = 0
          }, 280)
        }

        function startProgress() {
          document.documentElement.setAttribute("data-sf-nav-pending", "")
          document.documentElement.setAttribute("aria-busy", "true")
          if (trickle) window.clearInterval(trickle)
          if (finishTimer) {
            window.clearTimeout(finishTimer)
            finishTimer = 0
          }
          if (hangTimer) window.clearTimeout(hangTimer)
          hangTimer = window.setTimeout(finishProgress, 8000)
          if (reduce()) return
          const el = bar()
          el.classList.remove("is-done")
          el.classList.add("is-active")
          progress = 0
          el.style.width = "0%"
          void el.offsetWidth
          progress = 12
          el.style.width = "12%"
          trickle = window.setInterval(() => {
            if (progress >= 88) return
            progress += (92 - progress) * 0.06
            el.style.width = progress + "%"
          }, 280)
        }

        /** Cross-document same-origin only — not hash / ?page= pushState. */
        function sameOriginDocumentNav(url) {
          try {
            const next = new URL(url, location.href)
            if (next.origin !== location.origin) return false
            return (
              next.pathname !== location.pathname ||
              next.search !== location.search
            )
          } catch {
            return false
          }
        }

        // Soft nav (ClientRouter)
        document.addEventListener("astro:before-preparation", startProgress)
        document.addEventListener("astro:page-load", finishProgress)
        document.addEventListener("astro:after-swap", () => {
          // Drop the dim before the slide runs so the new page isn't fighting opacity.
          document.documentElement.removeAttribute("data-sf-nav-pending")
          document.documentElement.removeAttribute("aria-busy")
          // Re-apply track mode after DOM swap (inline TrackInit may not re-run).
          try {
            const match = document.cookie.match(/(?:^|; )sf_track=([^;]*)/)
            const mode = match ? decodeURIComponent(match[1]) : ""
            if (mode === "all" || mode === "alevel" || mode === "olevel") {
              document.documentElement.dataset.track = mode
            }
          } catch {
            /* ignore */
          }
        })

        // Full document navigations (no ClientRouter / external / data-astro-reload)
        document.addEventListener(
          "click",
          (ev) => {
            if (ev.defaultPrevented || ev.button !== 0) return
            if (ev.metaKey || ev.ctrlKey || ev.altKey || ev.shiftKey) return
            const link = ev.target instanceof Element
              ? ev.target.closest("a[href]")
              : null
            if (!(link instanceof HTMLAnchorElement)) return
            if (link.hasAttribute("download") || link.target === "_blank")
              return
            if (link.hasAttribute("data-sf-client-nav")) return
            if (link.hasAttribute("data-astro-reload")) {
              if (!sameOriginDocumentNav(link.href)) return
              startProgress()
              return
            }
            // ClientRouter will emit astro:before-preparation for soft nav.
            if (!sameOriginDocumentNav(link.href)) return
          },
          true
        )

        window.addEventListener("pageshow", finishProgress)

        if (window.navigation) {
          window.navigation.addEventListener("navigate", (ev) => {
            if (ev.downloadRequest != null) return
            if (ev.destination.sameDocument) {
              finishProgress()
              return
            }
            if (!sameOriginDocumentNav(ev.destination.url)) return
            startProgress()
          })
        }
      })()
    