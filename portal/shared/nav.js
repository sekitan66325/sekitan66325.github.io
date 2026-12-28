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

  initSmartVideos();
})();
