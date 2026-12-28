(() => {
  'use strict';

  const input = document.getElementById('docs-search-input');
  const clearBtn = document.getElementById('docs-search-clear');
  const countEl = document.getElementById('docs-search-count');
  const emptyEl = document.getElementById('docs-search-empty');
  const items = Array.prototype.slice.call(document.querySelectorAll('[data-docs-item]'));
  const groups = Array.prototype.slice.call(document.querySelectorAll('[data-docs-group]'));
  const catButtons = Array.prototype.slice.call(document.querySelectorAll('[data-docs-cat]')).filter(
    (el) => el.tagName === 'BUTTON'
  );

  if (!input || !items.length) return;

  let activeCat = 'all';
  let activeCatLabel = 'すべて';

  function updateCatButtons() {
    catButtons.forEach((btn) => {
      const cat = btn.getAttribute('data-docs-cat') || 'all';
      btn.setAttribute('aria-pressed', cat === activeCat ? 'true' : 'false');
    });
  }

  function applyFilter() {
    const q = (input.value || '').trim().toLowerCase();
    let visibleCount = 0;

    items.forEach((item) => {
      const itemCat = item.getAttribute('data-docs-cat') || '';
      const catMatch = activeCat === 'all' || itemCat === activeCat;
      const hay = (item.getAttribute('data-docs-search') || item.textContent || '').toLowerCase();
      const textMatch = !q || hay.includes(q);
      const match = catMatch && textMatch;
      item.hidden = !match;
      if (match) visibleCount += 1;
    });

    groups.forEach((group) => {
      const groupItems = Array.prototype.slice.call(group.querySelectorAll('[data-docs-item]'));
      const groupVisible = groupItems.filter((el) => !el.hidden).length;
      group.hidden = groupVisible === 0;
      const groupCountEl = group.querySelector('[data-docs-group-count]');
      if (groupCountEl) {
        groupCountEl.textContent = `${groupVisible} ページ`;
      }
    });

    if (clearBtn) clearBtn.hidden = !q;
    if (countEl) {
      if (activeCat === 'all' && !q) {
        countEl.textContent = `全 ${items.length} ページ`;
      } else if (activeCat !== 'all' && !q) {
        countEl.textContent = `${visibleCount} ページを表示（${activeCatLabel}）`;
      } else if (activeCat === 'all' && q) {
        countEl.textContent = `${visibleCount} 件が一致`;
      } else {
        countEl.textContent = `${visibleCount} 件が一致（${activeCatLabel}）`;
      }
    }
    if (emptyEl) emptyEl.hidden = visibleCount > 0;
  }

  catButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.getAttribute('data-docs-cat') || 'all';
      activeCatLabel = (btn.textContent || '').trim() || 'すべて';
      updateCatButtons();
      applyFilter();
    });
  });

  input.addEventListener('input', applyFilter);
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      input.value = '';
      applyFilter();
      input.focus();
    });
  }

  updateCatButtons();
  applyFilter();
})();
