const header = document.querySelector('.site-header');
const toc = document.querySelector('[data-case-toc]');
const compact = document.querySelector('[data-case-compact]');
const toggle = document.querySelector('[data-case-toggle]');
const panel = document.querySelector('[data-case-mobile]');
const sectionStarts = Array.from(document.querySelectorAll('[data-case-section]'));
const desktop = matchMedia('(min-width: 960px)');
const stateLinks = document.querySelectorAll('[data-case-compact] [data-case-anchor], [data-case-mobile] [data-case-anchor]');
const usesViewportQuarter = document.body.classList.contains('case-page-astr');
const viewport = window.visualViewport;

function closeContents(restoreFocus = false) {
  if (!panel || !toggle || panel.hidden) return;
  panel.hidden = true;
  toggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus && !toggle.hidden) toggle.focus();
}

if (header && toc && compact && toggle && panel && sectionStarts.length) {
  const activationStarts = usesViewportQuarter ? sectionStarts.map(start => start.parentElement) : sectionStarts;
  let frame = 0;
  let previousActive;

  function updateNavigation() {
    frame = 0;
    const headerBottom = header.getBoundingClientRect().bottom;
    const passedContents = toc.getBoundingClientRect().bottom <= headerBottom + 1;
    compact.hidden = !desktop.matches || !passedContents;
    toggle.hidden = desktop.matches || !passedContents;
    if (toggle.hidden) closeContents();

    const pinnedBottom = compact.hidden ? headerBottom : compact.getBoundingClientRect().bottom;
    const viewportBottom = viewport ? viewport.offsetTop + viewport.height : window.innerHeight;
    const anchorLine = usesViewportQuarter
      ? pinnedBottom + Math.max(0, viewportBottom - pinnedBottom) / 4
      : parseFloat(getComputedStyle(sectionStarts[0]).scrollMarginTop);
    let active;
    for (const [index, start] of activationStarts.entries()) {
      if (start.getBoundingClientRect().top > anchorLine + 1) break;
      active = sectionStarts[index].id;
    }
    if (active === previousActive) return;
    previousActive = active;
    for (const link of stateLinks) {
      if (link.hash === '#' + active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  function scheduleUpdate() {
    if (!frame) frame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  if (usesViewportQuarter) viewport?.addEventListener('resize', scheduleUpdate);
  desktop.addEventListener('change', scheduleUpdate);
  updateNavigation();

  toggle.addEventListener('click', () => {
    if (panel.hidden) {
      const menu = document.querySelector('#site-menu');
      if (menu?.open) menu.close();
      panel.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
    } else closeContents();
  });
  header.querySelector('[data-open-menu]')?.addEventListener('click', () => closeContents());
  document.addEventListener('pointerdown', event => {
    if (!panel.contains(event.target) && !toggle.contains(event.target)) closeContents();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') closeContents(true);
  });
  panel.addEventListener('click', event => {
    const anchor = event.target.closest('[data-case-anchor]');
    if (anchor) {
      closeContents();
      document.getElementById(anchor.hash.slice(1))?.focus({ preventScroll: true });
    }
  });
}

const viewer = document.querySelector('[data-case-viewer]');
if (viewer) {
  const image = viewer.querySelector('img');
  const caption = viewer.querySelector('h2');
  const scroller = viewer.querySelector('[data-media-scroll]');
  const stage = scroller.querySelector('.case-viewer-stage');
  const closeButton = viewer.querySelector('[data-media-close]');
  const zoomButton = viewer.querySelector('[data-media-zoom]');
  let pan;

  function getFitScale() {
    return Math.min(scroller.clientWidth / image.naturalWidth, scroller.clientHeight / image.naturalHeight, 1);
  }

  function updateZoomAvailability() {
    if (!viewer.open || scroller.hasAttribute('data-zoomed')) return;
    zoomButton.disabled = !image.complete || !image.naturalWidth || getFitScale() >= 1;
  }

  function stopPan() {
    if (!pan) return;
    const pointerId = pan.pointerId;
    pan = undefined;
    scroller.removeAttribute('data-panning');
    if (scroller.hasPointerCapture(pointerId)) scroller.releasePointerCapture(pointerId);
  }

  function resetZoom() {
    stopPan();
    scroller.removeAttribute('data-zoomed');
    scroller.tabIndex = -1;
    scroller.scrollTo({ left: 0, top: 0, behavior: 'instant' });
    zoomButton.textContent = zoomButton.dataset.zoomLabel;
    updateZoomAvailability();
  }

  stage.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || !scroller.hasAttribute('data-zoomed')) return;
    event.preventDefault();
    pan = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      left: scroller.scrollLeft,
      top: scroller.scrollTop,
    };
    scroller.setPointerCapture(event.pointerId);
    scroller.setAttribute('data-panning', '');
  });
  scroller.addEventListener('pointermove', event => {
    if (event.pointerId !== pan?.pointerId) return;
    scroller.scrollTo({
      left: pan.left + pan.x - event.clientX,
      top: pan.top + pan.y - event.clientY,
      behavior: 'instant',
    });
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    scroller.addEventListener(type, event => {
      if (event.pointerId === pan?.pointerId) stopPan();
    });
  }
  viewer.addEventListener('close', stopPan);

  image.addEventListener('load', updateZoomAvailability);
  if ('ResizeObserver' in window) new ResizeObserver(updateZoomAvailability).observe(scroller);
  for (const button of document.querySelectorAll('[data-media-source]')) {
    button.addEventListener('click', () => {
      zoomButton.disabled = true;
      image.src = button.dataset.mediaSource;
      image.alt = caption.textContent = button.dataset.mediaLabel;
      viewer.showModal();
      resetZoom();
    });
  }
  zoomButton.addEventListener('click', () => {
    if (scroller.hasAttribute('data-zoomed')) {
      resetZoom();
      return;
    }

    const zoomScale = Math.min(1, getFitScale() * 4);
    scroller.style.setProperty('--viewer-zoom-width', `${Math.ceil(image.naturalWidth * zoomScale)}px`);
    scroller.style.setProperty('--viewer-zoom-height', `${Math.ceil(image.naturalHeight * zoomScale)}px`);
    scroller.setAttribute('data-zoomed', '');
    scroller.tabIndex = 0;
    zoomButton.textContent = zoomButton.dataset.fitLabel;
    scroller.scrollTo({
      left: (scroller.scrollWidth - scroller.clientWidth) / 2,
      top: (scroller.scrollHeight - scroller.clientHeight) / 2,
      behavior: 'instant',
    });
  });
  closeButton.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
}
