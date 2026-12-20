/* Calendar years are counted from 2025; month is the device's civil month. */
(function(){
  'use strict';
  function versionFor(date) {
    if (!(date instanceof Date) || !Number.isFinite(date.getTime())) return '';
    return String(Math.max(1,date.getFullYear()-2024)) + '.' + String(date.getMonth()+1).padStart(2,'0');
  }
  if (typeof module !== 'undefined' && module.exports) module.exports=versionFor;
  if (typeof document === 'undefined') return;
  let timer;
  function refresh() {
    clearTimeout(timer);
    if (document.hidden) return;
    const date=new Date();
    const version=versionFor(date);
    for (const el of document.querySelectorAll('[data-mnc-site-version]')) {
      if (el.dataset.mncSiteVersion!==version) el.dataset.mncSiteVersion=version;
      if (el.textContent!==version) el.textContent=version;
    }
    timer=setTimeout(refresh,60000-date.getTime()%60000+25);
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);
  window.addEventListener('pagehide',()=>clearTimeout(timer));
  refresh();
})();
