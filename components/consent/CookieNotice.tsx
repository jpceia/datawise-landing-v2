'use client';

import {useEffect} from 'react';
import {useLocale, useTranslations} from 'next-intl';
import * as CookieConsent from 'vanilla-cookieconsent';
import 'vanilla-cookieconsent/dist/cookieconsent.css';
import './cookie-notice.css';
import {articlePath} from '@/app/[locale]/components/home/links';
import {clearRefusedStorage, MARKETING, refuseByDefault, startTagManager, STATISTICS} from '@/lib/consent';

/** Raise it when a new service or purpose is added: everyone is asked again. */
const REVISION = 1;

let defaultSet = false;

/** Asks for consent and loads Tag Manager only after a yes. */
export default function CookieNotice() {
  const locale = useLocale();
  const t = useTranslations('Cookies');

  useEffect(() => {
    if (!defaultSet) {
      defaultSet = true;
      refuseByDefault();
    }

    const policy = `<a href="${articlePath(locale, '/cookie-policy')}">${t('policy')}</a>`;

    CookieConsent.run({
      revision: REVISION,
      // Cleared cookies are on the main domain, not on `www`.
      cookie: {name: 'dw_consent', expiresAfterDays: 180, domain: window.location.hostname.replace(/^www\./, '')},
      guiOptions: {
        consentModal: {layout: 'box inline', position: 'bottom left', equalWeightButtons: true},
        preferencesModal: {layout: 'box', equalWeightButtons: true}
      },
      categories: {
        necessary: {enabled: true, readOnly: true},
        [STATISTICS]: {autoClear: {cookies: [{name: /^_ga/}, {name: /^_cl(ck|sk)$/}]}},
        [MARKETING]: {autoClear: {cookies: [{name: /^_gcl_/}, {name: /^_fb[pc]$/}]}}
      },
      onConsent: ({cookie}) => startTagManager(cookie.categories),
      // Tags already running cannot be stopped, so the page starts again with the new choice.
      onChange: ({cookie}) => {
        clearRefusedStorage(cookie.categories);
        window.location.reload();
      },
      language: {
        default: locale,
        translations: {
          [locale]: {
            consentModal: {
              title: t('title'),
              description: `${t('description')} ${policy}`,
              acceptAllBtn: t('accept'),
              acceptNecessaryBtn: t('refuse'),
              showPreferencesBtn: t('choose')
            },
            preferencesModal: {
              title: t('preferences'),
              acceptAllBtn: t('accept'),
              acceptNecessaryBtn: t('refuse'),
              savePreferencesBtn: t('save'),
              closeIconLabel: t('close'),
              sections: [
                {description: `${t('intro')} ${policy}`},
                {title: t('necessaryTitle'), description: t('necessaryText'), linkedCategory: 'necessary'},
                {title: t('statisticsTitle'), description: t('statisticsText'), linkedCategory: STATISTICS},
                {title: t('marketingTitle'), description: t('marketingText'), linkedCategory: MARKETING}
              ]
            }
          }
        }
      }
    });

    // Another language rebuilds the notice; the choice stays.
    return () => CookieConsent.reset();
  }, [locale, t]);

  return null;
}
