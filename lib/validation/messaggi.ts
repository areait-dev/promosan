// Messaggi di validazione dei moduli sempre in italiano: quelli del browser
// seguono la lingua del browser, non quella del sito.

export interface CampoDaValidare {
  type: string;
  validity: { valueMissing: boolean; typeMismatch: boolean };
}

export function messaggioDiValidazione({ type, validity }: CampoDaValidare): string {
  if (validity.valueMissing) {
    if (type === 'checkbox') return 'Seleziona questa casella per continuare.';
    if (type === 'select-one') return "Seleziona una voce dall'elenco.";
    return 'Compila questo campo.';
  }
  if (validity.typeMismatch && type === 'email') return 'Inserisci un indirizzo email valido.';
  return 'Controlla il valore inserito.';
}
