import { createEditor } from "./editor.js";
import { Terminal } from "./terminal.js";
import { loadIndex, loadLesson, renderLesson } from "./lessons.js";
import { DEFAULT_FLAGS, FORCED_FLAGS, normalizeOutput } from "./lesson-format.js";

const $ = (sel) => document.querySelector(sel);
const PLAYGROUND = "playground";
const PLAYGROUND_CODE = `#include <iostream>
#include <string>
#include <vector>

// Playground: anything goes. Tap Run (or ⌘↩) to compile and run.
int main() {
    std::vector<std::string> stops{"Union", "St Andrew", "Osgoode", "Queen's Park"};
    for (const auto& s : stops) {
        std::cout << "Next stop: " << s << '\\n';
    }
}
`;

// ---------------------------------------------------------------- state ---

const store = loadState();
function loadState() {
  const fallback = { current: null, code: {}, done: {}, seen: {}, flags: DEFAULT_FLAGS.join(" "), fontSize: 16, lessonHidden: false };
  try {
    return { ...fallback, ...JSON.parse(localStorage.getItem("cppad.state") ?? "{}") };
  } catch {
    return fallback;
  }
}
let saveTimer;
function flushState() {
  if (saveTimer == null) return;
  clearTimeout(saveTimer);
  saveTimer = null;
  try { localStorage.setItem("cppad.state", JSON.stringify(store)); } catch {}
}
function saveState() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flushState, 300);
}

let index = [];
let lesson = null; // parsed current lesson (null in the playground)

// ------------------------------------------------------------- compiler ---

class Compiler {
  constructor() {
    this.worker = null;
    this.pending = new Map();
    this.nextId = 1;
    this.ready = false;
    this.starting = null;
    this.downloading = false;
    this.onStatus = () => {};
  }
  #ensure() {
    if (this.worker) return;
    this.worker = new Worker("compiler-worker.js", { type: "module" });
    this.worker.onmessage = (ev) => {
      const msg = ev.data;
      if (msg.type === "progress") {
        if (!this.downloading) return;
        const pct = msg.total ? Math.floor((msg.done / msg.total) * 100) : 0;
        this.onStatus(pct >= 100 ? "loading" : "downloading", pct);
      } else if (msg.type === "result") {
        if (msg.toolchainError) this.#discardWorker();
        this.pending.get(msg.id)?.(msg);
        this.pending.delete(msg.id);
      }
    };
    this.worker.onerror = (e) => {
      for (const resolve of this.pending.values()) {
        resolve({ ok: false, diagnostics: `compiler worker failed: ${e.message ?? "unknown error"}\n` });
      }
      this.pending.clear();
      this.#discardWorker();
    };
  }
  #discardWorker() {
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
    this.onStatus("error");
  }
  #send(msg) {
    this.#ensure();
    const id = this.nextId++;
    return new Promise((resolve) => {
      this.pending.set(id, resolve);
      this.worker.postMessage({ ...msg, id });
    });
  }
  async compile(source, flags) {
    if (!this.ready) {
      const setup = await this.warmup();
      if (!setup.ok) return setup;
    }
    return this.#send({ type: "compile", source, flags });
  }
  warmup() {
    if (!this.starting) this.starting = this.#prepare().finally(() => { this.starting = null; });
    return this.starting;
  }
  async updateOfflineStatus() {
    const controlled = !!navigator.serviceWorker?.controller;
    const saved = controlled && (await missingCompilerAssets())?.length === 0;
    if (this.ready) this.onStatus(saved ? "ready" : controlled ? "unsaved" : "session");
  }
  async #prepare() {
    this.onStatus("loading");
    try {
      // An uncontrolled first visit can fetch successfully without saving
      // any compiler assets. Wait for the installing worker to claim the page.
      await serviceWorkerSetup;
      const missing = await missingCompilerAssets();
      this.downloading = !!missing?.length;
      if (this.downloading) this.onStatus("downloading");
      if (!this.ready) {
        const result = await this.#send({ type: "warmup" });
        if (!result.ok) {
          if (this.worker) this.#discardWorker();
          return result;
        }
        this.ready = true;
      } else if (this.downloading && navigator.serviceWorker?.controller) {
        // An already running compiler can survive eviction of cached files.
        // Fetch just the missing assets through the service worker on retry.
        await Promise.all(missing.map(async (url) => {
          const response = await fetch(url);
          if (!response.ok) throw new Error(`Could not download ${url}`);
        }));
      }
      await this.updateOfflineStatus();
      return { ok: true };
    } catch (error) {
      this.onStatus("error");
      return { ok: false, diagnostics: `Compiler setup failed: ${error.message}\n` };
    } finally {
      this.downloading = false;
    }
  }
}
const compiler = new Compiler();

// --------------------------------------------------------------- runner ---

const canInteract = () => self.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined";
let running = null; // { worker, deliver, stop }
let stdinQueue = [];

function runProgram(wasm, { stdin, onInputRequest } = {}) {
  return new Promise((resolve) => {
    const worker = new Worker("runner-worker.js", { type: "module" });
    let stdout = "";
    let waiting = false;
    let shared = null;
    let ctrl, data;
    if (stdin == null && canInteract()) {
      shared = new SharedArrayBuffer(8 + 65536);
      ctrl = new Int32Array(shared, 0, 2);
      data = new Uint8Array(shared, 8);
    }
    const encoder = new TextEncoder();
    const deliver = (text) => {
      if (!shared) return false;
      if (!waiting) { stdinQueue.push(text); return true; }
      waiting = false;
      if (text === null) ctrl[1] = -1;
      else {
        const bytes = encoder.encode(text).slice(0, data.length);
        data.set(bytes);
        ctrl[1] = bytes.length;
      }
      Atomics.store(ctrl, 0, 1);
      Atomics.notify(ctrl, 0);
      term.setMode("running");
      return true;
    };
    const finish = (code, ms, killed = false) => {
      worker.terminate();
      running = null;
      stdinQueue = [];
      resolve({ code, ms, stdout, killed });
    };
    worker.onmessage = (ev) => {
      const msg = ev.data;
      if (msg.type === "output") {
        for (const c of msg.chunks) {
          if (c.stream === "stdout") stdout += c.text;
          term.write(c.text, c.stream === "stderr" ? "stderr" : "");
        }
      } else if (msg.type === "stdin-request") {
        waiting = true;
        if (stdinQueue.length) deliver(stdinQueue.shift());
        else {
          term.setMode("stdin");
          onInputRequest?.();
          term.focus();
        }
      } else if (msg.type === "crash") {
        term.writeln(`\n${friendlyTrap(msg.message)}`, "error");
      } else if (msg.type === "exit") {
        finish(msg.code, msg.ms);
      }
    };
    worker.onerror = (e) => {
      term.writeln(`\nrunner error: ${e.message}`, "error");
      finish(1, 0);
    };
    running = { deliver, stop: () => finish(130, 0, true) };
    worker.postMessage({ wasm, shared, stdin: shared ? undefined : (stdin ?? ""), args: ["main"] }, []);
  });
}

function friendlyTrap(message) {
  if (/unreachable/.test(message)) return `💥 Program aborted (${message}). Common causes: calling abort(), a failed assert, or std::vector::at() out of range.`;
  if (/out of bounds/.test(message)) return `💥 Crash: ${message}. You probably read/wrote through a bad pointer or past the end of an array.`;
  if (/call stack/i.test(message)) return `💥 Stack overflow: ${message}. Is a recursive function missing its base case?`;
  return `💥 Program crashed: ${message}`;
}

// --------------------------------------------------------------- build ---

let lastBuild = null; // { key, wasm, source }
let busy = false;

function currentFlags(override) {
  const user = (override ?? store.flags).split(/\s+/).filter(Boolean);
  return [...user, ...FORCED_FLAGS, "-fcolor-diagnostics"];
}

async function build(flagsOverride, onFailure) {
  const source = editor.value;
  const flags = currentFlags(flagsOverride);
  const key = flags.join(" ") + "\0" + source;
  if (lastBuild?.key === key) return lastBuild;
  const shown = flags.filter((f) => f !== "-fcolor-diagnostics" && f !== "-fno-exceptions").join(" ");
  term.writeln(`clang++ ${shown} main.cpp -o main`, "cmd");
  if (!compiler.ready) term.writeln("(starting the compiler, first build takes a few seconds…)", "dim");
  const res = await compiler.compile(source, flags);
  if (res.diagnostics) term.writeDiagnostics(res.diagnostics);
  if (!res.ok) {
    if (/exceptions disabled/.test(res.diagnostics)) {
      term.writeln("hint: this offline toolchain has no C++ exception support, so throw/try/catch won't compile. Return an error value (std::optional, std::expected) instead.", "hint");
    }
    term.writeln(`✗ build failed (${fmtMs(res.ms)})`, "error");
    onFailure?.(res.diagnostics);
    return null;
  }
  term.writeln(`✓ built in ${fmtMs(res.ms)}`, "ok");
  lastBuild = { key, wasm: res.wasm, source };
  return lastBuild;
}

async function execute(buildResult, { stdin, onInputRequest } = {}) {
  if (stdin === undefined && !canInteract() && /\b(cin|getline|scanf|getchar|fgets)\b/.test(buildResult.source)) {
    const typed = window.prompt("This program reads input. Type it here (use ; to separate lines).\n\nTip: reopen the app once and input becomes interactive.");
    term.writeln("(interactive input unavailable in this session; using the text you entered)", "dim");
    stdin = (typed ?? "").split(";").join("\n") + "\n";
  }
  term.writeln(stdin !== undefined && stdin !== "" ? "./main < input" : "./main", "cmd");
  term.setMode("running");
  setRunningUi(true);
  let res;
  try {
    res = await runProgram(buildResult.wasm, { stdin, onInputRequest });
  } finally {
    setRunningUi(false);
    term.setMode("shell");
  }
  if (res.stdout && !res.stdout.endsWith("\n")) term.write("\n");
  if (res.killed) term.writeln("^C  program stopped", "error");
  else term.writeln(`[exit ${res.code} · ${fmtMs(res.ms)}]`, res.code === 0 ? "dim" : "error");
  return res;
}

let resultRevision = 0;

function clearResult() {
  resultRevision++;
  $("#run-result").hidden = true;
}

function showResult(tone, title, { detail, rows, action, activate } = {}) {
  const panel = $("#run-result");
  const heading = $("#result-title");
  while (heading.nextElementSibling) heading.nextElementSibling.remove();
  panel.dataset.tone = tone;
  panel.hidden = false;
  heading.textContent = title;
  if (action) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action;
    button.onclick = activate;
    panel.append(button);
  }
  if (detail) {
    const description = document.createElement("p");
    description.textContent = detail;
    panel.append(description);
  }
  if (rows) {
    const comparison = document.createElement("dl");
    for (const [label, line] of rows) {
      const term = document.createElement("dt");
      term.textContent = label;
      const value = document.createElement("dd");
      value.textContent = line === undefined ? "(end of output)" : line === "" ? "(blank line)" : line;
      comparison.append(term, value);
    }
    panel.append(comparison);
  }
}

function editResultCode() {
  showTab("code");
  editor.focus();
}

function showBuildFailure(diagnostics) {
  const plain = (diagnostics ?? "").replace(/\x1b\[[\d;]*m/g, "");
  const error = /main\.cpp:(\d+):(\d+): (?:fatal )?error:/.exec(plain);
  if (!error) {
    showResult("error", "Build failed", { detail: "See the compiler message below." });
    return;
  }
  const [, line, column] = error;
  showResult("error", "Build failed", {
    action: `Edit line ${line}`, activate: () => {
      showTab("code");
      editor.jumpTo(Number(line), Number(column));
    },
  });
}

async function runCurrent({ check = false, flags, fromShell = false } = {}) {
  if (busy || (lesson && lesson.file !== store.current)) return;
  busy = true;
  const revision = ++resultRevision;
  const target = lesson;
  const readingExample = !check && target && store.previews?.[target.file]?.source === editor.value;
  const withSample = check && target?.stdin != null;
  const isCurrent = () => revision === resultRevision && lesson === target;
  showTab("term");
  showResult("working", withSample ? "Checking with sample input…" : check ? "Checking output…" : "Building your program…");
  $("#btn-run").disabled = true;
  $("#btn-check").disabled = true;
  try {
    const b = await build(flags, (diagnostics) => {
      if (isCurrent()) showBuildFailure(diagnostics);
    });
    if (!b || !isCurrent()) return;
    if (!check) showResult("working", "Running your program…");
    const res = await execute(b, {
      stdin: check ? (target?.stdin ?? "") : undefined,
      onInputRequest: () => {
        if (isCurrent()) showResult("working", "Enter your program’s input below");
      },
    });
    if (!isCurrent()) return;
    if (res.killed) {
      showResult("neutral", "Program stopped");
    } else if (res.code !== 0) {
      showResult("error", `Program exited with code ${res.code}`, { action: "Edit code", activate: editResultCode });
    } else if (readingExample) {
      showResult("neutral", "Example finished");
    } else if (target?.expected != null && (check || target.stdin == null)) {
      verify(res.stdout);
    } else if (check) {
      showResult("neutral", "Run finished", { detail: "This exercise has no automatic check. You can mark it done in the lesson." });
    } else {
      showResult("neutral", "Run finished", target?.stdin != null && target.expected != null
        ? { detail: "Check uses the lesson’s sample input." } : {});
    }
  } catch (error) {
    term.writeln(String(error?.message ?? error), "error");
    if (isCurrent()) showResult("error", "Couldn’t run the program", { detail: "See the terminal message below." });
  } finally {
    busy = false;
    $("#btn-run").disabled = false;
    $("#btn-check").disabled = false;
    if (!fromShell && document.activeElement === term.input) term.input.blur();
  }
}

function verify(stdout) {
  const got = normalizeOutput(stdout);
  const want = normalizeOutput(lesson.expected);
  if (got === want) {
    term.writeln("✓ Output matches.", "ok");
    markDone(true, false);
    const next = index[index.findIndex((item) => item.file === lesson.file) + 1];
    showResult("success", "Lesson complete", next ? {
      action: "Next lesson →", activate: () => { showTab("lesson"); openLesson(next.file); },
    } : {});
    return;
  }
  const g = got ? got.split("\n") : [];
  const w = want ? want.split("\n") : [];
  let i = 0;
  while (i < Math.max(g.length, w.length) && g[i] === w[i]) i++;
  const title = `Output differs on line ${i + 1}`;
  term.writeln(title + ".", "error");
  showResult("warning", title, {
    rows: [["Expected", w[i]], ["Your output", g[i]]],
    action: "Edit code", activate: editResultCode,
  });
}

function fmtMs(ms) {
  return ms == null ? "?" : ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`;
}

// ------------------------------------------------------------ commands ---

const HELP = `
\x1b[1mcommands\x1b[0m
  run, r              compile and run main.cpp      (also: ▶ button, ⌘↩)
  check               run against the lesson's sample input and compare output
  make, build         compile only
  g++ -O2 main.cpp    compile with one-off flags (also clang++)
  ./main              run the last build
  flags [..]          show or set default compiler flags
  cat main.cpp, ls    look at your file
  lessons             list lessons       open <n>   jump to lesson n
  next, prev          move between lessons
  reset               restore the lesson's starter code
  solution            load the lesson's solution into the editor
  playground          free-form scratch file
  clear               clear the screen (ctrl-L)
  version             toolchain info
`;

async function onCommand(line) {
  if (line === "\x03") { running?.stop(); return; }
  const [cmd, ...args] = line.trim().split(/\s+/);
  if (!cmd) return;
  if (running) {
    running.deliver(line + "\n");
    return;
  }
  switch (cmd) {
    case "help": case "?": term.write(HELP); break;
    case "run": case "r": await runCurrent({ fromShell: true }); break;
    case "check": await runCurrent({ check: true, fromShell: true }); break;
    case "make": case "build": {
      if (busy) break;
      clearResult();
      busy = true;
      try { await build(); } finally { busy = false; }
      break;
    }
    case "g++": case "clang++": case "c++": case "gcc": case "clang": {
      if (busy) break;
      clearResult();
      const flags = args.filter((a) => a.startsWith("-") && a !== "-o").join(" ");
      busy = true;
      try { await build(flags || undefined); } finally { busy = false; }
      break;
    }
    case "./main": case "./a.out": case "main": {
      if (busy) break;
      clearResult();
      if (!lastBuild) { term.writeln("no build yet: try `run` or `make`", "error"); break; }
      if (lastBuild.source !== editor.value) term.writeln("note: main.cpp changed since the last build; running the old binary", "hint");
      busy = true;
      try { await execute(lastBuild); } finally { busy = false; }
      break;
    }
    case "flags":
      if (args.length) {
        store.flags = args.join(" ");
        saveState();
      }
      term.writeln(`flags: ${store.flags}   (always added: ${FORCED_FLAGS.join(" ")})`);
      if (!args.length) term.writeln(`default: ${DEFAULT_FLAGS.join(" ")}. Example: flags -std=c++20 -O2 -Wall`, "dim");
      break;
    case "ls": term.writeln(`main.cpp${lastBuild ? "  main" : ""}`); break;
    case "cat":
      if (args[0] && args[0] !== "main.cpp") term.writeln(`cat: ${args[0]}: No such file`, "error");
      else term.writeln(editor.value);
      break;
    case "lessons":
      for (const l of index) term.writeln(`${store.done[l.file] ? "✓" : " "} ${String(l.id).padStart(3)}  ${l.title}`, store.done[l.file] ? "ok" : "");
      break;
    case "open": case "lesson": {
      const n = Number(args[0]);
      const target = index.find((l) => l.id === n);
      if (target) openLesson(target.file); else term.writeln(`no lesson ${args[0] ?? ""}`, "error");
      break;
    }
    case "next": stepLesson(1); break;
    case "prev": stepLesson(-1); break;
    case "reset": resetCode(); break;
    case "solution":
      if (lesson?.solution) setEditorCode(lesson.solution, true);
      else term.writeln("this lesson has no solution block", "error");
      break;
    case "playground": openLesson(PLAYGROUND); break;
    case "clear": case "cls": clearTerminal(); break;
    case "version":
      term.writeln("clang++ 22 (LLVM, YoWASP build) targeting wasm32-wasip1, libc++; runs fully offline in your browser.");
      term.writeln(`interactive stdin: ${canInteract() ? "yes" : "no (reload the app once)"}`, "dim");
      break;
    case "echo": term.writeln(args.join(" ")); break;
    case "sudo": term.writeln("nice try 🙂", "dim"); break;
    default: term.writeln(`cppad: command not found: ${cmd}  (type help)`, "error");
  }
}

// -------------------------------------------------------------- lessons ---

let lessonRequest = 0;
async function openLesson(file, { reveal = true } = {}) {
  const request = ++lessonRequest;
  closeDrawer();
  if (reveal && store.lessonHidden) {
    store.lessonHidden = false;
    document.body.classList.remove("lesson-hidden");
    saveState();
  }
  showTab("lesson");
  clearResult();
  running?.stop();
  const pane = $("#lesson-body");
  const intro = $("#lesson-intro");
  intro.replaceChildren();
  $(".lesson-end").hidden = true;
  $("#lesson-compiler").hidden = true;
  if (file === PLAYGROUND) {
    lesson = null;
    store.current = file;
    saveState();
    pane.innerHTML = `<div class="lesson-meta">Playground</div><h1>Playground</h1>
      <p>A scratch file for your own experiments. Nothing here is checked; it's saved automatically.</p>
      <p>Ideas: re-type an example from a lesson from memory, then change it until it breaks and read the compiler error.</p>`;
    loadEditorFor(file, PLAYGROUND_CODE);
    updateLessonUi();
    renderDrawer();
    return;
  }
  pane.innerHTML = `<p class="dim">Loading…</p>`;
  try {
    const loaded = await loadLesson(file);
    if (request !== lessonRequest) return;
    lesson = loaded;
    lesson.file = file;
  } catch (e) {
    if (request !== lessonRequest) return;
    pane.textContent = "This lesson couldn't be opened. Reconnect and choose it again from Lessons.";
    return;
  }
  clearResult();
  store.current = file;
  store.seen[file] = true;
  saveState();
  pane.innerHTML = renderLesson(lesson);
  arrangeLesson(pane, intro);
  $("#lesson").scrollTop = 0;
  loadEditorFor(file, lesson.starter ?? `#include <iostream>\n\nint main() {\n    \n}\n`);
  updateLessonUi();
  renderDrawer();
}

function arrangeLesson(body, intro) {
  const title = body.querySelector("h1");
  const lead = title?.nextElementSibling;
  intro.append(body.querySelector(".lesson-meta"));
  if (title) intro.append(title);
  if (lead?.matches("p") && !lead.textContent.trimEnd().endsWith(":")) intro.append(lead);

  const exercise = [...body.querySelectorAll("h2, h3")].find((h) => /^Exercise\b/i.test(h.textContent))
    ?? body.querySelector(".code-card.starter");
  if (exercise) {
    exercise.tabIndex = -1;
    const jump = document.createElement("button");
    jump.type = "button";
    jump.className = "exercise-shortcut";
    jump.innerHTML = '<span><small>Jump to exercise</small><strong></strong></span><span class="jump-arrow" aria-hidden="true">↓</span>';
    jump.querySelector("strong").textContent = exercise.matches("h2, h3")
      ? exercise.textContent.replace(/^Exercise\s*[:—–-]?\s*/i, "") || "Practice this lesson"
      : "Practice this lesson";
    jump.onclick = () => {
      exercise.scrollIntoView({ block: "start" });
      exercise.focus({ preventScroll: true });
    };
    intro.append(jump);
    const edit = document.createElement("button");
    edit.type = "button";
    edit.className = "edit-exercise";
    edit.textContent = "Edit exercise →";
    edit.onclick = () => {
      const preview = store.previews?.[lesson.file];
      if (preview?.source === editor.value) setEditorCode(preview.draft, false);
      showTab("code");
      editor.focus();
    };
    const instruction = exercise.nextElementSibling;
    (instruction?.matches("p") ? instruction : exercise).after(edit);
  }
  $("#lesson-compiler").hidden = false;
  $(".lesson-end").hidden = false;
}

function loadEditorFor(file, fallback) {
  suppressSave = true;
  editor.value = store.code[file] ?? fallback;
  suppressSave = false;
  $("#file-name").textContent = file === PLAYGROUND ? "playground.cpp" : "main.cpp";
}

function stepLesson(delta) {
  const i = index.findIndex((l) => l.file === store.current);
  const target = index[i + delta] ?? (i === -1 ? index[0] : null);
  if (target) openLesson(target.file);
  else term.writeln(delta > 0 ? "that's the last lesson so far; new ones arrive automatically" : "already at the first lesson", "dim");
}

function resetCode() {
  if (!lesson?.starter) { term.writeln("nothing to reset to here", "dim"); return; }
  if (!confirm("Replace your code with the lesson's starter code?")) return;
  setEditorCode(lesson.starter, false);
}

function setEditorCode(code, ask, { example = false } = {}) {
  if (ask && editor.value.trim() && editor.value !== code && !confirm("Replace the code in the editor?")) return;
  // Keep the exercise draft when the learner runs an example, even across a reload.
  const file = store.current;
  if (example) {
    const previews = store.previews ??= {};
    const draft = previews[file]?.source === editor.value ? previews[file].draft : editor.value;
    previews[file] = { source: code, draft };
  } else if (store.previews) {
    delete store.previews[file];
  }
  editor.value = code;
  saveState();
  showTab("code");
}

function markDone(done, announce = true) {
  if (!lesson) return;
  if (done) store.done[lesson.file] = true; else delete store.done[lesson.file];
  saveState();
  updateLessonUi();
  renderDrawer();
  if (done && announce) toast("Lesson complete 🎉");
}

function updateLessonUi() {
  const isLesson = !!lesson;
  const i = index.findIndex((l) => l.file === store.current);
  $("#lesson-title").textContent = isLesson ? lesson.meta.title ?? lesson.file : "Playground";
  $("#btn-check").hidden = !isLesson;
  $("#btn-done").hidden = !isLesson;
  $("#btn-done").textContent = isLesson && store.done[lesson.file] ? "✓ Done" : "Mark done";
  $("#btn-done").classList.toggle("is-done", isLesson && !!store.done[lesson.file]);
  const complete = $(".lesson-complete");
  if (complete) complete.hidden = !store.done[lesson.file];
  $("#btn-next").hidden = !isLesson || i === index.length - 1;
  $("#btn-next").classList.toggle("primary", isLesson && !!store.done[lesson.file]);
}

function renderDrawer() {
  const list = $("#lesson-list");
  list.replaceChildren();
  const done = index.filter((l) => store.done[l.file]).length;
  $("#progress-text").textContent = `${done} / ${index.length} lessons done`;
  $("#progress-bar").style.width = index.length ? `${(done / index.length) * 100}%` : "0";
  for (const l of index) {
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "lesson-item" + (l.file === store.current ? " current" : "");
    b.innerHTML = `<span class="li-check">${store.done[l.file] ? "✓" : ""}</span><span class="li-num">${l.id}</span><span class="li-title"></span>${store.seen[l.file] ? "" : '<span class="badge">new</span>'}`;
    b.querySelector(".li-title").textContent = l.title;
    b.onclick = () => openLesson(l.file);
    li.append(b);
    list.append(li);
  }
  const li = document.createElement("li");
  const b = document.createElement("button");
  b.type = "button";
  b.className = "lesson-item" + (store.current === PLAYGROUND ? " current" : "");
  b.innerHTML = `<span class="li-check"></span><span class="li-num">✎</span><span class="li-title">Playground</span>`;
  b.onclick = () => openLesson(PLAYGROUND);
  li.append(b);
  list.append(li);
}

// ------------------------------------------------------------------- UI ---

function showTab(tab) {
  // Dismiss the phone keyboard when moving away from its editable pane.
  const focused = document.activeElement;
  const focusedPane = focused?.closest(".pane");
  if (focusedPane && focusedPane.id !== `${tab}-pane`
      && (document.body.classList.contains("compact-layout") || window.innerWidth < 900)) {
    focused.blur();
  }
  document.body.dataset.tab = tab;
  for (const b of document.querySelectorAll(".tabbar button")) {
    const active = b.dataset.tab === tab;
    b.classList.toggle("active", active);
    b.setAttribute("aria-current", active ? "page" : "false");
  }
  if (tab === "term") term?.scrollToEnd();
}

function setRunningUi(on) {
  document.body.classList.toggle("is-running", on);
}

function clearTerminal() {
  term.clear();
  if (!busy) clearResult();
}

function openDrawer() {
  document.body.classList.add("drawer-open");
  $("#btn-menu").setAttribute("aria-expanded", "true");
  $("#drawer .current")?.focus({ preventScroll: true });
}
function closeDrawer() {
  if (!document.body.classList.contains("drawer-open")) return;
  document.body.classList.remove("drawer-open");
  $("#btn-menu").setAttribute("aria-expanded", "false");
  $("#btn-menu").focus({ preventScroll: true });
}

let toastTimer;
function toast(text, action) {
  const el = $("#toast");
  el.replaceChildren(document.createTextNode(text));
  if (action) {
    const b = document.createElement("button");
    b.textContent = action.label;
    b.onclick = action.run;
    el.append(b);
  }
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), action ? 12000 : 3000);
}

const compilerControls = Array.from(document.querySelectorAll("#lesson-compiler, #compiler-status"));
function setCompilerStatus(state, pct) {
  const [title, note] = {
    missing: ["Download compiler", "For offline use · ~27 MB"],
    downloading: [pct == null ? "Downloading compiler…" : `Downloading compiler · ${pct}%`, "Saving files on this device"],
    loading: ["Starting compiler…", "Preparing the C++ workspace"],
    ready: ["Ready offline", "Compiler saved on this device"],
    unsaved: ["Save compiler offline", "Available for this session · tap to retry saving"],
    session: ["Ready for this session", "Reopen online to set up offline use"],
    error: ["Retry compiler setup", "Check your connection and available storage"],
  }[state];
  for (const control of compilerControls) {
    control.dataset.state = state;
    const titleEl = control.querySelector(".setup-title");
    const noteEl = control.querySelector(".setup-note");
    if (titleEl && noteEl) {
      titleEl.textContent = title;
      noteEl.textContent = note;
    } else {
      control.textContent = `${title} · ${note}`;
    }
    control.disabled = ["downloading", "loading", "ready", "session"].includes(state);
  }
}
compiler.onStatus = setCompilerStatus;

function applyFontSize() {
  editor.setFontSize(store.fontSize);
  document.documentElement.style.setProperty("--editor-font", `${store.fontSize}px`);
  document.documentElement.style.setProperty("--term-font", `${Math.max(12, store.fontSize - 2)}px`);
  document.documentElement.style.setProperty("--lesson-font", `${store.fontSize + 1}px`);
}

// iOS pans the visual viewport as well as resizing it for the keyboard.
// Follow both, without forcing the page back to the top or reflowing pinch zoom.
let previousViewportLayout = "";
function fitViewport() {
  const viewport = window.visualViewport;
  if (viewport && Math.abs(viewport.scale - 1) > 0.02) return;
  const h = viewport?.height ?? window.innerHeight;
  const root = document.documentElement;
  root.style.setProperty("--app-h", `${h}px`);
  root.style.setProperty("--app-top", `${viewport?.offsetTop ?? 0}px`);
  const focused = document.activeElement;
  const editing = focused?.matches("input, textarea, [contenteditable=true]");
  const keyboard = editing && window.innerHeight - h > 120;
  const compact = h < 500;
  document.body.classList.toggle("keyboard-open", !!keyboard);
  document.body.classList.toggle("short-viewport", h < 420);
  document.body.classList.toggle("very-short-viewport", h < 300);
  document.body.classList.toggle("compact-layout", compact);
  // A keyboard can turn an iPad's split workspace into a single visible pane.
  if (compact && editing) {
    if (focused.closest("#code-pane")) showTab("code");
    else if (focused.closest("#term-pane")) showTab("term");
  }
  editor.view.requestMeasure();
  const viewportLayout = `${window.innerWidth}:${h}:${!!keyboard}`;
  if (viewportLayout !== previousViewportLayout) {
    previousViewportLayout = viewportLayout;
    // Resizing can cover a caret that was visible before the keyboard opened.
    // Ignore scroll-only viewport events so manual scrolling stays undisturbed.
    editor.revealSelection();
  }
  if (focused === term.input) term.scrollToEnd();
}

let viewportFrame;
function scheduleViewportFit() {
  cancelAnimationFrame(viewportFrame);
  viewportFrame = requestAnimationFrame(fitViewport);
}

// ----------------------------------------------------------------- boot ---

let suppressSave = false;
const editor = createEditor($("#editor"), $("#keybar"), {
  onChange(text) {
    if (suppressSave || !store.current) return;
    const preview = store.previews?.[store.current];
    if (preview && text !== preview.source) delete store.previews[store.current];
    store.code[store.current] = text;
    saveState();
  },
  onRun: () => runCurrent(),
});
const term = new Terminal($("#terminal"), {
  onCommand,
  onStdin: (text) => running?.deliver(text),
  onJump: (line, col) => { showTab("code"); editor.jumpTo(line, col); },
});

function wireUi() {
  $("#btn-run").onclick = () => runCurrent();
  $("#btn-stop").onclick = () => running?.stop();
  $("#btn-eof").onclick = () => { term.write("^D\n", "dim"); running?.deliver(null); };
  $("#btn-clear").onclick = clearTerminal;
  $("#btn-menu").onclick = openDrawer;
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeDrawer(); });
  $("#btn-hide-keyboard").onpointerdown = (e) => e.preventDefault();
  $("#btn-hide-keyboard").onclick = () => document.activeElement?.blur();
  $("#drawer-scrim").onclick = closeDrawer;
  $("#btn-check").onclick = () => runCurrent({ check: true });
  $("#btn-done").onclick = () => markDone(!store.done[lesson?.file]);
  $("#btn-next").onclick = () => stepLesson(1);
  $("#btn-reset").onclick = resetCode;
  $("#btn-font-down").onclick = () => { store.fontSize = Math.max(11, store.fontSize - 1); applyFontSize(); saveState(); };
  $("#btn-font-up").onclick = () => { store.fontSize = Math.min(26, store.fontSize + 1); applyFontSize(); saveState(); };
  $("#btn-toggle-lesson").onclick = () => {
    store.lessonHidden = !store.lessonHidden;
    document.body.classList.toggle("lesson-hidden", store.lessonHidden);
    saveState();
  };
  for (const control of compilerControls) control.onclick = () => compiler.warmup();
  for (const b of document.querySelectorAll(".tabbar button")) b.onclick = () => showTab(b.dataset.tab);
  $("#lesson").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action=load-code]");
    if (!btn) return;
    setEditorCode(decodeURIComponent(btn.dataset.code), true, { example: !!btn.closest(".example") });
  });
  window.visualViewport?.addEventListener("resize", scheduleViewportFit);
  window.visualViewport?.addEventListener("scroll", scheduleViewportFit);
  window.addEventListener("resize", scheduleViewportFit);
  window.addEventListener("pageshow", scheduleViewportFit);
  window.addEventListener("pagehide", flushState);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushState();
  });
  window.addEventListener("orientationchange", scheduleViewportFit);
  document.addEventListener("focusin", scheduleViewportFit);
  document.addEventListener("focusout", scheduleViewportFit);
  document.body.classList.toggle("lesson-hidden", !!store.lessonHidden);
}

let serviceWorkerSetup;
async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) return;
  const service = navigator.serviceWorker;
  let firstInstall = !service.controller;
  let interacted = false;
  if (firstInstall) {
    const rememberInteraction = () => { interacted = true; };
    for (const event of ["pointerdown", "keydown", "click", "wheel"]) {
      document.addEventListener(event, rememberInteraction, { capture: true, once: true, passive: true });
    }
  }
  service.addEventListener("controllerchange", () => {
    const installing = firstInstall;
    firstInstall = false;
    // On first use, acquire isolation headers automatically while the page is
    // untouched. Once a learner starts work, leave reloading in their hands.
    if (installing && !interacted && !busy && !compiler.starting && !canInteract()) {
      location.reload();
      return;
    }
    if (!installing || !canInteract()) {
      toast(installing ? "Reload to enable interactive terminal input." : "App updated.", {
        label: "Reload", run: () => location.reload(),
      });
    }
  });
  let registration;
  try {
    registration = await service.register("sw.js");
  } catch (e) {
    console.warn("service worker registration failed", e);
    return;
  }
  if (!registration) return;
  // A Home Screen app coming back from the background doesn't reload, so it
  // wouldn't look for a new version of the app until it's relaunched.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (compiler.ready && !compiler.starting) compiler.updateOfflineStatus();
    navigator.serviceWorker.getRegistration().then((r) => r?.update()).catch(() => {});
  });
  const installing = registration.installing ?? registration.waiting ?? registration.active;
  if (service.controller || !installing) return;
  await new Promise((resolve) => {
    let claimTimeout;
    function finish() {
      clearTimeout(claimTimeout);
      service.removeEventListener("controllerchange", finish);
      installing.removeEventListener("statechange", checkState);
      resolve();
    }
    function checkState() {
      if (service.controller || installing.state === "redundant") finish();
      // A forced browser refresh can bypass an already active worker.
      else if (installing.state === "activated") claimTimeout = setTimeout(finish, 1000);
    }
    service.addEventListener("controllerchange", finish);
    installing.addEventListener("statechange", checkState);
    checkState();
  });
}

async function missingCompilerAssets() {
  try {
    const cache = await caches.open(__CLANG_CACHE__);
    const urls = new Set((await cache.keys()).map((request) => request.url));
    return __CLANG_ASSETS__.filter((path) => !urls.has(new URL(path, document.baseURI).href));
  } catch {
    return null;
  }
}

async function boot() {
  fitViewport();
  wireUi();
  applyFontSize();
  showTab("lesson");
  setCompilerStatus("missing");
  serviceWorkerSetup = registerServiceWorker();
  navigator.storage?.persist?.().catch(() => {});

  term.writeln("\x1b[1mcppad\x1b[0m: C++ on the go. Real clang++, running on this device.", "");
  term.writeln("type `help` for commands, or tap ▶ Run.", "dim");

  try {
    index = await loadIndex();
  } catch (e) {
    term.writeln(`couldn't load the lesson list: ${e.message}`, "error");
  }
  renderDrawer();
  const start = store.current && (store.current === PLAYGROUND || index.some((l) => l.file === store.current))
    ? store.current
    : (index.find((l) => !store.done[l.file]) ?? index[0])?.file ?? PLAYGROUND;
  await openLesson(start, { reveal: false });

  if (index.length) {
    const known = new Set(store.catalog ?? []);
    const fresh = index.filter((l) => !known.has(l.file)).length;
    if (known.size && fresh) toast(`${fresh} new lesson${fresh > 1 ? "s" : ""} available`);
    store.catalog = index.map((l) => l.file);
    saveState();
  }

  // Restore offline readiness only after checking every file of this toolchain.
  // An explicit setup or Run may already be underway on a slow first visit.
  if ((await missingCompilerAssets())?.length === 0 && !compiler.ready) compiler.warmup();
}

// Handy for debugging from the console (and for automated tests).
window.cppad = { editor, term, store };

boot();
