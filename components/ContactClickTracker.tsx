'use client';

import { useEffect } from 'react';
import { trackEmailClick, trackPhoneClick } from '@/lib/analytics';

// Un solo listener delegato su document: copre tutti i link tel: e mailto: del
// sito (navbar, footer, pagine, contenuti da WordPress) senza toccare i singoli <a>.
export default function ContactClickTracker() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[href]');
      const href = a?.getAttribute('href')?.toLowerCase();
      if (!href) return;
      if (href.startsWith('tel:')) trackPhoneClick();
      else if (href.startsWith('mailto:')) trackEmailClick();
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);
  return null;
}
