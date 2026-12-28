(() => {
  'use strict';

  const GA_MEASUREMENT_ID = 'G-0GM4B0FTW9';
  const BOOTH_MAIN_ITEM_ID = '9206447';
  const BOOTH_URL = `https://sekitan66325.booth.pm/items/${BOOTH_MAIN_ITEM_ID}`;
  const UTM_STORAGE_KEY = 'exdia_utm_params';
  const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

  function readAndStoreUtmParams() {
    let stored = {};
    try {
      const raw = window.sessionStorage && window.sessionStorage.getItem(UTM_STORAGE_KEY);
      if (raw) stored = JSON.parse(raw) || {};
    } catch (_) {}
    const fromUrl = {};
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

  function getDeviceClass() {
    return window.innerWidth < 768 ? 'mobile' : 'desktop';
  }

  function getInAppBrowser() {
    const ua = navigator.userAgent || '';
    if (/Twitter/i.test(ua)) return 'x_webview';
    if (/Line\/|Instagram|FBAN|FBAV|MicroMessenger|\bwv\)/i.test(ua)) return 'other_inapp';
    return 'browser';
  }

  const LAST_SHOWCASE_KEY = 'exdia_last_showcase_tab';

  function getLastShowcaseTab() {
    try {
      return (window.sessionStorage && window.sessionStorage.getItem(LAST_SHOWCASE_KEY)) || 'none';
    } catch (_) {
      return 'none';
    }
  }

  function trackEvent(eventName, params) {
    const cleanParams = Object.assign({}, params || {});
    delete cleanParams.source;
    delete cleanParams.medium;
    if (Object.prototype.hasOwnProperty.call(cleanParams, 'campaign')) {
      if (!cleanParams.active_campaign) cleanParams.active_campaign = cleanParams.campaign;
      delete cleanParams.campaign;
    }
    const payload = Object.assign(
      {
        device_class: getDeviceClass(),
        in_app_browser: getInAppBrowser(),
        last_showcase_tab: getLastShowcaseTab()
      },
      cleanParams,
      {
        transport_type: 'beacon'
      }
    );
    if (window['ga-disable-' + GA_MEASUREMENT_ID] === true || window.__exdiaGaDryRun) {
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

  // Web 版 CTA の UTM 引継ぎとクリック計測
  document.querySelectorAll('a[href^="https://exdia.sekitan.net"]').forEach((el) => {
    const nextHref = appendStoredUtmToUrl(el.getAttribute('href') || '');
    if (nextHref) {
      el.setAttribute('href', nextHref);
    }
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'portal_cta';
      const campaign = getActiveCampaign();
      const webParams = {
        placement,
        page_path: window.location.pathname
      };
      const ctaParams = {
        source_app: 'sekitan_portal',
        placement,
        destination: 'exdia_web',
        link_url: el.href || ''
      };
      if (campaign) {
        webParams.active_campaign = campaign;
        ctaParams.active_campaign = campaign;
      }
      trackEvent('exdia_web_click', webParams);
      trackEvent('exdia_cta_click', ctaParams);
    });
  });

  // BOOTH CTA クリック計測
  document.querySelectorAll('[data-booth-url], a[href^="https://sekitan66325.booth.pm/items/"]').forEach((el) => {
    if (el.hasAttribute('data-booth-url') && !el.getAttribute('href')) {
      el.setAttribute('href', BOOTH_URL);
    }
    el.addEventListener('click', () => {
      const placement = el.getAttribute('data-ga-placement') || 'portal_booth_cta';
      const hrefMatch = /\/items\/(\d+)/.exec(el.getAttribute('href') || '');
      const itemId = el.getAttribute('data-booth-item-id') || (hrefMatch ? hrefMatch[1] : BOOTH_MAIN_ITEM_ID);
      const campaign = getActiveCampaign();
      const boothParams = {
        edition: el.getAttribute('data-booth-url') || 'default',
        placement,
        page_path: window.location.pathname,
        item_id: itemId
      };
      const ctaParams = {
        source_app: 'sekitan_portal',
        placement,
        destination: itemId !== BOOTH_MAIN_ITEM_ID ? `booth_${itemId}` : 'booth',
        item_id: itemId,
        link_url: el.href || BOOTH_URL
      };
      if (campaign) {
        boothParams.active_campaign = campaign;
        ctaParams.active_campaign = campaign;
      }
      trackEvent('exdia_booth_click', boothParams);
      trackEvent('exdia_cta_click', ctaParams);
    });
  });

  // モバイル URL コピー / 共有引き継ぎ（S3）
  function copyTextFallback(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  document.querySelectorAll('[data-mobile-copy-url]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const url = window.location.href;
      const bar = btn.closest('.mobile-purchase-bar');
      const feedback = bar ? bar.querySelector('.mobile-copy-feedback') : null;
      const origText = btn.textContent;
      const showCopied = () => {
        if (feedback) {
          feedback.textContent = 'コピーしました';
          window.setTimeout(() => {
            if (feedback.textContent === 'コピーしました') feedback.textContent = '';
          }, 2000);
        } else {
          btn.textContent = 'コピーしました';
          window.setTimeout(() => {
            btn.textContent = origText;
          }, 2000);
        }
      };
      const payload = {
        handoff_method: 'copy_url',
        placement: btn.getAttribute('data-ga-placement') || 'mobile_purchase_bar',
        page_path: window.location.pathname
      };
      const campaign = getActiveCampaign();
      if (campaign) payload.active_campaign = campaign;
      trackEvent('exdia_mobile_handoff', payload);

      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(url).then(showCopied).catch(() => {
          copyTextFallback(url);
          showCopied();
        });
      } else {
        copyTextFallback(url);
        showCopied();
      }
    });
  });

  document.querySelectorAll('[data-mobile-share-url]').forEach((btn) => {
    if (typeof navigator.share !== 'function') {
      btn.hidden = true;
      return;
    }
    btn.addEventListener('click', () => {
      const payload = {
        handoff_method: 'web_share',
        placement: btn.getAttribute('data-ga-placement') || 'mobile_purchase_bar',
        page_path: window.location.pathname
      };
      const campaign = getActiveCampaign();
      if (campaign) payload.active_campaign = campaign;
      trackEvent('exdia_mobile_handoff', payload);
      navigator.share({ title: document.title, url: window.location.href }).catch(() => {});
    });
  });

  window.sekitanTrackEvent = trackEvent;
})();
