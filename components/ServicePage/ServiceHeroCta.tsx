import { T } from '@/components/Testi';

export const SERVICE_PHONE_DISPLAY = '+39 0932-862613';
export const SERVICE_PHONE_HREF = 'tel:+390932862613';
export const QUOTE_FORM_ID = 'preventivo';

// CTA sotto il titolo dell'hero delle pagine di servizio: ancora al form in pagina
// (il layout orizzontale con il secondo pulsante è nell'hero della pagina).
export default function ServiceHeroCta() {
  return (
      <a
        href={`#${QUOTE_FORM_ID}`}
        style={{
          display: 'inline-block',
          padding: '0.7rem clamp(0.8rem, 3vw, 1.6rem)',
          textAlign: 'center',
          fontWeight: 700,
          fontSize: 'clamp(0.78rem, 3.4vw, 0.95rem)',
          backgroundColor: '#ffffff',
          borderRadius: '14px',
          color: '#2c5282',
          textDecoration: 'none',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
        }}
      >
        <T k="service-cta.richiedi-preventivo">Richiedi preventivo</T>
      </a>
  );
}
