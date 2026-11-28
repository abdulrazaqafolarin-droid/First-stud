(function(){const cookieName = "sf_track";
const storageKey = "sf_track";
const fallback = "all";

  (function () {
    // Old theme key from before ThemeInit (dark mode is ThemeInit's now).
    try {
      localStorage.removeItem("colorTheme")
    } catch (e) {}

    var allowed = { all: 1, alevel: 1, olevel: 1 }
    function readCookie(name) {
      var esc = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      var match = document.cookie.match(
        new RegExp("(?:^|; )" + esc + "=([^;]*)"),
      )
      return match ? decodeURIComponent(match[1]) : ""
    }
    var fromCookie = readCookie(cookieName)
    var fromStorage = ""
    try {
      fromStorage = localStorage.getItem(storageKey) || ""
    } catch (e) {}
    var mode = allowed[fromCookie]
      ? fromCookie
      : allowed[fromStorage]
        ? fromStorage
        : fallback
    document.documentElement.dataset.track = mode
  })()
})();