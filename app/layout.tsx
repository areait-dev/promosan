import type { Metadata } from "next";
import { Titillium_Web } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import PreviewBanner from "../components/PreviewBanner";
import CookieBanner from "../components/CookieBanner/CookieBanner";
import MetaPixel from "../components/MetaPixel";
import GoogleTag from "../components/GoogleTag";
import ContactClickTracker from "../components/ContactClickTracker";
import ScrollRevealProvider from "../components/ScrollRevealProvider";
import Navbar from "../components/Navbar/Navbar";
import BackToTop from "../components/BackToTop";
import { getGlobalOptions } from "../lib/wordpress";
import { SITE_URL } from "../lib/site";
import { TestiProvider } from "../components/Testi";

// Self-hosted da Next (nessun round-trip verso fonts.googleapis.com, niente FOUT).
const titilliumWeb = Titillium_Web({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-titillium",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // "./" = canonical relativo alla route corrente, ereditato da tutte le pagine
  // (le news lo sovrascrivono con quello di Yoast, già riscritto su www).
  alternates: { canonical: "./" },
  title: "PromoSan - Medicina del Lavoro | Welfare Aziendale | Unità Mobili",
  description: "PromoSan S.r.l. è il tuo partner per la medicina del lavoro, welfare aziendale e servizi sanitari mobili.",
  icons: {
    icon: "/assets/img/favicon.png",
  },
  verification: {
    google: '8Q7CxYUQXmSfRYy7qZqT2I6GWXOVIPko0zd-44Eag_c',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Montata qui (invece che in ogni singola pagina) così resta un unico
  // componente che persiste tra le navigazioni client-side, senza essere
  // re-idratata ad ogni cambio pagina.
  let areaRiservataUrl: string | undefined;
  let testi: Record<string, string> = {};
  let organizationJsonLd: Record<string, unknown> | undefined;
  try {
    const options = await getGlobalOptions();
    areaRiservataUrl = options.areaRiservataUrl || undefined;
    testi = options.testi;

    // JSON-LD Organization: aiuta crawler/agenti AI a capire cosa offre il
    // sito senza dover interpretare solo il layout visivo (vedi anche
    // public/llms.txt, stesso obiettivo in formato Markdown).
    const sameAs = [options.social.linkedin, options.social.facebook, options.social.instagram]
      .filter((url) => url && url !== "#");
    organizationJsonLd = {
      "@context": "https://schema.org",
      "@type": "MedicalBusiness",
      name: "PromoSan S.r.l.",
      url: "https://www.promosan.eu",
      logo: "https://www.promosan.eu/assets/img/PromoSan.png",
      description:
        "PromoSan S.r.l. è il tuo partner per la medicina del lavoro, welfare aziendale e servizi sanitari mobili, con copertura su tutto il territorio nazionale.",
      telephone: options.telefono || undefined,
      email: options.email || undefined,
      areaServed: "IT",
      ...(sameAs.length ? { sameAs } : {}),
    };
  } catch (error) {
    console.error("[RootLayout] Fetch opzioni globali fallito, uso i default:", error);
  }

  return (
    <html lang="it" className={titilliumWeb.variable}>
      <head>
        {organizationJsonLd && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
          />
        )}
        {/* Google Consent Mode v2: nega per default i cookie non tecnici finché l'utente non sceglie */}
        <Script id="consent-default" strategy="beforeInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            window.gtag = gtag;
            gtag('consent', 'default', {
              ad_storage: 'denied',
              ad_user_data: 'denied',
              ad_personalization: 'denied',
              analytics_storage: 'denied',
              wait_for_update: 500
            });
            try {
              var raw = localStorage.getItem('promosan-cookie-consent');
              if (raw) {
                var p = JSON.parse(raw);
                gtag('consent', 'update', {
                  analytics_storage: p.analytics ? 'granted' : 'denied',
                  ad_storage: p.marketing ? 'granted' : 'denied',
                  ad_user_data: p.marketing ? 'granted' : 'denied',
                  ad_personalization: p.marketing ? 'granted' : 'denied'
                });
              }
            } catch (e) {}
          `}
        </Script>
        <GoogleTag />
      </head>
      <body className="antialiased" suppressHydrationWarning>
        {/* Banner visibile solo in Draft Mode (preview contenuti non pubblicati) */}
        <TestiProvider testi={testi}>
          <PreviewBanner />
          <ScrollRevealProvider />
          <a href="#contenuto" className="skip-link">Salta al contenuto</a>
          {/* Prima nel DOM: da tastiera il banner si raggiunge subito (la posizione a schermo è fissa) */}
          <CookieBanner />
          <Navbar areaRiservataUrl={areaRiservataUrl} />
          <div id="contenuto" tabIndex={-1}>
            {children}
          </div>
          <BackToTop />
          <MetaPixel />
          <ContactClickTracker />
        </TestiProvider>
      </body>
    </html>
  );
}