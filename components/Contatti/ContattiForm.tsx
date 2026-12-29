// src/components/contatti/ContattiForm.tsx
'use client';

import React, { useId, useRef, useState, FormEvent, ChangeEvent } from 'react';
import {
  Send,
  User,
  Mail,
  Building2,
  Phone,
  FileText,
  Briefcase,
  Users,
  MessageCircle,
  Info,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { T, useT } from "@/components/Testi";
import { validatePiva, pivaErrorMessage } from "@/lib/validation/piva";
import { messaggioDiValidazione } from "@/lib/validation/messaggi";
import { trackLead } from "@/lib/analytics";
import { trackMetaEvent } from "@/lib/metaPixel";

interface FormData {
  nome: string;
  email: string;
  azienda: string;
  partitaIva: string;
  telefono: string;
  contatto: string;
  servizio: string;
  dipendenti: string;
  messaggio: string;
  privacy: boolean;
}

interface ContattiFormProps {
  /** 'short' = form breve per le pagine di servizio (Nome, Azienda, Telefono o Email, Dipendenti). */
  variant?: 'full' | 'short';
  /** Valore della select servizio impostato in automatico (es. 'medicina', 'unita-mobili'). */
  service?: string;
  /** Nome del form inviato a GA4 (generate_lead.form_name). */
  formName?: string;
  /** id HTML del contenitore, usato come ancora (#preventivo). */
  id?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ContattiForm({
  variant = 'full',
  service = '',
  formName = 'contatti',
  id,
}: ContattiFormProps = {}) {
  const t = useT();
  const isShort = variant === 'short';
  const submitting = useRef(false);
  // Prefisso univoco per gli id: collega ogni <label> al suo campo.
  const uid = useId();
  const [formData, setFormData] = useState<FormData>({
    nome: '',
    email: '',
    azienda: '',
    partitaIva: '',
    telefono: '',
    contatto: '',
    servizio: service,
    dipendenti: '',
    messaggio: '',
    privacy: false
  });

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [feedback, setFeedback] = useState<string>('');
  const [pivaError, setPivaError] = useState<string>('');
  // Errori per campo (nome del campo -> messaggio), collegati con aria-describedby.
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Centrato, così l'etichetta non resta sotto l'intestazione fissa.
  const showField = (field?: HTMLElement | null) => {
    field?.focus({ preventScroll: true });
    field?.scrollIntoView({ block: 'center' });
  };
  const focusField = (form: HTMLFormElement, name: string) =>
    showField(form.querySelector<HTMLElement>(`[name="${name}"]`));

  // Validazione del browser: il messaggio (in italiano) resta sotto il campo e il focus va sul primo errore.
  const handleInvalid = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const field = e.target as HTMLInputElement;
    setErrors((prev) => ({ ...prev, [field.name]: messaggioDiValidazione(field) }));
    if (field.form?.querySelector(':invalid') === field) showField(field);
  };

  const errorProps = (name: string) => ({
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${uid}-${name}-error` : undefined,
  });

  const fieldError = (name: string) =>
    errors[name] ? (
      <p id={`${uid}-${name}-error`} role="alert" style={{ marginTop: '0.4rem', fontSize: '0.75rem', color: '#991b1b' }}>
        {errors[name]}
      </p>
    ) : null;

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    // L'errore della P.IVA viene mostrato solo al blur: mentre si scrive lo nascondiamo.
    if (name === 'partitaIva') setPivaError('');
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData({
        ...formData,
        [name]: checked
      });
    } else {
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  const handlePivaBlur = () => {
    if (!formData.partitaIva.trim()) return;
    const result = validatePiva(formData.partitaIva);
    setPivaError(result.valid ? '' : pivaErrorMessage(result.error));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    setErrors({});
    // Anti doppio submit (doppio clic / Invio ripetuto prima del re-render).
    if (submitting.current) return;
    submitting.current = true;
    setStatus('loading');
    setFeedback('');

    // Partita IVA facoltativa: si valida solo se compilata.
    if (formData.partitaIva.trim()) {
      const piva = validatePiva(formData.partitaIva);
      if (!piva.valid) {
        setPivaError(pivaErrorMessage(piva.error));
        focusField(form, 'partitaIva');
        setStatus('idle');
        submitting.current = false;
        return;
      }
    }

    // Form breve: un solo campo "Telefono o Email" smistato in base al contenuto.
    let email = formData.email.trim();
    let telefono = formData.telefono.trim();
    if (isShort) {
      const contatto = formData.contatto.trim();
      if (contatto.includes('@')) {
        email = contatto;
        telefono = '';
        if (!EMAIL_RE.test(email)) {
          setStatus('idle');
          setErrors({ contatto: t("contatti-form.email-non-valida", "Inserisci un indirizzo email valido.") });
          focusField(form, 'contatto');
          submitting.current = false;
          return;
        }
      } else {
        telefono = contatto;
        if (contatto.replace(/\D/g, '').length < 6) {
          setStatus('idle');
          setErrors({ contatto: t("contatti-form.telefono-o-email-non-valido", "Inserisci un numero di telefono o un'email validi.") });
          focusField(form, 'contatto');
          submitting.current = false;
          return;
        }
      }
    }

    try {
      const res = await fetch('/api/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, email, telefono, variante: variant })
      });

      const data = await res.json().catch(() => ({}));

      if (data.fieldErrors?.partitaIva) {
        setPivaError(data.fieldErrors.partitaIva);
        focusField(form, 'partitaIva');
      }

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Invio non riuscito. Riprova più tardi.');
      }

      // Invio riuscito (risposta OK dell'API): solo qui parte la conversione.
      trackLead({
        formName,
        service: formData.servizio,
        employees: formData.dipendenti,
        email,
      });
      trackMetaEvent('Lead');
      setStatus('success');
      setFeedback(t("contatti-form.richiesta-inviata", "Grazie, abbiamo ricevuto la tua richiesta. Ti ricontatteremo entro 24 ore lavorative."));
      // submitting resta true: il form è sostituito dal messaggio di conferma.
    } catch (err) {
      submitting.current = false;
      setStatus('error');
      // TypeError = rete assente: il testo del browser è in inglese.
      setFeedback(err instanceof Error && !(err instanceof TypeError) ? err.message : t("contatti-form.si-e-verificato-un-errore-riprova", "Si è verificato un errore. Riprova più tardi."));
    }
  };

  return (
    <div id={id} style={{
      scrollMarginTop: '6rem',
      background: '#ffffff',
      borderRadius: '1rem',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.04)',
      border: '1px solid #e2e8f0',
      overflow: 'hidden',
      width: '100%',
      height: 'fit-content'
    }}>
      <style>{`
        @media (max-width: 768px) {
          .form-container {
            padding: 1.5rem !important;
          }
          .form-grid {
            grid-template-columns: 1fr !important;
            gap: 1.25rem !important;
          }
          .form-grid > div {
            grid-column: span 1 !important;
          }
        }
        
        .form-input-field[aria-invalid="true"] {
          border-color: #dc2626 !important;
        }

        .form-input-field:focus {
          border-color: #2c5282 !important;
          box-shadow: 0 0 0 3px rgba(44, 82, 130, 0.1) !important;
        }
      `}</style>

      {/* Header del form */}
      <div style={{ 
        display: 'flex',
        gap: '1rem',
        alignItems: 'center',
        background: '#f4f8fc',
        padding: '1.25rem 2rem',
        borderBottom: '1px solid #e2e8f0'
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          width: '2.5rem',
          height: '2.5rem',
          background: '#204c84',
          borderRadius: '50%',
          color: '#ffffff',
          flexShrink: 0
        }}>
          <Send size={16} style={{ transform: 'rotate(-10deg)' }} />
        </div>
        <div>
          <h2 style={{ 
            fontSize: '1rem', 
            fontWeight: '800', 
            color: '#1a365d', 
            marginBottom: '0.15rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {isShort ? <T k="contatti-form.richiedi-un-preventivo-titolo">RICHIEDI UN PREVENTIVO</T> : <T k="contatti-form.invia-un-messaggio">INVIA UN MESSAGGIO</T>}
          </h2>
          <p style={{ 
            color: '#475569',
            fontSize: '0.85rem'
          }}>
            {isShort ? <T k="contatti-form.compila-il-form-breve">Lasciaci i tuoi recapiti: ti ricontatteremo entro 24 ore lavorative</T> : <T k="contatti-form.compila-il-form-per-ricevere-un">Compila il form per ricevere un preventivo personalizzato</T>}
          </p>
        </div>
      </div>

      <div className="form-container" style={{ 
        padding: '2rem'
      }}>
        {/* Form */}
        {status === 'success' ? (
          <div
            role="status"
            style={{
              display: 'flex',
              gap: '0.75rem',
              alignItems: 'flex-start',
              padding: '1rem 1.25rem',
              borderRadius: '0.75rem',
              fontSize: '0.95rem',
              lineHeight: 1.5,
              background: '#ecfdf5',
              color: '#065f46',
              border: '1px solid #a7f3d0'
            }}
          >
            <CheckCircle2 size={20} style={{ marginTop: '0.1rem', flexShrink: 0 }} />
            <span>{feedback}</span>
          </div>
        ) : (
        <form onSubmit={handleSubmit} onInvalid={handleInvalid}>
          {/* Griglia - 2 colonne desktop, 1 colonna mobile */}
          <div className="form-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '1.5rem',
            marginBottom: '1.5rem'
          }}>
            {/* Nome */}
            <div>
              <label htmlFor={`${uid}-nome`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <User size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                <T k="contatti-form.nome-e-cognome">Nome e Cognome *</T>
              </label>
              <input 
                type="text" 
                id={`${uid}-nome`}
                aria-required="true"
                autoComplete="name"
                {...errorProps('nome')}
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                required
                placeholder={t("contatti-form.mario-rossi", "Mario Rossi")}
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  transition: 'all 0.2s ease'
                }}
              />
              {fieldError('nome')}
            </div>

            {/* Email */}
            {!isShort && (
            <div>
              <label htmlFor={`${uid}-email`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <Mail size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                <T k="contatti-form.email">Email *</T>
              </label>
              <input 
                type="email" 
                id={`${uid}-email`}
                aria-required="true"
                autoComplete="email"
                {...errorProps('email')}
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder="mario.rossi@email.it"
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  transition: 'all 0.2s ease'
                }}
              />
              {fieldError('email')}
            </div>
            )}

            {/* Azienda */}
            <div>
              <label htmlFor={`${uid}-azienda`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <Building2 size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                <T k="contatti-form.azienda">Azienda</T>
              </label>
              <input 
                type="text" 
                id={`${uid}-azienda`}
                autoComplete="organization"
                name="azienda"
                value={formData.azienda}
                onChange={handleChange}
                placeholder={t("contatti-form.nome-della-tua-azienda", "Nome della tua azienda")}
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  transition: 'all 0.2s ease'
                }}
              />
            </div>

            {/* Partita IVA */}
            {!isShort && (
            <div>
              <label htmlFor={`${uid}-partitaIva`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <FileText size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                <T k="contatti-form.partita-iva-facoltativa">Partita IVA (facoltativa)</T>
              </label>
              <input
                type="text"
                id={`${uid}-partitaIva`}
                name="partitaIva"
                value={formData.partitaIva}
                onChange={handleChange}
                inputMode="numeric"
                onBlur={handlePivaBlur}
                aria-invalid={!!pivaError}
                aria-describedby={pivaError ? 'partitaIva-error' : undefined}
                placeholder="12345678901"
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: `1px solid ${pivaError ? '#dc2626' : '#e2e8f0'}`,
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  transition: 'all 0.2s ease'
                }}
              />
              {pivaError && (
                <p id="partitaIva-error" role="alert" style={{ marginTop: '0.4rem', fontSize: '0.75rem', color: '#991b1b' }}>
                  {pivaError}
                </p>
              )}
            </div>
            )}

            {/* Telefono */}
            <div>
              <label htmlFor={`${uid}-telefono`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <Phone size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                {isShort ? <T k="contatti-form.telefono-o-email">Telefono o Email *</T> : <T k="contatti-form.telefono">Telefono *</T>}
              </label>
              <input 
                type={isShort ? 'text' : 'tel'}
                id={`${uid}-telefono`}
                aria-required="true"
                {...errorProps(isShort ? 'contatto' : 'telefono')}
                name={isShort ? 'contatto' : 'telefono'}
                value={isShort ? formData.contatto : formData.telefono}
                onChange={handleChange}
                required
                autoComplete="tel"
                placeholder={isShort ? t("contatti-form.telefono-o-email-placeholder", "+39 123456789 oppure email") : "+39 123456789"}
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  transition: 'all 0.2s ease'
                }}
              />
              {fieldError(isShort ? 'contatto' : 'telefono')}
            </div>

            {/* Servizio */}
            {!isShort && (
            <div>
              <label htmlFor={`${uid}-servizio`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <Briefcase size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                <T k="contatti-form.servizio-di-interesse">Servizio di interesse *</T>
              </label>
              <select
                id={`${uid}-servizio`}
                {...errorProps('servizio')}
                name="servizio"
                value={formData.servizio}
                onChange={handleChange}
                aria-required="true"
                required 
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  background: '#ffffff',
                  transition: 'all 0.2s ease'
                }}
              >
                <option value=""><T k="contatti-form.seleziona-un-servizio">Seleziona un servizio</T></option>
                <option value="medicina"><T k="contatti-form.medicina-del-lavoro">Medicina del lavoro</T></option>
                <option value="unita-mobili"><T k="contatti-form.unita-mobili">Unità mobili</T></option>
                <option value="welfare"><T k="contatti-form.welfare-aziendale">Welfare aziendale</T></option>
                <option value="sicurezza"><T k="contatti-form.sicurezza-sul-lavoro">Sicurezza sul lavoro</T></option>
                <option value="formazione"><T k="contatti-form.formazione">Formazione</T></option>
              </select>
              {fieldError('servizio')}
            </div>
            )}

            {/* Dipendenti */}
            <div>
              <label htmlFor={`${uid}-dipendenti`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <Users size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                <T k="contatti-form.numero-dipendenti">Numero dipendenti</T>
              </label>
              <select
                id={`${uid}-dipendenti`}
                name="dipendenti"
                value={formData.dipendenti}
                onChange={handleChange}
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  background: '#ffffff',
                  transition: 'all 0.2s ease'
                }}
              >
                <option value=""><T k="contatti-form.seleziona-fascia-dipendenti">Seleziona fascia dipendenti</T></option>
                <option value="1-10"><T k="contatti-form.1-10-dipendenti">1-10 dipendenti</T></option>
                <option value="11-50"><T k="contatti-form.11-50-dipendenti">11-50 dipendenti</T></option>
                <option value="51-200"><T k="contatti-form.51-200-dipendenti">51-200 dipendenti</T></option>
                <option value="200+"><T k="contatti-form.200-dipendenti">200+ dipendenti</T></option>
              </select>
            </div>

            {/* Messaggio - occupa 2 colonne su desktop, 1 su mobile */}
            {!isShort && (
            <div style={{ gridColumn: 'span 2' }}>
              <label htmlFor={`${uid}-messaggio`} style={{
                display: 'block',
                marginBottom: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: '700',
                color: '#1a365d',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <MessageCircle size={14} style={{ marginRight: '0.5rem', color: '#1a365d' }} />
                <T k="contatti-form.messaggio-facoltativo">Messaggio (facoltativo)</T>
              </label>
              <textarea 
                id={`${uid}-messaggio`}
                name="messaggio"
                value={formData.messaggio}
                onChange={handleChange}
                rows={4}
                placeholder={t("contatti-form.descrivici-le-tue-esigenze", "Descrivici le tue esigenze...")}
                className="form-input-field"
                style={{
                  width: '100%',
                  padding: '0.85rem 1rem',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '0.95rem',
                  color: '#334155',
                  transition: 'all 0.2s ease',
                  resize: 'vertical'
                }}
              />
              <p style={{
                marginTop: '0.5rem',
                fontSize: '0.75rem',
                color: '#475569',
                display: 'flex',
                alignItems: 'center',
                gap: '0.25rem'
              }}>
                <Info size={16} style={{ color: '#2b578c' }} />
                <T k="contatti-form.piu-informazioni-ci-fornisci-piu-preciso">Più informazioni ci fornisci, più preciso sarà il nostro preventivo</T>
              </p>
            </div>
            )}
          </div>

          {/* Privacy */}
          <div style={{
            paddingTop: '1rem',
            borderTop: '1px solid #f1f5f9',
            marginBottom: '1.25rem'
          }}>
            <label htmlFor={`${uid}-privacy`} style={{ 
              display: 'flex', 
              gap: '0.75rem', 
              alignItems: 'flex-start',
              fontSize: '0.85rem',
              cursor: 'pointer'
            }}>
              <input 
                type="checkbox" 
                id={`${uid}-privacy`}
                {...errorProps('privacy')}
                name="privacy"
                checked={formData.privacy}
                onChange={handleChange}
                aria-required="true"
                required 
                style={{
                  marginTop: '0.25rem',
                  width: '1rem',
                  height: '1rem',
                  borderRadius: '0.25rem',
                  border: '1px solid #d1d5db',
                  accentColor: '#2b578c',
                  flexShrink: 0,
                  cursor: 'pointer'
                }}
              />
              <span style={{ color: '#475569', lineHeight: 1.5 }}>
                <T k="contatti-form.acconsento-al-trattamento-dei-dati-personali">Acconsento al trattamento dei dati personali secondo la privacy policy di PromoSan.</T>
              </span>
            </label>
              {fieldError('privacy')}
          </div>

          {/* Sicurezza */}
          <div style={{
            display: 'flex',
            gap: '0.4rem',
            alignItems: 'center',
            marginBottom: '1.5rem',
            fontSize: '0.8rem',
            color: '#475569'
          }}>
            <ShieldCheck size={16} style={{ color: '#2b578c' }} />
            <span><T k="contatti-form.i-tuoi-dati-sono-protetti-e">I tuoi dati sono protetti e sicuri</T></span>
          </div>

          {/* Messaggio di feedback (errori) */}
          {status === 'error' && feedback && (
            <div
              role="status"
              style={{
                display: 'flex',
                gap: '0.5rem',
                alignItems: 'flex-start',
                marginBottom: '1.5rem',
                padding: '0.875rem 1rem',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                lineHeight: 1.5,
                background: '#fef2f2',
                color: '#991b1b',
                border: '1px solid #fecaca'
              }}
            >
              <AlertCircle size={16} style={{ marginTop: '0.15rem', flexShrink: 0 }} />
              <span>{feedback}</span>
            </div>
          )}

          {/* Bottone */}
          <button
            type="submit"
            disabled={status === 'loading'}
            style={{
              width: '100%',
              padding: '0.7rem 1.6rem',
              background: 'linear-gradient(135deg, #2c5282, #2b6cb0)',
              color: '#ffffff',
              border: 'none',
              borderRadius: '14px',
              fontSize: '0.95rem',
              fontWeight: '700',
              cursor: status === 'loading' ? 'not-allowed' : 'pointer',
              opacity: status === 'loading' ? 0.7 : 1,
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.2)'
            }}
          >
            {status === 'loading' ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <Send size={16} />
            )}
            {status === 'loading' ? t("contatti-form.invio-in-corso", "Invio in corso...") : t("contatti-form.richiedi-preventivo", "Richiedi preventivo")}
          </button>
        </form>
        )}
      </div>
    </div>
  );
}