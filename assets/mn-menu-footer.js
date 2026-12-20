(function () {
  'use strict';
  // Schedule against the viewer's next civil Jan 1, not against the hosting server.
  function footerCalendar(current) {
    const year = current.getFullYear();
    const boundary = new Date(year + 1, 0, 1);
    return {year, delay:Math.min(2147483647, Math.max(1, boundary.getTime() - current.getTime()))};
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = footerCalendar;
  if (typeof document === 'undefined') return;
  const launcher = document.getElementById('menuLaunch');
  const overlay = document.getElementById('siteMenuOverlay');
  const close = document.getElementById('menuClose');
  const access = overlay?.querySelector('.mn-drawer-access');
  function positionMenuClose() {
    if (!launcher || !close || !document.body) return;
    const box = launcher.getBoundingClientRect();
    if (!box.width || !box.height) {
      if (overlay?.getAttribute('aria-hidden') === 'false') {
        close.click();
        document.querySelector('.site-header .brand-link')?.focus({preventScroll:true});
      }
      return;
    }
    const css = getComputedStyle(launcher);
    for (const [suffix, val] of Object.entries({x:box.left+'px',y:box.top+'px',w:box.width+'px',h:box.height+'px',radius:css.borderRadius,face:css.backgroundColor,keyline:css.borderColor,color:css.color})) {
      document.body.style.setProperty('--mn-menu-'+suffix,val);
    }
    document.body.dataset.mnMenuAligned = 'true';
  }
  if (launcher && overlay && close && access) {
    launcher.addEventListener('click', positionMenuClose, true);
    launcher.addEventListener('click', () => {
      requestAnimationFrame(() => {
        if (overlay.getAttribute('aria-hidden') === 'false') positionMenuClose();
      });
    });
    window.addEventListener('resize',positionMenuClose,{passive:true});
    positionMenuClose();
  }
  access?.addEventListener('click', event => {
    if(event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const settings = document.getElementById('cookie-preferences');
    if (!settings || !close) return;
    event.preventDefault();
    close.click();
    settings.click();
    if (settings.getAttribute('aria-expanded') === 'true') {
      const returnToMenu = new MutationObserver(() => {
        if (settings.getAttribute('aria-expanded') === 'true') return;
        returnToMenu.disconnect();
        if (document.activeElement !== settings) return;
        const target = launcher?.getClientRects().length ? launcher : document.querySelector('.site-header .brand-link');
        target?.focus({preventScroll:true});
      });
      returnToMenu.observe(settings,{attributes:true,attributeFilter:['aria-expanded']});
    }
  });
  let timer;
  function update() {
    clearTimeout(timer);
    const {year,delay}=footerCalendar(new Date());
    for(const root of document.querySelectorAll('[data-mn-copyright-year]')) root.textContent=String(year);
    timer=setTimeout(update,delay);
  }
  window.addEventListener('pageshow',update);
  window.addEventListener('focus',update);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  document.addEventListener('visibilitychange',() => {if (!document.hidden) update();});
  update();
})();
