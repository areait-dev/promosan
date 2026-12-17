import ContattiForm from '@/components/Contatti/ContattiForm';
import { QUOTE_FORM_ID } from './ServiceHeroCta';

interface Props {
  /** Valore della select servizio del form completo ('medicina' | 'unita-mobili'). */
  service: string;
  /** form_name inviato a GA4 con generate_lead. */
  formName: string;
}

// Form breve in pagina: stesso componente e stesso endpoint (/api/send) di /contatti.
export default function ServiceQuoteSection({ service, formName }: Props) {
  return (
    <section style={{ padding: '4rem 0', background: '#f9fafb' }}>
      <div style={{ maxWidth: '640px', margin: '0 auto', padding: '0 1rem' }}>
        <ContattiForm variant="short" service={service} formName={formName} id={QUOTE_FORM_ID} />
      </div>
    </section>
  );
}
