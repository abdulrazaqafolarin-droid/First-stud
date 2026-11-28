
  ;(() => {
    const DARK_FROM = 19 // 7 pm
    const DARK_UNTIL = 6 // 6 am
    const CHOICES = ["light", "dark", "system", "auto"]
    const media = window.matchMedia("(prefers-color-scheme: dark)")
    // No saved choice: Evening for signed-in students, Light for guests.
    // <html data-auth> is set before this runs (cookie, or the sign-in hint).
    const fallback = (el) => (el.dataset.auth === "user" ? "auto" : "light")
    const read = (el = document.documentElement) => {
      try {
        const v = localStorage.getItem("sf-theme")
        return CHOICES.includes(v) ? v : fallback(el)
      } catch {
        return fallback(el)
      }
    }
    const isEvening = (d = new Date()) => {
      const h = d.getHours()
      return h >= DARK_FROM || h < DARK_UNTIL
    }
    const isDark = (choice) =>
      choice === "dark" ||
      (choice === "system" && media.matches) ||
      (choice === "auto" && isEvening())
    const applyTo = (el) => {
      const choice = read(el)
      const dark = isDark(choice)
      el.classList.toggle("dark", dark)
      el.style.colorScheme = dark ? "dark" : "light"
      el.dataset.theme = choice
    }
    const apply = () => applyTo(document.documentElement)

    // Evening: switch at the next 7 pm / 6 am while the page stays open.
    let timer = 0
    const schedule = () => {
      clearTimeout(timer)
      if (read() !== "auto") return
      const now = new Date()
      const next = new Date(now)
      next.setMinutes(0, 5, 0)
      next.setHours(isEvening(now) ? DARK_UNTIL : DARK_FROM)
      if (next <= now) next.setDate(next.getDate() + 1)
      timer = setTimeout(() => {
        apply()
        schedule()
      }, next - now)
    }
    const refresh = () => {
      apply()
      schedule()
    }

    refresh()
    media.addEventListener("change", apply)
    window.addEventListener("storage", (e) => {
      if (e.key === "sf-theme") refresh()
    })
    // A phone that slept through 7 pm: check again when the tab comes back.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") apply()
    })
    // In-page navigation (Astro ClientRouter) copies the next page's <html>
    // attributes, which come from the server in light mode. Theme the incoming
    // document before it is swapped in (no flash), and again after as a backstop.
    document.addEventListener("astro:before-swap", (e) => applyTo(e.newDocument.documentElement))
    document.addEventListener("astro:after-swap", apply)
    // Signing in or out on the page flips data-auth: the default follows.
    new MutationObserver(refresh).observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-auth"],
    })
    // AppearanceSettings calls this after saving a new choice.
    window.__sfApplyTheme = refresh
  })()
