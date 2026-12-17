import Script from 'next/script';
import { GA4_ID, GADS_ID } from '@/lib/analytics';

// Unico punto in cui viene caricato gtag.js (GA4 + Google Ads, stesso loader).
// Il Consent Mode v2 (default "denied") è definito PRIMA, nello script
// "consent-default" di app/layout.tsx (strategy beforeInteractive), che crea anche
// window.gtag/dataLayer: qui si carica la libreria e si inviano le config.
export default function GoogleTag() {
  return (
    <>
      <Script
        id="gtag-js"
        src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
        strategy="afterInteractive"
      />
      <Script id="gtag-config" strategy="afterInteractive">
        {`
          gtag('js', new Date());
          gtag('config', ${JSON.stringify(GA4_ID)});
          gtag('config', ${JSON.stringify(GADS_ID)});
        `}
      </Script>
    </>
  );
}
