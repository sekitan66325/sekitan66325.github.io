(() => {
  'use strict';

  const GA_MEASUREMENT_ID = 'G-0GM4B0FTW9';
  const BOOTH_MAIN_ITEM_ID = '9206447';
  const BOOTH_URL = `https://sekitan66325.booth.pm/items/${BOOTH_MAIN_ITEM_ID}`;
  const UTM_STORAGE_KEY = 'exdia_utm_params';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];
  const prefersReducedMotion =
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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

  try {
    const entryFrom = (new URLSearchParams(window.location.search).get('from') || '').trim();
    if (entryFrom) {
      trackEvent('exdia_internal_entry', {
        from_source: entryFrom,
        page_path: window.location.pathname
      });
    }
  } catch (_) {}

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

  // BOOTH & Web CTA tracking
  document.querySelectorAll('[data-booth-url]').forEach((el) => {
    if (!el.getAttribute('href')) {
      el.setAttribute('href', BOOTH_URL);
    }
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'guide_cta';
      const itemId = el.getAttribute('data-booth-item-id') || BOOTH_MAIN_ITEM_ID;
      const campaign = getActiveCampaign();
      const boothParams = {
        edition: el.getAttribute('data-booth-url') || 'default',
        placement,
        page_path: window.location.pathname,
        item_id: itemId
      };
      const ctaParams = {
        source_app: 'exdia_guide',
        placement,
        destination: itemId !== BOOTH_MAIN_ITEM_ID ? `booth_${itemId}` : 'booth',
        item_id: itemId,
        link_url: el.href || BOOTH_URL
      };
      if (campaign) {
        boothParams.campaign = campaign;
        ctaParams.campaign = campaign;
      }
      trackEvent('exdia_booth_click', boothParams);
      trackEvent('exdia_cta_click', ctaParams);
    });
  });

  document.querySelectorAll('a[href^="https://exdia.sekitan.net"]').forEach((el) => {
    const propagatedHref = appendStoredUtmToUrl(el.getAttribute('href') || '');
    if (propagatedHref) {
      el.setAttribute('href', propagatedHref);
    }
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'guide_cta';
      const campaign = getActiveCampaign();
      const webParams = {
        placement,
        page_path: window.location.pathname
      };
      const ctaParams = {
        source_app: 'exdia_guide',
        placement,
        destination: 'exdia_web',
        link_url: el.href || ''
      };
      if (campaign) {
        webParams.campaign = campaign;
        ctaParams.campaign = campaign;
      }
      trackEvent('exdia_web_click', webParams);
      trackEvent('exdia_cta_click', ctaParams);
    });
  });

  // Lightbox for guide figures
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
    if (lightboxImg) lightboxImg.src = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  document.querySelectorAll('.guide-figure img').forEach((img) => {
    img.classList.add('is-zoomable');
    img.addEventListener('click', () => {
      if (img.naturalWidth > 0) {
        const caption = img.closest('figure')?.querySelector('figcaption')?.textContent?.trim() || img.alt;
        openLightbox(img.src, img.alt, caption);
      }
    });
  });

  // FAQ smooth accordion
  if (!prefersReducedMotion) {
    document.querySelectorAll('.faq-item').forEach((details) => {
      const summary = details.querySelector('.faq-summary');
      const body = details.querySelector('.faq-answer');
      if (!summary || !body) return;
      let anim = null;
      let isClosing = false;
      let isExpanding = false;

      summary.addEventListener('click', (e) => {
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
              { duration: 280, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
            );
            anim.onfinish = () => {
              details.style.height = '';
              details.style.overflow = '';
              anim = null;
              isExpanding = false;
            };
            anim.oncancel = () => { isExpanding = false; };
          });
        } else if (isExpanding || details.open) {
          isClosing = true;
          isExpanding = false;
          const startHeight = `${details.offsetHeight}px`;
          const endHeight = `${summary.offsetHeight}px`;
          if (anim) anim.cancel();
          anim = details.animate(
            { height: [startHeight, endHeight] },
            { duration: 240, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
          );
          anim.onfinish = () => {
            details.open = false;
            details.style.height = '';
            details.style.overflow = '';
            anim = null;
            isClosing = false;
          };
          anim.oncancel = () => { isClosing = false; };
        }
      });
    });
  }

  // Mobile PC handoff (copy / share + toast)
  const canonicalUrl =
    document.querySelector('link[rel="canonical"]')?.getAttribute('href') ||
    window.location.href.split('?')[0].split('#')[0];
  const copyUrl = buildHandoffUrl(canonicalUrl, 'mobile_handoff_copy');
  const shareUrl = buildHandoffUrl(canonicalUrl, 'mobile_handoff_share');
  const stickyCopyUrl = buildHandoffUrl(canonicalUrl, 'mobile_handoff_sticky');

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

  function copyTextToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopyText(text));
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  const handoffFeedbackTimers = new WeakMap();

  function flashCopiedFeedback(buttonEl, labelSelector, defaultLabel) {
    if (!buttonEl) return;
    const labelEl = buttonEl.querySelector(labelSelector);
    if (!labelEl) return;
    const prevTimer = handoffFeedbackTimers.get(buttonEl);
    if (prevTimer) window.clearTimeout(prevTimer);
    labelEl.textContent = '✓ コピーしました';
    buttonEl.classList.add('is-copied');
    const timerId = window.setTimeout(() => {
      labelEl.textContent = defaultLabel;
      buttonEl.classList.remove('is-copied');
      handoffFeedbackTimers.delete(buttonEl);
    }, 2000);
    handoffFeedbackTimers.set(buttonEl, timerId);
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

  const heroHandoffCopyBtn = document.getElementById('hero-handoff-copy');
  if (heroHandoffCopyBtn) {
    const heroHandoffPlacement = heroHandoffCopyBtn.getAttribute('data-ga-placement') || 'guide_hero_handoff';
    const heroDefaultLabel = heroHandoffCopyBtn.querySelector('.mobile-handoff-btn-text')?.textContent || 'PC用にURLをコピー';
    heroHandoffCopyBtn.addEventListener('click', () => {
      copyTextToClipboard(copyUrl).then((ok) => {
        handleHandoffCopyResult(ok, copyUrl, heroHandoffCopyBtn, '.mobile-handoff-btn-text', heroDefaultLabel);
      });
      const handoffParams = {
        action: 'hero_copy_url',
        placement: heroHandoffPlacement,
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
    const heroSharePlacement = heroHandoffShareBtn.getAttribute('data-ga-placement') || 'guide_hero_handoff';
    heroHandoffShareBtn.addEventListener('click', () => {
      const shareTitle = document.title;
      const shareText = `あとでPCで開く用：${document.querySelector('h1')?.textContent?.trim() || 'ExDia ガイド'}`;
      const campaign = getActiveCampaign();
      const baseShareParams = { placement: heroSharePlacement, page_path: window.location.pathname };
      if (campaign) baseShareParams.campaign = campaign;
      if (activeUtmParams.utm_content) baseShareParams.utm_content = activeUtmParams.utm_content;
      const triggerMailtoFallback = () => {
        const mailtoParams = Object.assign({ action: 'hero_share_mailto' }, baseShareParams);
        trackEvent('exdia_pc_handoff_copy', mailtoParams);
        trackEvent('exdia_mobile_handoff', mailtoParams);
        window.location.href = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
      };

      if (typeof navigator.share === 'function') {
        navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).then(() => {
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
    const stickyHandoffPlacement = stickyHandoffCopyBtn.getAttribute('data-ga-placement') || 'guide_mobile_sticky_bar';
    const stickyDefaultLabel = stickyHandoffCopyBtn.querySelector('.mobile-sticky-btn-text')?.textContent || 'PCで開く（URLコピー）';
    stickyHandoffCopyBtn.addEventListener('click', () => {
      copyTextToClipboard(stickyCopyUrl).then((ok) => {
        handleHandoffCopyResult(ok, stickyCopyUrl, stickyHandoffCopyBtn, '.mobile-sticky-btn-text', stickyDefaultLabel);
      });
      const stickyParams = {
        action: 'sticky_copy_url',
        placement: stickyHandoffPlacement,
        page_path: window.location.pathname
      };
      const campaign = getActiveCampaign();
      if (campaign) stickyParams.campaign = campaign;
      if (activeUtmParams.utm_content) stickyParams.utm_content = activeUtmParams.utm_content;
      trackEvent('exdia_pc_handoff_copy', stickyParams);
      trackEvent('exdia_mobile_handoff', stickyParams);
    });
  }

  const mobileStickyBar = document.getElementById('mobile-sticky-bar');
  const heroCtaGroup = document.querySelector('.guide-hero-actions');
  if (mobileStickyBar && heroCtaGroup) {
    let stickyRafId = 0;
    const updateMobileStickyBar = () => {
      stickyRafId = 0;
      const isMobile = window.innerWidth <= 768;
      const modalOpen = Boolean(lightbox && !lightbox.hidden);
      const heroRect = heroCtaGroup.getBoundingClientRect();
      const shouldShow = isMobile && !modalOpen && heroRect.bottom < 64;
      mobileStickyBar.classList.toggle('is-visible', shouldShow);
      mobileStickyBar.setAttribute('aria-hidden', shouldShow ? 'false' : 'true');
    };
    const scheduleMobileStickyBar = () => {
      if (!stickyRafId) stickyRafId = window.requestAnimationFrame(updateMobileStickyBar);
    };
    window.addEventListener('scroll', scheduleMobileStickyBar, { passive: true });
    window.addEventListener('resize', scheduleMobileStickyBar, { passive: true });
    updateMobileStickyBar();
  }
})();
