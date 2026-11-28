/**
 * Minimal client for the StudentFirst paper API recovered with REA.
 *
 * The public site fetches paper data from `https://api.studentfirst.ng` and
 * receives either plain JSON or an AES-GCM sealed envelope:
 *
 *   { sealed: 1, kid: "k1", z: false, iv: "<base64>", data: "<base64>" }
 *
 * The `k1` key below is shipped to every browser in
 * `_astro/api-fetch.Bu92u9Np.js`; it is a public client constant, not a secret.
 *
 * Anonymous requests receive the preview slice only. A signed-in `study`
 * session (cookie) receives the full paper, including `isCorrect` choices and
 * non-empty `solution` / `explanation` fields, when the account has access.
 */
import { webcrypto } from 'node:crypto';
import { gunzipSync } from 'node:zlib';

export const API_BASE = 'https://api.studentfirst.ng';
export const SEAL_KEYS = {
  k1: 'qYFwlzPlyThSy5K9XbIzeOFSuLWsT3EsEfPb1zGt8q8=',
};

const b64 = (value) => Uint8Array.from(Buffer.from(value, 'base64'));

/** Decrypt a sealed API response. Plain objects pass through unchanged. */
export async function decryptSealed(payload) {
  if (!payload || typeof payload !== 'object' || payload.sealed !== 1) return payload;
  const keyB64 = SEAL_KEYS[payload.kid];
  if (!keyB64) throw new Error(`Unknown seal key: ${payload.kid}`);
  const key = await webcrypto.subtle.importKey(
    'raw',
    b64(keyB64),
    'AES-GCM',
    false,
    ['decrypt'],
  );
  const plain = await webcrypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64(payload.iv) },
    key,
    b64(payload.data),
  );
  let bytes = new Uint8Array(plain);
  if (payload.z) bytes = new Uint8Array(gunzipSync(bytes));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** Build the API path for a paper route's metadata. */
export function apiPathForPaper({ program, subject, year, section }) {
  if (!program || !subject || !year || !section) {
    throw new Error('program, subject, year and section are required');
  }
  return `/v1/past-questions/${encodeURIComponent(program)}/${encodeURIComponent(
    subject,
  )}/${encodeURIComponent(year)}/${encodeURIComponent(section)}`;
}

/**
 * Fetch one paper.
 *
 * @param {object} paper  Bank metadata (`program`, `subject`, `year`, `section`).
 * @param {{ cookie?: string, full?: boolean, limit?: number, base?: string }} [opts]
 * @returns {Promise<{ paper: any, status: number, sealed: boolean }>}
 */
export async function fetchPaper(paper, opts = {}) {
  const base = opts.base ?? API_BASE;
  const path = apiPathForPaper(paper);
  const query = opts.full
    ? '?track=null'
    : `?offset=0&limit=${opts.limit ?? 10}&track=1`;
  const headers = {
    Accept: 'application/json',
    'X-SF-Client': 'web',
    Origin: 'https://studentfirst.ng',
    Referer: 'https://studentfirst.ng/',
    'User-Agent':
      'StudentFirstClone-Research/1.0 (+https://github.com/abdulrazaqafolarin-droid/First-stud)',
  };
  if (opts.cookie) headers.Cookie = opts.cookie;

  const res = await fetch(`${base}${path}${query}`, {
    headers,
    signal: AbortSignal.timeout(30_000),
  });
  const body = await res.json();
  const paperData = await decryptSealed(body);
  return {
    paper: paperData,
    status: res.status,
    sealed: body?.sealed === 1,
  };
}

/** Count questions that carry a correct-choice flag and/or a solution. */
export function answerStats(paper) {
  const questions = paper?.questions ?? [];
  let correctChoices = 0;
  let solutions = 0;
  for (const question of questions) {
    if ((question.choices ?? []).some((choice) => choice.isCorrect === true)) {
      correctChoices += 1;
    }
    if (
      (Array.isArray(question.solution?.content) &&
        question.solution.content.length > 0) ||
      (Array.isArray(question.explanation) && question.explanation.length > 0)
    ) {
      solutions += 1;
    }
  }
  return { questions: questions.length, correctChoices, solutions };
}
