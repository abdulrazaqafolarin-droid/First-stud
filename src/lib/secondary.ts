/**
 * Loader for the verbatim main-content captures of news and platform pages.
 */
import fs from 'node:fs';
import path from 'node:path';

const DIR = path.join(process.cwd(), 'src', 'data', 'secondary');

export interface SecondaryPage {
  route: string;
  title: string;
  description: string;
  h1: string;
  content: string;
}

export function loadSecondary(route: string): SecondaryPage | null {
  const file = path.join(DIR, `${route.replace(/^\//, '').replace(/[^\w-]+/g, '__')}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8')) as SecondaryPage;
}
