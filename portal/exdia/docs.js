(() => {
  'use strict';

  const input = document.getElementById('docs-search-input');
  const clearBtn = document.getElementById('docs-search-clear');
  const countEl = document.getElementById('docs-search-count');
  const emptyEl = document.getElementById('docs-search-empty');
  const items = Array.prototype.slice.call(document.querySelectorAll('[data-docs-item]'));
  const groups = Array.prototype.slice.call(document.querySelectorAll('[data-docs-group]'));

  if (!input || !items.length) return;

  function applyFilter() {
    const q = (input.value || '').trim().toLowerCase();
    let visibleCount = 0;

    items.forEach((item) => {
      const hay = (item.getAttribute('data-docs-search') || item.textContent || '').toLowerCase();
      const match = !q || hay.includes(q);
      item.hidden = !match;
      if (match) visibleCount += 1;
    });

    groups.forEach((group) => {
      const groupItems = Array.prototype.slice.call(group.querySelectorAll('[data-docs-item]'));
      const anyVisible = groupItems.some((el) => !el.hidden);
      group.hidden = !anyVisible;
    });

    if (clearBtn) clearBtn.hidden = !q;
    if (countEl) {
      countEl.textContent = q ? `${visibleCount} 件が一致` : `全 ${items.length} ページ`;
    }
    if (emptyEl) emptyEl.hidden = visibleCount > 0;
  }

  input.addEventListener('input', applyFilter);
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      applyFilter();
      input.focus();
    });
  }

  applyFilter();
})();
