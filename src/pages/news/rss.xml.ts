import type { APIRoute } from 'astro';
import { NEWS } from '@data/generated/news';

export const GET: APIRoute = () => {
  const items = NEWS.map(
    (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>https://studentfirst.ng${item.href.replace(/\/$/, '')}</link>
      <guid>https://studentfirst.ng${item.href.replace(/\/$/, '')}</guid>
      <description>${escapeXml(item.excerpt)}</description>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${escapeXml(item.pubDate)}</pubDate>
    </item>`,
  ).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>StudentFirst news</title>
    <link>https://studentfirst.ng/news</link>
    <description>School news, exam dates and study guides.</description>
${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { 'content-type': 'application/rss+xml; charset=utf-8' },
  });
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}
