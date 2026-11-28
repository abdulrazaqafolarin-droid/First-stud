
      ;(() => {
        try {
          const ua = navigator.userAgent || ""
          const plat = navigator.platform || ""
          const isMac =
            /Mac|iPhone|iPad/i.test(plat) || /Mac OS X|Macintosh/i.test(ua)
          document.documentElement.dataset.platform = isMac
            ? "darwin"
            : /Win/i.test(plat) || /Windows/i.test(ua)
              ? "windows"
              : "linux"
        } catch {
          /* ignore */
        }
      })()
    