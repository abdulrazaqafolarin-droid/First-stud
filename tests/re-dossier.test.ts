import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '@data/generated/routes';

const root = process.cwd();
const dossier = path.join(root, 'reverse-engineering');
const inv = path.join(dossier, 'inventory');
const readJson = (file: string): unknown =>
  JSON.parse(fs.readFileSync(path.join(inv, file), 'utf8'));

const DOCS = [
  'README.md',
  '00-method.md',
  '01-product-and-strategy.md',
  '02-information-architecture.md',
  '03-design-system.md',
  '04-design-philosophy.md',
  '05-feature-catalogue.md',
  '06-content-inventory.md',
  '07-data-model.md',
  '08-behaviour-specifications.md',
  '09-seo-and-metadata.md',
  '10-fidelity-ledger.md',
  '11-rebuild-guide.md',
  '12-runtime-code.md',
];

describe('reverse-engineering dossier', () => {
  it('ships every dossier document', () => {
    for (const file of DOCS) {
      const content = fs.readFileSync(path.join(dossier, file), 'utf8');
      expect(content.length).toBeGreaterThan(500);
    }
  });

  it('keeps inventory route counts aligned with source data', () => {
    const counts = readJson('counts.json') as {
      source: { uniqueRoutes: number; routesByType: Record<string, number> };
      clone: { builtPages: number; linkTargets: number; brokenInternalLinks: number };
    };
    const routes = readJson('routes.json') as {
      source: string[];
      built: string[];
      linkTargets: string[];
    };
    const links = JSON.parse(
      fs.readFileSync(path.join(root, 'src/data/link-routes.json'), 'utf8'),
    ) as string[];

    expect(counts.source.uniqueRoutes).toBe(ROUTES.length);
    expect(routes.source).toHaveLength(ROUTES.length);
    expect(routes.built).toHaveLength(counts.clone.builtPages);
    expect(routes.linkTargets).toHaveLength(links.length);
    expect(counts.clone.linkTargets).toBe(links.length);
    expect(counts.clone.brokenInternalLinks).toBe(0);
    expect(Object.values(counts.source.routesByType).reduce((a, b) => a + b, 0)).toBe(
      ROUTES.length,
    );
  });

  it('matches question-bank totals to the manifest', () => {
    const counts = readJson('counts.json') as {
      questionBank: { routes: number; questions: number; choices: number };
    };
    const manifest = JSON.parse(
      fs.readFileSync(path.join(root, 'src/data/bank/_manifest.json'), 'utf8'),
    ) as { stats: { routes: number; questions: number; choices: number } };
    expect(counts.questionBank.routes).toBe(manifest.stats.routes);
    expect(counts.questionBank.questions).toBe(manifest.stats.questions);
    expect(counts.questionBank.choices).toBe(manifest.stats.choices);
  });

  it('parses every feature catalogue row with a unique id and status', () => {
    const features = readJson('features.json') as {
      total: number;
      statusCounts: Record<string, number>;
      features: { id: string; category: string; status: string }[];
    };
    expect(features.total).toBe(features.features.length);
    expect(features.total).toBeGreaterThan(100);
    expect(new Set(features.features.map((f) => f.id)).size).toBe(features.total);
    for (const feature of features.features) {
      expect(feature.category).not.toBe('');
      expect(feature.status).not.toBe('');
    }
    expect(
      Object.values(features.statusCounts).reduce((a, b) => a + b, 0),
    ).toBe(features.total);
  });

  it('records the exact design tokens', () => {
    const tokens = readJson('design-tokens.json') as {
      theme: Record<string, string>;
      light: Record<string, string>;
      dark: Record<string, string>;
      meta: { radius: string };
    };
    expect(tokens.meta.radius).toBe('0');
    expect(tokens.theme['--color-primary-500']).toBe('#3317ac');
    expect(tokens.light['--primary']).toBe('oklch(37.4% 0.2113 277.064)');
    expect(tokens.dark['--background']).toBe('oklch(23.5% 0.004 70)');
  });

  it('catalogues all five primary exam boards and their subjects', () => {
    const subjects = readJson('subjects.json') as {
      id: string;
      subjects: unknown[];
      packSubjects: unknown[];
    }[];
    expect(subjects.map((s) => s.id)).toEqual(['jamb', 'waec', 'neco', 'jupeb', 'ijmb']);
    expect(subjects.reduce((n, s) => n + s.subjects.length, 0)).toBe(77);
    expect(subjects.reduce((n, s) => n + s.packSubjects.length, 0)).toBe(23);
  });

  it('preserves the curated source artifacts', () => {
    const required = [
      'reference/source-header.html',
      'reference/source-footer.html',
      'reference/design-tokens-extracted.css',
      'reference/rss-news.xml',
      'reference/js/form.js',
      'reference/js/programmes.js',
      'reference/samples/source-home.html',
      'reference/samples/source-exam-jamb.html',
      'reference/samples/source-paper-jamb-biology-2018-objective.html',
      'reference/sitemaps/sitemap-past-questions.xml',
      'inventory/counts.json',
      'inventory/routes.json',
      'inventory/features.json',
      'reference/client-bundles/manifest.json',
    ];
    for (const file of required) {
      expect(fs.statSync(path.join(dossier, file)).size).toBeGreaterThan(0);
    }
  });

  it('keeps headline numbers consistent across the dossier and root README', () => {
    const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
    const counts = readJson('counts.json') as { clone: { builtPages: number } };
    expect(readme).toContain(counts.clone.builtPages.toLocaleString('en-US'));
    expect(readme).toContain('57,914');
    expect(readme).toContain('reverse-engineering/');
    const featureDoc = fs.readFileSync(path.join(dossier, '05-feature-catalogue.md'), 'utf8');
    expect(featureDoc).toContain('123');
  });
});
