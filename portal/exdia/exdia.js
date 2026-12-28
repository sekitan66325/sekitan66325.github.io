(() => {
  'use strict';

  const RECENT_LIMIT = 5;

  const KEEP_TERMS = [
    'TID運行シミュレーション',
    '運行シミュレーション',
    '鉄道ダイヤ作成ソフト',
    'OuDiaSecond',
    'シミュレーション',
    'インクリメンタル',
    'ショートカット',
    'デスクトップ',
    'ダイヤグラム',
    'プリセット',
    'ローテーション',
    'オーバーライド',
    'マルチウィンドウ',
    'マルチペイン',
    'バックアップ',
    'アップデート',
    'インストール',
    'エディション',
    'ワークブック',
    'プレビュー',
    'インスペクタ',
    'ランカーブ',
    'ダークモード',
    'ドライバー',
    'スクロール',
    'ウィンドウ',
    'ブラウザ',
    'バージョン',
    'フィルタ',
    'アドオン',
    'バイパス',
    'ネスト',
    'ツールバー',
    'ポップオーバー',
    'エクスポート',
    'インポート',
    'ドラッグ',
    'ドロップ',
    'ボタン',
    'メニュー',
    'ラベル',
    'エラー',
    'コード',
    'モード',
    'ルール',
    'ズーム',
    'データ',
    'ファイル',
    'フォルダ',
    'カラー',
    'テーマ',
    'リスト',
    'バッジ',
    'ガイド',
    'チップ',
    'ループ',
    'リンク',
    'シフト',
    'スナップ',
    'プレート',
    'ブロック',
    'グリッド',
    'ソート',
    'リセット',
    'スタイル',
    'システム',
    'コピー',
    'ページ',
    'ペイン',
    'パネル',
    'ヘッダ',
    'フッター',
    'マウス',
    'モーダル',
    'ライト',
    'レーン',
    'ダイヤ',
    'スタフ',
    'タイマー',
    'パターン',
    'ポータル',
    'ポスター',
    'フォーム',
    'フォント',
    'ポイント',
    'マスタ',
    'メモリ',
    'モデル',
    'リサイズ',
    'リリース',
    'レイアウト',
    'レガシー',
    'ログ',
    'オフライン',
    'オンライン',
    'コンパクト',
    'カスタマイズ',
    'カレンダー',
    'チェック',
    'チェッカー',
    'パッケージ',
    'パレット',
    'ヒゲ',
    'フリーズ',
    'プロセス',
    'プロジェクト',
    'マージ',
    'マリン',
    'ミニダイヤ',
    'メンテ',
    'ユーザー',
    'リアルタイム',
    'リクエスト',
    'レジストリ',
    'レンタル',
    'ワンクリック',
    '対応しました。',
    '改善しました。',
    '修正しました。',
    '追加しました。',
    '解消しました。',
    '統一しました。',
    '公開しました。',
    '防止しました。',
    '変更できます。',
    '確認できます。',
    '閲覧・保存できます。',
    '利用できます。',
    '切り替えます。',
    '切り替えられます。',
    'シフトできます。',
    '高速化しました。',
    '最適化しました。',
    '刷新しました。',
    '強化しました。',
    '廃止しました。',
    '整備しました。',
    '保護しました。',
    '調整しました。',
    '統合しました。'
  ];

  function sanitizeText(raw) {
    return String(raw || '')
      .replace(/現行第1〜第3弾は/g, '現行の拡張アドオンは')
      .replace(/第[123]弾として/g, '公式拡張アドオンとして')
      .replace(/第[123]弾アドオン/g, '拡張アドオン')
      .replace(/第[123]弾/g, '');
  }

  const TOKEN_KEEP_RE = /([+＋]?[¥￥][0-9,]+〜?|\.[A-Za-z][A-Za-z0-9.-]*|[ァ-ヶー]{2,}(?:・[ァ-ヶー]{2,})*・?|・[ァ-ヶー]{2,}|[A-Za-z0-9][A-Za-z0-9._/\-]*[A-Za-z0-9])/g;

  function splitKataToken(tok) {
    if (tok.length <= 16) return [tok];
    if (tok.includes('・')) {
      return tok.split('・').map((p, i, arr) => (i < arr.length - 1 ? p + '・' : p)).filter(Boolean);
    }
    return [tok];
  }

  function appendWithKeepTerms(parentEl, text) {
    if (!text) return;
    let last = 0;
    TOKEN_KEEP_RE.lastIndex = 0;
    let m;
    while ((m = TOKEN_KEEP_RE.exec(text)) !== null) {
      if (m.index > last) {
        parentEl.appendChild(document.createTextNode(text.slice(last, m.index)));
      }
      const parts = splitKataToken(m[0]);
      parts.forEach((pt) => {
        const span = document.createElement('span');
        span.className = 'u-keep';
        span.textContent = pt;
        parentEl.appendChild(span);
      });
      last = m.index + m[0].length;
    }
    if (last < text.length) {
      parentEl.appendChild(document.createTextNode(text.slice(last)));
    }
  }

  function protectTailWidow(parentEl) {
    const rawTotal = (parentEl.textContent || '').replace(/\s+/g, '').length;
    if (rawTotal < 10) return;

    const trailing = [];
    let totalLen = 0;
    let cur = parentEl.lastChild;
    while (cur && totalLen < 7) {
      if (cur.nodeType === Node.TEXT_NODE) {
        const txt = cur.nodeValue || '';
        const trimmed = txt.replace(/\s+$/, '');
        if (!trimmed) {
          cur = cur.previousSibling;
          continue;
        }
        const need = 7 - totalLen;
        if (trimmed.length >= need + 2) {
          const cut = trimmed.length - need;
          const head = trimmed.slice(0, cut);
          const tail = trimmed.slice(cut);
          cur.nodeValue = head;
          const wrap = document.createElement('span');
          wrap.className = 'u-keep';
          wrap.textContent = tail;
          parentEl.insertBefore(wrap, cur.nextSibling);
          trailing.unshift(wrap);
          totalLen += tail.length;
          break;
        } else {
          trailing.unshift(cur);
          totalLen += trimmed.length;
          cur = cur.previousSibling;
        }
      } else if (cur.nodeType === Node.ELEMENT_NODE) {
        const tag = cur.tagName;
        if (tag === 'SPAN' && cur.classList.contains('u-keep')) {
          const tLen = (cur.textContent || '').length;
          if (totalLen === 0 && tLen >= 5) return;
          if (totalLen + tLen > 16 && totalLen >= 5) break;
          trailing.unshift(cur);
          totalLen += tLen;
          cur = cur.previousSibling;
        } else if (tag === 'CODE' || tag === 'STRONG' || tag === 'EM' || tag === 'A') {
          const tLen = (cur.textContent || '').length;
          if (totalLen + tLen > 18 && totalLen >= 5) break;
          trailing.unshift(cur);
          totalLen += tLen;
          cur = cur.previousSibling;
        } else {
          break;
        }
      } else {
        break;
      }
    }

    if (trailing.length === 1 && trailing[0].nodeType === Node.ELEMENT_NODE && trailing[0].classList && trailing[0].classList.contains('u-keep')) {
      return;
    }
    if (trailing.length >= 1 && totalLen >= 5 && totalLen <= 18 && totalLen < rawTotal - 1) {
      const wrap = document.createElement('span');
      wrap.className = 'u-keep';
      parentEl.insertBefore(wrap, trailing[0]);
      trailing.forEach((n) => wrap.appendChild(n));
    }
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
        appendWithKeepTerms(parentEl, seg);
      }
    });
    protectTailWidow(parentEl);
  }

  function resolveBadgeMeta(item) {
    const b = String((item && item.badge) || '').toLowerCase();
    const rawLabel = String((item && item.label) || '').trim();
    if (b === 'ultra' || rawLabel === 'Ultra') {
      return { cls: 'update-tag--ultra', label: 'Ultra' };
    }
    if (b === 'pro' || rawLabel === 'Pro') {
      return { cls: 'update-tag--pro', label: 'Pro' };
    }
    if (b === 'fix' || rawLabel === '修正' || rawLabel.includes('不具合')) {
      return { cls: 'update-tag--fix', label: '修正' };
    }
    if (b === 'new' || rawLabel === '新機能') {
      return { cls: 'update-tag--new', label: '新機能' };
    }
    return { cls: 'update-tag--improve', label: '改善' };
  }

  function buildUpdateEntryEl(entry, isLatest) {
    const article = document.createElement('article');
    article.className = 'update-entry';
    if (entry.id) article.id = entry.id;

    // 左列: 日付 + 最新バッジ + バージョン
    const aside = document.createElement('div');
    aside.className = 'update-aside';

    const meta = document.createElement('div');
    meta.className = 'update-meta';

    const time = document.createElement('time');
    time.dateTime = entry.datetimeAttr || entry.date || '';
    time.textContent = entry.date || '';
    meta.appendChild(time);

    if (isLatest) {
      const latestSpan = document.createElement('span');
      latestSpan.className = 'update-latest-badge';
      latestSpan.textContent = '最新';
      meta.appendChild(latestSpan);
    }
    aside.appendChild(meta);

    const title = document.createElement('h3');
    title.className = 'update-title';
    if (entry.desktopVersion) {
      const dLine = document.createElement('span');
      dLine.className = 'update-version-line';
      dLine.textContent = `Desktop ${entry.desktopVersion}`;
      title.appendChild(dLine);
    }
    if (entry.webVersion) {
      const wLine = document.createElement('span');
      wLine.className = 'update-version-line';
      wLine.textContent = `Web ${entry.webVersion}`;
      title.appendChild(wLine);
    }
    if (!entry.desktopVersion && !entry.webVersion) {
      title.textContent = sanitizeText(entry.title || '');
    }
    aside.appendChild(title);

    // 右列: 太字1行キャッチ + 固定幅カテゴリタグ付き項目リスト
    const body = document.createElement('div');
    body.className = 'update-body';

    if (entry.lead) {
      const summary = document.createElement('p');
      summary.className = 'update-summary';
      appendRichText(summary, entry.lead);
      body.appendChild(summary);
    }

    if (Array.isArray(entry.items) && entry.items.length > 0) {
      const ul = document.createElement('ul');
      ul.className = 'update-items';
      entry.items.forEach((item) => {
        const li = document.createElement('li');
        const bm = resolveBadgeMeta(item);
        const tag = document.createElement('span');
        tag.className = `update-tag ${bm.cls}`;
        tag.textContent = bm.label;
        li.appendChild(tag);

        const textSpan = document.createElement('span');
        textSpan.className = 'update-item-text';
        appendRichText(textSpan, item.text || '');
        li.appendChild(textSpan);
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    article.appendChild(aside);
    article.appendChild(body);
    return article;
  }

  function renderVersionBar(latest) {
    const bar = document.getElementById('hero-version-bar');
    if (!bar || !latest) return;
    bar.innerHTML = '';

    const verSpan = document.createElement('span');
    verSpan.className = 'tabular u-keep';
    verSpan.textContent = `Desktop ${latest.desktopVersion || ''} / Web ${latest.webVersion || ''}`;
    bar.appendChild(verSpan);

    const dateSpan = document.createElement('span');
    dateSpan.className = 'tabular u-keep';
    dateSpan.textContent = `（最終更新 ${latest.date || ''}）`;
    bar.appendChild(dateSpan);

    const link = document.createElement('a');
    link.className = 'u-keep';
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
    const hasDesktop = Boolean(entry && entry.desktopVersion);
    const hasWeb = Boolean(entry && entry.webVersion);
    if (filter === 'desktop') {
      if (hasWeb && !hasDesktop) return false;
      if (hasDesktop) return true;
    }
    if (filter === 'web') {
      if (hasDesktop && !hasWeb) return false;
      if (hasWeb) return true;
    }
    const text = `${entry.title || ''} ${entry.lead || ''} ${(entry.items || []).map((i) => `${i.label || ''} ${i.text || ''}`).join(' ')}`.toLowerCase();
    if (filter === 'desktop') {
      return text.includes('desktop') || text.includes('windows') || text.includes('pro') || text.includes('ultra');
    }
    if (filter === 'web') {
      return text.includes('web') || text.includes('全版');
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
      try {
        if (window.sessionStorage && targetId) {
          window.sessionStorage.setItem('exdia_last_showcase_tab', targetId);
        }
      } catch (_) {}
      if (typeof window.sekitanTrackEvent === 'function' && targetId) {
        window.sekitanTrackEvent('exdia_viewer_tab', {
          showcase_tab: targetId,
          page_path: window.location.pathname
        });
      }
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
