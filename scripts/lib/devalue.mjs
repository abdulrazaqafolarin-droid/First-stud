/**
 * Decoder for the compact props encoding Astro emits on studentfirst.ng.
 *
 * Wire format:
 *   [0, X]        → X (scalar, or an object/array whose children are encoded)
 *   [1, [e, ...]] → array of decoded items
 *   [0]           → null
 *   { k: e }      → object whose values are encoded
 */

/**
 * Decode one encoded node.
 * @param {unknown} x
 * @returns {any}
 */
export function decode(x) {
  if (x === null || x === undefined) return x;
  if (Array.isArray(x)) {
    if (x.length === 0) return null;
    const tag = x[0];
    if (tag === 0) {
      if (x.length === 1) return null;
      const v = x[1];
      if (v !== null && typeof v === 'object') return decode(v);
      return v;
    }
    if (tag === 1) return x[1].map((i) => decode(i));
    return x.map((i) => decode(i));
  }
  if (typeof x === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(x)) out[k] = decode(v);
    return out;
  }
  return x;
}

const NAMED_ENTITIES = {
  quot: '"',
  amp: '&',
  lt: '<',
  gt: '>',
  apos: "'",
  nbsp: '\u00a0',
  hellip: '\u2026',
  mdash: '\u2014',
  ndash: '\u2013',
  lsquo: '\u2018',
  rsquo: '\u2019',
  ldquo: '\u201c',
  rdquo: '\u201d',
  times: '\u00d7',
  copy: '\u00a9',
};

/**
 * Unescape HTML character references inside an attribute payload.
 * Handles named entities, decimal (`{`) and hex (``) forms.
 *
 * @param {string} s
 * @returns {string}
 */
export function unescapeHtml(s) {
  return s.replace(/&(#[xX]?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (m, body) => {
    if (body[0] === '#') {
      const hex = body[1] === 'x' || body[1] === 'X';
      const num = parseInt(hex ? body.slice(2) : body.slice(1), hex ? 16 : 10);
      if (!Number.isFinite(num)) return m;
      try {
        return String.fromCodePoint(num);
      } catch {
        return m;
      }
    }
    return Object.prototype.hasOwnProperty.call(NAMED_ENTITIES, body)
      ? NAMED_ENTITIES[body]
      : m;
  });
}

/**
 * Locate the end of an `<astro-island …>` start tag.
 *
 * The `props="…"` attribute holds raw LaTeX (which contains `<` and `>`), so a
 * naive `[^>]*` scan truncates the tag. This walks the markup tracking quote
 * state instead, so `>` inside a quoted attribute is respected.
 *
 * @param {string} html
 * @param {number} start index just after `<astro-island`
 * @returns {number} index of the closing `>`, or -1
 */
function findTagEnd(html, start) {
  let i = start;
  let quote = null;
  while (i < html.length) {
    const c = html[i];
    if (quote) {
      if (c === quote) quote = null;
    } else if (c === '"' || c === "'") {
      quote = c;
    } else if (c === '>') {
      return i;
    }
    i++;
  }
  return -1;
}

/**
 * Pull every `<astro-island>` props payload out of an HTML document and
 * return a map of `component-export` → decoded props.
 *
 * Later islands re-using an export name are suffixed (`_2`, `_3`, …) so no
 * payload is lost.
 *
 * @param {string} html
 * @returns {Record<string, any>}
 */
export function extractIslands(html) {
  /** @type {Record<string, any>} */
  const out = {};
  let pos = 0;
  let index = 0;

  for (;;) {
    const open = html.indexOf('<astro-island', pos);
    if (open === -1) break;
    const end = findTagEnd(html, open + '<astro-island'.length);
    if (end === -1) break;
    const tag = html.slice(open, end + 1);
    pos = end + 1;
    index++;

    const nameMatch = /component-export="([^"]+)"/.exec(tag);
    const propsMatch = /props="([^"]*)"/s.exec(tag);
    if (!propsMatch) continue;

    const base = nameMatch ? nameMatch[1] : `island${index}`;
    const name = out[base] === undefined ? base : `${base}_${index}`;

    try {
      out[name] = decode(JSON.parse(unescapeHtml(propsMatch[1])));
    } catch (err) {
      out[`${name}__error`] = { parseError: String(err && err.message) };
    }
  }
  return out;
}
