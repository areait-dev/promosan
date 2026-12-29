'use client';

import { useEffect } from 'react';
import { GA4_ID, GADS_ID, readGoogleConsent } from '@/lib/analytics';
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

function sync() {
  const consent = readGoogleConsent();

  // Revoca: uno script già caricato non si può togliere, si ricarica la pagina.
  if ((configured.analytics && !consent.analytics) || (configured.marketing && !consent.marketing)) {
    Object.assign(window, { [`ga-disable-${GA4_ID}`]: true });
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
