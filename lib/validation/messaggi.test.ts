import { test } from 'node:test';
import assert from 'node:assert/strict';
import { messaggioDiValidazione } from './messaggi.ts';

const campo = (type: string, valueMissing: boolean, typeMismatch = false) => ({ type, validity: { valueMissing, typeMismatch } });

test('messaggi di validazione in italiano', () => {
  assert.equal(messaggioDiValidazione(campo('text', true)), 'Compila questo campo.');
  assert.equal(messaggioDiValidazione(campo('checkbox', true)), 'Seleziona questa casella per continuare.');
  assert.equal(messaggioDiValidazione(campo('select-one', true)), "Seleziona una voce dall'elenco.");
  assert.equal(messaggioDiValidazione(campo('email', false, true)), 'Inserisci un indirizzo email valido.');
  assert.equal(messaggioDiValidazione(campo('text', false)), 'Controlla il valore inserito.');
});
