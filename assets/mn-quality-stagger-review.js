/* Stagger only in available empty space. No contact, form or storage changes. */
(() => {
  const row = document.querySelector('.mn-quality-story--fruit');
  const copy = row?.querySelector('.mnc-v54-quality-copy');
  const fruit = row?.querySelector('.mnc-v54-quality-photo');
  const panel = row?.parentElement;
  if (!row || !copy || !fruit || !panel) return;
  const query = matchMedia('(min-width:980px)');
  let raf;
  function update() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const f=fruit.getBoundingClientRect(), c=copy.getBoundingClientRect();
      const openBelowCopy = Math.max(0, f.bottom-c.bottom-24);
      const shift = query.matches ? Math.min(160,openBelowCopy) : 0;
      panel.style.setProperty('--mn-quality-stagger', shift + 'px');
      panel.style.setProperty('--mn-quality-fruit-height', f.height + 'px');
      panel.style.setProperty('--mn-quality-divider-visible', query.matches && f.height>c.height ? 'visible':'hidden');
    });
  }
  if ('ResizeObserver' in window) {
    const ro = new ResizeObserver(update);
    ro.observe(copy);ro.observe(fruit);
  }
  query.addEventListener?.('change', update);
  addEventListener('resize',update,{passive:true});
  document.fonts?.ready.then(update);
  update();
})();
