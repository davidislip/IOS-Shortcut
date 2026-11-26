# cppad: learn C++ on an iPhone or iPad, offline

A self-contained C++ learning app for the subway:

- **Lessons**: focused 10–15 minute sessions, including one small exercise with an automatic output check. Longer textbook sections span several sessions, so each ride ends at a useful stopping point. New lessons are written by Claude from your textbooks whenever you ask, and verified by compiling and running them before they're published.
- **Editor**: CodeMirror with C++ highlighting and a row of symbol keys (`{ } ; < > :: <<` …) so you don't have to hunt through the on-screen keyboard.
- **Terminal**: a simulated shell (`run`, `check`, `g++ -O2 main.cpp`, `./main`, `cat`, `flags`, `help` …) with coloured compiler errors you can tap to jump to the line, interactive `std::cin`, and a Stop button for infinite loops.
- **A real compiler on the device**: Clang/LLVM 22 compiled to WebAssembly ([YoWASP](https://yowasp.org/)) builds your code to WebAssembly and runs it locally. After the one-time download (≈27 MB), nothing needs the network.

It's a web app (PWA). Add it to your Home Screen and it opens full-screen like a native app, and it works in airplane mode.

## Setup (one time)

1. **Enable GitHub Pages**: repo **Settings → Pages → Build and deployment → Source: GitHub Actions**.
   (Pages on a private repository needs a paid GitHub plan; otherwise make the repo public.)
2. **Merge to `main`**. The *Pages* workflow builds the site and publishes it to
   `https://davidislip.github.io/IOS-Shortcut/cppad/`.
3. **On the iPhone or iPad** (on Wi-Fi): open that URL in Safari, then tap **Share → Add to Home Screen**. Launch cppad from the Home Screen and tap **Download compiler** beneath the exercise shortcut. **Ready offline** confirms that the compiler files are saved on this device. You can also find this control in the lessons menu.

## Phone and tablet layout

Phones, iPad portrait, and narrow Split View windows use the **Lesson / Code / Terminal** tabs. Wider windows show the lesson beside the editor and terminal. When the on-screen keyboard leaves less than 500 CSS pixels of height, the app uses tabs to give the active pane more room. The symbol row scrolls sideways; **⌄** dismisses the keyboard. Text in touch editors stays at least 16px to avoid Safari zooming when you start typing.

**Jump to exercise** takes you to the instructions. **Edit exercise** opens your code. For an exercise that reads input, use **Run** to type your own answer or **Check** to try the lesson's sample input. A failed check shows the expected and actual text on the first line that differs. A passing check saves completion and offers the next lesson.

The layout accommodates the original iPhone SE's 320px width as well as the 375px width of iPhone 8 and newer SE models. The JavaScript build targets Safari 15.4 and later. Compiler performance and memory use still depend on the device; device testing is needed in addition to browser viewport checks.

## New lessons

Lessons are added on demand, no API key needed. Open a Claude Code session on this repo (claude.ai/code, or the
Claude app) and say, for example:

> add 2 lessons from the textbook

Claude follows the [`cppad-add-lessons`](../.claude/skills/cppad-add-lessons/SKILL.md) skill: it reads the next
pages of your textbooks (or the next topic in [`lessons/CURRICULUM.md`](lessons/CURRICULUM.md) if there's no book),
writes the lessons for a complete beginner, checks that every program compiles and that each solution prints exactly
the expected output, and commits them. Once they're on `main`, the *Pages* workflow redeploys, and the app picks them
up the next time it's online and marks them **new**.

You can also ask for a specific topic ("add a lesson on std::map"), a different number of lessons, or changes to an
existing lesson.

Each session teaches one idea, gives you a short editing task, and ends when **Check** passes.
The time estimate includes reading, typing on a phone, and running the code. Related sessions
can cite the same textbook pages when they split a section. You can always stop after one
session and pick up the next on another ride.

Lesson filenames are permanent keys for saved code and completion. When lessons are split,
the original exercise keeps its filename; the `id` in the header sets the displayed lesson
number and reading order. Newly inserted sessions get their own progress entries.

### Using your textbooks

Put your C++ textbooks (`.pdf`, `.md` or `.txt`) in [`textbook/`](textbook/). Lessons work through them one after
another, in file-name order (rename them `1-…`, `2-…` to choose), each from its first chapter: every lesson teaches
the next section, skips things that don't apply here (preface, installing a compiler, IDE setup), and records the
book and pages it covered (`source`, `source_pages`), so the next lesson picks up where it left off. Each lesson shows
"📖 A Tour of C++, pages 5–7", using the page numbers printed in the book, so you can read along. Claude writes its
own explanations and exercises rather than copying the book.

`npm run next-pages` shows how far the lessons have got in each book and extracts the next pages to
`textbook/.next-pages.txt`.

**The books stay on your computer.** `textbook/` is git-ignored (except its README) because this repo is public, and
a committed book would be published. See [`textbook/README.md`](textbook/README.md) for Claude Code sessions that
don't run on your computer.

### Lesson format

````markdown
---
id: 9
title: std::map and counting words
concept: std::map, operator[], structured bindings
minutes: 12
source: A Tour of C++  ← textbook lessons only: the book…
source_pages: 94-96    ← …and the pages printed in it
---
# Title

Teaching text and examples…

```cpp starter      ← loaded into the editor
```cpp solution     ← hidden behind "Show solution"
```expected         ← exact output the Check compares against
```stdin            ← optional sample input for the Check
````

## Toolchain limits

- **No exceptions.** The bundled libc++ is built without exception support, so `throw`/`try`/`catch` won't compile. Lessons use `std::optional` or `std::expected` instead.
- No threads, files or networking: just stdin, stdout and stderr.
- The first build after launching the app takes a few seconds while the compiler starts up. Later builds take about 1–3 s.

## Developing

All commands run from this `cppad/` folder.

```sh
npm install
npm run build          # -> dist/
npm run serve          # http://localhost:8080
npm run check-lessons  # compile + run every lesson with the same toolchain
npm run next-pages     # where the lessons are in the textbooks; extracts the next pages
```

For layout changes, check 320×568 and 375×667 phones (also rotated), 768×1024 and 1024×768 iPads, and a 375px Split View window. On a device, also check Safari and Home Screen mode with the software keyboard open: the active editor/input, symbol row, Run button, and pane tabs should stay above the keyboard. Check pinch zoom and returning from the background without losing code or input.

Layout:

| Path | What |
|---|---|
| `src/main.js` | app wiring: lessons, build/run pipeline, terminal commands |
| `src/compiler-worker.js` | runs Clang in a Web Worker |
| `src/runner-worker.js` | runs your program (WASI) in a Web Worker; blocking stdin via `SharedArrayBuffer` |
| `src/terminal.js`, `src/editor.js` | terminal emulator, CodeMirror setup + key row |
| `src/sw.js` | service worker: offline caching and the COOP/COEP headers that `SharedArrayBuffer` needs (GitHub Pages can't set headers) |
| `scripts/` | lesson checker, textbook page extraction, local dev server |
| `lessons/` | the lessons and the curriculum roadmap |
