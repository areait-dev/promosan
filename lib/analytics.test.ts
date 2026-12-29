import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deleteGoogleCookies, trackLead, trackPhoneClick } from './analytics.ts';

let stored: string | null = null;
const calls: unknown[][] = [];
Object.assign(globalThis, {
  localStorage: { getItem: () => stored },
  window: { gtag: (...args: unknown[]) => calls.push(args) },
});

const names = () => calls.splice(0).map((c) => c[1]);
let now = 1_000_000;
Date.now = () => (now += 60_000); // fuori dalla finestra anti doppio invio

test('revoca: si cancellano solo i cookie della categoria non accettata', () => {
  const written: string[] = [];
  Object.assign(globalThis.window, { location: { hostname: 'www.promosan.eu' } });
  Object.assign(globalThis, {
    document: {
      get cookie() {
        return '_ga=1; _ga_ABC=2; _gcl_au=3; altro=4';
      },
      set cookie(value: string) {
        written.push(value);
      },
    },
  });
  const deleted = () => [...new Set(written.splice(0).map((c) => c.split('=')[0]))];

  deleteGoogleCookies({ analytics: false, marketing: true });
  assert.ok(written.includes('_ga=; Max-Age=0; path=/; domain=.promosan.eu'));
  assert.deepEqual(deleted(), ['_ga', '_ga_ABC']);
  deleteGoogleCookies({ analytics: true, marketing: false });
  assert.deepEqual(deleted(), ['_gcl_au']);
  deleteGoogleCookies({ analytics: true, marketing: true });
  assert.deepEqual(deleted(), []);
});

test('senza consenso non si accoda nulla', () => {
  for (const value of [null, '{"analytics":false,"marketing":false}', 'non-json']) {
    stored = value;
    trackPhoneClick();
    trackLead({ formName: 'prova' });
  }
  assert.deepEqual(names(), []);
});

test('solo statistiche: nessuna conversione Google Ads', () => {
  stored = '{"analytics":true,"marketing":false}';
  trackLead({ formName: 'prova' });
  assert.deepEqual(names(), ['generate_lead']);
});

test('marketing: parte la conversione', () => {
  stored = '{"analytics":false,"marketing":true}';
  trackLead({ formName: 'prova' });
  assert.deepEqual(names(), ['conversion', 'generate_lead']);
});
