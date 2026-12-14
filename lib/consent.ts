/** Optional cookie categories of the consent notice. Names are stored in the visitor's cookie: do not rename them. */
export const STATISTICS = 'statistics';
export const MARKETING = 'marketing';

const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID;

type ConsentState = 'granted' | 'denied';

const state = (accepted: boolean): ConsentState => (accepted ? 'granted' : 'denied');

/** Google reads consent commands only as an `arguments` object, not as an array. */
function gtag(..._args: unknown[]) {
  const layer = window as unknown as {dataLayer?: unknown[]};
  layer.dataLayer = layer.dataLayer ?? [];
  // eslint-disable-next-line prefer-rest-params
  layer.dataLayer.push(arguments);
}

/** Everything optional starts refused, so events queued before the answer are not sent later either. */
export function refuseByDefault() {
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    personalization_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted'
  });
}

/** What the advertising services leave in the browser besides cookies. */
const MARKETING_STORAGE = /^(apollo|_gcl_)|_(eventQueue|canTrack)$/;

/** Cookies are cleared by the notice itself; this covers the browser storage. */
export function clearRefusedStorage(accepted: string[]) {
  if (accepted.includes(MARKETING)) return;

  Object.keys(window.localStorage)
    .filter(key => MARKETING_STORAGE.test(key))
    .forEach(key => window.localStorage.removeItem(key));
}

let started = false;

/**
 * Loads Tag Manager with the visitor's choice. Without an accepted category nothing is requested from Google.
 * `cookie_consent_update` is the event the tags in the container wait for.
 */
export function startTagManager(accepted: string[]) {
  const statistics = accepted.includes(STATISTICS);
  const marketing = accepted.includes(MARKETING);

  if (started || !GTM_ID || process.env.NODE_ENV === 'development' || !(statistics || marketing)) return;
  started = true;

  gtag('consent', 'update', {
    analytics_storage: state(statistics),
    ad_storage: state(marketing),
    ad_user_data: state(marketing),
    ad_personalization: state(marketing)
  });

  const layer = (window as unknown as {dataLayer: unknown[]}).dataLayer;
  layer.push({'gtm.start': Date.now(), event: 'gtm.js'});
  layer.push({event: 'cookie_consent_update'});

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.append(script);
}
