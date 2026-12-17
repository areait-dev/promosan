'use client';

import { useEffect, useState } from 'react';
import { Phone, Send } from 'lucide-react';
import { T } from '@/components/Testi';
import { QUOTE_FORM_ID, SERVICE_PHONE_HREF } from './ServiceHeroCta';

// Barra fissa in basso, solo mobile: "Chiama" (tel:) e "Preventivo" (scroll al form).
// Si nasconde quando il form è visibile e quando il banner cookie è aperto, così
// non copre né l'uno né l'altro. Rispetta safe-area-inset-bottom.
export default function MobileStickyBar() {
  const [formVisible, setFormVisible] = useState(false);
  const [cookieOpen, setCookieOpen] = useState(false);

  useEffect(() => {
    const form = document.getElementById(QUOTE_FORM_ID);
    let io: IntersectionObserver | undefined;
    if (form && 'IntersectionObserver' in window) {
      io = new IntersectionObserver(([entry]) => setFormVisible(entry.isIntersecting), {
        threshold: 0.05,
      });
      io.observe(form);
    }

    const checkBanner = () => setCookieOpen(!!document.querySelector('.cookie-banner'));
    checkBanner();
    const mo = new MutationObserver(checkBanner);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io?.disconnect();
      mo.disconnect();
    };
  }, []);

  const hidden = formVisible || cookieOpen;

  const scrollToForm = () => {
    document.getElementById(QUOTE_FORM_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <>
      <style>{`
        .sticky-cta-bar, .sticky-cta-spacer { display: none; }
        @media (max-width: 767px) {
          .sticky-cta-spacer {
            display: block;
            height: calc(4.5rem + env(safe-area-inset-bottom, 0px));
            background: #1a365d;
          }
          .sticky-cta-bar {
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 40;
            display: flex;
            gap: 0.75rem;
            padding: 0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom, 0px));
            background: #ffffff;
            border-top: 1px solid #e2e8f0;
            box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.08);
            transition: transform 0.25s ease;
          }
          .sticky-cta-bar[data-hidden="true"] { transform: translateY(110%); }
          /* il pulsante "torna su" resta sopra la barra */
          body:has(.sticky-cta-bar:not([data-hidden="true"])) .fixed.bottom-8 {
            bottom: calc(5.5rem + env(safe-area-inset-bottom, 0px));
          }
        }
        .sticky-cta-bar a, .sticky-cta-bar button {
          flex: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          padding: 0.7rem 1rem;
          border-radius: 14px;
          font-size: 0.95rem;
          font-weight: 700;
          text-decoration: none;
          cursor: pointer;
        }
      `}</style>
      <div
        className="sticky-cta-bar"
        data-hidden={hidden ? 'true' : 'false'}
        aria-hidden={hidden}
      >
        <a
          href={SERVICE_PHONE_HREF}
          tabIndex={hidden ? -1 : 0}
          style={{ background: '#ffffff', color: '#2c5282', border: '2px solid #2c5282' }}
        >
          <Phone size={16} aria-hidden="true" />
          <T k="service-cta.chiama">Chiama</T>
        </a>
        <button
          type="button"
          onClick={scrollToForm}
          tabIndex={hidden ? -1 : 0}
          style={{
            background: 'linear-gradient(135deg, #2c5282, #4299e1)',
            color: '#ffffff',
            border: 'none',
          }}
        >
          <Send size={16} aria-hidden="true" />
          <T k="service-cta.preventivo">Preventivo</T>
        </button>
      </div>
      {/* Spazio in fondo alla pagina: la barra non copre il footer */}
      <div className="sticky-cta-spacer" aria-hidden="true" />
    </>
  );
}
