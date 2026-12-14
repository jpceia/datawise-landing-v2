'use client';

import {FormEvent, InputHTMLAttributes, useState} from 'react';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import {sendGTMEvent} from '@next/third-parties/google';
import {EMPTY_LEAD, LeadData, LeadErrors, submitLead, validateLead} from '@/lib/leadForm';
import {articlePath} from '../home/links';
import {pageCx} from './pageCx';

type Status = 'idle' | 'submitting' | 'success' | 'error';

const INPUTS: {field: Exclude<keyof LeadData, 'message'>; props: InputHTMLAttributes<HTMLInputElement>}[] = [
  {field: 'name', props: {type: 'text', autoComplete: 'name'}},
  {field: 'company', props: {type: 'text', autoComplete: 'organization'}},
  {field: 'email', props: {type: 'email', autoComplete: 'email'}},
  {field: 'phone', props: {type: 'tel', autoComplete: 'tel', placeholder: '+351'}}
];

/** Lead form of a sector page. The sector goes at the top of the message, so it shows in HubSpot. */
export default function LeadForm({sector}: {sector: string}) {
  const t = useTranslations('ContactForm');
  const page = useTranslations('SectorPage');
  const shared = useTranslations('Footer.links');
  const locale = useLocale();
  const [form, setForm] = useState<LeadData>(EMPTY_LEAD);
  const [errors, setErrors] = useState<LeadErrors>({});
  const [status, setStatus] = useState<Status>('idle');

  const change = (field: keyof LeadData, value: string) => {
    setForm(current => ({...current, [field]: value}));
    setErrors(current => ({...current, [field]: undefined}));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validateLead(form, t);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setStatus('submitting');
    try {
      const sent = await submitLead({...form, message: `[${page('tag')}: ${sector}] ${form.message}`.trim()});
      if (!sent) throw new Error('HubSpot rejected the lead');
      sendGTMEvent({event: 'lead_contact', value: 1, sector});
      setStatus('success');
      setForm(EMPTY_LEAD);
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') {
    return (
      <div className={pageCx('form-card')} role="status">
        <h2>{t('successTitle')}</h2>
        <p>{t('successMessage')}</p>
      </div>
    );
  }

  return (
    <div className={pageCx('form-card')} id="contact">
      <h2>{page('formTitle')}</h2>
      <p>{page('formText')}</p>
      <form className={pageCx('form')} onSubmit={submit} noValidate>
        {INPUTS.map(({field, props}) => (
          <label key={field} className={pageCx('field')}>
            {t(field)} *
            <input
              {...props}
              name={field}
              value={form[field]}
              required
              aria-invalid={Boolean(errors[field])}
              onChange={event => change(field, event.target.value)}
            />
            {errors[field] && <span className={pageCx('form-error')} role="alert">{errors[field]}</span>}
          </label>
        ))}
        <label className={pageCx('field field-wide')}>
          {t('message')}
          <textarea
            name="message"
            rows={3}
            value={form.message}
            placeholder={t('messagePlaceholder')}
            onChange={event => change('message', event.target.value)}
          />
        </label>
        <div className={pageCx('form-foot')}>
          {status === 'error' && <p className={pageCx('form-error')} role="alert">{t('errorMessage')}</p>}
          <button type="submit" className={pageCx('button')} disabled={status === 'submitting'}>
            {status === 'submitting' ? t('submitting') : page('submit')}
          </button>
          <p className={pageCx('note')}>
            {page('privacy')} <Link href={articlePath(locale, '/privacy-policy')}>{shared('privacyPolicy')}</Link>.
          </p>
        </div>
      </form>
    </div>
  );
}
