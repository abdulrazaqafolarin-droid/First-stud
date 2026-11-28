(function(){const cookieName = "sf_consent";
const storageKey = "sf_consent";

  ;(function () {
    var allowed = { essential: 1, all: 1 }
    function readCookie(name) {
      var esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      var match = document.cookie.match(
        new RegExp("(?:^|; )" + esc + "=([^;]*)")
      )
      return match ? decodeURIComponent(match[1]) : ""
    }
    var fromCookie = readCookie(cookieName)
    var fromStorage = ""
    try {
      fromStorage = localStorage.getItem(storageKey) || ""
    } catch (e) {}
    var value = allowed[fromCookie]
      ? fromCookie
      : allowed[fromStorage]
        ? fromStorage
        : ""
    if (value) document.documentElement.dataset.cookieConsent = value
  })()
})();