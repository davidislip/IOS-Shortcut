export function createShell({ onResize = () => {} } = {}) {
  const tabs = [...document.querySelectorAll('[data-show-pane]')];
  const showPane = name => {
    // An editor hidden by a tab change must release the iOS software keyboard.
    if (name === 'results' && window.matchMedia('(max-width: 899px)').matches
      && document.querySelector('#source').contains(document.activeElement)) document.activeElement.blur();
    document.body.dataset.pane = name;
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(tab.dataset.showPane === name));
  };
  for (const tab of tabs) tab.addEventListener('click', () => showPane(tab.dataset.showPane));
  const info = document.querySelector('.app-info');
  document.addEventListener('pointerdown', event => {
    if (info.open && !info.contains(event.target)) info.open = false;
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && info.open) {
      info.open = false;
      info.querySelector('summary').focus();
    }
  });
  // Safari may pan the visual viewport as well as shrinking it for a keyboard.
  // Leave pinch zoom alone so the user can magnify and pan the normal layout.
  const viewport = window.visualViewport;
  let lastHeight;
  let lastWidth;
  let resizeFrame;
  const resize = () => {
    if (viewport && viewport.scale > 1.05) return;
    const height = viewport?.height ?? window.innerHeight;
    const width = window.innerWidth;
    document.documentElement.style.setProperty('--app-height', `${height}px`);
    document.documentElement.style.setProperty('--app-top', `${viewport?.offsetTop ?? 0}px`);
    document.body.dataset.compactHeight = String(width < 900 && height <= 480);
    // After the new pane size is applied, keep an active caret above the keyboard.
    // Ordinary visual-viewport scrolling must not pull the editor to its selection.
    if (height !== lastHeight || width !== lastWidth) {
      lastHeight = height;
      lastWidth = width;
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(onResize);
    }
  };
  viewport?.addEventListener('resize', resize);
  viewport?.addEventListener('scroll', resize);
  window.addEventListener('resize', resize);
  window.addEventListener('pageshow', resize);
  resize();
  return { showResults: () => showPane('results') };
}
