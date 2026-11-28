/**
 * Topic-page data loader.
 *
 * Each of the 1,936 topic pages has a JSON file produced by
 * `scripts/scrape-topics.mjs`: the page metadata, the full SSR note body, and
 * references to the three past questions the source previews.
 */
import fs from 'node:fs';
import path from 'node:path';

const TOPIC_DIR = path.join(process.cwd(), 'src', 'data', 'topics');

export interface TopicPreviewRef {
  year: number;
  section: string;
  sitting: string | null;
  n: number;
}

export interface TopicData {
  route: string;
  exam: string;
  subject: string;
  slug: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  questions: number | null;
  years: number[] | null;
  content: string | null;
  preview?: TopicPreviewRef[];
  examYears?: number | null;
}

export function loadTopic(exam: string, subject: string, slug: string): TopicData | null {
  const file = path.join(TOPIC_DIR, exam, subject, `${slug}.json`);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8')) as TopicData;
}
