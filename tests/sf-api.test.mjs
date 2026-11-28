import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import {
  apiPathForPaper,
  answerStats,
  decryptSealed,
} from '../scripts/lib/sf-api.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const sealed = JSON.parse(
  fs.readFileSync(path.join(here, 'fixtures', 'sealed-paper.json'), 'utf8'),
);

describe('StudentFirst sealed paper API', () => {
  it('decrypts the k1 AES-GCM envelope captured from the live site', async () => {
    expect(sealed).toMatchObject({ sealed: 1, kid: 'k1', z: false });

    const paper = await decryptSealed(sealed);
    expect(paper.program).toBe('JAMB');
    expect(paper.subject).toBe('ACC');
    expect(paper.subjectName).toBe('Financial Accounting');
    expect(paper.year).toBe(1994);
    expect(paper.access).toBe('preview');
    expect(paper.totalQuestionCount).toBe(50);
    expect(paper.lockedQuestionCount).toBe(47);
    expect(paper.questions).toHaveLength(3);

    const stem = paper.questions[0].stem.content[0].children[0].value;
    expect(stem).toBe('The term "accounting period" is used to refer to the');
  });

  it('reports that the anonymous preview contains no answers', async () => {
    const paper = await decryptSealed(sealed);
    expect(answerStats(paper)).toEqual({
      questions: 3,
      correctChoices: 0,
      solutions: 0,
    });
  });

  it('builds the recovered paper endpoint path', () => {
    expect(
      apiPathForPaper({
        program: 'JAMB',
        subject: 'accounting',
        year: 1994,
        section: 'objective',
      }),
    ).toBe('/v1/past-questions/JAMB/accounting/1994/objective');
  });
});
