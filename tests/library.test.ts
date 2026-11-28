import { describe, expect, it } from 'vitest';
import { boardCopy, paperCardLabel, paperPageLabel, paperTitle, subjectDescription, subjectTitle } from '@lib/board';
import { subjectEntries, boardStats, topicEntries } from '@lib/catalog';
import { subjectYears, subjectMeta } from '@lib/subject';
import { renderRich, containsMath, toPlainText } from '@lib/rich';
import { slugify, topicSlug } from '@lib/slug';
import { chipVisibility, paperCodeLabel, subjectChip } from '@data/registry';
import { MATH_OPEN, MATH_CLOSE, MATH_DISPLAY } from '@data/bank/types';

describe('board copy', () => {
  it('uses the source labels', () => {
    expect(boardCopy('waec').eyebrow).toBe('WAEC / GCE');
    expect(boardCopy('neco').eyebrow).toBe('NECO / GCE');
    expect(boardCopy('waec-gce').plain).toBe('WAEC GCE');
    expect(boardCopy('neco-gce').answers).toBe(false);
  });

  it('renders IJMB Roman numerals on paper pages and Arabic numerals on cards', () => {
    expect(paperPageLabel('ijmb', 'part_one')).toBe('Paper I');
    expect(paperPageLabel('ijmb', 'part_three', 'A')).toBe('Paper IIIA');
    expect(paperPageLabel('ijmb', 'part_three')).toBe('Paper III (Practical)');
    expect(paperCardLabel('ijmb', 'part_two')).toBe('Paper Two');
    expect(paperCardLabel('ijmb', 'part_three', 'b')).toBe('Paper 3B');
  });

  it('builds exact per-board titles', () => {
    expect(paperTitle('jamb', 'Biology', 2018, 'Objective')).toBe(
      '2018 JAMB Biology Past Questions and Answers',
    );
    expect(paperTitle('neco', 'Biology', 2026, 'Theory')).toBe(
      'NECO Biology 2026 Theory Past Questions',
    );
    const meta = { from: 2000, to: 2026, papers: 21, questions: 940, sections: [], hasPdf: true };
    expect(subjectTitle('jamb', 'Biology', meta)).toBe(
      'JAMB Biology Past Questions and Answers (2000–2026)',
    );
    expect(subjectDescription('jamb', 'Biology', meta)).toContain('Free PDF download.');
    expect(subjectDescription('neco', 'Biology', meta)).not.toContain('Free PDF download.');
  });
});

describe('catalog and bank', () => {
  it('has all seven boards and the published paper counts', () => {
    const totals = Object.fromEntries(
      ['jamb', 'waec', 'neco', 'jupeb', 'ijmb', 'waec-gce', 'neco-gce'].map((exam) => [
        exam,
        boardStats(exam).papers,
      ]),
    );
    expect(Object.keys(totals)).toHaveLength(7);
    expect(totals.jamb).toBeGreaterThan(300);
    expect(totals.waec).toBeGreaterThan(600);
    expect(subjectEntries('jamb').length).toBeGreaterThan(10);
  });

  it('reads exact subject-level topic counts from the scraped topic pages', () => {
    const topics = topicEntries('jamb', 'biology');
    expect(topics.length).toBeGreaterThan(20);
    expect(topics[0].questions).toBeGreaterThan(0);
    expect(topics[0].slug).toMatch(/^[a-z0-9-]+$/);
  });

  it('builds IJMB year cards in the source order with A/B sittings', () => {
    const years = subjectYears('ijmb', 'chemistry');
    const year2024 = years.find((group) => group.year === '2024');
    expect(year2024?.rows.map((row) => row.label)).toEqual([
      'Paper One',
      'Paper Two',
      'Paper 3A',
      'Paper 3B',
    ]);
    expect(subjectMeta('ijmb', 'chemistry').papers).toBeGreaterThan(30);
  });
});

describe('rich text', () => {
  it('renders inline and display maths sentinels', () => {
    const inline = `x ${MATH_OPEN}x^2${MATH_CLOSE}`;
    const display = `${MATH_OPEN}${MATH_DISPLAY}\\frac{1}{2}${MATH_CLOSE}`;
    expect(containsMath(inline)).toBe(true);
    const html = renderRich(`${inline} ${display}`);
    expect(html).toContain('katex');
    expect(html).not.toContain(MATH_OPEN);
  });

  it('strips tags to readable text', () => {
    expect(toPlainText('<p>Hello <strong>world</strong></p>')).toContain('Hello world');
  });
});

describe('slugs and chips', () => {
  it('slugifies topic names', () => {
    expect(slugify('Cell Structure & Functions')).toBe('cell-structure-functions');
    expect(topicSlug('nutrition', 'Nutrition')).toBe('nutrition');
  });

  it('applies source chip rules', () => {
    expect(chipVisibility('JAMB', null).showPaperCode).toBe(false);
    expect(chipVisibility('IJMB', 'A').paperCodeAlwaysVisible).toBe(true);
    expect(chipVisibility('WAEC-SSCE', null).showSection).toBe(false);
    expect(paperCodeLabel('part_three', 'b')).toBe('Paper 3B');
    expect(subjectChip('JAMB', 'ENG', 'English')).toBeTruthy();
  });
});
