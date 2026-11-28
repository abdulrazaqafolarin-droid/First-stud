#!/usr/bin/env node
/**
 * Build `src/data/pdf-index.json` from the five live PDF index pages saved in
 * `research/meta/`.
 *
 * The source publishes a small set of free PDFs (mostly 2015, plus JUPEB
 * 2015/2019/2020 and NECO 2017). Each subject page renders a table with one
 * column per year that has a PDF for that subject, so the clone needs the
 * exact same inventory.
 *
 * Output shape:
 *   { "<exam>": { "<subject>": { "<year>": [ { label, file, section, sitting } ] } } }
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const META = path.join(ROOT, 'research', 'meta');
const OUT = path.join(ROOT, 'src', 'data', 'pdf-index.json');

const PAGES = {
  jamb: 'jamb_past-questions-pdf.html',
  waec: 'waec_past-questions-pdf.html',
  neco: 'neco_past-questions-pdf.html',
  jupeb: 'jupeb_past-questions-pdf.html',
  ijmb: 'ijmb_past-questions-pdf.html',
};

const CODE_TO_SLUG = {
  ACC: 'accounting',
  AGR: 'agriculture',
  BIO: 'biology',
  BUS: 'business-studies',
  CHM: 'chemistry',
  CIV: 'civic-education',
  COM: 'commerce',
  CRS: 'crs',
  CSC: 'computer-studies',
  ECO: 'economics',
  ENG: 'english',
  FMT: 'further-mathematics',
  GEO: 'geography',
  GOV: 'government',
  IRS: 'irs',
  LIT: 'literature',
  MAT: 'mathematics',
  PHY: 'physics',
};

const LABELS = {
  objective: 'Objective',
  theory: 'Theory',
  practical: 'Practical',
  essay: 'Essay',
  oral: 'Oral',
};

function decode(s) {
  return s.replace(/&amp;/g, '&');
}

const index = {};

for (const [exam, file] of Object.entries(PAGES)) {
  const html = fs.readFileSync(path.join(META, file), 'utf8');
  const links = [
    ...new Set(
      [...html.matchAll(/https:\/\/media\.studentfirst\.ng\/pq-pdf\/([^/]+)\/([^/]+)\/(\d{4})\/([^"?]+)\.pdf/g)].map(
        (m) => ({ programme: m[1], code: m[2], year: m[3], file: m[4] })),
    ),
  ];

  for (const link of links) {
    const slug = CODE_TO_SLUG[link.code.toUpperCase()];
    if (!slug) {
      console.warn(`[pdf] unknown subject code ${link.code} (${exam})`);
      continue;
    }
    let section = link.file;
    let sitting = null;
    let label = LABELS[section] ?? section;
    if (link.file.startsWith('part-')) {
      section = link.file.replace(/-/g, '_');
      const m = /^part_three_([a-c])$/.exec(section);
      if (m) {
        sitting = m[1];
        section = 'part_three';
        label = `Paper 3${sitting.toUpperCase()}`;
      } else if (section === 'part_one') label = 'Paper One';
      else if (section === 'part_two') label = 'Paper Two';
      else if (section === 'part_three') label = 'Paper Three';
    }
    const bucket = (index[exam] ??= {});
    const subject = (bucket[slug] ??= {});
    const year = (subject[link.year] ??= []);
    if (!year.some((p) => p.file === link.file)) {
      year.push({ label, file: link.file, section, sitting, code: link.code.toUpperCase() });
    }
  }
}

// Sort years and sections so the output is deterministic. The source lists
// IJMB papers as Paper One, Paper Two, Paper 3A, Paper 3B.
const SECTION_ORDER = ['objective', 'essay', 'theory', 'practical', 'oral', 'part_one', 'part_two', 'part_three'];
for (const exam of Object.keys(index)) {
  for (const subject of Object.keys(index[exam])) {
    for (const year of Object.keys(index[exam][subject])) {
      index[exam][subject][year].sort(
        (a, b) =>
          SECTION_ORDER.indexOf(a.section) - SECTION_ORDER.indexOf(b.section) ||
          (a.sitting ?? '').localeCompare(b.sitting ?? ''),
      );
    }
  }
}

fs.writeFileSync(OUT, JSON.stringify(index, null, 2) + '\n', 'utf8');
console.log(
  `[pdf] wrote ${OUT} — ${Object.values(index).reduce(
    (n, subjects) => n + Object.values(subjects).reduce((m, years) => m + Object.keys(years).length, 0),
    0,
  )} subject-year buckets`,
);
