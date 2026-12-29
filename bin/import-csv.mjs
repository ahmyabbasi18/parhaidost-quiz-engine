#!/usr/bin/env node
// Usage: node bin/import-csv.mjs < questions.csv > course.txt
import { readFileSync } from 'node:fs';

// Each quiz question must fit on one line. A quoted CSV field may contain
// commas and doubled quotes, but the quiz format cannot represent a pipe.
function fields(line, where) {
  const field = /(?:"((?:[^"]|"")*)"|([^",]*))(?:,|$)/y;
  const cells = [];
  do {
    const match = field.exec(line);
    if (!match) throw new Error(`${where}: invalid CSV quoting`);
    cells.push((match[1] ?? match[2]).replaceAll('""', '"').trim());
    if (!match[0].endsWith(',')) break;
  } while (true);
  return cells;
}

function convert(csv) {
  const lessons = new Map();
  let first = true;
  csv.replace(/^\uFEFF/, '').split(/\r?\n/).forEach((line, i) => {
    if (!line.trim()) return;
    const where = `row ${i + 1}`;
    const cells = fields(line, where);
    if (cells.length !== 6 || cells.some((s) => !s)) throw new Error(`${where}: expected 6 non-empty fields`);
    if (line.includes('|') || line.includes('\r')) throw new Error(`${where}: pipes and line breaks are not supported`);
    const [lesson, question, ...options] = cells;
    const header = first && lesson.toLowerCase() === 'lesson' && question.toLowerCase() === 'question';
    first = false;
    if (header) {
      if (!/^right(?: answer)?$/i.test(options[0])) throw new Error(`${where}: put the right answer in column 3`);
      return;
    }
    if (new Set(options).size !== 4) throw new Error(`${where}: needs 4 different options`);
    if (!lessons.has(lesson)) lessons.set(lesson, []);
    lessons.get(lesson).push(`Q: ${question}|${options.join('|')}`);
  });
  if (!lessons.size) throw new Error('no questions found');
  return [...lessons].map(([name, rows], i) => `#${i + 1}|${name}\n${rows.join('\n')}`).join('\n\n');
}

try {
  console.log(convert(readFileSync(0, 'utf8')));
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
}
