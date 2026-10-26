---
name: cppad-add-lessons
description: Write new cppad C++ lessons, from the next pages of the learner's textbooks (cppad/textbook/) or from cppad/lessons/CURRICULUM.md, check that they compile and produce their expected output, and commit them. Use when asked to add, write or generate lessons for cppad, or "add lessons from the textbook".
---

# Adding cppad lessons

cppad is an offline C++ learning app for an iPad. The learner reads a lesson on the
subway, then does a small exercise that compiles and runs on the device. You are
writing those lessons. Unless the learner says otherwise, add **2 lessons** per request.

A lesson is one **10–15 minute subway session**, including reading, typing on a phone,
and running the exercise. A textbook section can need several sessions. Don't shorten
the time estimate on a long lesson: split the teaching and the exercise at a natural
concept boundary.

## Procedure

All commands run in `cppad/`.

1. `npm ci` if `node_modules/` is missing.
2. `npm run next-pages` prints the next lesson id, the book to use next (the books are read
   one after another) and its next printed page, and writes the next ~40 pages of extracted
   text to `textbook/.next-pages.txt`. Read that file.
   - If it says there's no textbook, or the textbooks are finished, take the next uncovered
     topic from `lessons/CURRICULUM.md` instead, and leave out `source` and `source_pages`.
   - If the learner named a topic, teach that topic and leave out `source` and `source_pages`.
3. Read 1–2 existing lessons (e.g. `lessons/003-variables-and-arithmetic.md`) for format and tone,
   and skim the titles and concepts of all the lessons so you don't repeat one.
4. Write each new lesson to `lessons/NNN-short-slug.md` (3-digit id, slug from the title).
   For a second lesson, continue with the next uncovered idea, sharing a page range if
   the section spans more than one session. Only advance past a section once all its
   sessions have been written.
   When splitting existing lessons, keep the original exercise's filename: the app
   stores code and completion by filename. Give the inserted sessions new filenames,
   then set sequential numeric `id` values in reading order. Filenames need not match
   displayed IDs after a split. Update cross-references, and keep the original checked
   output compatible with saved solutions where possible.
5. `npm run check-lessons -- lessons/NNN-*.md` for each new file. It compiles every full
   program with the app's toolchain and runs the solution against `expected` (and `stdin`).
   Fix and re-run until it passes. Never weaken `expected` to match wrong output without
   understanding why.
6. Commit only the lesson files, with a message like `cppad: add lessons 9-10 (A Tour of C++ pp. 12-31)`,
   and push. The app picks lessons up once they're on `main` (the Pages workflow deploys)
   and marks them **new**. If you're working on a branch, open a PR and tell the learner
   the lessons appear after merging.
7. Tell the learner the lesson titles, the book and pages covered, and where the next lesson
   will start.

## The learner

- Starting from the absolute basics: assume no programming experience beyond earlier lessons.
- Define every new term the first time it appears, in plain words. One new idea at a time;
  show it working before combining it with others. Concrete example first, then the rule.

## The runtime (hard constraints; the check fails otherwise)

- clang++ 22 with libc++, targeting wasm32-wasi. Flags: `-std=c++23 -O1 -Wall -Wextra -fno-exceptions`.
- **No exceptions**: no `throw`/`try`/`catch`, and don't rely on exceptions being thrown
  (`vector::at` out of range aborts). Use return values, `std::optional` or `std::expected`.
  If the book uses exceptions, teach the idea with an alternative and say exceptions come later.
- No threads, networking, file system (only stdin/stdout/stderr), or command-line args.
- Single file `main.cpp`, standard library only.
- Deterministic output: no times, addresses, unseeded randomness or `unordered_map`
  iteration order in the checked output.
- `std::cin` works and is interactive in the app.
- There's no IDE or project setup to explain: the learner taps **Run**, and the terminal
  shows the `clang++` command and the output.

## Lesson format

```
---
id: <number>
title: <short title>
concept: <comma-separated key concepts>
minutes: <estimate, 10–15>
source: <book title, exactly as next-pages prints it>   # only for textbook lessons
source_pages: <first>-<last>      # printed page numbers in that book
---
# <Title>

Teaching text with small example code blocks…
```

Required fenced blocks, exactly one each:

- ` ```cpp starter `: a complete program the learner edits. Should compile if possible
  (TODO comments), except when the exercise is writing missing functions.
- ` ```cpp solution `: a complete, idiomatic solution.
- ` ```expected `: the exact stdout of the solution (trailing whitespace ignored).
- ` ```stdin `: only if the solution reads input; the sample input used by **Check**.

Every ` ```cpp ` block containing `int main(` must compile on its own, with all its
headers. Fragments without `main` are fine for illustration.

## Style

- Build on earlier sessions without re-teaching them. Refer to earlier topics by title
  so the reference survives a later split or renumbering.
- Explain the *why*. Point out one common pitfall. Modern, idiomatic C++20/23; if the learner
  will meet an older style in the wild (or in the book), show it briefly and say what replaced it.
- Tight for an iPad on a moving train: short paragraphs, headings, small examples, one table at most.
- Light transit/commute flavour in examples is welcome but optional.
- Aim for 300–600 words of teaching, one short worked example, and one exercise taking
  5–8 minutes. Count reading and debugging time as well as typing. Dense topics such as
  copy construction and copy assignment deserve separate sessions.
- Give the starter all boilerplate and already-practiced steps. The learner should edit
  one small function or a few related lines, not retype a class or finish several tasks.
- Show expected output before the starter. End with a clear stopping point when **Check**
  passes; further experiments are optional and must not hide another required lesson.
- `> 💡` for tips, `> ⚠️` for pitfalls.

## Using the textbooks

- The books in `textbook/` are read one after another, in file-name order; `next-pages` says
  which one is next. They stay on the learner's computer (git-ignored), so never commit them.
- The book sets the order and scope: teach the next section, not something from later.
- Write your own explanations, examples and exercises. Don't copy the book's prose (at most a
  short phrase); reusing its terminology and the idea behind an example is fine.
- Extracted text can garble code indentation and lose figures; reconstruct sensibly.
- Skip what doesn't apply here (preface, table of contents, installing compilers, IDE
  walkthroughs, history), and content existing lessons already teach well, but go deeper
  where the book adds substance.
- One lesson = one teachable idea. Split a book section over several lessons whenever
  reading and the exercise together would exceed 15 minutes.
- `source_pages` uses the page numbers printed in the book (the `number` of each `<page>` in
  `.next-pages.txt`, not its `pdf-page`), so the learner can read along. It starts at the page
  `next-pages` reports (including any skipped pages; or on the previous lesson's last page, if
  this lesson's section starts partway down that page) and ends at the last page this lesson
  teaches. Don't end mid-idea, and don't claim pages you didn't teach: the next lesson starts
  on the page after.
