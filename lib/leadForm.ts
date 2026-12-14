const HUBSPOT_PORTAL_ID = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID;
const HUBSPOT_FORM_ID = process.env.NEXT_PUBLIC_HUBSPOT_FORM_ID;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface LeadData {
  name: string;
  company: string;
  email: string;
  phone: string;
  message: string;
}

export type LeadErrors = Partial<Record<keyof LeadData, string>>;

export const EMPTY_LEAD: LeadData = {name: '', company: '', email: '', phone: '', message: ''};

export const hasLeadForm = Boolean(HUBSPOT_PORTAL_ID && HUBSPOT_FORM_ID);

export const isValidEmail = (email: string) => EMAIL_REGEX.test(email.trim());

/** `t` translates the `ContactForm` namespace. */
export function validateLead(
  form: LeadData,
  t: (key: 'requiredField' | 'invalidEmail' | 'invalidPhone') => string
): LeadErrors {
  const errors: LeadErrors = {};
  if (!form.name.trim()) errors.name = t('requiredField');
  if (!form.company.trim()) errors.company = t('requiredField');
  if (!form.email.trim()) errors.email = t('requiredField');
  else if (!EMAIL_REGEX.test(form.email)) errors.email = t('invalidEmail');
  if (!form.phone.trim()) errors.phone = t('requiredField');
  else if (!/^\+?[\d\s()-]{7,}$/.test(form.phone)) errors.phone = t('invalidPhone');
  return errors;
}

/** Sends the lead to the site's HubSpot form. */
export async function submitLead(form: LeadData): Promise<boolean> {
  const response = await fetch(
    `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`,
    {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        fields: [
          {name: 'firstname', value: form.name},
          {name: 'company', value: form.company},
          {name: 'email', value: form.email},
          {name: 'phone', value: form.phone},
          {name: 'message', value: form.message}
        ],
        context: {pageUri: window.location.href, pageName: document.title}
      })
    }
  );
  return response.ok;
}
