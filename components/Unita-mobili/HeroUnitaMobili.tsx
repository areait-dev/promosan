'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';

export interface HeroUnitaMobiliProps {
  badge?: string;
  title?: string;
  btn1Label?: string;
  btn1Link?: string;
  btn2Label?: string;
  btn2Link?: string;
  backgroundImage?: string;
  /** Contenuto sotto il titolo (CTA preventivo / telefono). */
  children?: ReactNode;
}

const DEFAULT_BADGE = 'Unità mobili';
const DEFAULT_TITLE = 'PORTIAMO LA MEDICINA DEL LAVORO DIRETTAMENTE DOVE LAVORI';
const DEFAULT_BTN1_LABEL = 'Scopri i vantaggi';
const DEFAULT_BTN1_LINK = '#vantaggi';

export default function HeroUnitaMobili({
  badge = DEFAULT_BADGE,
  title = DEFAULT_TITLE,
  btn1Label = DEFAULT_BTN1_LABEL,
  btn1Link = DEFAULT_BTN1_LINK,
  backgroundImage = '/assets/img/camper5.png',
  children,
}: HeroUnitaMobiliProps = {}) {
  const scrollToContent = () => {
    const heroSection = document.querySelector('section');
    if (heroSection) {
      const rect = heroSection.getBoundingClientRect();
      const scrollPosition = window.pageYOffset + rect.height;

      window.scrollTo({
        top: scrollPosition,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className="hero-servizio relative flex items-center justify-center overflow-hidden px-4 py-16 text-white">
      {/* IMMAGINE DI BACKGROUND */}
      <div className="absolute inset-0 z-0">
        <Image
          src={backgroundImage}
          alt="Unità mobili background"
          fill
          style={{ objectFit: 'cover', objectPosition: 'center' }}
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary/50 to-secondary/40" />
      </div>

      {/* Pattern puntinato sopra l'immagine */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 30%, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px',
        }}
      />

      {/* Contenuto */}
      <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center px-4">
        <div className="text-center">
          {/* Badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-sm font-semibold text-white backdrop-blur-sm">
            <span>{badge}</span>
          </div>

          {/* Titolo */}
          <h1 className="mx-auto mb-8 max-w-3xl text-[2.25rem] font-bold leading-tight text-white [text-shadow:0_2px_10px_rgba(0,0,0,0.3)]">
            {title}
          </h1>

          {/* CTA Buttons */}
          <div className="mb-8 flex flex-row flex-wrap items-center justify-center gap-4">
            {children}
            <a
              href={btn1Link}
              className="inline-block rounded-2xl bg-accent px-7 py-3 font-bold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:text-primary hover:shadow-2xl"
            >
              {btn1Label}
            </a>
          </div>

          {/* Scroll Indicator */}
          <div className="mt-24 flex w-full flex-col items-center pb-8">
            <button
              onClick={scrollToContent}
              className="flex flex-col items-center gap-2 border-none bg-none text-xs font-semibold uppercase tracking-[1.5px] text-white/90 transition-all duration-300 hover:-translate-y-0.5 hover:text-white"
            >
              <span className="hero-scroll-label">Scorri per saperne di più</span>
              <div className="scroll-mouse">
                <span className="scroll-wheel" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Animazione keyframes */}
      <style>{`
        .scroll-mouse {
          width: 22px;
          height: 36px;
          border: 2px solid rgba(255, 255, 255, 0.8);
          border-radius: 12px;
          position: relative;
          margin-top: 0.5rem;
          transition: all 0.3s ease;
        }

        .scroll-wheel {
          display: block;
          width: 4px;
          height: 8px;
          background: #ffffff;
          border-radius: 2px;
          position: absolute;
          left: 50%;
          top: 6px;
          transform: translateX(-50%);
          animation: scrollWheel 1.8s ease-in-out infinite;
        }

        @keyframes scrollWheel {
          0% {
            transform: translate(-50%, 0);
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          50% {
            transform: translate(-50%, 8px);
            opacity: 1;
          }
          100% {
            transform: translate(-50%, 14px);
            opacity: 0;
          }
        }

        @media (max-width: 480px) {
          .hero-scroll-label {
            display: none;
          }
        }

        .hero-servizio {
          min-height: 45vh;
          min-height: 45svh;
        }

        @media (min-width: 768px) and (max-width: 1023px) {
          .hero-servizio {
            min-height: 65vh;
            min-height: 65svh;
          }
        }

        @media (min-width: 1024px) {
          .hero-servizio {
            min-height: 80vh;
            min-height: 80svh;
            max-height: 1000px;
          }
        }
      `}</style>
    </section>
  );
}
