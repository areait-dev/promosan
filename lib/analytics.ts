// Helper unico per il tracciamento Google (GA4 + Google Ads).
// Il caricamento di gtag.js sta in components/GoogleTag.tsx; il Consent Mode v2
// (default "denied" + update dal banner) sta in app/layout.tsx e non si tocca qui.
// Senza consenso gli eventi si scartano: non restano in coda in dataLayer.
// Tutte le funzioni sono sicure se window.gtag non esiste (ad blocker, SSR, ecc.).

// I fallback sono i valori già in uso in produzione: se le variabili d'ambiente
// non sono impostate il tracciamento continua a funzionare.
export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID || 'G-J6SFHPQRG6';
export const GADS_ID = process.env.NEXT_PUBLIC_GADS_ID || 'AW-18501673014';
export const GADS_LEAD_LABEL =
  process.env.NEXT_PUBLIC_GADS_LEAD_LABEL || '8QGVCI_BpJsdELbApPZE';
// Conversioni avanzate: invia l'email (hashata da gtag) con la conversione lead.
export const ENHANCED_CONVERSIONS = process.env.NEXT_PUBLIC_ENHANCED_CONVERSIONS === 'true';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

// Scelta salvata dal CookieBanner: statistiche (GA4) e marketing (Google Ads).
export function readGoogleConsent(): { analytics: boolean; marketing: boolean } {
  try {
    const p = JSON.parse(localStorage.getItem('promosan-cookie-consent') || '{}');
    return { analytics: !!p?.analytics, marketing: !!p?.marketing };
  } catch {
    return { analytics: false, marketing: false };
  }
}

// Cancella i cookie di Google rimasti per le categorie non accettate (dopo una
// revoca): _ga* = GA4, _gcl* = Google Ads (che usa anche localStorage).
export function deleteGoogleCookies(consent: { analytics: boolean; marketing: boolean }) {
  const prefixes = [...(consent.analytics ? [] : ['_ga']), ...(consent.marketing ? [] : ['_gcl'])];
  const revoked = (name: string) => prefixes.some((prefix) => name.startsWith(prefix));
  const host = window.location.hostname.split('.');
  // gtag scrive sul dominio principale (.promosan.eu): si provano tutti i livelli.
  const domains = ['', ...host.map((_, i) => `; domain=.${host.slice(i).join('.')}`)];
  for (const name of document.cookie.split(';').map((c) => c.split('=')[0].trim()).filter(revoked)) {
    for (const domain of domains) document.cookie = `${name}=; Max-Age=0; path=/${domain}`;
  }
  try {
    Object.keys(localStorage).filter(revoked).forEach((key) => localStorage.removeItem(key));
  } catch {
    /* storage non disponibile */
  }
}

function gtagSafe(...args: unknown[]) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  const consent = readGoogleConsent();
  if (!consent.analytics && !consent.marketing) return;
  try {
    window.gtag(...args);
  } catch {
    /* il tracciamento non deve mai rompere la pagina */
  }
}

export interface LeadParams {
  formName: string;
  service?: string;
  employees?: string;
  /** Usata solo se NEXT_PUBLIC_ENHANCED_CONVERSIONS=true. */
  email?: string;
}

let lastLeadAt = 0;

// Da chiamare SOLO dopo l'invio riuscito del form (risposta OK dell'API).
export function trackLead({ formName, service, employees, email }: LeadParams) {
  // Anti doppio invio (doppio submit / doppia chiamata ravvicinata).
  const now = Date.now();
  if (now - lastLeadAt < 10_000) return;
  lastLeadAt = now;

  // Conversione ed email riguardano Google Ads: solo con consenso marketing.
  if (readGoogleConsent().marketing) {
    if (ENHANCED_CONVERSIONS && email) {
      gtagSafe('set', 'user_data', { email: email.trim().toLowerCase() });
    }
    gtagSafe('event', 'conversion', { send_to: `${GADS_ID}/${GADS_LEAD_LABEL}` });
  }
  gtagSafe('event', 'generate_lead', {
    form_name: formName,
    service: service || undefined,
    employees: employees || undefined,
  });
}

export function trackPhoneClick() {
  gtagSafe('event', 'click_to_call', { link_type: 'tel' });
}

export function trackEmailClick() {
  gtagSafe('event', 'click_email', { link_type: 'mailto' });
}
