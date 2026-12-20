// Shared notice controls. Closing never writes a consent preference.
(() => {
  const notice = document.querySelector('#mncConsent[data-mn-cookie-notice]');
  if (!notice) return;
  const launcher = document.getElementById('mncCookieSettingsTab');
  const dismissButton = notice.querySelector('[data-mn-cookie-dismiss]');
  if (notice.hidden && launcher) launcher.hidden = false;
  const focusLauncher = () => launcher?.focus({preventScroll:true});
  function dismiss() {
    notice.hidden = true;
    if (launcher) launcher.hidden = false;
    focusLauncher();
  }
  dismissButton.addEventListener('click', dismiss);
  notice.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { event.stopPropagation(); event.preventDefault(); dismiss(); }
  });
  launcher?.addEventListener('click', () => {
    notice.hidden = false;
    launcher.hidden = true;
    dismissButton.focus({preventScroll:true});
  });
  notice.addEventListener('click', (event) => {
    // Allow the existing page controller to save first. Some older About builds
    // did not bind the launcher or notice, so preserve the same local fallback.
    if (event.target.closest('[data-consent="essential"]')) {
      if (!notice.hidden) {
        try { localStorage.setItem('mayanutCookieChoice:v1','essential'); } catch (_) {}
        document.documentElement.setAttribute('data-mnc-cookie-choice','essential');
        document.querySelectorAll('[data-mnc-consent-choice]').forEach((button) => {
          button.setAttribute('aria-pressed', String(button.getAttribute('data-mnc-consent-choice') === 'essential'));
        });
        const status = document.querySelector('[data-mnc-consent-status]');
        if (status) status.textContent = 'Optional technologies remain off. You can change this any time.';
        dismiss();
      } else focusLauncher();
    }
  });
  const moreSettings = notice.querySelector('[data-mnc-cookie-customize]');
  moreSettings?.addEventListener('click', () => {
    const panel = document.getElementById('mncAccessibilityPanel');
    const siteTab = document.getElementById('mncSiteTab');
    if (!panel || !siteTab) return;
    // Defer one frame so existing controls get first chance to open their panel.
    requestAnimationFrame(() => {
      if (panel.hidden) document.querySelector('.mnc-accessibility-launcher[data-mnc-a11y-open]')?.click();
      if (panel.hidden) {
        notice.hidden = false;
        if (launcher) launcher.hidden = true;
        return;
      }
      notice.hidden = true;
      if (launcher) launcher.hidden = false;
      if (siteTab.getAttribute('aria-selected') !== 'true') siteTab.click();
      siteTab.focus({preventScroll:true});
    });
  });
  if (moreSettings && location.hash === '#cookie-preferences') {
    requestAnimationFrame(() => moreSettings.click());
  }
})();
