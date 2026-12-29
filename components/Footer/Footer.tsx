'use client';

import { useState } from 'react';
import type { ComponentType, SVGProps } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Phone, Lock, FileText } from 'lucide-react';
import { FacebookIcon, InstagramIcon, LinkedinIcon } from '../icons/SocialIcons';
import type { GlobalOptions } from '../../lib/wordpress';
import { T, useT } from "@/components/Testi";
import { trackMetaEvent } from '@/lib/metaPixel';
import { messaggioDiValidazione } from '@/lib/validation/messaggi';

interface NavItem {
  name: string;
  path: string;
  type: 'link' | 'parent';
  children?: { name: string; path: string }[];
}

interface SocialLink {
  Icon: ComponentType<SVGProps<SVGSVGElement>>;
  href: string;
  label: string;
}

interface LegalLink {
  name: string;
  href: string;
}

export interface FooterProps {
  options?: Partial<GlobalOptions>;
  tagline?: string;
}

const DEFAULT_OPTIONS: GlobalOptions = {
  telefono: '800 034 615',
  email: 'info@promosan.eu',
  piva: '01840870883',
  orari: '',
  areaRiservataUrl: 'https://clienti.promotergroup.eu/login',
  brochureUrl: '/assets/pdf/Brochure PromoSan.pdf',
  copyright: '',
  poweredByTesto: 'promotergroup',
  poweredByUrl: 'https://www.promotergroup.eu/',
  logoUrl: '/assets/img/PromoSan.png',
  logoBianco: '/assets/img/PromoSan_white.png',
  social: { linkedin: '#', facebook: '#', instagram: '#' },
  testi: {},
};

export default function Footer({ options, tagline = 'Consulenza specializzata per la Sanità' }: FooterProps = {}) {
  const t = useT();
  const opt: GlobalOptions = {
    ...DEFAULT_OPTIONS,
    ...options,
    // Campo con dato legale reale: se ACF torna stringa vuota (non ancora
    // compilato in WP) non deve azzerare il default, a differenza degli altri
    // campi opzionali dove vuoto è un valore legittimo.
    piva: options?.piva || DEFAULT_OPTIONS.piva,
    social: { ...DEFAULT_OPTIONS.social, ...(options?.social ?? {}) },
  };

  const currentYear = new Date().getFullYear();
  const copyright =
    opt.copyright || `© ${currentYear} PromoSan S.r.l. - Tutti i diritti riservati - P.IVA: ${opt.piva}`;

  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newsletterStatus, setNewsletterStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [newsletterError, setNewsletterError] = useState('');

  const telefono = opt.telefono || '800 034 615';
  const emailVal = opt.email || 'info@promosan.eu';

  const navItems: NavItem[] = [
    {
      name: 'Home',
      path: '/',
      type: 'link'
    },
    {
      name: 'Servizi',
      path: '/servizi',
      type: 'parent',
      children: [
        { name: 'Medicina del lavoro', path: '/medicina-del-lavoro' },
        { name: 'Unità mobili', path: '/unita-mobili' },
        { name: 'Welfare aziendale', path: '/welfare-aziendale' },
        { name: 'Altri servizi', path: '/altri-servizi' }
      ]
    },
    {
      name: 'Sedi',
      path: '/promo-health-center#strutture-section',
      type: 'link'
    },
    {
      name: 'News',
      path: '/news',
      type: 'link'
    },
    {
      name: 'Contatti',
      path: '/contatti',
      type: 'link'
    }
  ];

  const socialLinks: SocialLink[] = [
    { Icon: LinkedinIcon, href: opt.social.linkedin, label: t("footer.promosan-su-linkedin", "PromoSan su LinkedIn") },
    { Icon: FacebookIcon, href: opt.social.facebook, label: t("footer.promosan-su-facebook", "PromoSan su Facebook") },
    { Icon: InstagramIcon, href: opt.social.instagram, label: t("footer.promosan-su-instagram", "PromoSan su Instagram") },
  ];

  const legalLinks: LegalLink[] = [
    { name: 'Privacy Policy', href: '/privacy-policy' },
    { name: 'Cookie Policy', href: '/cookie-policy' },
    { name: 'Termini e Condizioni', href: '/termini-e-condizioni' },
  ];

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setNewsletterStatus('error');
      setNewsletterError(t("footer.inserisci-una-email-valida", "Inserisci una email valida."));
      return;
    }

    setIsSubmitting(true);
    setNewsletterStatus('idle');

    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Iscrizione non riuscita.');
      }

      setNewsletterStatus('success');
      setEmail('');
      trackMetaEvent('Subscribe');
    } catch (err) {
      setNewsletterStatus('error');
      // TypeError = rete assente: il testo del browser è in inglese.
      setNewsletterError(err instanceof Error && !(err instanceof TypeError) ? err.message : t("footer.iscrizione-non-riuscita", "Iscrizione non riuscita."));
    } finally {
      setIsSubmitting(false);
    }
  };

  // TODO(performance): 'public/assets/pdf/Brochure PromoSan.pdf' pesa ~67MB ed è
  // servito dal deploy Next.js stesso — va spostato su uno storage/CDN esterno
  // (es. bucket S3/R2, o direttamente Media Library di WordPress) e l'URL
  // risultante va incollato nel campo ACF "URL Brochure (PDF)" (opt.brochureUrl,
  // già letto qui sotto): a quel punto questo fallback locale non serve più e il
  // file può essere rimosso da public/. Nessuna destinazione esterna decisa
  // ancora: lasciato così per non rompere il download nel frattempo.
  const brochureUrl = opt.brochureUrl || '/assets/pdf/Brochure PromoSan.pdf';

  const handleDownloadBrochure = () => {
    const link = document.createElement('a');
    link.href = encodeURI(brochureUrl);
    link.download = 'PromoSan_Brochure.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <footer className="footer promosan-footer">
      <div className="footer-container">

        {/* NEWSLETTER */}
        <div className="footer-newsletter">
          <div className="footer-newsletter-content">
            <div className="footer-newsletter-text">
              <h3><T k="footer.newsletter">Newsletter</T></h3>
              <p><T k="footer.ricevi-le-ultime-novita-normative">Ricevi le ultime novità normative</T></p>
            </div>
            <form
              onSubmit={handleNewsletterSubmit}
              className="footer-newsletter-form"
            >
              <div className="footer-newsletter-input-wrapper">
                <label htmlFor="newsletter-email" className="sr-only">
                  {t("footer.la-tua-email", "La tua email")}
                </label>
                <input
                  id="newsletter-email"
                  type="email"
                  aria-required="true"
                  placeholder={t("footer.la-tua-email", "La tua email")}
                  required
                  value={email}
                  onChange={(e) => {
                    e.target.setCustomValidity('');
                    setEmail(e.target.value);
                  }}
                  // fumetto del browser con testo italiano
                  onInvalid={(e) => e.currentTarget.setCustomValidity(messaggioDiValidazione(e.currentTarget))}
                  className="footer-newsletter-input"
                />
                <Mail className="footer-newsletter-icon h-4 w-4" />
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="footer-newsletter-btn"
              >
                {isSubmitting ? 'Invio...' : 'Iscriviti'}
              </button>
            </form>
            {newsletterStatus === 'success' && (
              <p className="footer-newsletter-feedback footer-newsletter-feedback-success" role="status">
                <T k="footer.grazie-per-l-apos-iscrizione">Grazie per l&apos;iscrizione!</T>
              </p>
            )}
            {newsletterStatus === 'error' && (
              <p className="footer-newsletter-feedback footer-newsletter-feedback-error" role="alert">
                {newsletterError}
              </p>
            )}
          </div>
        </div>

        {/* 3 COLONNE */}
        <div className="footer-grid">

          {/* Colonna 1: Logo & Contatti */}
          <div className="footer-col">
            <div className="footer-logo mb-6">
              <Image
                src={opt.logoBianco || '/assets/img/PromoSan_white.png'}
                alt="PromoSan"
                width={216}
                height={40}
                sizes="(max-width: 768px) 40vw, 216px"
                className="footer-logo-img mb-4 w-1/2 h-auto"
              />
              <p className="footer-tagline">{tagline}</p>
            </div>
            <div className="footer-contacts">
              <div className="footer-contact-item">
                <Phone className="h-4 w-4" />
                <a href={`tel:${telefono.replace(/[\s-]/g, '')}`}>{telefono}</a>
              </div>
              <div className="footer-contact-item">
                <Mail className="h-4 w-4" />
                <a href={`mailto:${emailVal}`}>{emailVal}</a>
              </div>
            </div>
          </div>

          {/* Colonna 2: Navigazione */}
          <div className="footer-col">
            <h4 className="footer-col-title"><T k="footer.navigazione">Navigazione</T></h4>
            <ul className="footer-nav">
              {navItems.map((item) => (
                <li key={item.name}>
                  {item.type === 'parent' ? (
                    <span className="footer-nav-link">{item.name}</span>
                  ) : (
                    <Link href={item.path} className="footer-nav-link">
                      {item.name}
                    </Link>
                  )}

                  {item.type === 'parent' && item.children && (
                    <div className="footer-submenu">
                      {item.children.map((child) => (
                        <Link
                          key={child.name}
                          href={child.path}
                          className="footer-submenu-link"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Colonna 3: Accesso & Social */}
          <div className="footer-col">
            <h4 className="footer-col-title"><T k="footer.accesso">Accesso</T></h4>

            <div className="footer-buttons">
              <a
                href={opt.areaRiservataUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-btn footer-btn-primary"
              >
                <Lock className="h-4 w-4" />
                <T k="footer.area-riservata">Area Riservata</T>
              </a>

              <button
                onClick={handleDownloadBrochure}
                className="footer-btn footer-btn-secondary"
              >
                <FileText className="h-4 w-4" />
                <T k="footer.scarica-brochure">Scarica Brochure</T>
              </button>
            </div>

            <h4 className="footer-col-title"><T k="footer.seguici">Seguici</T></h4>

            <div className="footer-social">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  className="footer-social-link"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                >
                  <social.Icon className="h-4 w-4" />
                </a>
              ))}
            </div>

            <div className="footer-legal">
              {legalLinks.map((link, index) => (
                <span key={link.name} className="footer-legal-item">
                  {index > 0 && <span className="footer-legal-separator">•</span>}
                  <Link href={link.href} className="footer-legal-link">
                    {link.name}
                  </Link>
                </span>
              ))}
              <span className="footer-legal-item">
                <span className="footer-legal-separator">•</span>
                <button
                  type="button"
                  className="footer-legal-link"
                  onClick={() => window.openCookiePreferences?.()}
                  style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', font: 'inherit' }}
                >
                  <T k="footer.gestisci-preferenze-cookie">Gestisci preferenze cookie</T>
                </button>
              </span>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}
        <div className="footer-copyright">
          <p>
            {copyright}
          </p>
          {opt.poweredByTesto && (
            <p className="footer-powered">
              Powered by{' '}
              {opt.poweredByUrl ? (
                <a
                  href={opt.poweredByUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-powered-link"
                >
                  {opt.poweredByTesto}
                </a>
              ) : (
                opt.poweredByTesto
              )}
            </p>
          )}
        </div>
      </div>

      <style jsx>{`
        .promosan-footer {
          background-color: #141f2e !important;
          color: #94a3b8;
          font-family: var(--font-family-base);
          padding: 64px 0 32px 0;
        }

        .footer-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 0 24px;
        }

        /* Newsletter Box */
        .footer-newsletter {
          background: transparent !important;
          border: none !important;
          padding: 0 !important;
          margin-bottom: 32px !important;
        }

        .footer-newsletter-content {
          background-color: #1d2c3f !important;
          border: 1px solid rgba(255, 255, 255, 0.04);
          border-radius: 12px;
          padding: 24px 32px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 24px;
        }

        .footer-newsletter-text {
          flex: 1;
          min-width: min(250px, 100%);
        }

        .footer-newsletter-text h3 {
          color: #fff;
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 4px;
          text-transform: none;
        }

        .footer-newsletter-text p {
          color: #94a3b8;
          font-size: 0.85rem;
          margin-bottom: 0;
        }

        .footer-newsletter-form {
          display: flex;
          align-items: center;
          gap: 16px;
          flex: 1.2;
          min-width: min(300px, 100%);
        }

        .footer-newsletter-input-wrapper {
          position: relative;
          flex: 1;
        }

        .footer-newsletter-input {
          width: 100%;
          padding: 10px 44px 10px 16px;
          background-color: #141f2e !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          border-radius: 8px;
          color: #fff;
          font-size: 0.85rem;
          height: 42px;
        }

        .footer-newsletter-icon {
          position: absolute;
          right: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
          font-size: 0.9rem;
        }

        .footer-newsletter-btn {
          background: linear-gradient(135deg, #2c5282 0%, #2b6cb0 100%) !important;
          color: #fff !important;
          padding: 0 24px !important;
          height: 42px;
          border: none;
          border-radius: 14px;
          font-weight: 700;
          font-size: 0.85rem;
          cursor: pointer;
          transition: all 0.2s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 10px rgba(37, 99, 235, 0.2) !important;
        }

        .footer-newsletter-btn:hover {
          opacity: 0.95;
          transform: translateY(-1px);
        }

        /* Grid */
        .footer-grid {
          display: grid;
          grid-template-columns: 1.1fr 1fr 1.3fr;
          gap: 48px;
          margin-top: 48px;
          padding-bottom: 48px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }

        .footer-logo-img {
          /* Keep original white/blue logo colors */
          filter: none;
        }

        .footer-tagline {
          color: #94a3b8;
          font-size: 0.85rem;
          margin-top: 8px;
        }

        .footer-col-title {
          color: #fff;
          font-size: 0.95rem;
          font-weight: 700;
          margin-bottom: 20px;
          text-transform: none; /* Removed uppercase to match screen */
        }

        .footer-contacts {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 16px;
        }

        .footer-contact-item {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .footer-contact-item i {
          color: #fff; /* White icons to match screen */
          width: 16px;
        }

        .footer-contact-item a {
          color: #fff !important;
          font-size: 0.85rem;
          transition: color 0.2s ease;
        }

        .footer-contact-item a:hover {
          color: #4299e1 !important;
        }

        /* Nav links */
        .footer-nav {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .footer-nav-link {
          color: #fff; /* White navigation headers to match screen */
          font-size: 0.9rem;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .footer-nav-link:hover {
          color: #4299e1;
        }

        .footer-submenu {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-left: 12px;
          margin-top: 8px;
        }

        .footer-submenu-link {
          color: #94a3b8;
          font-size: 0.85rem;
          transition: color 0.2s ease;
          display: flex;
          align-items: center;
        }

        .footer-submenu-link:hover {
          color: #4299e1;
        }

        .footer-submenu-link::before {
          content: '▪';
          color: #4299e1;
          font-size: 0.65rem;
          margin-right: 8px;
          display: inline-block;
        }

        /* Col 3 Buttons - Side-by-side */
        .footer-buttons {
          display: flex;
          gap: 12px;
          margin-bottom: 24px;
        }

        .footer-btn-primary {
          background-color: #1a2c42 !important;
          border: 1px solid rgba(255, 255, 255, 0.1) !important;
          color: #fff !important;
          border-radius: 14px !important;
          padding: 0.7rem 1.6rem !important;
          font-weight: 700 !important;
          font-size: 0.82rem !important;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          justify-content: center;
          transition: all 0.2s ease;
        }

        .footer-btn-primary:hover {
          background-color: #24354c !important;
        }

        .footer-btn-secondary {
          background: linear-gradient(135deg, #2b6cb0, #2c5282) !important;
          color: #fff !important;
          border-radius: 14px !important;
          padding: 0.7rem 1.6rem !important;
          font-weight: 700 !important;
          font-size: 0.82rem !important;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          flex: 1;
          justify-content: center;
          transition: all 0.2s ease;
          border: none !important;
        }

        .footer-btn-secondary:hover {
          opacity: 0.95;
        }

        /* Social circles */
        .footer-social {
          display: flex;
          gap: 12px;
          margin-bottom: 28px;
        }

        .footer-social-link {
          width: 36px;
          height: 36px;
          background-color: #1a2c42;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          transition: all 0.2s ease;
          font-size: 0.9rem;
        }

        .footer-social-link:hover {
          background-color: #4299e1;
        }

        /* Legal Links */
        .footer-legal {
          display: flex;
          gap: 12px;
          font-size: 0.78rem;
          color: #94a3b8;
        }

        .footer-legal-link {
          color: #94a3b8;
          transition: color 0.2s ease;
        }

        .footer-legal-link:hover {
          color: #4299e1;
        }

        .footer-legal-separator {
          margin: 0 4px;
        }

        /* Copyright */
        .footer-copyright {
          text-align: left !important;
          font-size: 0.78rem;
          color: #94a3b8;
          margin-top: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px 24px;
        }

        .footer-powered-link {
          color: #fff;
          font-weight: 600;
          transition: color 0.2s ease;
        }

        .footer-powered-link:hover {
          color: #4299e1;
        }
      `}</style>
    </footer>
  );
}