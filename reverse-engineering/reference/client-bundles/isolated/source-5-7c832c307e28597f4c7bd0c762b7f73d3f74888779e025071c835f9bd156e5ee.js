
  ;(() => {
    try {
      if (/(?:^|; )sf_src=/.test(document.cookie)) return
      const sources = [
        [/(^|\.)google\./, "Google"],
        [/(^|\.)bing\.com$/, "Bing"],
        [/(^|\.)yahoo\./, "Yahoo"],
        [/(^|\.)duckduckgo\.com$/, "DuckDuckGo"],
        [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, "Facebook"],
        [/(^|\.)instagram\.com$/, "Instagram"],
        [/(^|\.)(t\.co|twitter\.com|x\.com)$/, "X"],
        [/(^|\.)tiktok\.com$/, "TikTok"],
        [/(^|\.)(t\.me|telegram\.org)$/, "Telegram"],
        [/(^|\.)(whatsapp\.com|wa\.me)$/, "WhatsApp"],
        [/(^|\.)youtube\.com$/, "YouTube"],
        [/(^|\.)(chatgpt\.com|openai\.com)$/, "ChatGPT"],
        [/(^|\.)studentfirst\.ng$/, "StudentFirst"],
      ]
      const utm = new URLSearchParams(location.search).get("utm_source")
      let source = utm ? utm.slice(0, 40) : "Direct"
      if (!utm && document.referrer) {
        const host = new URL(document.referrer).hostname.replace(/^www\./, "")
        const hit = sources.find(([pattern]) => pattern.test(host))
        source = hit ? hit[1] : host
      }
      const value = encodeURIComponent(`${source}|${location.pathname.slice(0, 120)}`)
      document.cookie = `sf_src=${value}; path=/; SameSite=Lax; Secure`
    } catch {
      /* cookies blocked */
    }
  })()
