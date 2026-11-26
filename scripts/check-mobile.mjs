// Build and serve both apps first (cppad:8080, basis:4174).
// Uses the same local Playwright installation as basis/scripts/browser-check.mjs.
// Set PLAYWRIGHT_MODULE to a different Playwright ESM entry point if needed.
// node scripts/check-mobile.mjs [--webkit] [--basis | --cppad] [--layout-only]
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const playwright = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(process.env.PLAYWRIGHT_MODULE).href
  : new URL('basis/.tools/browser/node_modules/playwright/index.mjs', root).href);
const engine = process.argv.includes('--webkit') ? 'webkit' : 'chromium';
const layoutOnly = process.argv.includes('--layout-only');
const browser = await playwright[engine].launch({
  headless: true,
  ...(engine === 'chromium' ? { channel: 'chrome' } : {}),
});
const artifacts = new URL(`basis/.tools/mobile-${engine}/`, root);
await mkdir(artifacts, { recursive: true });
const report = { engine, browser: browser.version(), physicalDevice: false, scope: layoutOnly ? 'layout' : 'layout-and-execution', checks: [] };
const selectedApp = process.argv.includes('--basis') ? 'basis' : process.argv.includes('--cppad') ? 'cppad' : 'both';
const sizes = [
  [320, 568], [375, 667], [568, 320], [667, 375],
  [768, 1024], [820, 1180], [1024, 768], [1180, 820], [1366, 1024],
  [320, 360], [375, 320], [667, 200],
];
const apps = [
  { name: 'cppad', url: process.env.CPPAD_URL || 'http://127.0.0.1:8080/', editor: '#editor', run: '#btn-run', tabs: 'data-tab', panes: ['lesson', 'code', 'term'] },
  { name: 'basis', url: process.env.BASIS_URL || 'http://127.0.0.1:4174/', editor: '#source', run: '#run', tabs: 'data-show-pane', panes: ['code', 'results'] },
];
const check = async (name, action) => {
  await action();
  report.checks.push(name);
  console.log(`PASS ${name}`);
};
try {
  for (const app of apps.filter(app => !process.argv.includes('--basis') && !process.argv.includes('--cppad') || process.argv.includes(`--${app.name}`))) {
    // Offline behavior has its own suite; these checks isolate layout and execution.
    const context = await browser.newContext({ viewport: { width: 375, height: 667 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await context.addInitScript(() => {
      const viewport = window.visualViewport;
      const original = Object.fromEntries(['height', 'offsetTop', 'scale'].map(key => [key, Object.getOwnPropertyDescriptor(VisualViewport.prototype, key).get]));
      let simulated = null;
      for (const key of Object.keys(original)) Object.defineProperty(viewport, key, { get: () => simulated?.[key] ?? original[key].call(viewport) });
      window.simulateKeyboard = state => {
        simulated = state;
        viewport.dispatchEvent(new Event('resize'));
        viewport.dispatchEvent(new Event('scroll'));
      };
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    await page.goto(app.url);
    await page.locator(`${app.editor} .cm-editor`).waitFor({ state: 'attached' });
    const selectPane = async pane => {
      const button = page.locator(`.tabbar button[${app.tabs}="${pane}"]`);
      if (await button.isVisible()) await button.tap();
    };
    if (app.name === 'cppad') {
      await check('cppad first lesson exposes offline setup and opens the exercise draft', async () => {
        const jump = page.getByRole('button', { name: /jump to exercise/i });
        await jump.waitFor();
        for (const control of [jump, page.locator('#lesson-compiler')]) {
          const box = await control.boundingBox();
          assert.ok(box && box.height >= 44 && box.y >= 0 && box.y + box.height <= 667);
        }
        await jump.tap();
        await page.getByRole('button', { name: 'Edit exercise →' }).tap();
        const code = page.locator('#editor .cm-content');
        await code.fill('// My exercise draft');
        await selectPane('lesson');
        const example = page.locator('.code-card.example button').first();
        page.once('dialog', dialog => dialog.accept());
        await example.tap();
        assert.notEqual(await code.innerText(), '// My exercise draft');
        if (!layoutOnly) {
          await page.locator('#btn-run').tap();
          await page.getByRole('heading', { name: 'Example finished' }).waitFor({ timeout: 180000 });
          assert.match(await page.locator('.term-out').innerText(), /Hello, World!/);
        }
        await page.reload();
        await jump.waitFor();
        await selectPane('lesson');
        await jump.tap();
        await page.getByRole('button', { name: 'Edit exercise →' }).tap();
        assert.equal((await code.innerText()).trim(), '// My exercise draft');
        assert.ok(await page.locator('#btn-check').isVisible());
      });
    }
    const verifyFit = async (label, expectedEditor = false, bounds = null) => {
      const state = await page.evaluate(({ run, editor, expectedEditor, bounds }) => {
        const top = bounds?.top ?? 0;
        const bottom = top + (bounds?.height ?? innerHeight);
        const rect = node => {
          const box = node.getBoundingClientRect();
          return { x: box.x, y: box.y, width: box.width, height: box.height, right: box.right, bottom: box.bottom };
        };
        const controls = [...document.querySelectorAll(`${run}, .tabbar button, .topbar button, .lesson-actions button, .pane-head button`)]
          .filter(node => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden')
          .map(node => ({ id: node.id || node.textContent.trim(), ...rect(node) }));
        return {
          width: innerWidth, height: innerHeight, top, bottom,
          bodyWidth: document.body.scrollWidth, pageWidth: document.documentElement.scrollWidth,
          badControls: controls.filter(box => box.x < -1 || box.right > innerWidth + 1 || box.y < top - 1 || box.bottom > bottom + 1),
          smallControls: controls.filter(box => box.height < 43 || box.width < 43),
          editor: expectedEditor ? rect(document.querySelector(editor)) : null,
        };
      }, { run: app.run, editor: app.editor, expectedEditor, bounds });
      assert.ok(state.bodyWidth <= state.width + 1 && state.pageWidth <= state.width + 1, `${label}: horizontal overflow ${JSON.stringify(state)}`);
      assert.deepEqual(state.badControls, [], `${label}: controls outside visible viewport`);
      assert.deepEqual(state.smallControls, [], `${label}: touch targets below 44px`);
      if (expectedEditor) assert.ok(state.editor.height >= 40, `${label}: editor too short ${JSON.stringify(state)}`);
    };
    for (const [width, height] of sizes) {
      await check(`${app.name} ${width}x${height} panes and touch targets`, async () => {
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        for (const pane of app.panes) {
          await selectPane(pane);
          await verifyFit(`${app.name}/${pane}/${width}x${height}`, pane === 'code');
        }
      });
    }
    const longSource = Array.from({ length: 100 }, (_, i) => `${app.name === 'cppad' ? '//' : '#'} Line ${i + 1}`).join('\n');
    const verifyCaret = async label => {
      // Wait for CodeMirror's measurement/scroll pass after the layout changes.
      await page.waitForFunction(editor => {
        const scroller = document.querySelector(`${editor} .cm-scroller`).getBoundingClientRect();
        const caret = document.querySelector(`${editor} .cm-cursor`)?.getBoundingClientRect();
        return caret && caret.top >= scroller.top - 1 && caret.bottom <= scroller.bottom + 1
          && caret.left >= scroller.left - 1 && caret.right <= scroller.right + 1;
      }, app.editor, { timeout: 5000 });
      assert.ok(await page.locator(app.editor).evaluate(node => node.contains(document.activeElement)), `${label}: editor lost focus`);
    };
    for (const keyboardCase of [
      { name: 'phone', width: 375, height: 667, keyboardHeight: 260, pan: 75 },
      { name: 'iPad', width: 1024, height: 768, keyboardHeight: 350, pan: 70 },
    ]) {
      await check(`${app.name} ${keyboardCase.name} keyboard keeps end-of-document caret visible`, async () => {
        await page.setViewportSize({ width: keyboardCase.width, height: keyboardCase.height });
        await selectPane('code');
        await page.locator(`${app.editor} .cm-content`).fill(longSource);
        await page.locator(`${app.editor} .cm-content`).press('Control+End');
        await verifyCaret('before keyboard');
        assert.ok(await page.locator(`${app.editor} .cm-scroller`).evaluate(node => node.scrollTop > 0), 'Long source did not scroll');
        for (const offsetTop of [0, keyboardCase.pan]) {
          const state = { height: keyboardCase.keyboardHeight, offsetTop, scale: 1 };
          await page.evaluate(state => window.simulateKeyboard(state), state);
          await page.waitForFunction(state => {
            const box = document.body.getBoundingClientRect();
            return Math.abs(box.height - state.height) < 1 && Math.abs(box.top - state.offsetTop) < 1;
          }, state);
          await verifyFit('keyboard', true, { top: state.offsetTop, height: state.height });
          await verifyCaret(`${keyboardCase.name} keyboard pan ${offsetTop}`);
        }
        if (app.name === 'cppad') {
          await page.locator('#btn-hide-keyboard').tap();
          assert.equal(await page.locator(app.editor).evaluate(node => node.contains(document.activeElement)), false, 'Hide keyboard did not blur the editor');
        } else if (keyboardCase.name === 'phone') {
          await selectPane('results');
          assert.equal(await page.locator(app.editor).evaluate(node => node.contains(document.activeElement)), false, 'Results tab did not blur the editor');
        }
        await page.evaluate(() => window.simulateKeyboard(null));
        await page.waitForFunction(() => Math.abs(document.body.getBoundingClientRect().height - innerHeight) < 1);
        await selectPane('code');
        await verifyFit('keyboard dismissed', true);
      });
    }
    await page.setViewportSize({ width: 375, height: 667 });
    await selectPane('code');
    await check(`${app.name} pinch zoom keeps the unzoomed app layout`, async () => {
      const before = await page.locator('body').boundingBox();
      await page.evaluate(() => window.simulateKeyboard({ height: 333, offsetTop: 20, scale: 2 }));
      await page.waitForTimeout(100);
      const after = await page.locator('body').boundingBox();
      assert.ok(Math.abs(before.height - after.height) <= 1, 'Pinch zoom incorrectly resized the app');
      await page.evaluate(() => window.simulateKeyboard(null));
    });
    await check(`${app.name} long source scrolls within the editor`, async () => {
      await page.locator(`${app.editor} .cm-content`).fill(longSource);
      await page.locator(`${app.editor} .cm-content`).press('Control+End');
      await page.waitForTimeout(150);
      assert.ok(await page.locator(`${app.editor} .cm-scroller`).evaluate(node => node.scrollTop > 0));
      await verifyFit('long source', true);
    });
    if (app.name === 'basis') {
      if (!layoutOnly) await check('basis phone execution', async () => {
        await page.locator('#run:not([disabled])').waitFor({ timeout: 120000 });
        await page.locator('#source .cm-content').fill('using LinearAlgebra\nnorm([3.0, 4.0])');
        await page.locator('#run').tap();
        await page.waitForFunction(() => document.querySelector('#run-state').textContent === 'Complete', null, { timeout: 30000 });
        assert.match(await page.locator('#value').textContent(), /5/);
        assert.equal(await page.locator('body').getAttribute('data-pane'), 'results');
      });
      await check('basis phone settings', async () => {
        await page.locator('.app-info > summary').tap();
        const panel = await page.locator('.info-panel').boundingBox();
        assert.ok(panel.x >= 0 && panel.y >= 0 && panel.x + panel.width <= 376);
        await page.locator('#timeout').selectOption('30000');
        await page.keyboard.press('Escape');
      });
    } else {
      if (!layoutOnly) await check('cppad phone compilation', async () => {
        await page.locator('#editor .cm-content').fill('#include <iostream>\nint main() { std::cout << "mobile-ok\\n"; }');
        await page.locator('#btn-run').tap();
        await page.waitForFunction(() => document.querySelector('#terminal').textContent.includes('mobile-ok'), null, { timeout: 180000 });
        await verifyFit('terminal');
      });
      await check('cppad terminal diagnostics and drawer', async () => {
        await selectPane('term');
        const diagnostic = 'main.cpp:2:1: error: expected expression';
        await page.evaluate(text => window.cppad.term.writeDiagnostics(text + '\nnext line\n'), diagnostic);
        const editLine = page.getByRole('button', { name: `Edit line 2, column 1. ${diagnostic}`, exact: true }).last();
        assert.equal(await editLine.textContent(), diagnostic);
        assert.ok((await editLine.boundingBox()).height >= 44);
        await editLine.tap();
        assert.equal(await page.locator('body').getAttribute('data-tab'), 'code');
        assert.ok(await page.evaluate(() => {
          const view = window.cppad.editor.view;
          return view.hasFocus && view.state.selection.main.head === view.state.doc.line(2).from;
        }), 'Diagnostic did not focus the editor at line 2, column 1');
        await page.locator('#btn-menu').tap();
        const drawer = await page.locator('#drawer').boundingBox();
        assert.ok(drawer.width <= 375 && drawer.y >= 0 && drawer.y + drawer.height <= 668);
        await page.locator('#drawer-scrim').tap({ position: { x: 370, y: 150 } });
      });
    }
    await selectPane('code');
    await page.screenshot({ path: fileURLToPath(new URL(`${app.name}-375.png`, artifacts)) });
    await page.setViewportSize({ width: 320, height: 568 });
    await page.screenshot({ path: fileURLToPath(new URL(`${app.name}-320.png`, artifacts)) });
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.screenshot({ path: fileURLToPath(new URL(`${app.name}-ipad.png`, artifacts)) });
    assert.deepEqual(errors, [], `${app.name}: browser errors`);
    await context.close();
  }
  report.passed = true;
} catch (error) {
  report.passed = false;
  report.failure = String(error.stack || error);
  console.error(report.failure);
  process.exitCode = 1;
} finally {
  await writeFile(new URL(`report-${selectedApp}${layoutOnly ? '-layout' : ''}.json`, artifacts), JSON.stringify(report, null, 2) + '\n');
  await browser.close();
}
