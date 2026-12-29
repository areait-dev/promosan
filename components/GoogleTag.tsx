'use client';

import { useEffect } from 'react';
import { GA4_ID, GADS_ID, deleteGoogleCookies, readGoogleConsent } from '@/lib/analytics';
import { CONSENT_CHANGE_EVENT, CONSENT_STORAGE_KEY } from '@/lib/metaPixel';

// Unico punto in cui viene caricato gtag.js, e solo dopo il consenso del
// CookieBanner: "analytics" attiva GA4, "marketing" attiva Google Ads.
// Il Consent Mode v2 (default "denied") è definito nello script "consent-default"
// di app/layout.tsx, che crea anche window.gtag/dataLayer senza fare richieste.

// A livello di modulo: ogni destinazione si configura una volta sola (una page_view).
const configured = { analytics: false, marketing: false };

// Parametri della campagna presenti all'arrivo, tenuti solo in memoria.
const CAMPAIGN_PARAM = /^(gclid|gbraid|wbraid|dclid|utm_\w+)$/;
const landingSearch = typeof window === 'undefined' ? '' : window.location.search;

// Chi accetta dopo aver cambiato pagina non ha più gclid/utm nell'indirizzo:
// si rimettono prima di caricare gtag.js, così la campagna resta attribuita.
function restoreCampaignParams() {
  const url = new URL(window.location.href);
  if ([...url.searchParams.keys()].some((key) => CAMPAIGN_PARAM.test(key))) return;
  const campaign = [...new URLSearchParams(landingSearch)].filter(([key]) => CAMPAIGN_PARAM.test(key));
  if (!campaign.length) return;
  campaign.forEach(([key, value]) => url.searchParams.append(key, value));
  window.history.replaceState(window.history.state, '', url);
}

// Alla ricarica gtag.js spedirebbe gli eventi ancora in attesa (es. "scroll"):
// si bloccano le sue due vie di invio. La pagina viene ricaricata subito dopo.
function blockGoogleRequests() {
  const isGoogle = (url: unknown) => /google|doubleclick/.test(String(url));
  const originalFetch = window.fetch.bind(window);
  window.fetch = (input, init) =>
    isGoogle(input instanceof Request ? input.url : input)
      ? Promise.resolve(new Response(null, { status: 204 }))
      : originalFetch(input, init);
  const originalBeacon = navigator.sendBeacon.bind(navigator);
  navigator.sendBeacon = (url, data) => isGoogle(url) || originalBeacon(url, data);
}

function sync() {
  const consent = readGoogleConsent();
  // Anche dopo la ricarica: gtag.js può riscrivere i cookie mentre la pagina si chiude.
  deleteGoogleCookies(consent);

  // Revoca: uno script già caricato non si può togliere, si ricarica la pagina.
  if ((configured.analytics && !consent.analytics) || (configured.marketing && !consent.marketing)) {
    Object.assign(window, { [`ga-disable-${GA4_ID}`]: true });
    blockGoogleRequests();
    window.location.reload();
    return;
  }

  const addAnalytics = consent.analytics && !configured.analytics;
  const addMarketing = consent.marketing && !configured.marketing;
  if ((!addAnalytics && !addMarketing) || typeof window.gtag !== 'function') return;

  if (!configured.analytics && !configured.marketing) {
    restoreCampaignParams();
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${addAnalytics ? GA4_ID : GADS_ID}`;
    document.head.appendChild(script);
    window.gtag('js', new Date());
  }
  if (addAnalytics) {
    configured.analytics = true;
    window.gtag('config', GA4_ID);
  }
  if (addMarketing) {
    configured.marketing = true;
    window.gtag('config', GADS_ID);
  }
}

export default function GoogleTag() {
  useEffect(() => {
    sync();
    // storage: scelta cambiata in un'altra scheda
    const onStorage = (e: StorageEvent) => {
      if (e.key === CONSENT_STORAGE_KEY) sync();
    };
    window.addEventListener(CONSENT_CHANGE_EVENT, sync);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener(CONSENT_CHANGE_EVENT, sync);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  return null;
}
