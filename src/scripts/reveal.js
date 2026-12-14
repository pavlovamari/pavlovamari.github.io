if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.removeAttribute('data-reveal-pending');
      observer.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -24px 0px' });

  for (const block of document.querySelectorAll('[data-reveal]')) {
    if (block.getBoundingClientRect().top < window.innerHeight) continue;
    block.setAttribute('data-reveal-pending', '');
    observer.observe(block);
    block.addEventListener('focusin', () => {
      block.removeAttribute('data-reveal-pending');
      observer.unobserve(block);
    }, { once: true });
  }
}
