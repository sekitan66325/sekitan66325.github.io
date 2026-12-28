(() => {
  'use strict';

  const RECENT_LIMIT = 5;

  function sanitizeText(raw) {
    return String(raw || '')
      .replace(/現行第1〜第3弾は/g, '現行の拡張アドオンは')
      .replace(/第[123]弾として/g, '公式拡張アドオンとして')
      .replace(/第[123]弾アドオン/g, '拡張アドオン')
      .replace(/第[123]弾/g, '');
  }

  function appendRichText(parentEl, rawText) {
    const text = sanitizeText(rawText);
    const parts = text.split(/(`[^`]+`)/g);
    parts.forEach((seg) => {
      if (!seg) return;
      if (seg.startsWith('`') && seg.endsWith('`') && seg.length >= 2) {
        const codeEl = document.createElement('code');
        codeEl.textContent = seg.slice(1, -1);
        parentEl.appendChild(codeEl);
      } else {
        parentEl.appendChild(document.createTextNode(seg));
      }
    });
  }

  function formatLabel(item) {
    if (!item || !item.label) return '';
    return String(item.label).trim();
  }

  function buildUpdateEntryEl(entry, isLatest) {
    const article = document.createElement('article');
    article.className = 'update-entry';
    if (entry.id) article.id = entry.id;

    const meta = document.createElement('div');
    meta.className = 'update-meta';

    const time = document.createElement('time');
    time.dateTime = entry.datetimeAttr || entry.date || '';
    time.textContent = entry.date || '';
    meta.appendChild(time);

    if (isLatest) {
      const latestSpan = document.createElement('span');
      latestSpan.style.fontWeight = '700';
      latestSpan.style.color = 'var(--ink-primary)';
      latestSpan.textContent = '最新';
      meta.appendChild(latestSpan);
    }

    const title = document.createElement('h3');
    title.className = 'update-title';
    title.textContent = sanitizeText(entry.title || '');

    article.appendChild(meta);
    article.appendChild(title);

    if (entry.lead) {
      const lead = document.createElement('p');
      lead.className = 'update-lead';
      appendRichText(lead, entry.lead);
      article.appendChild(lead);
    }

    if (Array.isArray(entry.items) && entry.items.length > 0) {
      const ul = document.createElement('ul');
      ul.className = 'update-items';
      entry.items.forEach((item) => {
        const li = document.createElement('li');
        const label = formatLabel(item);
        if (label) {
          const tag = document.createElement('span');
          tag.className = 'update-tag';
          tag.textContent = label;
          li.appendChild(tag);
        }
        appendRichText(li, item.text || '');
        ul.appendChild(li);
      });
      article.appendChild(ul);
    }

    return article;
  }

  function renderVersionBar(latest) {
    const bar = document.getElementById('hero-version-bar');
    if (!bar || !latest) return;
    bar.innerHTML = '';

    const text = document.createElement('span');
    text.className = 'tabular';
    text.textContent = `Desktop ${latest.desktopVersion || ''} / Web ${latest.webVersion || ''}（最終更新 ${latest.date || ''}）`;
    bar.appendChild(text);

    bar.appendChild(document.createTextNode('　'));
    const link = document.createElement('a');
    link.href = '#updates';
    link.textContent = '更新履歴を見る';
    bar.appendChild(link);
  }

  function renderRecentUpdates() {
    const container = document.getElementById('updates-list');
    const updates = Array.isArray(window.EXDIA_UPDATES) ? window.EXDIA_UPDATES : [];
    if (!updates.length) return;

    renderVersionBar(updates[0]);

    if (!container) return;
    container.innerHTML = '';
    const slice = updates.slice(0, RECENT_LIMIT);
    slice.forEach((entry, idx) => {
      container.appendChild(buildUpdateEntryEl(entry, idx === 0));
    });
  }

  function matchPlatform(entry, filter) {
    if (filter === 'all') return true;
    const text = `${entry.title || ''} ${entry.lead || ''} ${(entry.items || []).map((i) => `${i.label || ''} ${i.text || ''}`).join(' ')}`.toLowerCase();
    if (filter === 'desktop') {
      return Boolean(entry.desktopVersion) || text.includes('desktop') || text.includes('windows') || text.includes('pro') || text.includes('ultra');
    }
    if (filter === 'web') {
      return Boolean(entry.webVersion) || text.includes('web') || text.includes('全版');
    }
    return true;
  }

  function initFullUpdatesPage() {
    const container = document.getElementById('updates-all-list');
    const updates = Array.isArray(window.EXDIA_UPDATES) ? window.EXDIA_UPDATES : [];
    if (!container || !updates.length) return;

    const filterBtns = Array.prototype.slice.call(document.querySelectorAll('[data-update-filter]'));
    const countEl = document.getElementById('updates-count');

    function render(filter) {
      filterBtns.forEach((btn) => {
        const active = btn.getAttribute('data-update-filter') === filter;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      const filtered = updates.filter((entry) => matchPlatform(entry, filter));
      container.innerHTML = '';
      filtered.forEach((entry, idx) => {
        container.appendChild(buildUpdateEntryEl(entry, filter === 'all' && idx === 0));
      });
      if (countEl) {
        countEl.textContent = `${filtered.length} 件を表示中（全 ${updates.length} 件）`;
      }
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        render(btn.getAttribute('data-update-filter') || 'all');
      });
    });

    render('all');
  }

  function initFeatureShowcase() {
    const tablist = document.getElementById('showcase-tablist');
    if (!tablist) return;
    const tabs = Array.prototype.slice.call(tablist.querySelectorAll('[role="tab"]'));
    const panels = Array.prototype.slice.call(document.querySelectorAll('[data-showcase-panel]'));
    if (!tabs.length || !panels.length) return;

    function activateTab(nextTab, focusTab) {
      const targetId = nextTab.getAttribute('aria-controls');
      tabs.forEach((t) => {
        const selected = t === nextTab;
        t.setAttribute('aria-selected', selected ? 'true' : 'false');
        t.tabIndex = selected ? 0 : -1;
      });
      panels.forEach((panel) => {
        const show = panel.id === targetId;
        panel.hidden = !show;
        if (!show) {
          panel.querySelectorAll('video').forEach((v) => {
            if (!v.paused) v.pause();
          });
        }
      });
      if (focusTab) nextTab.focus();
      if (typeof window.sekitanSyncVideos === 'function') {
        window.sekitanSyncVideos();
      }
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activateTab(tab, false));
      tab.addEventListener('keydown', (e) => {
        let nextIdx = null;
        if (e.key === 'ArrowRight') nextIdx = (idx + 1) % tabs.length;
        else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') nextIdx = 0;
        else if (e.key === 'End') nextIdx = tabs.length - 1;
        if (nextIdx !== null) {
          e.preventDefault();
          activateTab(tabs[nextIdx], true);
        }
      });
    });
  }

  renderRecentUpdates();
  initFullUpdatesPage();
  initFeatureShowcase();
})();
