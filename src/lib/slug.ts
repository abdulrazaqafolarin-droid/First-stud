/** URL-slug helpers shared by routes, topics and news. */

/**
 * Lowercase, strip accents, and join non-alphanumerics with hyphens.
 * Matches the source site's slugs ("Definition and Scope of Economics" →
 * "definition-and-scope-of-economics").
 */
export function slugify(value: string): string {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Turn a topic name into its `/topics/…` segment, preferring the given code. */
export function topicSlug(code: string | undefined, name: string | undefined): string {
  if (code && /^[a-z0-9-]+$/.test(code)) return code;
  return slugify(name ?? code ?? '');
}

/** Percent-encode a path for `returnTo` query parameters. */
export function encodeReturnTo(pathname: string): string {
  return encodeURIComponent(pathname);
}
