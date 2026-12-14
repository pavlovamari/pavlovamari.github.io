{
  const root = document.documentElement;
  const navigationType = performance.getEntriesByType('navigation')[0]?.type;
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const fromAnotherPage = navigationType !== 'reload' &&
    referrer?.origin === location.origin && referrer.pathname !== location.pathname;

  if ((navigationType === 'reload' || !location.hash || location.hash === '#top') &&
      navigationType !== 'back_forward' && !fromAnotherPage &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.dataset.heroEntry = 'prepare';
    setTimeout(() => {
      if (root.dataset.heroEntry === 'prepare') delete root.dataset.heroEntry;
    }, 900);
  }
}
