/**
 * Turns the sentinel-wrapped HTML produced by scripts/lib/rich-html.mjs into
 * final markup, rendering every LaTeX run with KaTeX.
 *
 * This module runs at BUILD TIME only (inside .astro frontmatter), so KaTeX
 * never ships to the browser — question pages are fully static.
 *
 * The wire format is:
 *
 *   TEXT  MATH_OPEN <latex> MATH_CLOSE              → inline maths
 *   TEXT  MATH_OPEN MATH_DISPLAY <latex> MATH_CLOSE → display maths
 *
 * TEXT is already HTML-escaped, so it is emitted verbatim. Control characters
 * are used as the delimiters precisely because prose contains `$` ("$30,000")
 * which would otherwise collide with LaTeX delimiters.
 */
import katex from 'katex';
import { MATH_OPEN, MATH_CLOSE, MATH_DISPLAY } from '@data/bank/types';

/** KaTeX options shared by every render. */
const KATEX_OPTIONS = {
  throwOnError: false,
  strict: false as const,
  output: 'html' as const,
  trust: false,
  maxSize: 50,
  maxExpand: 1000,
};

/** Cache rendered LaTeX — papers repeat stems across sections. */
const cache = new Map<string, string>();

function render(latex: string, display: boolean): string {
  const key = `${display ? 'D' : 'I'}${latex}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;

  let out: string;
  try {
    out = katex.renderToString(latex, { ...KATEX_OPTIONS, displayMode: display });
  } catch {
    // Never let one bad formula break a page: fall back to escaped source.
    out = `<code class="katex-fallback">${escapeXml(latex)}</code>`;
  }
  cache.set(key, out);
  return out;
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Render all maths runs in `html` and return finished markup.
 *
 * @param html sentinel-wrapped HTML from the question bank
 * @returns HTML with every `<span class="katex">…</span>` in place
 */
export function renderRich(html: string | null | undefined): string {
  if (!html) return '';

  let out = '';
  let cursor = 0;

  for (;;) {
    const open = html.indexOf(MATH_OPEN, cursor);
    if (open === -1) break;

    const close = html.indexOf(MATH_CLOSE, open + 1);
    if (close === -1) break; // unbalanced — emit the remainder as text

    out += html.slice(cursor, open);

    let body = html.slice(open + 1, close);
    let display = false;
    if (body.startsWith(MATH_DISPLAY)) {
      display = true;
      body = body.slice(1);
    }

    out += render(body, display);
    cursor = close + 1;
  }

  out += html.slice(cursor);
  return out;
}

/**
 * Collapse a rich field to a single run of inline text, dropping images and
 * block wrappers.
 *
 * The source site's locked cards render stems as prose with images omitted and
 * paragraphs joined by a space ("Use the diagram below … After an hour, the
 * level of water …"). This reproduces that, while keeping maths sentinels
 * intact so KaTeX can still be applied afterwards.
 *
 * @param html sentinel-wrapped HTML from the question bank
 */
export function flattenInline(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<span class="sf-img-missing"[^>]*>[\s\S]*?<\/span>/g, ' ')
    .replace(/<img\b[^>]*>/g, ' ')
    .replace(/<\/p>\s*<p[^>]*>/g, ' ')
    .replace(
      /<\/?(?:p|div|ul|ol|li|blockquote|table|thead|tbody|tr|td|th|h[1-6])\b[^>]*>/g,
      ' ',
    )
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Does this field contain any maths? Used to skip KaTeX entirely when absent. */
export function containsMath(html: string | null | undefined): boolean {
  return !!html && html.includes(MATH_OPEN);
}

/**
 * Plain-text projection of a rich field — for meta descriptions, `aria-label`
 * and search indexes where markup would be noise.
 */
export function toPlainText(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .split(MATH_OPEN)
    .map((chunk, i) => {
      if (i === 0) return chunk;
      const end = chunk.indexOf(MATH_CLOSE);
      const latex = end === -1 ? chunk : chunk.slice(0, end);
      return latex + (end === -1 ? '' : chunk.slice(end + 1));
    })
    .join('')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<img[^>]*alt="([^"]*)"[^>]*>/gi, ' $1 ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
