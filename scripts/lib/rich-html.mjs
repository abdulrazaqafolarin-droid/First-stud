/**
 * Rich-text → HTML serializer for scraped question content.
 *
 * The source site stores every stem/choice as a Slate-style node tree
 * (paragraph / text / inlineMath / table / …). We flatten each tree to an HTML
 * string once, at data-build time, so the shipped modules stay small while
 * keeping full structural fidelity (tables, lists, images, emphasis).
 *
 * Math is NOT converted to markup here. It is wrapped in sentinel characters
 * (\u0001 … \u0002) so that:
 *   • literal `$` in prose (e.g. "$30,000") can never be mistaken for math, and
 *   • KaTeX can be applied later — either at page build time in an .astro
 *     component, or skipped entirely for a plain-text view.
 *
 * @module scripts/lib/rich-html
 */

/** Sentinel that opens a maths run. */
export const MATH_OPEN = '\u0001';
/** Sentinel that closes a maths run. */
export const MATH_CLOSE = '\u0002';

/** HTML tags an `html` node is allowed to emit. */
const ALLOWED_TAGS = new Set(['u', 'strong', 'em', 'b', 'i', 'br', 'sub', 'sup']);

/**
 * Escape text for safe interpolation into HTML.
 * @param {unknown} value
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Strip control characters that would collide with the maths sentinels, plus
 * any C0 characters that are meaningless in prose.
 * @param {string} s
 * @returns {string}
 */
function scrub(s) {
  return s.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '');
}

/**
 * Wrap a LaTeX run in the maths sentinels.
 * @param {string} latex
 * @param {boolean} display block-level maths?
 * @returns {string}
 */
export function mathRun(latex, display = false) {
  // `display` is encoded so the renderer knows to emit \[..\] vs $..$.
  const body = display ? `\u0003${latex}` : latex;
  return `${MATH_OPEN}${body}${MATH_CLOSE}`;
}

/**
 * Pass through only whitelisted inline tags from a raw `html` node.
 * @param {string} raw
 * @returns {string}
 */
function sanitizeRawHtml(raw) {
  return String(raw).replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g, (match, tag) =>
    ALLOWED_TAGS.has(tag.toLowerCase()) ? match : '',
  );
}

/**
 * Resolve an image URL against the CDN map produced by resolve-images.mjs.
 * @param {string} url
 * @param {Record<string, string|null>} [imageMap]
 * @returns {string|null} null when the asset could not be located
 */
function resolveImageUrl(url, imageMap) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  const mapped = imageMap?.[url];
  if (mapped) return mapped;
  // Relative URLs that the resolver never saw: give the CDN path our best guess.
  if (imageMap && Object.prototype.hasOwnProperty.call(imageMap, url)) return null;
  return null;
}

/**
 * Render a node tree to HTML.
 *
 * @param {any} node
 * @param {object} [opts]
 * @param {boolean} [opts.block] render block-level wrappers (root context)
 * @param {Record<string, string|null>} [opts.imageMap]
 * @returns {string}
 */
export function richToHtml(node, opts = {}) {
  const block = opts.block ?? false;
  const imageMap = opts.imageMap;

  if (node == null) return '';
  if (typeof node === 'string') return escapeHtml(scrub(node));

  if (Array.isArray(node)) {
    return node.map((n) => richToHtml(n, opts)).join('');
  }

  if (typeof node !== 'object') return escapeHtml(String(node));

  switch (node.type) {
    case 'text':
      return escapeHtml(scrub(node.value ?? ''));

    case 'inlineMath':
      return mathRun(node.value ?? '', false);

    case 'math':
    case 'blockMath':
      return mathRun(node.value ?? '', true);

    case 'break':
    case 'hardBreak':
      return '<br />';

    case 'paragraph': {
      const inner = (node.children ?? [])
        .map((c) => richToHtml(c, { ...opts, block: false }))
        .join('');
      return block ? `<p>${inner}</p>` : inner;
    }

    case 'heading': {
      const level = Math.min(6, Math.max(1, node.level ?? 2));
      const inner = (node.children ?? [])
        .map((c) => richToHtml(c, { ...opts, block: false }))
        .join('');
      return `<h${level}>${inner}</h${level}>`;
    }

    case 'strong':
      return `<strong>${(node.children ?? []).map((c) => richToHtml(c, opts)).join('')}</strong>`;

    case 'emphasis':
      return `<em>${(node.children ?? []).map((c) => richToHtml(c, opts)).join('')}</em>`;

    case 'html':
      return sanitizeRawHtml(node.value ?? '');

    case 'code':
      return `<code>${escapeHtml(node.value ?? '')}</code>`;

    case 'image': {
      const src = resolveImageUrl(node.url ?? node.src, imageMap);
      const alt = escapeHtml(node.alt ?? '');
      if (!src) {
        return `<span class="sf-img-missing" role="img" aria-label="${alt}">${alt}</span>`;
      }
      return `<img src="${escapeHtml(src)}" alt="${alt}" loading="lazy" decoding="async" />`;
    }

    case 'blockquote':
      return `<blockquote>${(node.children ?? [])
        .map((c) => richToHtml(c, { ...opts, block: true }))
        .join('')}</blockquote>`;

    case 'list': {
      const ordered = Boolean(node.ordered);
      const start =
        ordered && node.start && node.start !== 1 ? ` start="${Number(node.start)}"` : '';
      const tag = ordered ? 'ol' : 'ul';
      const items = (node.children ?? [])
        .map((c) => richToHtml(c, { ...opts, block: false }))
        .join('');
      return `<${tag}${start}>${items}</${tag}>`;
    }

    case 'listItem': {
      const inner = (node.children ?? []).map((c) => richToHtml(c, opts)).join('');
      return `<li${node.checked ? ' data-checked="true"' : ''}>${inner}</li>`;
    }

    case 'table': {
      const rows = (node.children ?? []).map((c) => richToHtml(c, opts)).join('');
      return `<div class="sf-table-wrap"><table>${rows}</table></div>`;
    }

    case 'tableRow':
      return `<tr>${(node.children ?? []).map((c) => richToHtml(c, opts)).join('')}</tr>`;

    case 'tableCell': {
      const inner = (node.children ?? [])
        .map((c) => richToHtml(c, { ...opts, block: false }))
        .join('');
      return `<td>${inner}</td>`;
    }

    default: {
      // Unknown wrapper: recurse into children, else fall back to its value.
      if (Array.isArray(node.children)) {
        return node.children.map((c) => richToHtml(c, opts)).join('');
      }
      if (node.value !== undefined) return escapeHtml(scrub(String(node.value)));
      if (node.content !== undefined) return richToHtml(node.content, opts);
      return '';
    }
  }
}

/**
 * Render a top-level content field (stem / shared stimulus / item stem).
 *
 * Strings arrive in two flavours: a rich-text tree, or a plain string that may
 * carry a Markdown image (`![alt](src)`). Both are normalised to HTML.
 *
 * @param {any} value
 * @param {Record<string, string|null>} [imageMap]
 * @returns {string}
 */
export function contentToHtml(value, imageMap) {
  if (value == null || value === '') return '';

  if (typeof value === 'string') {
    const mdImage = /^!\[([^\]]*)\]\(([^)]*)\)\s*$/.exec(value.trim());
    if (mdImage) {
      return richToHtml(
        { type: 'image', alt: mdImage[1], url: mdImage[2] },
        { imageMap },
      );
    }
    // Plain prose: split on blank lines into paragraphs.
    return value
      .split(/\n{2,}/)
      .map((para) => `<p>${escapeHtml(scrub(para)).replace(/\n/g, '<br />')}</p>`)
      .join('');
  }

  return richToHtml(value, { block: true, imageMap });
}

/**
 * Render a choice's content (an array of nodes, usually one paragraph).
 * @param {any} value
 * @param {Record<string, string|null>} [imageMap]
 * @returns {string}
 */
export function choiceToHtml(value, imageMap) {
  if (value == null) return '';
  if (typeof value === 'string') return escapeHtml(scrub(value));
  if (Array.isArray(value)) {
    // A single top-level paragraph is unwrapped so choices stay inline.
    if (value.length === 1 && value[0]?.type === 'paragraph') {
      return (value[0].children ?? [])
        .map((c) => richToHtml(c, { block: false, imageMap }))
        .join('');
    }
    return value.map((c) => richToHtml(c, { block: true, imageMap })).join('');
  }
  return richToHtml(value, { block: true, imageMap });
}

/**
 * Does this HTML contain a maths sentinel?
 * @param {string} html
 * @returns {boolean}
 */
export function hasMath(html) {
  return html.includes(MATH_OPEN);
}
