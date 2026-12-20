(() => {
  'use strict';
  const button = document.querySelector('.mnc-accessibility-launcher[data-mnc-a11y-open]');
  if (!button) return;
  const targets = [...document.querySelectorAll('#mncHeroLeftActions a, .mn-about-hour__actions a, #mayanutFooter .jam-footer-white-zone a')];
  const gap = 12;
  let offset = 0, frame = 0;
  function place() {
    frame = 0;
    const normal = button.getBoundingClientRect();
    const baseTop = normal.top + offset;
    const panel = document.getElementById('mncAccessibilityPanel');
    if (panel && button.getAttribute('aria-expanded') === 'true') return;
    const obstacles = targets.map(e => e.getBoundingClientRect())
      .filter(r => r.width && r.height && r.left < normal.right + gap && r.right > normal.left - gap);
    let top = baseTop;
    for (let pass = 0; pass < obstacles.length; pass++) {
      const blockers = obstacles.filter(r => r.top < top + normal.height + gap && r.bottom > top - gap);
      if (!blockers.length) break;
      top = Math.min(...blockers.map(r => r.top - gap - normal.height));
    }
    const floor = Math.max(8, document.querySelector('.site-header')?.getBoundingClientRect().bottom + gap || 8);
    if (top < floor) {
      // In very short windows, prefer the closest unblocked spot below a link.
      const ceiling = document.documentElement.clientHeight - normal.height - 8;
      const lower = obstacles.map(r => r.bottom + gap).sort((a,b) => b - a)
        .find(y => y >= floor && y <= ceiling &&
          obstacles.every(r => r.bottom <= y-gap || r.top >= y+normal.height+gap));
      top = lower ?? Math.max(floor, baseTop);
      if (top > ceiling) top = baseTop;
    }
    const next = baseTop - top;
    if (Math.abs(next - offset) < .25) return;
    offset = next;
    button.style.setProperty('--mn-settings-lift', `${offset}px`);
    if (panel) panel.style.setProperty('--mn-panel-lift', `${offset}px`);
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(place); }
  window.addEventListener('scroll', schedule, {passive:true});
  window.addEventListener('resize', schedule, {passive:true});
  window.addEventListener('load', schedule, {once:true});
  document.addEventListener('focusin', schedule);
  const changes = new MutationObserver(schedule);
  changes.observe(document.documentElement, {attributes:true,attributeFilter:['data-mnc-controls-side','data-mnc-banner-mode','dir']});
  changes.observe(button, {attributes:true,attributeFilter:['aria-expanded']});
  if (typeof ResizeObserver === 'function') {
    const sizes = new ResizeObserver(schedule);
    sizes.observe(document.querySelector('main'));
  }
  schedule();
})();
