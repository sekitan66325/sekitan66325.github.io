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
})();
