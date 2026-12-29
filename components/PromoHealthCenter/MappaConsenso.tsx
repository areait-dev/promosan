'use client';

import { T, useT } from '@/components/Testi';

interface MappaConsensoProps {
  regione: string;
  indirizzo: string;
  googleMapsLink?: string;
  onCarica: () => void;
}

// Al posto della mappa di Google finché non la si chiede: nessuna richiesta esterna.
export default function MappaConsenso({ regione, indirizzo, googleMapsLink, onCarica }: MappaConsensoProps) {
  const t = useT();
  const apri = t('mappa-consenso.apri-in-google-maps', 'Apri in Google Maps');
  const carica = t('mappa-consenso.carica-la-mappa', 'Carica la mappa');

  return (
    <div className="map-container map-consenso">
      <p>{indirizzo}</p>
      <a
        href={googleMapsLink || `https://maps.google.com/?q=${encodeURIComponent(indirizzo)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="map-consenso-link"
        aria-label={`${apri}: sede ${regione}`}
      >
        {apri}
      </a>
      <p>
        <T k="mappa-consenso.la-mappa-e-di-google">La mappa è di Google e può usare cookie.</T>
      </p>
      {/* il nome inizia con il testo visibile e aggiunge la sede */}
      <button type="button" className="map-consenso-btn" onClick={onCarica} aria-label={`${carica}: sede ${regione}`}>
        {carica}
      </button>
    </div>
  );
}
