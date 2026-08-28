(function () {
  'use strict';

  // handles the search form submission without refreshing the page.
  // gets the search input and redirects to the search results page with the query in the url.
  function initSearchForm(form) {
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const input = form.querySelector('input[name="q"]');
      // console.log("search triggered:", input.value);
      if (!input || !input.value.trim()) {
        input && input.focus();
        return;
      }
      const q = input.value.trim();
      // window.location.href = '/search?query=' + encodeURIComponent(q); 
      window.location.href = '/search?q=' + encodeURIComponent(q);
    });
  }

  // handles the load more pagination buttons.
  // fetches the next page of data from the backend and appends the new elements directly to the page.
  function initLoadMore(trigger) {
    trigger.addEventListener('click', async () => {
      const endpoint = trigger.getAttribute('data-endpoint');
      const targetSelector = trigger.getAttribute('data-target');
      const target = document.querySelector(targetSelector);
      let page = parseInt(trigger.getAttribute('data-page') || '1', 10);

      if (!endpoint || !target) return;

      trigger.disabled = true;
      trigger.textContent = 'Loading...';

      try {
        const nextPage = page + 1;
        const response = await axios.get(endpoint, { params: { page: nextPage } });
        const payload = response.data;
        const items = payload.data || payload;

        items.forEach((item) => {
          const el = document.createElement('div');
          el.className = 'col';
          el.textContent = JSON.stringify(item);
          target.appendChild(el);
        });

        trigger.setAttribute('data-page', String(nextPage));

        if (payload.pagination && nextPage >= payload.pagination.totalPages) {
          trigger.remove();
          return;
        }
      } catch (err) {
        console.error('Failed to load more results:', err);
      } finally {
        trigger.disabled = false;
        trigger.textContent = 'Load more';
      }
    });
  }

  // delays loading images until they scroll into view.
  // helps reduce initial load time and saves bandwidth.
  function initLazyImages() {
    document.querySelectorAll('img:not([loading])').forEach((img) => {
      img.setAttribute('loading', 'lazy');
    });
  }

  // main setup function that runs when the page loads.
  // attaches event listeners and sets up the interactive elements.
  function init() {
    document.querySelectorAll('form[role="search"]').forEach(initSearchForm);
    document.querySelectorAll('[data-load-more]').forEach(initLoadMore);
    initLazyImages();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
