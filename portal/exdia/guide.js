(() => {
  'use strict';

  const GA_MEASUREMENT_ID = 'G-0GM4B0FTW9';
  const BOOTH_URL = 'https://sekitan66325.booth.pm/items/9206447';
  const prefersReducedMotion =
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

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

  // BOOTH & Web CTA tracking
  document.querySelectorAll('[data-booth-url]').forEach((el) => {
    if (!el.getAttribute('href')) {
      el.setAttribute('href', BOOTH_URL);
    }
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'guide_cta';
      const itemId = el.getAttribute('data-booth-item-id');
      const boothParams = {
        edition: el.getAttribute('data-booth-url') || 'default',
        placement,
        page_path: window.location.pathname
      };
      if (itemId) {
        boothParams.item_id = itemId;
      }
      trackEvent('exdia_booth_click', boothParams);
      trackEvent('exdia_cta_click', {
        source_app: 'exdia_guide',
        placement,
        destination: itemId ? `booth_${itemId}` : 'booth',
        link_url: el.href || BOOTH_URL
      });
    });
  });

  document.querySelectorAll('a[href^="https://exdia.sekitan.net"]').forEach((el) => {
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'guide_cta';
      trackEvent('exdia_web_click', {
        placement,
        page_path: window.location.pathname
      });
      trackEvent('exdia_cta_click', {
        source_app: 'exdia_guide',
        placement,
        destination: 'exdia_web',
        link_url: el.href || ''
      });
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
  const copyUrl = `${canonicalUrl}?from=mobile_handoff_copy`;
  const shareUrl = `${canonicalUrl}?from=mobile_handoff_share`;
  const stickyCopyUrl = `${canonicalUrl}?from=mobile_handoff_sticky`;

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

  const heroHandoffCopyBtn = document.getElementById('hero-handoff-copy');
  if (heroHandoffCopyBtn) {
    const heroHandoffPlacement = heroHandoffCopyBtn.getAttribute('data-ga-placement') || 'guide_hero_handoff';
    heroHandoffCopyBtn.addEventListener('click', () => {
      copyTextToClipboard(copyUrl).then((ok) => {
        if (ok) {
          flashCopiedFeedback(heroHandoffCopyBtn, '.mobile-handoff-btn-text', 'PC用にURLをコピー');
          showHandoffToast('PCで開く用のURLをコピーしました');
        }
      });
      trackEvent('exdia_pc_handoff_copy', {
        action: 'hero_copy_url',
        placement: heroHandoffPlacement,
        page_path: window.location.pathname
      });
      trackEvent('exdia_mobile_handoff', {
        action: 'hero_copy_url',
        placement: heroHandoffPlacement,
        page_path: window.location.pathname
      });
    });
  }

  const heroHandoffShareBtn = document.getElementById('hero-handoff-share');
  if (heroHandoffShareBtn) {
    const heroSharePlacement = heroHandoffShareBtn.getAttribute('data-ga-placement') || 'guide_hero_handoff';
    heroHandoffShareBtn.addEventListener('click', () => {
      const shareTitle = document.title;
      const shareText = `あとでPCで開く用：${document.querySelector('h1')?.textContent?.trim() || 'ExDia ガイド'}`;
      const triggerMailtoFallback = () => {
        trackEvent('exdia_pc_handoff_copy', {
          action: 'hero_share_mailto',
          placement: heroSharePlacement,
          page_path: window.location.pathname
        });
        trackEvent('exdia_mobile_handoff', {
          action: 'hero_share_mailto',
          placement: heroSharePlacement,
          page_path: window.location.pathname
        });
        window.location.href = `mailto:?subject=${encodeURIComponent(shareTitle)}&body=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`;
      };

      if (typeof navigator.share === 'function') {
        navigator.share({ title: shareTitle, text: shareText, url: shareUrl }).then(() => {
          trackEvent('exdia_pc_handoff_copy', {
            action: 'hero_share_native',
            placement: heroSharePlacement,
            page_path: window.location.pathname
          });
          trackEvent('exdia_mobile_handoff', {
            action: 'hero_share_native',
            placement: heroSharePlacement,
            page_path: window.location.pathname
          });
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
        if (ok) {
          flashCopiedFeedback(stickyHandoffCopyBtn, '.mobile-sticky-btn-text', stickyDefaultLabel);
          showHandoffToast('PCで開く用のURLをコピーしました');
        }
      });
      trackEvent('exdia_pc_handoff_copy', {
        action: 'sticky_copy_url',
        placement: stickyHandoffPlacement,
        page_path: window.location.pathname
      });
      trackEvent('exdia_mobile_handoff', {
        action: 'sticky_copy_url',
        placement: stickyHandoffPlacement,
        page_path: window.location.pathname
      });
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
