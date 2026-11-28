
  ;(() => {
    try {
      const initials = localStorage.getItem("sf-auth-initials")
      const image = localStorage.getItem("sf-auth-image")
      const ini = document.querySelector("[data-account-fallback-initials]")
      const img = document.querySelector("[data-account-fallback-img]")
      if (ini instanceof HTMLElement && initials) ini.textContent = initials
      if (img instanceof HTMLImageElement && image) {
        img.src = image
        img.classList.remove("hidden")
      }
    } catch {
      /* private mode */
    }
  })()
