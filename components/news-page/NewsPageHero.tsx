// src/components/news/NewsPageHero.tsx
'use client';

import React from 'react';
import Image from 'next/image';
import { Search } from 'lucide-react';
import { T, useT } from "@/components/Testi";

interface NewsPageHeroProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export default function NewsPageHero({ searchQuery, onSearchChange }: NewsPageHeroProps) {
  const t = useT();
  return (
    <section style={{
      position: 'relative',
      overflow: 'hidden',
      padding: '5rem 0',
      color: '#ffffff'
    }}>
      <Image
        src="/assets/img/news-hero-tablet.png"
        alt=""
        fill
        priority
        style={{ objectFit: 'cover', objectPosition: 'center' }}
      />
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to right, rgba(44,82,130,0.55), rgba(66,153,225,0.4), rgba(44,82,130,0.55))'
      }}></div>
        <div className="photo-veil" style={{ '--veil': 0.45 } as React.CSSProperties} aria-hidden="true" />
      <div style={{
        position: 'relative',
        zIndex: 2,
        maxWidth: '1280px',
        margin: '0 auto',
        padding: '0 1rem'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h1 style={{
            marginBottom: '1.5rem',
            fontSize: 'clamp(2.5rem, 6vw, 3.5rem)',
            fontWeight: '700',
            lineHeight: '1.2',
            color: '#ffffff',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            textShadow: '0 2px 12px rgba(0, 0, 0, 0.35)'
          }}>
            <T k="news-page-hero.news">News</T>
          </h1>
          <p style={{
            margin: '0 auto',
            maxWidth: '600px',
            color: '#ffffff',
            fontSize: '1.25rem',
            opacity: 0.9,
            lineHeight: '1.6'
          }}>
            <T k="news-page-hero.rimani-informato-sulle-ultime-normative-e">Rimani informato sulle ultime normative e innovazioni nel settore della medicina del lavoro</T>
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '2rem' }}>
            <div style={{
              position: 'relative',
              width: '100%',
              maxWidth: '600px'
            }}>
              <label htmlFor="news-search" className="sr-only">
                {t("news-page-hero.cerca-articoli-normative-aggiornamenti", "Cerca articoli, normative, aggiornamenti...")}
              </label>
              <input
                id="news-search"
                type="text"
                placeholder={t("news-page-hero.cerca-articoli-normative-aggiornamenti", "Cerca articoli, normative, aggiornamenti...")}
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: '1rem 1.5rem',
                  color: '#1f2937',
                  background: '#ffffff',
                  border: 'none',
                  borderRadius: '0.75rem',
                  fontSize: '1rem'
                }}
                onFocus={(e) => {
                  e.currentTarget.style.boxShadow = '0 0 0 2px rgba(255,255,255,0.3)';
                }}
                onBlur={(e) => {
                  e.currentTarget.style.boxShadow = 'none';
                }}
              />
              <button
                type="button"
                aria-label="Cerca"
                style={{
                  position: 'absolute',
                  right: '0.25rem',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  width: '44px',
                  height: '44px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <Search size={16} style={{ color: '#9ca3af' }} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}