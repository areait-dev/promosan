// components/PromoHealthCenter/MappaIframe.tsx
'use client';
import React, { useEffect, useRef, useState } from 'react';

interface MappaIframeProps {
  url: string;
  titolo: string;
}

const MappaIframe = ({ url, titolo }: MappaIframeProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [focused, setFocused] = useState(false);

  // Un iframe di un altro dominio non riceve :focus: quando il focus ci entra,
  // la pagina riceve "blur" e l'iframe risulta l'elemento attivo.
  useEffect(() => {
    const onBlur = () => {
      const iframe = iframeRef.current;
      const active = !!iframe && document.activeElement === iframe;
      setFocused(active);
      if (!active) return;
      // Il browser non sempre porta in vista l'iframe: lo facciamo se è fuori schermo.
      // Con un ritardo, perché il browser può ancora scorrere dopo il "blur".
      setTimeout(() => {
        const { top, bottom } = iframe.getBoundingClientRect();
        if (bottom < 120 || top > window.innerHeight - 40) iframe.scrollIntoView({ block: 'start', behavior: 'instant' });
      }, 150);
    };
    const onFocus = () => setFocused(false);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    // La mappa compare dopo "Carica la mappa": il pulsante sparisce, il focus passa qui.
    iframeRef.current?.focus();
    return () => {
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  return (
    <div className={focused ? 'map-container is-focused' : 'map-container'}>
      <iframe 
        ref={iframeRef}
        src={url}
        width="100%" 
        height="100%" 
        style={{ border: 0, minHeight: '400px', scrollMarginTop: '7rem' }}
        allowFullScreen 
        loading="lazy" 
        referrerPolicy="no-referrer-when-downgrade"
        title={titolo}
        className="map-iframe">
      </iframe>
    </div>
  );
};

export default MappaIframe;