import { CONTENT } from './data';

const { googleTagId, mailchimpScript } = CONTENT.tracking;
const STORAGE_KEY = 'tracking-consent';

export type Consent = 'granted' | 'denied';

export const hasTracking = Boolean(googleTagId || mailchimpScript);

export const readConsent = (): Consent | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'granted' || saved === 'denied' ? saved : null;
  } catch {
    return null;
  }
};

export const saveConsent = (consent: Consent) => {
  try {
    localStorage.setItem(STORAGE_KEY, consent);
  } catch {
    // Storage is blocked: the choice lasts until the page is reloaded.
  }
};

/** Forgets the choice and reloads, which also unloads any running trackers. */
export const resetConsent = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing was stored.
  }
  window.location.reload();
};

const addScript = (src: string) => {
  const script = document.createElement('script');
  script.async = true;
  script.src = src;
  document.head.append(script);
};

let loaded = false;

/** Call only after the visitor agreed. */
export const loadTracking = () => {
  if (loaded) return;
  loaded = true;

  if (googleTagId) {
    const w = window as unknown as { dataLayer?: unknown[] };
    const dataLayer = (w.dataLayer ??= []);
    if (googleTagId.startsWith('GTM-')) {
      dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      addScript(`https://www.googletagmanager.com/gtm.js?id=${googleTagId}`);
    } else {
      // Google's tag only accepts the `arguments` object, not an array.
      const gtag: (...args: unknown[]) => void = function () {
        dataLayer.push(arguments);
      };
      gtag('js', new Date());
      gtag('config', googleTagId);
      addScript(`https://www.googletagmanager.com/gtag/js?id=${googleTagId}`);
    }
  }
  if (mailchimpScript) addScript(mailchimpScript);
};
