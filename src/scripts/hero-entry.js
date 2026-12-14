const root = document.documentElement;
const overlay = document.querySelector('.hero-entry');
const square = overlay?.querySelector('.hero-entry-square');
const tile = document.querySelector('.hero .arrow-tile');

if (root.dataset.heroEntry === 'prepare' && overlay && square) {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };

  function finish() {
    delete root.dataset.heroEntry;
    listeners.abort();
  }

  const isReload = performance.getEntriesByType('navigation')[0]?.type === 'reload';
  const pageReady = isReload && document.readyState !== 'complete'
    ? new Promise(resolve => window.addEventListener('pageshow', resolve, { once: true }))
    : Promise.resolve();

  Promise.all([pageReady, document.fonts.ready]).then(() => requestAnimationFrame(() => {
    const restoredY = window.scrollY;
    const shortEntry = isReload && restoredY > 1;
    if (root.dataset.heroEntry !== 'prepare' || (restoredY > 1 && !shortEntry) || reduceMotion.matches) {
      finish();
      return;
    }

    const viewport = overlay.getBoundingClientRect();
    const target = tile?.getBoundingClientRect();
    const tileIsVisible = target && target.top >= 0 && target.bottom <= viewport.height &&
      target.left >= 0 && target.right <= viewport.width;

    if (!shortEntry && tileIsVisible) {
      square.style.setProperty('--entry-size', `${target.width}px`);
      square.style.setProperty('--entry-x', `${target.left + target.width / 2 - viewport.width / 2}px`);
      square.style.setProperty('--entry-y', `${target.top + target.height / 2 - viewport.height / 2}px`);
      overlay.setAttribute('data-entry-dock', '');
    }

    square.addEventListener('animationend', (event) => {
      if (event.target === square) finish();
    }, options);
    window.addEventListener('scroll', () => { if (Math.abs(window.scrollY - restoredY) > 1) finish(); }, options);
    window.addEventListener('resize', finish, options);
    window.addEventListener('pagehide', finish, options);
    window.addEventListener('pointerdown', finish, options);
    document.addEventListener('focusin', finish, options);
    reduceMotion.addEventListener('change', finish, options);
    root.dataset.heroEntry = shortEntry ? 'short' : 'play';
  }));
}
