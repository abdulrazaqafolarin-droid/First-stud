
      ;(() => {
        const root = document.documentElement
        if (root.getAttribute("data-auth") === "user") return
        try {
          if (localStorage.getItem("sf-auth-hint") === "1") {
            root.dataset.auth = "user"
          }
        } catch {
          /* private mode */
        }
      })()
    