# iOS projects

A monorepo of small projects for iPhone and iPad.

| Project | What | Live |
|---|---|---|
| [`basis/`](basis/) | Offline Julia lab for learning linear algebra, with syntax highlighting, dark mode, and local WebAssembly execution. | `https://davidislip.github.io/IOS-Shortcut/basis/` |
| [`cppad/`](cppad/) | Learn C++ offline on an iPhone or iPad: lessons written by Claude from your textbook on request, an editor, and a terminal with a real compiler running on the device. | `https://davidislip.github.io/IOS-Shortcut/cppad/` |
| [`shortcuts/`](shortcuts/) | Review a LaTeX paper's PDF on an iPhone or iPad: iOS Shortcuts and Working Copy save each comment as a Markdown file in the paper's repo, and an AI agent (Claude Code / Codex) applies them on the desktop. | – |

## How it's wired

- Each project lives in its own folder with its own README; web projects also have a `package.json`.
- GitHub Actions workflows live in `.github/workflows/`, one set per project, filtered by path so
  a change to one project doesn't rebuild the others.
- GitHub Pages hosts one site per repo. `pages.yml` builds every web project into a subfolder of it
  (`/cppad/`, …) and adds a small index page at the root. To add a web project, add a build step there.

## Mobile layout checks

Both workspaces adapt to 320px and 375px iPhones, landscape, and iPad Split View.
Use the latest iOS update available for the device; cppad requires Safari 15.4 or
later. Small screens use tabs, and the workspace follows the visible area above
the software keyboard. Physical iPhone/iPad keyboard, memory, and offline
installation checks are still needed before claiming device certification.

After building and serving cppad on port 8080 and Basis on port 4174, run
`node scripts/check-mobile.mjs`. This uses the local Playwright installation
under `basis/.tools/browser/`, like the existing Basis browser checks; alternatively
set `PLAYWRIGHT_MODULE` to an installed Playwright `index.mjs`. Add `--webkit`
for WebKit, `--cppad` / `--basis` for one app, or `--layout-only` to skip code
execution when checking layout changes. Chrome must be installed for the
default run; WebKit must be installed through Playwright. On this checkout, set
`PLAYWRIGHT_BROWSERS_PATH` to `basis/.tools/playwright-browsers` for WebKit.
The check covers touch targets, phone/tablet layouts, scrolling, simulated keyboard
resize/panning with the caret at the end of a long file, keyboard dismissal,
pinch zoom, and code execution. Screenshots and results go to
`basis/.tools/mobile-<engine>/`. These checks block service workers to isolate
layout; Basis's existing `browser-check.mjs` covers offline behavior separately.
