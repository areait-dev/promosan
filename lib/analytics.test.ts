import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trackLead, trackPhoneClick } from './analytics.ts';

let stored: string | null = null;
const calls: unknown[][] = [];
Object.assign(globalThis, {
  localStorage: { getItem: () => stored },
  window: { gtag: (...args: unknown[]) => calls.push(args) },
});

const names = () => calls.splice(0).map((c) => c[1]);
let now = 1_000_000;
Date.now = () => (now += 60_000); // fuori dalla finestra anti doppio invio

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
