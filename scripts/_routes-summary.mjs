import fs from 'node:fs';

const s = fs.readFileSync('src/data/generated/routes.ts', 'utf8');
const start = s.indexOf('= [');
const arr = JSON.parse(s.slice(s.indexOf('[', start), s.lastIndexOf(']') + 1));

const EXAM = new Set(['jamb', 'waec', 'neco', 'jupeb', 'ijmb', 'alevel', 'olevel', 'waec-gce', 'neco-gce']);
const buckets = new Map();
const nonPaper = [];

for (const r of arr) {
  const seg = r.split('/').filter(Boolean);
  let k;
  if (seg.length === 0) k = '/';
  else if (seg[0] === 'news') k = 'news' + (seg.length > 1 ? '/' + seg[1] : '');
  else if (EXAM.has(seg[0])) {
    if (seg.length === 1) k = 'EXAM';
    else if (seg.length === 2) k = 'EXAM/SUBJECT';
    else if (seg.length === 3 && /^\d{4}$/.test(seg[2])) k = 'EXAM/SUBJECT/YEAR';
    else if (seg.length === 4 && /^\d{4}$/.test(seg[2])) k = 'EXAM/SUBJECT/YEAR/SECTION';
    else if (seg[2] === 'topics') k = 'EXAM/SUBJECT/topics/SLUG';
    else {
      k = 'EXAM/SUBJECT/' + seg.slice(2).join('/');
      nonPaper.push(r);
    }
  } else {
    k = '/' + seg[0];
    nonPaper.push(r);
  }
  buckets.set(k, (buckets.get(k) || 0) + 1);
}

const lines = [];
lines.push('TOTAL ' + arr.length);
for (const [k, v] of [...buckets].sort((a, b) => b[1] - a[1])) {
  lines.push(String(v).padStart(5) + ' ' + k);
}
lines.push('');
lines.push('NON-PAPER ROUTES: ' + nonPaper.length);
for (const r of nonPaper.sort()) lines.push('  ' + r);

fs.writeFileSync('research/route-summary.txt', lines.join('\n'), 'utf8');
console.log('wrote research/route-summary.txt');
