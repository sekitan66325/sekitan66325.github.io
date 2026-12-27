(() => {
  'use strict';

  /**
   * =========================================================================
   * 公開前差し替え用 一括設定（ここを更新するだけでページ全体へ反映されます）
   * =========================================================================
   */
  const EXDIA_CONFIG = {
    // BOOTH 販売ページURL（1ページ内バリエーション出品のため共通URL、版別に分ける場合はオブジェクトでも指定可）
    boothUrl: 'https://sekitan66325.booth.pm/items/9206447',

    // 個別カスタマイズ相談 Google フォーム URL（空文字の間はページ内の相談フォームモーダルが起動）
    customFormUrl: 'https://forms.gle/CaTR8ShCaVNaA6f56',

    // 紹介PV動画URL（YouTube埋め込みURL 例: 'https://www.youtube.com/embed/XXXX' または MP4パス 例: 'assets/videos/exdia-pv.mp4'）
    pvVideoUrl: 'https://www.youtube.com/embed/SItO7Ik-fj0',

    // 実機スクリーンショット画像を使用する場合は true に変更（false の間はクリーンなタイトル枠を表示し404を出さない）
    useScreenshots: true,

    // 実機スクリーンショット画像パス（useScreenshots: true 時に読込、未配置時はプレースホルダー表示）
    media: {
      diagram: {
        src: 'assets/screenshots/diagram-preview.png',
        alt: 'ExDia ダイヤグラム・時刻表編集画面',
        title: 'ダイヤグラム・時刻表編集',
        caption: '1,200本超の列車スジも60fpsで軽快にドラッグ編集。秒単位の時刻調整や番線競合を即座に検出します。',
        bridgeEdition: 'web',
        bridgeLabel: 'Web版から利用可能 — 価格を見る'
      },
      'box-diagram': {
        src: 'assets/screenshots/box-diagram-preview.png',
        alt: 'ExDia 箱ダイヤ・車両運用連動画面',
        title: '箱ダイヤ・車両運用連動',
        caption: 'スジの修正に合わせて時刻表・車両運用表・箱ダイヤ・番線在線表がリアルタイムに同期します。',
        bridgeEdition: 'web',
        bridgeLabel: 'Web版から利用可能 — 価格を見る'
      },
      'tid-track': {
        src: 'assets/screenshots/tid-track-preview.png',
        alt: 'ExDia Ultra マルチトラックTID・盤面手書き配線エディタ画面',
        title: 'マルチトラックTID・盤面手書き配線',
        caption: '盤面上に直接線を描ける手書き配線エディタと、25〜400%自由ズーム・キロ比例対応の遅延波及指令盤TIDが連動します。',
        bridgeEdition: 'ultra',
        bridgeLabel: 'Ultra 限定機能 — 価格を見る'
      },
      'run-curve': {
        src: 'assets/screenshots/run-curve-preview.png',
        alt: 'ExDia Ultra 物理運転曲線（ランカーブ）画面',
        title: '物理運転曲線（ランカーブ）',
        caption: '勾配・曲線半径・Davis走行抵抗から速度曲線と消費電力量を算出し、基準運転時分へ直接反映します。',
        bridgeEdition: 'ultra',
        bridgeLabel: 'Ultra 限定機能 — 価格を見る'
      },
      'station-poster': {
        src: 'assets/screenshots/station-poster-preview.png',
        alt: 'ExDia Plus 駅掲示 縦型発車時刻表SVG出力プレビュー',
        title: '駅掲示「縦型・発車時刻表」ポスター',
        caption: '駅の掲示板にそのまま使える縦型時刻表を自動組版し、全駅一括でベクターSVGとして書き出します。',
        bridgeEdition: 'plus',
        bridgeLabel: 'Plus 以上 — 価格を見る'
      },
      'driver-staff': {
        src: 'assets/screenshots/driver-staff-preview.png',
        alt: 'ExDia Ultra 乗務員仕業・運転士スタフ出力プレビュー',
        title: '乗務員仕業・運転士スタフ',
        caption: '連続乗務・休憩チェック付きの行路管理から、運転士用携帯時刻表（スタフ）まで一貫して出力します。',
        bridgeEdition: 'ultra',
        bridgeLabel: 'Ultra 限定機能 — 価格を見る'
      },
      pv: {
        src: '',
        alt: 'ExDia 紹介PV動画',
        title: 'ExDia 紹介PV',
        caption: 'Web版・デスクトップ版の操作感と、TID構内配線・ランカーブ・帳票出力の流れをまとめた紹介映像です。',
        bridgeEdition: 'ultra',
        bridgeLabel: '全エディション比較・価格を見る'
      }
    }
  };

  const prefersReducedMotion =
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // -------------------------------------------------------------------------
  // GA4 イベント計測ヘルパー (G-0GM4B0FTW9 / 個人情報送信禁止)
  // -------------------------------------------------------------------------
  const GA_MEASUREMENT_ID = 'G-0GM4B0FTW9';
  const BOOTH_MAIN_ITEM_ID = '9206447';
  const UTM_STORAGE_KEY = 'exdia_utm_params';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  function readAndStoreUtmParams() {
    let stored = {};
    try {
      const raw = window.sessionStorage && window.sessionStorage.getItem(UTM_STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) || {};
    } catch (_) {}
    let fromUrl = {};
    try {
      const sp = new URLSearchParams(window.location.search);
      UTM_KEYS.forEach((key) => {
        const val = (sp.get(key) || '').trim();
        if (val) fromUrl[key] = val;
      });
    } catch (_) {}
    const merged = Object.keys(fromUrl).length > 0 ? fromUrl : stored;
    if (Object.keys(fromUrl).length > 0) {
      try {
        if (window.sessionStorage) {
          window.sessionStorage.setItem(UTM_STORAGE_KEY, JSON.stringify(merged));
        }
      } catch (_) {}
    }
    return merged;
  }

  const activeUtmParams = readAndStoreUtmParams();

  function getActiveCampaign() {
    return activeUtmParams.utm_campaign || undefined;
  }

  function appendStoredUtmToUrl(rawUrl) {
    if (!rawUrl || !Object.keys(activeUtmParams).length) return rawUrl;
    try {
      const u = new URL(rawUrl, window.location.href);
      UTM_KEYS.forEach((key) => {
        if (activeUtmParams[key] && !u.searchParams.has(key)) {
          u.searchParams.set(key, activeUtmParams[key]);
        }
      });
      return u.toString();
    } catch (_) {
      return rawUrl;
    }
  }

  function buildHandoffUrl(baseUrl, fromValue) {
    try {
      const u = new URL(baseUrl, window.location.href);
      u.search = '';
      u.hash = '';
      const hasOriginalUtm = Boolean(activeUtmParams.utm_source || activeUtmParams.utm_campaign || activeUtmParams.utm_content);
      const originalContent = activeUtmParams.utm_content || 'direct';
      u.searchParams.set('utm_source', hasOriginalUtm ? 'x_handoff' : 'mobile_handoff');
      u.searchParams.set('utm_medium', 'social');
      if (activeUtmParams.utm_campaign) {
        u.searchParams.set('utm_campaign', activeUtmParams.utm_campaign);
      }
      u.searchParams.set('utm_content', `handoff_${originalContent}`);
      u.searchParams.set('from', fromValue);
      return u.toString();
    } catch (_) {
      return `${baseUrl}?from=${encodeURIComponent(fromValue)}`;
    }
  }

  function trackEvent(eventName, params = {}) {
    const themeVariant = document.documentElement.getAttribute('data-brand-theme') || 'web';
    const payload = Object.assign({}, params, {
      theme_variant: themeVariant,
      transport_type: 'beacon'
    });

    if (window['ga-disable-' + GA_MEASUREMENT_ID] === true || window.__exdiaGaDryRun) {
      console.debug('[GA4 dry-run]', eventName, payload);
      return;
    }

    if (window.__exdiaGaDebug) {
      payload.debug_mode = true;
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload);
    }
  }

  try {
    const entryFrom = (new URLSearchParams(window.location.search).get('from') || '').trim();
    if (entryFrom) {
      trackEvent('exdia_internal_entry', {
        from_source: entryFrom,
        page_path: window.location.pathname
      });
    }
  } catch (_) {}

  const BADGE_CLASS_MAP = {
    common: 'update-badge--all',
    fix: 'update-badge--fix',
    pro: 'update-badge--pro',
    ultra: 'update-badge--ultra'
  };

  /**
   * `code` 記法を安全に <code> 要素へ変換して挿入（生バッククォート残存防止）
   */
  function appendRichTextWithCode(parentEl, rawText) {
    if (!parentEl) return;
    const text = String(rawText || '');
    const segments = text.split(/(`[^`]+`)/g);
    segments.forEach((seg) => {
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

  function renderUpdatesFromData() {
    const updates = Array.isArray(window.EXDIA_UPDATES) ? window.EXDIA_UPDATES : [];
    if (!updates.length) return;

    const latest = updates[0];

    // 1. ヒーロー上部の現在バージョン＆最終更新日時バーを最新データで更新
    const versionBar = document.getElementById('hero-version-bar');
    if (versionBar) {
      versionBar.innerHTML = '';

      const dot = document.createElement('span');
      dot.className = 'hero-version-dot';
      dot.setAttribute('aria-hidden', 'true');

      const itemsSpan = document.createElement('span');
      itemsSpan.className = 'hero-version-items tabular';

      const desktopItem = document.createElement('span');
      desktopItem.className = 'hero-version-item';
      desktopItem.appendChild(document.createTextNode('Desktop: '));
      const desktopStrong = document.createElement('strong');
      desktopStrong.textContent = latest.desktopVersion || '';
      desktopItem.appendChild(desktopStrong);

      const sep = document.createElement('span');
      sep.className = 'hero-version-sep';
      sep.setAttribute('aria-hidden', 'true');
      sep.textContent = '/';

      const webItem = document.createElement('span');
      webItem.className = 'hero-version-item';
      webItem.appendChild(document.createTextNode('Web: '));
      const webStrong = document.createElement('strong');
      webStrong.textContent = latest.webVersion || '';
      webItem.appendChild(webStrong);

      itemsSpan.append(desktopItem, sep, webItem);

      const divider = document.createElement('span');
      divider.className = 'hero-version-divider';
      divider.setAttribute('aria-hidden', 'true');
      divider.textContent = '|';

      const timeEl = document.createElement('time');
      timeEl.className = 'hero-version-date tabular';
      timeEl.setAttribute('datetime', latest.datetimeAttr || latest.date || '');
      timeEl.textContent = `最終更新 ${latest.date || ''}`;

      const link = document.createElement('a');
      link.href = '#updates';
      link.className = 'hero-version-link';
      const linkText = document.createElement('span');
      linkText.textContent = '更新履歴を見る';
      const arrow = document.createElement('span');
      arrow.className = 'arrow-glyph';
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '→';
      link.append(linkText, arrow);

      versionBar.append(dot, itemsSpan, divider, timeEl, link);
    }

    // 2. 動作環境セクションのバージョン表記を同期
    const specVersionDesc = document.getElementById('spec-version-desc');
    if (specVersionDesc) {
      specVersionDesc.innerHTML = '';
      specVersionDesc.appendChild(document.createTextNode('無料 Web 版：'));
      const webStrong = document.createElement('strong');
      webStrong.textContent = latest.webVersion || '';
      specVersionDesc.appendChild(webStrong);
      specVersionDesc.appendChild(document.createTextNode('（公開中）／ Windows デスクトップ版（Plus / Pro / Ultra）：'));
      const deskStrong = document.createElement('strong');
      deskStrong.textContent = latest.desktopVersion || '';
      specVersionDesc.appendChild(deskStrong);
      specVersionDesc.appendChild(
        document.createTextNode(`（最終更新 ${latest.date || ''}・BOOTH 1ページ内バリエーション出品）`)
      );
    }

    // 3. #updates リストを EXDIA_UPDATES 全件で描画（初期表示は直近5件、過去ログはワンクリック展開・#v27-x-x直リンク時は自動展開）
    const updatesList = document.getElementById('updates-list');
    if (updatesList) {
      updatesList.innerHTML = '';
      const baseHref = window.location.href.split('#')[0];

      updates.forEach((entry, index) => {
        const details = document.createElement('details');
        details.className = 'update-item';
        details.setAttribute('data-update-index', String(index));
        const badgeSet = Array.from(new Set((entry.items || []).map((it) => it && it.badge).filter(Boolean)));
        details.setAttribute('data-update-badges', badgeSet.join(' '));
        if (entry.id) {
          details.id = entry.id;
        }
        if (index === 0) {
          details.open = true;
        }

        const summary = document.createElement('summary');
        summary.className = 'update-summary';

        const mainWrap = document.createElement('span');
        mainWrap.className = 'update-summary-main';
        if (index === 0) {
          const latestPill = document.createElement('span');
          latestPill.className = 'update-latest-pill';
          latestPill.textContent = '最新';
          mainWrap.appendChild(latestPill);
        }

        const versionSpan = document.createElement('span');
        versionSpan.className = 'update-version tabular';
        versionSpan.textContent = entry.title || '';
        mainWrap.appendChild(versionSpan);

        const metaWrap = document.createElement('span');
        metaWrap.className = 'update-summary-meta';

        const dateEl = document.createElement('time');
        dateEl.className = 'update-date tabular';
        dateEl.setAttribute('datetime', entry.datetimeAttr || entry.date || '');
        dateEl.textContent = entry.date || '';
        metaWrap.appendChild(dateEl);

        if (entry.id) {
          const copyBtn = document.createElement('button');
          copyBtn.type = 'button';
          copyBtn.className = 'update-copy-link';
          copyBtn.textContent = '#';
          copyBtn.setAttribute('aria-label', `${entry.title || entry.id} の直リンクURLをコピー`);
          copyBtn.title = 'このバージョンのリンクURLをコピー';
          copyBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const shareUrl = `${baseHref}#${entry.id}`;
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(shareUrl).then(() => {
                copyBtn.textContent = 'コピー済';
                copyBtn.classList.add('is-copied');
                window.setTimeout(() => {
                  copyBtn.textContent = '#';
                  copyBtn.classList.remove('is-copied');
                }, 1600);
              }).catch(() => {
                window.location.hash = entry.id;
              });
            } else {
              window.location.hash = entry.id;
            }
          });
          metaWrap.appendChild(copyBtn);
        }

        const chevron = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        chevron.setAttribute('class', 'faq-chevron');
        chevron.setAttribute('viewBox', '0 0 24 24');
        chevron.setAttribute('fill', 'none');
        chevron.setAttribute('stroke', 'currentColor');
        chevron.setAttribute('stroke-width', '2');
        chevron.setAttribute('aria-hidden', 'true');
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
        poly.setAttribute('points', '6 9 12 15 18 9');
        chevron.appendChild(poly);
        metaWrap.appendChild(chevron);

        summary.append(mainWrap, metaWrap);

        const body = document.createElement('div');
        body.className = 'update-body';

        if (entry.lead) {
          const leadP = document.createElement('p');
          leadP.className = 'update-lead';
          appendRichTextWithCode(leadP, entry.lead);
          body.appendChild(leadP);
        }

        const ul = document.createElement('ul');
        ul.className = 'update-changes';

        (entry.items || []).forEach((item) => {
          const li = document.createElement('li');
          li.className = 'update-change-row';

          const badge = document.createElement('span');
          const badgeCls = BADGE_CLASS_MAP[item.badge] || 'update-badge--all';
          badge.className = `update-badge ${badgeCls}`;
          badge.textContent = item.label || '';

          const textSpan = document.createElement('span');
          textSpan.className = 'update-change-text';
          appendRichTextWithCode(textSpan, item.text || '');

          li.append(badge, textSpan);
          ul.appendChild(li);
        });

        body.appendChild(ul);
        if (Array.isArray(entry.links) && entry.links.length > 0) {
          const linksDiv = document.createElement('div');
          linksDiv.className = 'edition-notice-links';
          entry.links.forEach((linkDef) => {
            if (!linkDef || !linkDef.href || !linkDef.label) return;
            const a = document.createElement('a');
            a.className = 'edition-notice-link';
            a.href = linkDef.href;
            a.textContent = linkDef.label;
            if (linkDef.external) {
              a.target = '_blank';
              a.rel = /^https?:\/\//i.test(linkDef.href) ? 'noopener noreferrer' : 'noopener';
            }
            linksDiv.appendChild(a);
          });
          if (linksDiv.childNodes.length > 0) {
            body.appendChild(linksDiv);
          }
        }
        details.append(summary, body);
        updatesList.appendChild(details);
      });
    }
  }

  const RECENT_UPDATES_LIMIT = 5;
  let currentUpdatesFilter = 'recent';

  function applyUpdatesFilter(mode) {
    const updatesList = document.getElementById('updates-list');
    if (!updatesList) return;
    const items = Array.from(updatesList.querySelectorAll('.update-item'));
    const total = items.length;
    if (!total) return;

    currentUpdatesFilter = mode || 'recent';
    let visibleCount = 0;

    items.forEach((el, idx) => {
      const badges = (el.getAttribute('data-update-badges') || '').split(/\s+/).filter(Boolean);
      let show = true;
      if (currentUpdatesFilter === 'recent') {
        show = idx < RECENT_UPDATES_LIMIT;
      } else if (currentUpdatesFilter === 'feature') {
        show = badges.some((b) => b === 'common' || b === 'pro' || b === 'ultra');
      } else if (currentUpdatesFilter === 'pro-ultra') {
        show = badges.some((b) => b === 'pro' || b === 'ultra');
      } else if (currentUpdatesFilter === 'fix') {
        show = badges.includes('fix');
      }
      el.hidden = !show;
      if (show) visibleCount += 1;
    });

    document.querySelectorAll('[data-updates-filter]').forEach((btn) => {
      const isActive = btn.getAttribute('data-updates-filter') === currentUpdatesFilter;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });

    const countEl = document.getElementById('updates-count');
    if (countEl) {
      countEl.textContent =
        visibleCount === total
          ? `全 ${total} 件を表示中`
          : `全 ${total} 件中 ${visibleCount} 件を表示`;
    }

    const moreWrap = document.getElementById('updates-more-wrap');
    const moreBtn = document.getElementById('updates-more-btn');
    if (moreWrap && moreBtn) {
      const remaining = Math.max(0, total - RECENT_UPDATES_LIMIT);
      if (currentUpdatesFilter === 'recent' && remaining > 0) {
        moreWrap.hidden = false;
        moreBtn.textContent = `過去の更新履歴をすべて表示（残り ${remaining} 件）`;
      } else if (currentUpdatesFilter === 'all' && total > RECENT_UPDATES_LIMIT) {
        moreWrap.hidden = false;
        moreBtn.textContent = `直近 ${RECENT_UPDATES_LIMIT} 件のみ表示に戻す`;
      } else {
        moreWrap.hidden = true;
      }
    }
  }

  renderUpdatesFromData();
  applyUpdatesFilter('recent');

  document.querySelectorAll('[data-updates-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.getAttribute('data-updates-filter') || 'recent';
      applyUpdatesFilter(mode);
      trackEvent('exdia_updates_filter', { filter_mode: mode });
    });
  });

  const updatesMoreBtn = document.getElementById('updates-more-btn');
  if (updatesMoreBtn) {
    updatesMoreBtn.addEventListener('click', () => {
      const nextMode = currentUpdatesFilter === 'recent' ? 'all' : 'recent';
      applyUpdatesFilter(nextMode);
      trackEvent('exdia_updates_filter', { filter_mode: nextMode, via: 'more_btn' });
      if (nextMode === 'recent') {
        const updatesSec = document.getElementById('updates');
        if (updatesSec) {
          updatesSec.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }
      }
    });
  }

  const revealNodes = Array.from(document.querySelectorAll('[data-reveal]'));
  let revealObserver = null;
  let revealRafId = 0;

  function revealNode(node) {
    if (!node || node.classList.contains('is-revealed')) return;
    node.classList.add('is-revealed');
    if (revealObserver) {
      revealObserver.unobserve(node);
    }
    const delayMs = Number(node.getAttribute('data-reveal-delay') || 0);
    window.setTimeout(() => {
      node.classList.add('reveal-settled');
    }, delayMs + 560);
  }

  function revealVisibleElements() {
    revealRafId = 0;
    const viewportThreshold = window.innerHeight + 48;
    revealNodes.forEach((node) => {
      if (node.classList.contains('is-revealed')) return;
      const rect = node.getBoundingClientRect();
      if (rect.top < viewportThreshold) {
        revealNode(node);
      }
    });
  }

  function scheduleRevealCheck() {
    if (!revealRafId) {
      revealRafId = window.requestAnimationFrame(revealVisibleElements);
    }
  }

  function revealSectionImmediately(sectionEl) {
    if (!sectionEl) return;
    if (sectionEl.hasAttribute('data-reveal')) {
      revealNode(sectionEl);
    }
    sectionEl.querySelectorAll('[data-reveal]').forEach(revealNode);
    let ancestor = sectionEl.parentElement;
    while (ancestor) {
      if (ancestor.hasAttribute('data-reveal')) {
        revealNode(ancestor);
      }
      ancestor = ancestor.parentElement;
    }
  }

  function focusHashUpdateTarget(hashStr, shouldScroll) {
    const id = (hashStr || '').replace(/^#/, '');
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;

    revealSectionImmediately(target);

    if (target.classList.contains('update-item')) {
      if (target.hidden) {
        applyUpdatesFilter('all');
      }
      document.querySelectorAll('.update-item.is-anchor-target').forEach((el) => {
        el.classList.remove('is-anchor-target');
      });
      target.open = true;
      target.classList.add('is-anchor-target');
    }

    if (shouldScroll) {
      window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      });
    }
  }

  function startScrollReveals() {
    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
      revealNodes.forEach((node) => {
        const delay = node.getAttribute('data-reveal-delay');
        if (delay) {
          node.style.setProperty('--reveal-delay', `${delay}ms`);
        }
      });

      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
              revealNode(entry.target);
            }
          });
        },
        { threshold: 0, rootMargin: '0px 0px -12px 0px' }
      );

      revealNodes.forEach((node) => {
        revealObserver.observe(node);
      });

      window.requestAnimationFrame(revealVisibleElements);
      window.addEventListener('scroll', scheduleRevealCheck, { passive: true });
      window.addEventListener('resize', scheduleRevealCheck, { passive: true });
      window.addEventListener('hashchange', () => {
        focusHashUpdateTarget(window.location.hash, false);
        revealVisibleElements();
        window.setTimeout(revealVisibleElements, 400);
      });

      if (window.location.hash) {
        focusHashUpdateTarget(window.location.hash, true);
      }

      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', () => {
          const href = anchor.getAttribute('href') || '';
          if (href.length > 1) {
            focusHashUpdateTarget(href, false);
          }
          window.setTimeout(revealVisibleElements, 350);
          window.setTimeout(revealVisibleElements, 750);
        });
      });
    } else {
      revealNodes.forEach((node) => {
        node.classList.add('is-revealed', 'reveal-settled');
      });
      if (window.location.hash) {
        focusHashUpdateTarget(window.location.hash, true);
      }
      window.addEventListener('hashchange', () => {
        focusHashUpdateTarget(window.location.hash, false);
      });
    }
  }

  startScrollReveals();

  // -------------------------------------------------------------------------
  // 0. オープニング：ExDia ロゴ描画コントローラー
  // -------------------------------------------------------------------------
  const introOverlay = document.getElementById('intro-overlay');
  const introSkipBtn = document.getElementById('intro-skip');
  let introCurtainTimer = 0;
  let introDoneTimer = 0;
  let introFinished = false;
  const introStartTime = typeof performance !== 'undefined' ? performance.now() : Date.now();

  function trackIntroSkip() {
    if (introFinished) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    trackEvent('exdia_intro_skip', {
      elapsed_ms: Math.max(0, Math.round(now - introStartTime))
    });
  }

  function finishIntroImmediately() {
    if (introFinished) return;
    introFinished = true;
    window.clearTimeout(introCurtainTimer);
    window.clearTimeout(introDoneTimer);
    document.documentElement.classList.remove('intro-active');
    document.documentElement.classList.add('hero-ready');
    if (introOverlay) {
      introOverlay.classList.remove('is-curtain-up');
      introOverlay.hidden = true;
    }
    revealVisibleElements();
  }

  const shouldSkipIntro =
    Boolean(window.__exdiaSkipIntro) ||
    prefersReducedMotion ||
    !introOverlay ||
    Boolean(window.matchMedia && window.matchMedia('(max-width: 768px)').matches);

  if (shouldSkipIntro) {
    finishIntroImmediately();
  } else {
    introCurtainTimer = window.setTimeout(() => {
      if (introFinished) return;
      introOverlay.classList.add('is-curtain-up');
      document.documentElement.classList.add('hero-ready');
      revealVisibleElements();
      introDoneTimer = window.setTimeout(finishIntroImmediately, 280);
    }, 880);

    if (introSkipBtn) {
      introSkipBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        trackIntroSkip();
        finishIntroImmediately();
      });
    }

    introOverlay.addEventListener('click', () => {
      trackIntroSkip();
      finishIntroImmediately();
    });
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !introFinished) {
        trackIntroSkip();
        finishIntroImmediately();
      }
    });
  }

  // -------------------------------------------------------------------------
  // 1. BOOTH URL 一括適用 ＆ 外部導線クリック計測
  // -------------------------------------------------------------------------
  document.querySelectorAll('[data-booth-url]').forEach((el) => {
    const tier = el.getAttribute('data-booth-url') || 'default';
    const url =
      typeof EXDIA_CONFIG.boothUrl === 'string'
        ? EXDIA_CONFIG.boothUrl
        : EXDIA_CONFIG.boothUrl[tier] || EXDIA_CONFIG.boothUrl.default;
    if (url) {
      el.setAttribute('href', url);
    }
    el.addEventListener('click', () => {
      const placementBase = el.getAttribute('data-ga-placement') || 'unknown';
      const placement =
        tier !== 'default' && (placementBase === 'edition_card' || placementBase === 'compare_tfoot')
          ? `${placementBase}_${tier}`
          : placementBase;
      const destination = tier === 'default' ? 'booth' : `booth_${tier}`;
      const itemId = el.getAttribute('data-booth-item-id') || BOOTH_MAIN_ITEM_ID;
      const campaign = getActiveCampaign();
      const boothPayload = {
        edition: tier,
        placement: placementBase,
        item_id: itemId
      };
      const ctaPayload = {
        source_app: 'exdia_lp',
        placement,
        destination,
        item_id: itemId,
        link_url: el.href || url || ''
      };
      if (campaign) {
        boothPayload.campaign = campaign;
        ctaPayload.campaign = campaign;
      }
      trackEvent('exdia_booth_click', boothPayload);
      trackEvent('exdia_cta_click', ctaPayload);
    });
  });

  document.querySelectorAll('a[href^="https://exdia.sekitan.net"]').forEach((el) => {
    const propagatedHref = appendStoredUtmToUrl(el.getAttribute('href') || '');
    if (propagatedHref) {
      el.setAttribute('href', propagatedHref);
    }
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'unknown';
      const campaign = getActiveCampaign();
      const webPayload = { placement };
      const ctaPayload = {
        source_app: 'exdia_lp',
        placement,
        destination: 'exdia_web',
        link_url: el.href || ''
      };
      if (campaign) {
        webPayload.campaign = campaign;
        ctaPayload.campaign = campaign;
      }
      trackEvent('exdia_web_click', webPayload);
      trackEvent('exdia_cta_click', ctaPayload);
    });
  });

  document.querySelectorAll('a[href^="addons/"], a[href^="./addons/"], a[href^="https://sekitan.net/exdia/addons/"]').forEach((el) => {
    const propagatedHref = appendStoredUtmToUrl(el.getAttribute('href') || '');
    if (propagatedHref) {
      el.setAttribute('href', propagatedHref);
    }
  });

  document.querySelectorAll('[data-ga-outbound]').forEach((el) => {
    el.addEventListener('click', () => {
      const destination = el.getAttribute('data-ga-outbound') || 'unknown';
      const placementBase = el.getAttribute('data-ga-placement') || 'unknown';
      trackEvent('exdia_outbound_click', {
        destination,
        placement: placementBase
      });
      if (destination === 'tsunagu') {
        trackEvent('exdia_cta_click', {
          source_app: 'exdia_lp',
          placement: `${placementBase}_tsunagu`,
          destination: 'tsunagu',
          link_url: el.href || ''
        });
      }
    });
  });

  document.querySelectorAll('[data-ga-cta]').forEach((el) => {
    el.addEventListener('click', () => {
      trackEvent('exdia_cta_click', {
        source_app: 'exdia_lp',
        placement: el.getAttribute('data-ga-placement') || 'unknown',
        destination: el.getAttribute('data-ga-cta') || 'unknown',
        link_url: el.href || el.getAttribute('href') || ''
      });
    });
  });

  // -------------------------------------------------------------------------
  // 2. トップ極細スクロール進捗バー (requestAnimationFrame)
  // -------------------------------------------------------------------------
  const railFill = document.getElementById('scroll-rail-fill');
  let railRafId = 0;

  function updateScrollRail() {
    railRafId = 0;
    if (!railFill) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    railFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  function scheduleScrollRail() {
    if (!railRafId) {
      railRafId = window.requestAnimationFrame(updateScrollRail);
    }
  }

  window.addEventListener('scroll', scheduleScrollRail, { passive: true });
  window.addEventListener('resize', scheduleScrollRail, { passive: true });
  updateScrollRail();

  // -------------------------------------------------------------------------
  // 4. スライディング・インジケーター共通ヘルパー
  // -------------------------------------------------------------------------
  function moveIndicator(indicator, target) {
    if (!indicator || !target) return;
    const width = target.offsetWidth;
    if (width <= 0) return;
    indicator.style.width = `${width}px`;
    indicator.style.transform = `translateX(${target.offsetLeft}px)`;
    indicator.style.opacity = '1';
  }

  // -------------------------------------------------------------------------
  // 5. スクリーンショット拡大ライトボックス
  // -------------------------------------------------------------------------
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');
  let lastFocusedEl = null;

  function openLightbox(src, alt, caption) {
    if (!lightbox || !lightboxImg) return;
    lastFocusedEl = document.activeElement;
    lightboxImg.src = src;
    lightboxImg.alt = alt || '';
    if (lightboxCaption) {
      lightboxCaption.textContent = caption || alt || '';
    }
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lightboxClose) {
      lightboxClose.focus();
    }
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lightboxImg) {
      lightboxImg.src = '';
    }
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeLightbox();
      }
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
    }
  });

  function enableImageZoom(img, captionText, mediaKey) {
    if (!img) return;
    img.classList.add('is-zoomable');
    img.addEventListener('click', () => {
      if (img.naturalWidth > 0) {
        if (mediaKey) {
          trackEvent('exdia_viewer_tab', {
            media_key: mediaKey,
            action: 'lightbox_open'
          });
        }
        openLightbox(img.src, img.alt, captionText);
      }
    });
  }

  // -------------------------------------------------------------------------
  // 6. ショーケース画像の読み込みフォールバック & ライトボックス連携
  // -------------------------------------------------------------------------
  function attachImageFallback(img, onFail) {
    if (!img) return;
    img.addEventListener('error', onFail, { once: true });
    if (img.complete && img.naturalWidth === 0) {
      onFail();
    }
  }

  document.querySelectorAll('[data-showcase-media]').forEach((wrap) => {
    const img = wrap.querySelector('img');
    const fallback = wrap.querySelector('.showcase-placeholder');
    if (!img || !fallback) return;

    const targetSrc = img.getAttribute('data-src') || img.getAttribute('src');
    if (!EXDIA_CONFIG.useScreenshots || !targetSrc) {
      img.hidden = true;
      fallback.hidden = false;
      return;
    }

    const titleEl = wrap.closest('.showcase-block')?.querySelector('.showcase-title');
    img.src = targetSrc;
    attachImageFallback(img, () => {
      img.hidden = true;
      fallback.hidden = false;
    });
    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) {
        img.hidden = false;
        fallback.hidden = true;
        enableImageZoom(img, titleEl ? titleEl.textContent.trim() : img.alt, 'showcase');
      }
    });
  });

  // -------------------------------------------------------------------------
  // 7. ヒーロー 実機画面＆PV 切替タブビューア（clip-path ワイプ）+ ブリッジ
  // -------------------------------------------------------------------------
  const viewerTabs = Array.from(document.querySelectorAll('.viewer-tab'));
  const viewerTabIndicator = document.getElementById('viewer-tab-indicator');
  const viewerStage = document.getElementById('viewer-stage');
  const viewerCaption = document.getElementById('viewer-caption');
  const viewerBridgeLink = document.getElementById('viewer-bridge-link');
  const viewerBridgeText = document.getElementById('viewer-bridge-text');

  function createViewerPlaceholder(title) {
    const box = document.createElement('div');
    box.className = 'viewer-placeholder';
    const p = document.createElement('p');
    p.className = 'viewer-placeholder-title';
    p.textContent = title;
    box.appendChild(p);
    return box;
  }

  let currentViewerMediaKey = 'diagram';

  function renderViewerPanel(key) {
    const item = EXDIA_CONFIG.media[key];
    if (!item || !viewerStage) return;
    currentViewerMediaKey = key;

    viewerStage.innerHTML = '';
    const inner = document.createElement('div');
    inner.className = 'viewer-stage-inner';
    viewerStage.appendChild(inner);

    if (viewerCaption) {
      viewerCaption.textContent = item.caption;
    }
    if (viewerBridgeLink && viewerBridgeText) {
      viewerBridgeLink.setAttribute('data-target-edition', item.bridgeEdition || 'web');
      viewerBridgeText.textContent = item.bridgeLabel || '価格を見る';
    }

    if (key === 'pv') {
      const videoUrl = EXDIA_CONFIG.pvVideoUrl.trim();
      if (videoUrl) {
        if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(videoUrl)) {
          const video = document.createElement('video');
          video.className = 'viewer-media';
          video.src = videoUrl;
          video.controls = true;
          video.preload = 'metadata';
          inner.appendChild(video);
        } else {
          const iframe = document.createElement('iframe');
          iframe.className = 'viewer-video-frame';
          iframe.src = videoUrl;
          iframe.title = item.title;
          iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
          iframe.allowFullscreen = true;
          inner.appendChild(iframe);
        }
        return;
      }
      inner.appendChild(createViewerPlaceholder(item.title));
      return;
    }

    if (!EXDIA_CONFIG.useScreenshots || !item.src) {
      inner.appendChild(createViewerPlaceholder(item.title));
      return;
    }

    const img = document.createElement('img');
    img.className = 'viewer-media';
    img.src = item.src;
    img.alt = item.alt;

    const fallback = createViewerPlaceholder(item.title);
    fallback.hidden = true;

    attachImageFallback(img, () => {
      img.hidden = true;
      fallback.hidden = false;
    });
    img.addEventListener('load', () => {
      if (img.naturalWidth > 0) {
        enableImageZoom(img, item.title, key);
      }
    });

    inner.appendChild(img);
    inner.appendChild(fallback);
  }

  function syncViewerTabIndicator() {
    const activeTab = viewerTabs.find((t) => t.getAttribute('aria-selected') === 'true') || viewerTabs[0];
    if (activeTab) {
      moveIndicator(viewerTabIndicator, activeTab);
    }
  }

  if (viewerTabs.length) {
    viewerTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => {
        const mediaKey = tab.getAttribute('data-media-key') || 'diagram';
        viewerTabs.forEach((t) => {
          t.setAttribute('aria-selected', String(t === tab));
          t.tabIndex = t === tab ? 0 : -1;
        });
        moveIndicator(viewerTabIndicator, tab);
        renderViewerPanel(mediaKey);
        trackEvent('exdia_viewer_tab', {
          media_key: mediaKey,
          action: 'tab_switch'
        });
      });

      tab.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const next = viewerTabs[(index + dir + viewerTabs.length) % viewerTabs.length];
        next.focus();
        next.click();
      });
    });

    renderViewerPanel(viewerTabs[0].getAttribute('data-media-key'));
    syncViewerTabIndicator();
  }

  let bridgePulseTimer = 0;
  if (viewerBridgeLink) {
    viewerBridgeLink.addEventListener('click', (e) => {
      trackEvent('exdia_viewer_tab', {
        media_key: currentViewerMediaKey || 'diagram',
        action: 'bridge_click'
      });
      const targetEdition = viewerBridgeLink.getAttribute('data-target-edition');
      const targetCard = targetEdition
        ? document.querySelector(`.edition-card[data-edition="${targetEdition}"]`)
        : null;
      const editionsSection = document.getElementById('editions');
      if (!targetCard && !editionsSection) return;

      e.preventDefault();
      revealSectionImmediately(editionsSection);
      const scrollTarget = window.innerWidth < 768 && targetCard ? targetCard : editionsSection || targetCard;
      scrollTarget.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
      window.setTimeout(revealVisibleElements, 400);

      if (targetCard) {
        window.clearTimeout(bridgePulseTimer);
        document.querySelectorAll('.edition-card.is-bridge-pulse').forEach((c) => {
          c.classList.remove('is-bridge-pulse');
        });
        targetCard.classList.add('is-bridge-pulse');
        bridgePulseTimer = window.setTimeout(() => {
          targetCard.classList.remove('is-bridge-pulse');
        }, 1200);
      }
    });
  }

  // -------------------------------------------------------------------------
  // 8. やりたいことから選ぶ ワンクリック絞り込みバー (#editions)
  // -------------------------------------------------------------------------
  const intentChips = Array.from(document.querySelectorAll('.intent-chip'));
  const editionCards = Array.from(document.querySelectorAll('.edition-card[data-edition]'));
  const intentGuide = document.getElementById('intent-guide');

  const INTENT_MAP = {
    all: {
      editions: ['web', 'plus', 'pro', 'ultra'],
      minEdition: 'all',
      guide: ''
    },
    plus: {
      editions: ['plus', 'pro', 'ultra'],
      minEdition: 'plus',
      guide: '完全オフライン軽快動作・Atomic Write安全保存・駅掲示時刻表（縦型ポスター＆全駅一括SVG）は「ExDia Plus（¥1,280）」から利用できます（Ultra不要）。'
    },
    'pro-print': {
      editions: ['pro', 'ultra'],
      minEdition: 'pro',
      guide: '業務用駅時刻表・クレジット非表示/任意文字印字・全ダイヤ/全運用一括SVG・20世代自動バックアップは「ExDia Pro（¥5,980）」から利用できます。'
    },
    'pro-fleet': {
      editions: ['pro', 'ultra'],
      minEdition: 'pro',
      guide: '車両編成マスタ＆基地別両数収支・業務用駅時刻表・20世代自動バックアップは「ExDia Pro（¥5,980）」から利用できます。'
    },
    'ultra-tid': {
      editions: ['ultra'],
      minEdition: 'ultra',
      guide: 'この用途には最上位の「ExDia Ultra（¥9,980）」が対応しています。'
    },
    'ultra-ops': {
      editions: ['ultra'],
      minEdition: 'ultra',
      guide: 'この用途には最上位の「ExDia Ultra（¥9,980）」が対応しています。'
    }
  };

  function applyIntentFilter(intentKey) {
    revealSectionImmediately(document.getElementById('editions'));
    const spec = INTENT_MAP[intentKey] || INTENT_MAP.all;
    const isAll = intentKey === 'all';

    intentChips.forEach((chip) => {
      chip.setAttribute('aria-pressed', String(chip.getAttribute('data-intent') === intentKey));
    });

    editionCards.forEach((card) => {
      const ed = card.getAttribute('data-edition');
      const matches = spec.editions.includes(ed);
      card.classList.toggle('is-intent-match', !isAll && matches);
      card.classList.toggle('is-intent-dim', !isAll && !matches);
    });

    if (intentGuide) {
      if (!spec.guide) {
        intentGuide.textContent = '';
        intentGuide.hidden = true;
      } else {
        intentGuide.hidden = false;
        intentGuide.textContent = spec.guide;
        intentGuide.classList.remove('is-animated');
        void intentGuide.offsetWidth;
        intentGuide.classList.add('is-animated');
      }
    }
  }

  intentChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const intentKey = chip.getAttribute('data-intent') || 'all';
      const spec = INTENT_MAP[intentKey] || INTENT_MAP.all;
      applyIntentFilter(intentKey);
      trackEvent('exdia_intent_filter', {
        intent_key: intentKey,
        min_edition: spec.minEdition
      });
    });
  });

  // -------------------------------------------------------------------------
  // 9. 個別カスタマイズ相談フォーム導線 (EXDIA_CONFIG.customFormUrl + モーダル)
  // -------------------------------------------------------------------------
  const customFormTrigger = document.getElementById('custom-form-trigger');
  const customModal = document.getElementById('custom-modal');
  const customModalClose = document.getElementById('custom-modal-close');
  const customConsultForm = document.getElementById('custom-consult-form');
  const customCopyBtn = document.getElementById('custom-copy-btn');
  const customModalStatus = document.getElementById('custom-modal-status');
  let lastCustomFocus = null;

  if (customFormTrigger) {
    const formUrl = EXDIA_CONFIG.customFormUrl.trim();
    if (formUrl) {
      customFormTrigger.setAttribute('href', formUrl);
      customFormTrigger.setAttribute('target', '_blank');
      customFormTrigger.setAttribute('rel', 'noopener noreferrer');
      customFormTrigger.addEventListener('click', () => {
        trackEvent('exdia_custom_form_click', {
          placement: 'custom_section',
          destination: 'google_form'
        });
        trackEvent('exdia_cta_click', {
          source_app: 'exdia_lp',
          placement: 'custom_section_enterprise',
          destination: 'enterprise_form',
          link_url: customFormTrigger.href || formUrl
        });
      });
    } else {
      customFormTrigger.addEventListener('click', (e) => {
        e.preventDefault();
        trackEvent('exdia_custom_form_click', {
          placement: 'custom_section',
          destination: 'modal'
        });
        if (!customModal) return;
        lastCustomFocus = document.activeElement;
        customModal.hidden = false;
        document.body.style.overflow = 'hidden';
        const firstInput = document.getElementById('custom-field-type');
        if (firstInput) firstInput.focus();
      });
    }
  }

  function closeCustomModal() {
    if (!customModal || customModal.hidden) return;
    customModal.hidden = true;
    document.body.style.overflow = '';
    if (customModalStatus) customModalStatus.textContent = '';
    if (lastCustomFocus && typeof lastCustomFocus.focus === 'function') {
      lastCustomFocus.focus();
    }
  }

  if (customModalClose) {
    customModalClose.addEventListener('click', closeCustomModal);
  }
  if (customModal) {
    customModal.addEventListener('click', (e) => {
      if (e.target === customModal) closeCustomModal();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCustomModal();
  });

  function buildConsultMessage() {
    const type = document.getElementById('custom-field-type')?.value || '';
    const edition = document.getElementById('custom-field-edition')?.value || '';
    const detail = document.getElementById('custom-field-detail')?.value.trim() || '（未記入）';
    return {
      subject: `ExDia 個別カスタマイズのご相談（${type}）`,
      body: `【相談種別】${type}\n【対象エディション】${edition}\n【ご希望内容】\n${detail}\n`
    };
  }

  if (customConsultForm) {
    customConsultForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msg = buildConsultMessage();
      const mailUrl = `mailto:sekitan.info@gmail.com?subject=${encodeURIComponent(msg.subject)}&body=${encodeURIComponent(msg.body)}`;
      window.location.href = mailUrl;
      if (customModalStatus) {
        customModalStatus.textContent = 'メールアプリを起動しました。起動しない場合は「相談内容をコピー」をご利用ください。';
      }
    });
  }

  if (customCopyBtn) {
    customCopyBtn.addEventListener('click', () => {
      const msg = buildConsultMessage();
      const text = `${msg.subject}\n\n${msg.body}`;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          if (customModalStatus) customModalStatus.textContent = '相談内容をクリップボードへコピーしました。';
        }).catch(() => {
          if (customModalStatus) customModalStatus.textContent = 'コピーに失敗しました。メール下書きをお試しください。';
        });
      }
    });
  }

  // -------------------------------------------------------------------------
  // 10. 詳細機能比較表（スライドトグル・差分のみ切替・基本折りたたみ・スマホ2版比較）
  // -------------------------------------------------------------------------
  const compareTable = document.getElementById('compare-table');
  const filterAllBtn = document.getElementById('filter-all-btn');
  const filterDiffBtn = document.getElementById('filter-diff-btn');
  const compareToggleIndicator = document.getElementById('compare-toggle-indicator');
  const basicGroupBtn = document.getElementById('basic-group-toggle');
  const mobileLeftSelect = document.getElementById('mobile-compare-left');
  const mobileRightSelect = document.getElementById('mobile-compare-right');
  const mobileCompareBody = document.getElementById('mobile-compare-body');
  const mobileThLeft = document.getElementById('mobile-th-left');
  const mobileThRight = document.getElementById('mobile-th-right');

  let showDiffOnly = false;
  let basicExpanded = false;

  const EDITION_META = {
    web: { colIndex: 1, label: 'ExDia Web（無料）' },
    plus: { colIndex: 2, label: 'Plus（¥1,280）' },
    pro: { colIndex: 3, label: 'Pro（¥5,980）' },
    ultra: { colIndex: 4, label: 'Ultra（¥9,980）' }
  };

  function syncCompareToggleIndicator() {
    const activeBtn = showDiffOnly ? filterDiffBtn : filterAllBtn;
    if (activeBtn) {
      moveIndicator(compareToggleIndicator, activeBtn);
    }
  }

  function isRowDifferent(row) {
    const cells = Array.from(row.querySelectorAll('td')).slice(1, 5);
    const values = cells.map((c) => c.textContent.trim());
    return new Set(values).size > 1;
  }

  function applyComparisonFilter() {
    if (!compareTable) return;

    const groupRows = Array.from(compareTable.querySelectorAll('tbody tr.compare-group-row'));
    const featureRows = Array.from(compareTable.querySelectorAll('tbody tr.compare-row'));

    featureRows.forEach((row) => {
      const isBasic = row.getAttribute('data-group') === 'basic';
      const diffOk = !showDiffOnly || isRowDifferent(row);
      const collapseOk = !isBasic || basicExpanded;

      row.classList.toggle('is-hidden-diff', !diffOk);
      row.classList.toggle('is-collapsed-group', !collapseOk);
    });

    groupRows.forEach((groupRow) => {
      const groupId = groupRow.getAttribute('data-group-id');
      if (groupId === 'basic') {
        groupRow.hidden = showDiffOnly;
        return;
      }
      const matching = featureRows.filter((r) => r.getAttribute('data-group') === groupId);
      const hasVisible = matching.some(
        (r) => !r.classList.contains('is-hidden-diff') && !r.classList.contains('is-collapsed-group')
      );
      groupRow.hidden = !hasVisible;
    });

    if (basicGroupBtn) {
      basicGroupBtn.setAttribute('aria-expanded', String(basicExpanded));
      const stateEl = basicGroupBtn.querySelector('.compare-group-state');
      if (stateEl) {
        stateEl.textContent = basicExpanded ? '（クリックで閉じる）' : '（クリックで展開）';
      }
    }

    syncCompareToggleIndicator();
    renderMobileComparison();
  }

  function renderMobileComparison() {
    if (!compareTable || !mobileCompareBody || !mobileLeftSelect || !mobileRightSelect) return;

    const leftKey = mobileLeftSelect.value;
    const rightKey = mobileRightSelect.value;
    const leftMeta = EDITION_META[leftKey];
    const rightMeta = EDITION_META[rightKey];
    if (!leftMeta || !rightMeta) return;

    if (mobileThLeft) mobileThLeft.textContent = leftMeta.label;
    if (mobileThRight) mobileThRight.textContent = rightMeta.label;

    mobileCompareBody.innerHTML = '';

    const rows = Array.from(compareTable.querySelectorAll('tbody tr'));
    rows.forEach((tr) => {
      if (tr.classList.contains('compare-group-row')) {
        if (tr.hidden) return;
        const groupId = tr.getAttribute('data-group-id');
        const groupTr = document.createElement('tr');
        groupTr.className = 'compare-group-row';
        const td = document.createElement('td');
        td.colSpan = 3;

        if (groupId === 'basic') {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'compare-group-toggle-btn';
          btn.setAttribute('aria-expanded', String(basicExpanded));
          btn.textContent = basicExpanded
            ? '⑤ 基本ダイヤ編集機能（クリックで閉じる）'
            : '⑤ 基本ダイヤ編集機能（クリックで展開）';
          btn.addEventListener('click', () => {
            basicExpanded = !basicExpanded;
            applyComparisonFilter();
            if (basicExpanded) {
              trackEvent('exdia_compare_action', { action: 'basic_expand' });
            }
          });
          td.appendChild(btn);
        } else {
          td.textContent = tr.textContent.trim();
        }
        groupTr.appendChild(td);
        mobileCompareBody.appendChild(groupTr);
        return;
      }

      if (tr.classList.contains('is-collapsed-group')) return;

      const cells = Array.from(tr.querySelectorAll('td'));
      const leftCell = cells[leftMeta.colIndex];
      const rightCell = cells[rightMeta.colIndex];
      if (!leftCell || !rightCell) return;

      if (showDiffOnly && leftCell.textContent.trim() === rightCell.textContent.trim()) {
        return;
      }

      const rowEl = document.createElement('tr');
      const labelTd = document.createElement('td');
      labelTd.innerHTML = cells[0].innerHTML;

      const leftTd = document.createElement('td');
      leftTd.innerHTML = leftCell.innerHTML;

      const rightTd = document.createElement('td');
      rightTd.innerHTML = rightCell.innerHTML;

      rowEl.appendChild(labelTd);
      rowEl.appendChild(leftTd);
      rowEl.appendChild(rightTd);
      mobileCompareBody.appendChild(rowEl);
    });
  }

  if (filterAllBtn && filterDiffBtn) {
    filterAllBtn.addEventListener('click', () => {
      showDiffOnly = false;
      filterAllBtn.setAttribute('aria-pressed', 'true');
      filterDiffBtn.setAttribute('aria-pressed', 'false');
      applyComparisonFilter();
      trackEvent('exdia_compare_action', { action: 'filter_all' });
    });

    filterDiffBtn.addEventListener('click', () => {
      showDiffOnly = true;
      filterAllBtn.setAttribute('aria-pressed', 'false');
      filterDiffBtn.setAttribute('aria-pressed', 'true');
      applyComparisonFilter();
      trackEvent('exdia_compare_action', { action: 'filter_diff' });
    });
  }

  if (basicGroupBtn) {
    basicGroupBtn.addEventListener('click', () => {
      basicExpanded = !basicExpanded;
      applyComparisonFilter();
      if (basicExpanded) {
        trackEvent('exdia_compare_action', { action: 'basic_expand' });
      }
    });
  }

  if (mobileLeftSelect && mobileRightSelect) {
    const handleMobilePairChange = () => {
      renderMobileComparison();
      trackEvent('exdia_compare_action', {
        action: 'mobile_pair_change',
        value: `${mobileLeftSelect.value}_vs_${mobileRightSelect.value}`
      });
    };
    mobileLeftSelect.addEventListener('change', handleMobilePairChange);
    mobileRightSelect.addEventListener('change', handleMobilePairChange);
  }

  applyComparisonFilter();

  // -------------------------------------------------------------------------
  // 11. FAQ ＆ 更新履歴アコーディオンの滑らかな開閉（Web Animations API）＆ 計測
  // -------------------------------------------------------------------------
  function bindSmoothDetailsAccordion(itemSelector, summarySelector, bodySelector, ignoreTargetSelector) {
    if (prefersReducedMotion) return;
    document.querySelectorAll(itemSelector).forEach((details) => {
      const summary = details.querySelector(summarySelector);
      const body = details.querySelector(bodySelector);
      if (!summary || !body) return;

      let anim = null;
      let isClosing = false;
      let isExpanding = false;

      summary.addEventListener('click', (e) => {
        if (ignoreTargetSelector && e.target.closest(ignoreTargetSelector)) {
          return;
        }
        e.preventDefault();
        details.style.overflow = 'hidden';

        if (isClosing || !details.open) {
          isExpanding = true;
          isClosing = false;
          const startHeight = `${details.offsetHeight}px`;
          details.open = true;
          window.requestAnimationFrame(() => {
            const endHeight = `${summary.offsetHeight + body.offsetHeight}px`;
            if (anim) anim.cancel();
            anim = details.animate(
              { height: [startHeight, endHeight] },
              { duration: 300, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
            );
            anim.onfinish = () => {
              details.style.height = '';
              details.style.overflow = '';
              anim = null;
              isExpanding = false;
            };
            anim.oncancel = () => {
              isExpanding = false;
            };
          });
        } else if (isExpanding || details.open) {
          isClosing = true;
          isExpanding = false;
          const startHeight = `${details.offsetHeight}px`;
          const endHeight = `${summary.offsetHeight}px`;
          if (anim) anim.cancel();
          anim = details.animate(
            { height: [startHeight, endHeight] },
            { duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
          );
          anim.onfinish = () => {
            details.open = false;
            details.style.height = '';
            details.style.overflow = '';
            anim = null;
            isClosing = false;
          };
          anim.oncancel = () => {
            isClosing = false;
          };
        }
      });
    });
  }

  document.querySelectorAll('.faq-item').forEach((details) => {
    details.addEventListener('toggle', () => {
      if (details.open) {
        trackEvent('exdia_faq_open', {
          faq_id: details.getAttribute('data-faq-id') || 'unknown'
        });
      }
    });
  });

  bindSmoothDetailsAccordion('.faq-item', '.faq-summary', '.faq-answer', null);
  bindSmoothDetailsAccordion('.update-item', '.update-summary', '.update-body', '.update-copy-link');

  // -------------------------------------------------------------------------
  // 12. 固定ヘッダーナビ スライディング・アンダーライン同期
  // -------------------------------------------------------------------------
  const headerNavIndicator = document.getElementById('header-nav-indicator');
  const navLinks = Array.from(document.querySelectorAll('.header-nav-link'));
  const navTargets = navLinks
    .map((link) => {
      const id = (link.getAttribute('href') || '').replace(/^#/, '');
      const el = id ? document.getElementById(id) : null;
      return el ? { link, el } : null;
    })
    .filter(Boolean);

  function syncActiveNav() {
    if (!navTargets.length) return;
    const threshold = window.scrollY + 130;
    let active = navTargets[0];
    for (const item of navTargets) {
      if (item.el.offsetTop <= threshold) {
        active = item;
      }
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      active = navTargets[navTargets.length - 1];
    }
    navLinks.forEach((l) => l.classList.remove('is-active'));
    active.link.classList.add('is-active');
    moveIndicator(headerNavIndicator, active.link);
  }

  function syncAllIndicators() {
    syncActiveNav();
    syncViewerTabIndicator();
    syncCompareToggleIndicator();
  }

  window.addEventListener('scroll', syncActiveNav, { passive: true });
  window.addEventListener('resize', syncAllIndicators, { passive: true });
  window.addEventListener('load', syncAllIndicators);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncAllIndicators);
  }
  // -------------------------------------------------------------------------
  // 13. 主要セクション読了計測 (exdia_section_view / 1ページ1回)
  // -------------------------------------------------------------------------
  const SECTION_VIEW_IDS = ['features', 'editions', 'custom', 'compare', 'guides', 'requirements', 'updates', 'closing'];
  const viewedSections = new Set();

  if ('IntersectionObserver' in window) {
    const sectionViewObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          if (!id || viewedSections.has(id)) return;
          viewedSections.add(id);
          sectionViewObserver.unobserve(entry.target);
          trackEvent('exdia_section_view', { section_id: id });
        });
      },
      { threshold: 0.25 }
    );

    SECTION_VIEW_IDS.forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        sectionViewObserver.observe(el);
      }
    });
  }

  // -------------------------------------------------------------------------
  // 14. モバイル PC引き継ぎ導線 (URLコピー / 共有 / スティッキーバー)
  // -------------------------------------------------------------------------
  const HANDOFF_BASE_URL = 'https://sekitan.net/exdia/';
  const HANDOFF_HERO_COPY_URL = buildHandoffUrl(HANDOFF_BASE_URL, 'mobile_handoff_copy');
  const HANDOFF_HERO_SHARE_URL = buildHandoffUrl(HANDOFF_BASE_URL, 'mobile_handoff_share');
  const HANDOFF_STICKY_COPY_URL = buildHandoffUrl(HANDOFF_BASE_URL, 'mobile_handoff_sticky');
  const handoffToastEl = document.getElementById('handoff-toast');
  const handoffToastTextEl = document.getElementById('handoff-toast-text');
  let handoffToastTimer = 0;

  function showHandoffToast(message) {
    if (!handoffToastEl) return;
    if (handoffToastTextEl && message) {
      handoffToastTextEl.textContent = message;
    }
    window.clearTimeout(handoffToastTimer);
    handoffToastEl.hidden = false;
    window.requestAnimationFrame(() => {
      handoffToastEl.classList.add('is-visible');
    });
    handoffToastTimer = window.setTimeout(() => {
      handoffToastEl.classList.remove('is-visible');
      window.setTimeout(() => {
        if (!handoffToastEl.classList.contains('is-visible')) {
          handoffToastEl.hidden = true;
        }
      }, 220);
    }, 2400);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopyText(text));
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    try {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      textarea.setSelectionRange(0, text.length);
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return Boolean(copied);
    } catch (_) {
      return false;
    }
  }

  function handleHandoffCopyResult(ok, url, buttonEl, labelSelector, defaultLabel) {
    if (ok) {
      flashCopiedFeedback(buttonEl, labelSelector, defaultLabel);
      showHandoffToast('PCで開く用のURLをコピーしました');
      return;
    }
    showHandoffToast('長押しまたは選択してURLをコピーしてください');
    if (typeof window.prompt === 'function') {
      try {
        window.prompt('PCで開く用のURL（長押ししてコピー）', url);
      } catch (_) {}
    }
  }

  const handoffFeedbackTimers = new WeakMap();

  function flashCopiedFeedback(buttonEl, labelSelector, defaultLabel) {
    if (!buttonEl) return;
    const labelEl = buttonEl.querySelector(labelSelector);
    if (!labelEl) return;
    const prevTimer = handoffFeedbackTimers.get(buttonEl);
    if (prevTimer) {
      window.clearTimeout(prevTimer);
    }
    labelEl.textContent = '✓ コピーしました';
    buttonEl.classList.add('is-copied');
    const timerId = window.setTimeout(() => {
      labelEl.textContent = defaultLabel;
      buttonEl.classList.remove('is-copied');
      handoffFeedbackTimers.delete(buttonEl);
    }, 2000);
    handoffFeedbackTimers.set(buttonEl, timerId);
  }

  const heroHandoffCopyBtn = document.getElementById('hero-handoff-copy');
  if (heroHandoffCopyBtn) {
    heroHandoffCopyBtn.addEventListener('click', () => {
      copyTextToClipboard(HANDOFF_HERO_COPY_URL).then((ok) => {
        handleHandoffCopyResult(ok, HANDOFF_HERO_COPY_URL, heroHandoffCopyBtn, '.mobile-handoff-btn-text', 'PC用にURLをコピー');
      });
      const handoffParams = {
        action: 'hero_copy_url',
        placement: 'hero_handoff',
        page_path: window.location.pathname
      };
      const campaign = getActiveCampaign();
      if (campaign) handoffParams.campaign = campaign;
      if (activeUtmParams.utm_content) handoffParams.utm_content = activeUtmParams.utm_content;
      trackEvent('exdia_pc_handoff_copy', handoffParams);
      trackEvent('exdia_mobile_handoff', handoffParams);
    });
  }

  const heroHandoffShareBtn = document.getElementById('hero-handoff-share');
  if (heroHandoffShareBtn) {
    heroHandoffShareBtn.addEventListener('click', () => {
      const shareTitle = 'ExDia｜鉄道ダイヤ作成・車両運用統合システム';
      const shareText = 'あとでPCで開く用：ExDia 公式サイト（無料Web版・Desktop版）';
      const campaign = getActiveCampaign();
      const baseShareParams = { placement: 'hero_handoff', page_path: window.location.pathname };
      if (campaign) baseShareParams.campaign = campaign;
      if (activeUtmParams.utm_content) baseShareParams.utm_content = activeUtmParams.utm_content;
      const triggerMailtoFallback = () => {
        const mailtoParams = Object.assign({ action: 'hero_share_mailto' }, baseShareParams);
        trackEvent('exdia_pc_handoff_copy', mailtoParams);
        trackEvent('exdia_mobile_handoff', mailtoParams);
        const mailtoUrl = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareText}\n${HANDOFF_HERO_SHARE_URL}`)}`;
        window.location.href = mailtoUrl;
      };

      if (typeof navigator.share === 'function') {
        navigator.share({
          title: shareTitle,
          text: shareText,
          url: HANDOFF_HERO_SHARE_URL
        }).then(() => {
          const shareParams = Object.assign({ action: 'hero_share_native' }, baseShareParams);
          trackEvent('exdia_pc_handoff_copy', shareParams);
          trackEvent('exdia_mobile_handoff', shareParams);
        }).catch((err) => {
          if (err && err.name === 'AbortError') return;
          triggerMailtoFallback();
        });
      } else {
        triggerMailtoFallback();
      }
    });
  }

  const stickyHandoffCopyBtn = document.getElementById('sticky-handoff-copy');
  if (stickyHandoffCopyBtn) {
    stickyHandoffCopyBtn.addEventListener('click', () => {
      copyTextToClipboard(HANDOFF_STICKY_COPY_URL).then((ok) => {
        handleHandoffCopyResult(ok, HANDOFF_STICKY_COPY_URL, stickyHandoffCopyBtn, '.mobile-sticky-btn-text', 'PCで開く（URLコピー）');
      });
      const stickyParams = {
        action: 'sticky_copy_url',
        placement: 'mobile_sticky_bar',
        page_path: window.location.pathname
      };
      const campaign = getActiveCampaign();
      if (campaign) stickyParams.campaign = campaign;
      if (activeUtmParams.utm_content) stickyParams.utm_content = activeUtmParams.utm_content;
      trackEvent('exdia_pc_handoff_copy', stickyParams);
      trackEvent('exdia_mobile_handoff', stickyParams);
    });
  }

  const stickyEditionsLink = document.getElementById('sticky-editions-link');
  if (stickyEditionsLink) {
    stickyEditionsLink.addEventListener('click', () => {
      trackEvent('exdia_mobile_handoff', {
        action: 'sticky_editions_jump',
        placement: 'mobile_sticky_bar'
      });
    });
  }

  const mobileStickyBar = document.getElementById('mobile-sticky-bar');
  const heroCtaGroup = document.querySelector('.hero-cta-group');
  if (mobileStickyBar && heroCtaGroup) {
    let stickyRafId = 0;
    const updateMobileStickyBar = () => {
      stickyRafId = 0;
      const isMobile = window.innerWidth <= 768;
      const modalOpen = Boolean((customModal && !customModal.hidden) || (lightbox && !lightbox.hidden));
      const heroRect = heroCtaGroup.getBoundingClientRect();
      const shouldShow = isMobile && !modalOpen && heroRect.bottom < 64;
      mobileStickyBar.classList.toggle('is-visible', shouldShow);
      mobileStickyBar.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');
    };
    const scheduleMobileStickyBar = () => {
      if (!stickyRafId) {
        stickyRafId = window.requestAnimationFrame(updateMobileStickyBar);
      }
    };
    window.addEventListener('scroll', scheduleMobileStickyBar, { passive: true });
    window.addEventListener('resize', scheduleMobileStickyBar, { passive: true });
    updateMobileStickyBar();
  }

  syncAllIndicators();
})();
