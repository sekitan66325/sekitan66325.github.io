(() => {
  'use strict';

  const GA_MEASUREMENT_ID = 'G-0GM4B0FTW9';
  const BOOTH_URL = 'https://sekitan66325.booth.pm/items/9206447';

  function trackEvent(eventName, params = {}) {
    const payload = Object.assign({}, params, {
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

  // Scroll progress rail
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

  // Active section highlight in desktop sidebar TOC
  const tocLinks = Array.from(document.querySelectorAll('.docs-sidebar .docs-toc-link[href^="#"]'));
  const tocTargets = tocLinks
    .map((link) => {
      const id = decodeURIComponent((link.getAttribute('href') || '').slice(1));
      const el = id ? document.getElementById(id) : null;
      return el ? { link, el } : null;
    })
    .filter(Boolean);

  let tocRafId = 0;

  function syncActiveToc() {
    tocRafId = 0;
    if (!tocTargets.length) return;
    const threshold = window.scrollY + 120;
    let active = tocTargets[0];
    for (const item of tocTargets) {
      const top = item.el.getBoundingClientRect().top + window.scrollY;
      if (top <= threshold) {
        active = item;
      } else {
        break;
      }
    }
    tocTargets.forEach((item) => {
      item.link.classList.toggle('is-active', item === active);
    });
  }

  function scheduleTocSync() {
    if (!tocRafId) {
      tocRafId = window.requestAnimationFrame(syncActiveToc);
    }
  }

  if (tocTargets.length) {
    window.addEventListener('scroll', scheduleTocSync, { passive: true });
    window.addEventListener('resize', scheduleTocSync, { passive: true });
    syncActiveToc();
  }

  // Auto-close mobile collapsible TOC when clicking an anchor link
  const mobileToc = document.getElementById('docs-mobile-toc');
  if (mobileToc) {
    mobileToc.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', () => {
        mobileToc.open = false;
      });
    });
  }

  // BOOTH & Web CTA tracking
  document.querySelectorAll('[data-booth-url]').forEach((el) => {
    if (!el.getAttribute('href')) {
      el.setAttribute('href', BOOTH_URL);
    }
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'docs_cta';
      trackEvent('exdia_booth_click', {
        edition: el.getAttribute('data-booth-url') || 'default',
        placement,
        page_path: window.location.pathname
      });
      trackEvent('exdia_cta_click', {
        source_app: 'exdia_docs',
        placement,
        destination: 'booth',
        link_url: el.href || BOOTH_URL
      });
    });
  });

  document.querySelectorAll('a[href^="https://exdia.sekitan.net"]').forEach((el) => {
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'docs_cta';
      trackEvent('exdia_web_click', {
        placement,
        page_path: window.location.pathname
      });
      trackEvent('exdia_cta_click', {
        source_app: 'exdia_docs',
        placement,
        destination: 'exdia_web',
        link_url: el.href || ''
      });
    });
  });
})();
