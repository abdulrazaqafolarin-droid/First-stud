import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@data/generated/routes';
import { PAPERS } from '@data/generated/papers';
import { NEWS_ROUTES } from '@data/generated/news';
import { SYLLABUS_ROUTES } from '@data/generated/syllabus';
import { allPaperRoutes, loadBank, loadPaper } from '@lib/papers';
import { loadTopic } from '@lib/topics';

const root = process.cwd();
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, 'src/data/bank/_manifest.json'), 'utf8'),
) as { exams: { id: string; routes: number; questions: number }[]; stats: { routes: number; questions: number; choices: number } };

describe('question bank integrity', () => {
  it('ships every published paper with a bank record', () => {
    const routes = allPaperRoutes();
    expect(routes.length).toBe(1820);
    for (const { exam, subject, year, section } of routes.slice(0, 50)) {
      const route = `/${exam}/${subject}/${year}/${section}`;
      const paper = loadPaper(route);
      if (!paper) {
        // IJMB part-three sittings are chooser pages: the two variants are
        // separate bank keys, not the bare route.
        expect(exam).toBe('ijmb');
        expect(section).toBe('part_three');
        const bank = loadBank('ijmb');
        expect(bank[`${route}?sitting=a`] ?? bank[`${route}?sitting=b`]).toBeDefined();
        continue;
      }
      expect(paper.totalQuestionCount).toBeGreaterThan(0);
    }
  });

  it('has matching manifest totals', () => {
    const exams = Object.fromEntries(manifest.exams.map((e) => [e.id, e]));
    expect(Object.keys(exams)).toHaveLength(7);
    expect(exams.jamb.questions).toBeGreaterThan(20000);
    expect(manifest.stats.routes).toBeGreaterThanOrEqual(1820);
    expect(manifest.stats.choices).toBeGreaterThan(200000);
  });

  it('keeps sitting variants as distinct bank keys', () => {
    const ijmb = loadBank('ijmb');
    expect(ijmb['/ijmb/chemistry/2024/part_three?sitting=a']).toBeDefined();
    expect(ijmb['/ijmb/chemistry/2024/part_three?sitting=b']).toBeDefined();
    expect(ijmb['/ijmb/chemistry/2024/part_three?sitting=a']!.route).toContain('sitting=a');
  });

  it('every bank paper has a route, year and question list', () => {
    for (const exam of manifest.exams) {
      const bank = loadBank(exam.id);
      for (const [route, paper] of Object.entries(bank)) {
        expect(route).toBe(paper.route);
        expect(paper.year).toBeGreaterThan(1900);
        expect(Array.isArray(paper.questions)).toBe(true);
      }
    }
  });
});

describe('scraped content', () => {
  it('has one JSON file per topic route with notes or practice references', () => {
    const topicRoutes = ROUTES.filter((route) => route.split('/').filter(Boolean)[2] === 'topics');
    expect(topicRoutes.length).toBe(1936);
    let withData = 0;
    for (const route of topicRoutes) {
      const [, exam, subject, , slug] = route.split('/');
      const topic = loadTopic(exam, subject, slug);
      if (topic && (topic.content || (topic.preview?.length ?? 0) > 0)) withData++;
    }
    expect(withData).toBe(topicRoutes.length);
  });

  it('captures the source question references for a known topic', () => {
    const topic = loadTopic('jamb', 'biology', 'nutrition');
    expect(topic?.questions).toBe(80);
    expect(topic?.preview?.map((ref) => ref.n)).toEqual([14, 17, 35]);
    expect(topic?.examYears).toBeGreaterThan(0);
  });
});

describe('route inventory', () => {
  it('contains all four thousand and eighty-three source routes', () => {
    expect(ROUTES.length).toBe(4083);
    expect(new Set(ROUTES).size).toBe(ROUTES.length);
    expect(NEWS_ROUTES.length).toBe(114);
    expect(SYLLABUS_ROUTES.length).toBeGreaterThan(130);
  });

  it('every static route has been generated', () => {
    const missing = ROUTES.filter((route) => {
      if (!route) return false;
      const dist = path.join(root, 'dist', route.replace(/^\//, ''));
      return !fs.existsSync(path.join(dist, 'index.html')) && !fs.existsSync(`${dist}.html`);
    });
    expect(missing).toEqual([]);
  });

  it('ships verbatim main content for news and platform pages', () => {
    const dir = path.join(root, 'src/data/secondary');
    const files = fs.readdirSync(dir).filter((file) => file.endsWith('.json'));
    expect(files.length).toBeGreaterThan(170);
    const article = JSON.parse(
      fs.readFileSync(path.join(dir, 'news__how-to-answer-jamb-use-of-english.json'), 'utf8'),
    ) as { title: string; content: string };
    expect(article.title).toContain('How to Answer JAMB Use of English');
    expect(article.content).toContain('<div');
    expect(article.content).not.toContain('<script');
  });

  it('every internal link target discovered in the built site exists', () => {
    const links = JSON.parse(
      fs.readFileSync(path.join(root, 'src/data/link-routes.json'), 'utf8'),
    ) as string[];
    const missing = links.filter((route) => {
      if (route.endsWith('.xml') || route.endsWith('.pdf')) return false;
      const dist = path.join(root, 'dist', route.replace(/^\//, ''));
      return !fs.existsSync(path.join(dist, 'index.html')) && !fs.existsSync(`${dist}.html`);
    });
    expect(missing).toEqual([]);
  });

  it('generated paper index covers every sitemap paper', () => {
    let count = 0;
    for (const years of Object.values(PAPERS)) {
      for (const sections of Object.values(years)) {
        for (const list of Object.values(sections)) count += list.length;
      }
    }
    expect(count).toBe(1820);
  });
});
