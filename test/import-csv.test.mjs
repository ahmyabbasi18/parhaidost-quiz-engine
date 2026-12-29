import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parse } from '../src/parse.mjs';

const script = fileURLToPath(new URL('../bin/import-csv.mjs', import.meta.url));
const run = (input) => spawnSync(process.execPath, [script], { input, encoding: 'utf8' });

test('CSV groups lessons and preserves the correct answer through the builder', () => {
  const result = run([
    '\uFEFFlesson,question,right,wrong1,wrong2,wrong3',
    'Text,"Which sign means ""comma""?",",",.,!,?',
    'Math,Two plus two?,4,2,3,5',
    'Text,Which is a vowel?,A,B,C,D',
  ].join('\r\n'));
  assert.equal(result.status, 0, result.stderr);
  const { lessons } = parse(result.stdout);
  assert.deepEqual(lessons.map((l) => l.title), ['Lesson 1: Text', 'Lesson 2: Math']);
  assert.equal(lessons[0].questions.length, 2);
  const q = lessons[0].questions[0];
  assert.equal(q.text, 'Which sign means "comma"?');
  assert.equal(q.options[q.answer], ',');
});

test('a bad row reports its original number and produces no partial course', () => {
  for (const row of ['A,Q,a,b,c', 'A,Q,a,b,c,', 'A,Q,a,b,c,a', 'A,"Q,a,b,c,d', 'A,Q|x,a,b,c,d']) {
    const result = run(`A,Q,a,b,c,d\n\n${row}`);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /row 3:/);
    assert.equal(result.stdout, '');
  }
});

test('refuses a header that would mark a wrong option as correct', () => {
  const result = run('Lesson,Question,Wrong1,Right,Wrong2,Wrong3\nA,Q,a,b,c,d');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /column 3/);
});
