(() => {
  'use strict';

  // Search is an enhancement. All language links work without scripting.
  function initialize() {
    for (const picker of document.querySelectorAll('details.mn-language-picker')) {
      const summary = picker.querySelector('summary');
      const search = picker.querySelector('.mn-language-search');
      const input = search?.querySelector('input[type="search"]');
      const empty = picker.querySelector('.mn-language-empty');
      const links = [...picker.querySelectorAll('.mn-language-grid a')];
      if (!summary || !input || !links.length) continue;

      const normalize = (value) => value.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().trim();
      const values = links.map((link) => normalize(`${link.textContent} ${link.dataset.langSearch || ''} ${link.lang}`));
      function filter() {
        const terms = normalize(input.value).split(/\s+/).filter(Boolean);
        let count = 0;
        links.forEach((link, i) => {
          const show = terms.every((term) => values[i].includes(term));
          link.hidden = !show;
          if (show) count++;
        });
        if (empty) empty.hidden = count !== 0;
      }

      input.addEventListener('input', filter);
      input.addEventListener('search', filter);
      picker.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape' || event.isComposing || !picker.open) return;
        event.preventDefault();
        event.stopPropagation();
        picker.open = false;
        summary.focus();
      });
      search.hidden = false;
      filter();
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize, { once: true });
  else initialize();
})();
