// components/PromoHealthCenter/SediInteractive.tsx
'use client';
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import SediToggle from './SediToggle';
import SedeCard from './SedeCard';
import MappaConsenso from './MappaConsenso';
import { T } from "@/components/Testi";

// Iframe Google Maps: non necessario al render iniziale, caricato solo lato
// client in un chunk separato.
const MappaIframe = dynamic(() => import('./MappaIframe'), {
  ssr: false,
  loading: () => <div className="map-container" aria-hidden="true" />,
});

interface SedeData {
  regione: string;
  indirizzo: string;
  telefono: string;
  email: string;
  mappaUrl: string;
  mappaTitolo: string;
  googleMapsLink?: string;
  image?: string;
}

interface SediInteractiveProps {
  sediData: {
    sicilia: SedeData;
    veneto: SedeData;
    piemonte: SedeData;
  };
  servizi: string[];
}

const SediInteractive = ({ sediData, servizi }: SediInteractiveProps) => {
  const [sedeAttiva, setSedeAttiva] = useState<'sicilia' | 'veneto' | 'piemonte'>('sicilia');
  // Mappe richieste con il pulsante: finché non lo si preme, nessuna richiesta a Google.
  const [mappeCaricate, setMappeCaricate] = useState<string[]>([]);

  return (
    <>
      <SediToggle 
        sedeAttiva={sedeAttiva} 
        setSedeAttiva={setSedeAttiva} 
      />
      
      <div className="sedi-content-grid">
        {/* COLONNA INFO CARD - a sinistra su desktop, sopra su mobile */}
        <div className="sedi-content-right">
          <div id={`sede-${sedeAttiva}`}>
            <SedeCard 
              sede={sedeAttiva}
              data={sediData[sedeAttiva]}
              servizi={servizi}
            />
          </div>
        </div>
        
        {/* COLONNA MAPPA - a destra su desktop, sotto su mobile */}
        <div className="sedi-content-left">
          <div className="sedi-map-wrapper">
            <h2 className="sedi-map-title">
              <T k="sedi-interactive.mappa">Mappa -</T> {sediData[sedeAttiva].regione}
            </h2>
            {mappeCaricate.includes(sedeAttiva) ? (
              <MappaIframe
                key={sedeAttiva}
                url={sediData[sedeAttiva].mappaUrl}
                titolo={sediData[sedeAttiva].mappaTitolo}
              />
            ) : (
              <MappaConsenso
                regione={sediData[sedeAttiva].regione}
                indirizzo={sediData[sedeAttiva].indirizzo}
                googleMapsLink={sediData[sedeAttiva].googleMapsLink}
                onCarica={() => setMappeCaricate((caricate) => [...caricate, sedeAttiva])}
              />
            )}
          </div>
        </div>
      </div>  
    </>
  );
};

export default SediInteractive;