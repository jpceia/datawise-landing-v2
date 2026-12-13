import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import HomeLanding from '../components/home/HomeLanding';

/** Preview address of the new landing page. Not indexed and not linked from the site. */
export async function generateMetadata({params}: {params: {locale: string}}): Promise<Metadata> {
  const t = await getTranslations({locale: params.locale, namespace: 'Home.metadata'});

  return {
    title: {absolute: t('title')},
    description: t('description'),
    robots: {index: false, follow: false}
  };
}

export default function NewHomePage({params}: {params: {locale: string}}) {
  setRequestLocale(params.locale);

  return <HomeLanding />;
}
