(() => {
  'use strict';

  // iPhone 版 X WebView の safe-area-inset-top 二重計上ガード
  const ua = navigator.userAgent || '';
  if (/Twitter/i.test(ua) && /iPhone|iPad|iPod/i.test(ua)) {
    document.documentElement.classList.add('is-x-webview');
  }

  function setupDialog(dialogEl, openBtns, closeBtns) {
    if (!dialogEl || typeof dialogEl.showModal !== 'function') return;

    function openDrawer() {
      if (!dialogEl.open) {
        dialogEl.showModal();
        openBtns.forEach((b) => b.setAttribute('aria-expanded', 'true'));
      }
    }

    function closeDrawer() {
      if (dialogEl.open) {
        dialogEl.close();
      }
    }

    openBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (dialogEl.open) {
          closeDrawer();
        } else {
          openDrawer();
        }
      });
    });

    closeBtns.forEach((btn) => {
      btn.addEventListener('click', closeDrawer);
    });

    // 背景（backdrop）クリックで閉じる
    dialogEl.addEventListener('click', (e) => {
      const rect = dialogEl.getBoundingClientRect();
      const clickedInDialog =
        rect.top <= e.clientY &&
        e.clientY <= rect.top + rect.height &&
        rect.left <= e.clientX &&
        e.clientX <= rect.left + rect.width;
      if (e.target === dialogEl && !clickedInDialog) {
        closeDrawer();
      }
    });

    dialogEl.addEventListener('close', () => {
      openBtns.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    });

    // ドロワー内リンククリック時は自動で閉じる
    dialogEl.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', () => {
        closeDrawer();
      });
    });
  }

  const navDrawer = document.getElementById('mobile-drawer');
  const navOpenBtns = Array.prototype.slice.call(
    document.querySelectorAll('[data-drawer-open="mobile-drawer"]')
  );
  const navCloseBtns = Array.prototype.slice.call(
    document.querySelectorAll('[data-drawer-close="mobile-drawer"]')
  );
  setupDialog(navDrawer, navOpenBtns, navCloseBtns);

  const tocDrawer = document.getElementById('docs-toc-drawer');
  const tocOpenBtns = Array.prototype.slice.call(
    document.querySelectorAll('[data-drawer-open="docs-toc-drawer"]')
  );
  const tocCloseBtns = Array.prototype.slice.call(
    document.querySelectorAll('[data-drawer-close="docs-toc-drawer"]')
  );
  setupDialog(tocDrawer, tocOpenBtns, tocCloseBtns);

  // スマート動画再生制御（可視領域のみ再生・reduced-motion尊重・再生/停止トグル）
  function initSmartVideos() {
    const videos = Array.prototype.slice.call(document.querySelectorAll('video[data-autoplay-visible]'));
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const visibilityMap = new WeakMap();

    function isInHiddenPanel(video) {
      return Boolean(video.closest('[hidden]'));
    }

    function updateToggleForVideo(video) {
      if (!video.id) return;
      const btns = document.querySelectorAll(`[data-video-toggle="${video.id}"]`);
      const paused = video.paused;
      btns.forEach((btn) => {
        btn.setAttribute('aria-pressed', paused ? 'false' : 'true');
        btn.textContent = paused ? '再生' : '一時停止';
      });
    }

    function syncVideoPlayback(video) {
      const userPaused = video.getAttribute('data-user-paused') === '1';
      const inView = visibilityMap.get(video) !== false;
      const hidden = isInHiddenPanel(video);

      if (hidden || !inView || userPaused || prefersReduced) {
        if (!video.paused) {
          video.pause();
        }
        updateToggleForVideo(video);
        return;
      }

      if (video.preload === 'none') {
        video.preload = 'metadata';
      }
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise.then(() => updateToggleForVideo(video)).catch(() => updateToggleForVideo(video));
      } else {
        updateToggleForVideo(video);
      }
    }

    videos.forEach((video) => {
      visibilityMap.set(video, false);
      video.addEventListener('play', () => updateToggleForVideo(video));
      video.addEventListener('pause', () => updateToggleForVideo(video));
      updateToggleForVideo(video);
    });

    if ('IntersectionObserver' in window && videos.length > 0) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const v = entry.target;
            visibilityMap.set(v, entry.isIntersecting);
            syncVideoPlayback(v);
          });
        },
        { threshold: 0.2 }
      );
      videos.forEach((v) => io.observe(v));
    } else {
      videos.forEach((v) => {
        visibilityMap.set(v, true);
        syncVideoPlayback(v);
      });
    }

    document.querySelectorAll('[data-video-toggle]').forEach((btn) => {
      const targetId = btn.getAttribute('data-video-toggle');
      const video = targetId ? document.getElementById(targetId) : null;
      if (!video) return;
      btn.addEventListener('click', () => {
        if (video.paused) {
          video.removeAttribute('data-user-paused');
          if (video.preload === 'none') video.preload = 'metadata';
          const p = video.play();
          if (p && typeof p.catch === 'function') {
            p.catch(() => updateToggleForVideo(video));
          }
        } else {
          video.setAttribute('data-user-paused', '1');
          video.pause();
        }
        updateToggleForVideo(video);
      });
    });

    window.sekitanSyncVideos = () => {
      videos.forEach((v) => syncVideoPlayback(v));
    };
  }

  // 日本語組版保護（全ブラウザでカタカナ語・専門用語・英数字・末行孤立を防止）
  function initJapaneseTypography() {
    const SPECIAL_TERMS = [
      'Windowsデスクトップ版',
      'TID運行シミュレーション',
      '運行シミュレーション',
      '鉄道ダイヤ作成ソフト',
      'OuDiaSecond',
      '運転士スタフ',
      'モオカ14形',
      '無料Web版',
      'Windows版',
      '50系客車',
      'DE10 1535',
      'C12 66',
      '番線在線表',
      '番線在線',
      '物理運転曲線',
      '駅運転時刻表',
      '駅掲示時刻表',
      '駅時刻表',
      '鉄道ダイヤ',
      '箱ダイヤ',
      '自動バックアップ',
      'マルチウィンドウ',
      '車両運用',
      '指令盤',
      '携帯時刻表',
      '棒ダイヤ',
      '統合環境',
      '拡張アドオン',
      '買い切り',
      'オフライン',
      'スマートフォン'
    ];
    const ESC_TERMS = SPECIAL_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
    const TOKEN_RE = new RegExp('((?:' + ESC_TERMS + ')・?|（[^（）\\s]{1,10}）|[+＋]?[¥￥][0-9,]+〜?|\\.[A-Za-z][A-Za-z0-9.-]*|[ァ-ヶー]{2,}(?:・[ァ-ヶー]{2,})*・?|・[ァ-ヶー]{2,}|[A-Za-z0-9][A-Za-z0-9._/\\-]*[A-Za-z0-9])', 'g');
    const WIDOW_TAGS = new Set(['H1', 'H2', 'H3', 'P', 'LI', 'DD']);
    const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'PRE', 'KBD', 'SAMP', 'SVG', 'TEXTAREA', 'OPTION', 'NOSCRIPT', 'BR', 'IMG', 'VIDEO', 'INPUT', 'BUTTON']);

    const SKIP_CLASSES = [
      'sr-only',
      'docs-heading-anchor',
      'u-keep',
      'u-phrase',
      'update-item-text',
      'update-summary',
      'update-title',
      'cmp-head-brand',
      'site-footer',
      'site-header',
      'breadcrumb',
      'btn',
      'report-month-link',
      'moka-pdf-bar'
    ];

    function isSkipped(node) {
      let cur = node.nodeType === Node.TEXT_NODE ? node.parentElement : node;
      while (cur && cur !== document.body) {
        if (SKIP_TAGS.has(cur.tagName)) return true;
        if (cur.tagName === 'CODE' && cur.classList && cur.classList.contains('u-keep')) return true;
        if (cur.classList && SKIP_CLASSES.some((cls) => cur.classList.contains(cls))) {
          return true;
        }
        cur = cur.parentElement;
      }
      return false;
    }

    function splitLongKata(tok) {
      if (tok.length <= 16) return [tok];
      if (tok.includes('・')) {
        const parts = tok.split('・');
        return parts.map((p, i) => (i < parts.length - 1 ? p + '・' : p)).filter(Boolean);
      }
      return [tok];
    }

    function wrapTokensInNode(textNode) {
      if (isSkipped(textNode)) return;
      const raw = textNode.nodeValue || '';
      if (!raw.trim()) return;
      TOKEN_RE.lastIndex = 0;
      const matches = [];
      let m;
      while ((m = TOKEN_RE.exec(raw)) !== null) {
        matches.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
      }
      if (!matches.length) return;
      const frag = document.createDocumentFragment();
      let last = 0;
      for (const hit of matches) {
        if (hit.start > last) {
          frag.appendChild(document.createTextNode(raw.slice(last, hit.start)));
        }
        const pieces = splitLongKata(hit.text);
        for (const piece of pieces) {
          const sp = document.createElement('span');
          sp.className = 'u-keep';
          sp.textContent = piece;
          frag.appendChild(sp);
        }
        last = hit.end;
      }
      if (last < raw.length) {
        frag.appendChild(document.createTextNode(raw.slice(last)));
      }
      textNode.parentNode.replaceChild(frag, textNode);
    }

    function hasBlockDescendant(el) {
      for (const child of el.children) {
        const cs = getComputedStyle(child);
        if (cs.display === 'block' || cs.display === 'flex' || cs.display === 'grid' || cs.display === 'list-item' || cs.display === 'table') {
          return true;
        }
      }
      return false;
    }

    function visibleLen(node) {
      if (node.nodeType === Node.TEXT_NODE) return (node.nodeValue || '').replace(/\s+/g, '').length;
      if (node.nodeType === Node.ELEMENT_NODE) {
        if (SKIP_TAGS.has(node.tagName)) return 0;
        if (node.classList && (node.classList.contains('sr-only') || node.classList.contains('docs-heading-anchor'))) return 0;
        return (node.textContent || '').replace(/\s+/g, '').length;
      }
      return 0;
    }

    function protectInlineCodes() {
      const codes = Array.prototype.slice.call(document.querySelectorAll('code'));
      codes.forEach((c) => {
        if (c.closest('pre, svg, .sr-only, .u-keep')) return;
        const txt = (c.textContent || '').trim();
        if (txt.length > 0 && txt.length <= 16) {
          c.classList.add('u-keep');
        }
      });
      // Also wrap short （<code>...</code>） or （<code>.oud</code> / <code>.oud2</code>） groups so （ and ） never orphan on iOS WebKit
      function visualWidthUnits(str) {
        let u = 0;
        for (let i = 0; i < str.length; i++) {
          u += str.charCodeAt(i) > 0x7f ? 2 : 1;
        }
        return u;
      }
      codes.forEach((c) => {
        if (c.closest('pre, svg, .sr-only, .u-keep')) return;
        const prev = c.previousSibling;
        if (!prev || prev.nodeType !== Node.TEXT_NODE || !prev.nodeValue || !prev.nodeValue.endsWith('（')) return;
        const firstText = c.textContent || '';
        if (/[（）]/.test(firstText)) return;
        const nodes = [c];
        let totalUnits = 2 + visualWidthUnits(firstText);
        let cur = c.nextSibling;
        let closeNode = null;
        while (cur && totalUnits <= 20) {
          if (cur.nodeType === Node.TEXT_NODE) {
            const val = cur.nodeValue || '';
            if (val.startsWith('）')) {
              closeNode = cur;
              totalUnits += 2;
              break;
            }
            if (/^[\s/／・,、.A-Za-z0-9-]+$/.test(val) && val.length <= 6) {
              nodes.push(cur);
              totalUnits += visualWidthUnits(val);
              cur = cur.nextSibling;
              continue;
            }
            break;
          }
          if (cur.nodeType === Node.ELEMENT_NODE && cur.tagName === 'CODE') {
            const cText = cur.textContent || '';
            if (/[（）]/.test(cText)) break;
            nodes.push(cur);
            totalUnits += visualWidthUnits(cText);
            cur = cur.nextSibling;
            continue;
          }
          break;
        }
        if (closeNode && totalUnits <= 20 && c.parentNode) {
          const wrap = document.createElement('span');
          wrap.className = 'u-keep';
          prev.nodeValue = prev.nodeValue.slice(0, -1);
          wrap.appendChild(document.createTextNode('（'));
          c.parentNode.insertBefore(wrap, nodes[0]);
          nodes.forEach((n) => wrap.appendChild(n));
          wrap.appendChild(document.createTextNode('）'));
          closeNode.nodeValue = closeNode.nodeValue.slice(1);
        }
      });
    }

    function protectTailWidow(el, depth) {
      if ((depth || 0) > 3) return;
      if (el.closest('svg, .sr-only, .docs-heading-anchor, .update-title, .update-summary, .update-items, .breadcrumb, .cmp-head-brand, .edition-brand, .site-footer, .site-header, .btn, .report-month-link, .moka-pdf-bar')) return;
      const total = visibleLen(el);
      if (total < 10) return;

      // If element has a single trailing text-bearing element (including flex child span, strong, a, or long u-phrase), recurse safely
      let lastNonEmpty = el.lastChild;
      while (lastNonEmpty && lastNonEmpty.nodeType === Node.TEXT_NODE && !(lastNonEmpty.nodeValue || '').trim()) {
        lastNonEmpty = lastNonEmpty.previousSibling;
      }
      if (
        lastNonEmpty &&
        lastNonEmpty.nodeType === Node.ELEMENT_NODE &&
        (lastNonEmpty.tagName === 'SPAN' || lastNonEmpty.tagName === 'STRONG' || lastNonEmpty.tagName === 'A') &&
        visibleLen(lastNonEmpty) >= 12
      ) {
        const isPhraseOrKeep = lastNonEmpty.classList && (lastNonEmpty.classList.contains('u-keep') || lastNonEmpty.classList.contains('u-phrase'));
        if (!isPhraseOrKeep || lastNonEmpty.classList.contains('u-phrase')) {
          protectTailWidow(lastNonEmpty, (depth || 0) + 1);
          return;
        }
      }
      if (hasBlockDescendant(el)) return;

      const TARGET_TAIL = 6;
      const trailing = [];
      let tLen = 0;
      let cur = el.lastChild;
      while (cur && tLen < TARGET_TAIL) {
        if (cur.nodeType === Node.TEXT_NODE) {
          const txt = cur.nodeValue || '';
          const rstripped = txt.replace(/\s+$/, '');
          if (!rstripped) {
            cur = cur.previousSibling;
            continue;
          }
          const nonWs = rstripped.replace(/\s+/g, '').length;
          const need = TARGET_TAIL - tLen;
          if (nonWs >= need + 2) {
            let cut = rstripped.length;
            let taken = 0;
            while (cut > 0 && taken < need) {
              cut -= 1;
              if (!/\s/.test(rstripped[cut])) taken += 1;
            }
            while (cut > 0 && (
              (/[A-Za-z0-9]/.test(rstripped[cut - 1]) && /[A-Za-z0-9]/.test(rstripped[cut])) ||
              (/[ァ-ヶー]/.test(rstripped[cut - 1]) && /[ァ-ヶー]/.test(rstripped[cut])) ||
              (/[\u4E00-\u9FFF]/.test(rstripped[cut - 1]) && /[\u4E00-\u9FFF\u3040-\u309F]/.test(rstripped[cut])) ||
              (/[\u3040-\u309F]/.test(rstripped[cut - 1]) && /[\u3040-\u309F]/.test(rstripped[cut]) && rstripped.slice(Math.max(0, cut - 3), cut + 3).includes('問い合わせ'))
            )) {
              cut -= 1;
            }
            if (cut <= 0 || rstripped.slice(cut).length > 16) break;
            const head = rstripped.slice(0, cut);
            const tail = rstripped.slice(cut);
            if (!tail) break;
            const sp = document.createElement('span');
            sp.className = 'u-keep';
            sp.textContent = tail;
            cur.nodeValue = head;
            el.insertBefore(sp, cur.nextSibling);
            trailing.unshift(sp);
            tLen += tail.replace(/\s+/g, '').length;
            break;
          } else {
            trailing.unshift(cur);
            tLen += nonWs;
            cur = cur.previousSibling;
          }
        } else if (cur.nodeType === Node.ELEMENT_NODE) {
          if (cur.classList && (cur.classList.contains('docs-heading-anchor') || cur.classList.contains('sr-only'))) {
            cur = cur.previousSibling;
            continue;
          }
          if (SKIP_TAGS.has(cur.tagName) && cur.tagName !== 'CODE') break;
          const nLen = visibleLen(cur);
          if (tLen === 0 && nLen >= 5 && cur.classList && (cur.classList.contains('u-keep') || cur.classList.contains('u-phrase'))) {
            return;
          }
          if (tLen + nLen > 18 && tLen >= 5) break;
          trailing.unshift(cur);
          tLen += nLen;
          cur = cur.previousSibling;
        } else {
          cur = cur.previousSibling;
        }
      }
      if (trailing.length === 1 && trailing[0].nodeType === Node.ELEMENT_NODE && trailing[0].classList && trailing[0].classList.contains('u-keep')) {
        return;
      }
      if (trailing.length >= 1 && tLen >= 5 && tLen <= 22 && tLen < total - 1) {
        const wrap = document.createElement('span');
        wrap.className = 'u-keep';
        el.insertBefore(wrap, trailing[0]);
        trailing.forEach((n) => wrap.appendChild(n));
      }
    }

    protectInlineCodes();
    const els = Array.prototype.slice.call(document.querySelectorAll('h1, h2, h3, p, li, th, td, figcaption, dt, dd'));
    for (const el of els) {
      if (el.closest('svg, .sr-only, .breadcrumb')) continue;
      if (el.tagName === 'LI' && el.querySelector('p, ul, ol')) continue;
      if (el.tagName === 'TD' && el.querySelector('p, ul, ol')) continue;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let n;
      while ((n = walker.nextNode())) nodes.push(n);
      for (const tn of nodes) wrapTokensInNode(tn);
    }
    for (const el of els) {
      if (WIDOW_TAGS.has(el.tagName)) {
        protectTailWidow(el, 0);
      }
    }
    // Absorb any standalone leading ・ right after a u-keep ending in katakana (prevents カタカナ | ・)
    document.querySelectorAll('span.u-keep').forEach((sp) => {
      const st = sp.textContent || '';
      if (!/[ァ-ヶー]$/.test(st)) return;
      const nx = sp.nextSibling;
      if (nx && nx.nodeType === Node.TEXT_NODE && nx.nodeValue && nx.nodeValue.startsWith('・')) {
        if (st.length <= 16) {
          sp.textContent = st + '・';
          nx.nodeValue = nx.nodeValue.slice(1);
        }
      }
    });
    // Also protect trailing widows inside .news-pack-points li (whose first child <strong> is display:block)
    document.querySelectorAll('.news-pack-points li').forEach((li) => {
      const lastNode = li.lastChild;
      if (lastNode && lastNode.nodeType === Node.TEXT_NODE) {
        const txt = (lastNode.nodeValue || '').replace(/\s+$/, '');
        if (txt.length >= 6) {
          const cut = Math.max(0, txt.length - 6);
          const sp = document.createElement('span');
          sp.className = 'u-keep';
          sp.textContent = txt.slice(cut);
          lastNode.nodeValue = txt.slice(0, cut);
          li.insertBefore(sp, lastNode.nextSibling);
        } else if (txt.length > 0 && lastNode.previousSibling && lastNode.previousSibling.nodeType === Node.ELEMENT_NODE && lastNode.previousSibling.tagName === 'SPAN' && lastNode.previousSibling.classList.contains('u-keep')) {
          const prev = lastNode.previousSibling;
          if ((prev.textContent || '').length + txt.length <= 16) {
            prev.textContent = (prev.textContent || '') + txt;
            li.removeChild(lastNode);
          }
        }
      }
    });
  }

  // FAQ アコーディオン（Web Animations API・開閉とも 190ms cubic-bezier(0.22, 1, 0.36, 1)）
  function initFaqAccordions() {
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const easing = 'cubic-bezier(0.22, 1, 0.36, 1)';
    const duration = 190;

    document.querySelectorAll('details.faq-item').forEach((details) => {
      if (details.dataset.faqBound === '1') return;
      const summary = details.querySelector('.faq-summary');
      const body = details.querySelector('.faq-answer');
      if (!summary || !body) return;
      details.dataset.faqBound = '1';

      if (prefersReduced || typeof details.animate !== 'function') return;

      let anim = null;
      let isClosing = false;
      let isExpanding = false;

      summary.addEventListener('click', (e) => {
        e.preventDefault();
        details.style.overflow = 'hidden';

        if (isClosing || !details.open) {
          isExpanding = true;
          isClosing = false;
          details.classList.remove('is-closing');
          const startHeight = `${details.offsetHeight}px`;
          details.open = true;
          window.requestAnimationFrame(() => {
            const endHeight = `${summary.offsetHeight + body.offsetHeight}px`;
            if (anim) anim.cancel();
            anim = details.animate(
              { height: [startHeight, endHeight] },
              { duration, easing }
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
          details.classList.add('is-closing');
          const startHeight = `${details.offsetHeight}px`;
          const endHeight = `${summary.offsetHeight}px`;
          if (anim) anim.cancel();
          anim = details.animate(
            { height: [startHeight, endHeight] },
            { duration, easing }
          );
          anim.onfinish = () => {
            details.open = false;
            details.classList.remove('is-closing');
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

  initSmartVideos();
  initJapaneseTypography();
  initFaqAccordions();
})();
