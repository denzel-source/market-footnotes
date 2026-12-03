/**
 * Analytics consent, ported from the original app.js.
 * - Google Analytics loads only after an explicit "Allow".
 * - Vercel basic counting is cookie-free, sends "/" as its only path, and can be switched off.
 * - Earlier refusals stored under the legacy keys are still respected.
 */
const GA_MEASUREMENT_ID = 'G-6GSN8RJFT2';
const LEGACY_ANALYTICS_CONSENT_KEY = 'nse-research-lab.analytics-consent';
const PREVIOUS_ANALYTICS_CONSENT_KEY = 'market-footnotes.analytics-consent.v2';
const ANALYTICS_CONSENT_KEY = 'market-footnotes.google-consent.v3';
const BASIC_TRAFFIC_KEY = 'market-footnotes.basic-traffic';
const FEEDBACK_PREFIX = 'https://forms.gle/uE35e9rHM5a6S6NP6';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    va?: (...args: unknown[]) => void;
    vaq?: unknown[];
    [key: `ga-disable-${string}`]: boolean;
  }
}

let sessionConsent: string | null = null;
let sessionBasic: boolean | null = null;
let gaLoaded = false;
let vercelLoaded = false;
let vercelLoading = false;

const store = {
  get: (key: string) => {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  set: (key: string, value: string) => {
    try { localStorage.setItem(key, value); } catch { /* storage blocked */ }
  },
};

function consent() {
  if (sessionConsent) return sessionConsent;
  const current = store.get(ANALYTICS_CONSENT_KEY);
  if (current) return current;
  return store.get(PREVIOUS_ANALYTICS_CONSENT_KEY) || (store.get(LEGACY_ANALYTICS_CONSENT_KEY) === 'denied' ? 'denied' : null);
}

function basicEnabled() {
  if (sessionBasic !== null) return sessionBasic;
  const choice = store.get(BASIC_TRAFFIC_KEY);
  if (choice !== null) return choice === 'enabled';
  return ![PREVIOUS_ANALYTICS_CONSENT_KEY, LEGACY_ANALYTICS_CONSENT_KEY].some((k) => store.get(k) === 'denied');
}

function updateBasicButton() {
  document.querySelectorAll<HTMLButtonElement>('[data-basic-traffic]').forEach((b) => {
    b.textContent = basicEnabled() ? 'Turn off basic visit counting' : 'Turn on basic visit counting';
  });
}

function startVercel() {
  if (!basicEnabled()) return;
  if (vercelLoaded) { window.va?.('pageview', { path: '/', route: '/' }); return; }
  if (vercelLoading) return;
  vercelLoading = true;
  window.va = window.va || function (...args: unknown[]) { (window.vaq = window.vaq || []).push(args); };
  window.va('beforeSend', (event: { type: string }) => {
    if (!basicEnabled() || event.type !== 'pageview') return null;
    return { ...event, url: `${window.location.origin}/` };
  });
  const script = document.createElement('script');
  script.src = '/_vercel/insights/script.js';
  script.defer = true;
  script.dataset.disableAutoTrack = '1';
  script.onload = () => { vercelLoaded = true; window.va?.('pageview', { path: '/', route: '/' }); };
  script.onerror = () => { vercelLoading = false; script.remove(); };
  document.head.appendChild(script);
}

function sendPageView() {
  if (!gaLoaded || consent() !== 'granted' || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: `${window.location.pathname}${window.location.search}` || '/',
    ...(document.referrer ? { page_referrer: document.referrer } : {}),
  });
}

function startGa() {
  window[`ga-disable-${GA_MEASUREMENT_ID}`] = false;
  if (gaLoaded) {
    window.gtag?.('consent', 'update', { analytics_storage: 'granted' });
    sendPageView();
    return;
  }
  gaLoaded = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
  window.gtag('config', GA_MEASUREMENT_ID, { send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(tag);
  sendPageView();
}

function clearGaCookies() {
  document.cookie.split(';').map((c) => c.trim().split('=')[0]).filter((n) => /^_ga(?:_|$)/.test(n)).forEach((name) => {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${window.location.hostname}; SameSite=Lax`;
  });
}

const banner = () => document.getElementById('analytics-consent');

function setConsent(choice: 'granted' | 'denied') {
  sessionConsent = choice;
  store.set(ANALYTICS_CONSENT_KEY, choice);
  banner()?.setAttribute('hidden', '');
  if (choice === 'granted') startGa();
  else {
    window[`ga-disable-${GA_MEASUREMENT_ID}`] = true;
    clearGaCookies();
    window.gtag?.('consent', 'update', { analytics_storage: 'denied' });
  }
}

export function initAnalytics() {
  startVercel();
  updateBasicButton();
  if (consent() === 'granted') startGa();
  else if (consent() !== 'denied') banner()?.removeAttribute('hidden');

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest('[data-consent="accept"]')) setConsent('granted');
    else if (target.closest('[data-consent="reject"]')) setConsent('denied');
    else if (target.closest('[data-privacy-choices]')) banner()?.removeAttribute('hidden');
    else if (target.closest('[data-basic-traffic]')) {
      sessionBasic = !basicEnabled();
      store.set(BASIC_TRAFFIC_KEY, sessionBasic ? 'enabled' : 'disabled');
      if (sessionBasic) startVercel();
      updateBasicButton();
    }
    const anchor = target.closest<HTMLAnchorElement>(`a[href^="${FEEDBACK_PREFIX}"]`);
    if (anchor && gaLoaded && consent() === 'granted') {
      window.gtag?.('event', 'feedback_form_click', { link_url: anchor.href, source_page: window.location.pathname });
    }
  });
}
