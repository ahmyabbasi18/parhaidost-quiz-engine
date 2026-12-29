# Quiz text format

One plain-text file per course. Anyone can write it in a phone notes app.

| Line starts with | Meaning |
| --- | --- |
| `#3|Title` | A new lesson (number, then title) |
| `- ` | A short note for that lesson |
| `Q: question|right|wrong|wrong|wrong` | A question. The **first** option is the right one |
| `Q! ...` | Same, but the answer is not 100% sure: the app shows a "check this" flag |

Rules the builder checks: exactly 4 options, all different, and every note or
question comes after a `#` lesson line. Blank lines are fine. Anything else stops
the build with the line number, so mistakes never reach students.

The builder mixes the options with a stable hash, so the right answer is not
always A, and the same file always builds the same JSON.

## Import a spreadsheet

Export as UTF-8 CSV, one question per line, in this order (header optional):

```csv
lesson,question,right,wrong1,wrong2,wrong3
Maths,"What is 1,000 divided by 10?",100,10,1000,1
```

```sh
node bin/import-csv.mjs < questions.csv > course.txt
node bin/build.mjs course.txt course.json
```

Rows with the same lesson title are grouped together and lessons are numbered
in first-seen order. Quote cells containing commas and double any quotes inside
them. Use six non-empty cells, four distinct options and no `|` or line breaks.
