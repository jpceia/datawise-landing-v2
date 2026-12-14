import {CSSProperties} from 'react';
import Link from 'next/link';
import {useLocale, useTranslations} from 'next-intl';
import SectionHead from './SectionHead';
import {cx} from './cx';
import {GlyphName, glyphSVG} from './isoGlyphs';
import {articlePath, SERVICE_PATHS} from './links';

interface Problem {
  title: string;
  text: string;
  service: string;
}

/** One glyph per problem, in the order of `Home.problems.items`. */
const GLYPHS: GlyphName[] = ['flow', 'sort', 'grid', 'rise', 'route', 'watch'];

/** The owner's problems, each answered by a service. */
export default function Problems() {
  const t = useTranslations('Home.problems');
  const locale = useLocale();

  return (
    <section className={cx('section solutions')} id="solutions" data-theme="light">
      <div className={cx('wrap')}>
        <SectionHead section="problems" />
        <div className={cx('problems')}>
          {(t.raw('items') as Problem[]).map((problem, i) => (
            <Link
              key={SERVICE_PATHS[i]}
              className={cx('problem reveal')}
              href={articlePath(locale, SERVICE_PATHS[i])}
              style={{'--delay': `${(i % 3) * 0.09}s`} as CSSProperties}
            >
              <div className={cx('problem-top')}>
                <span className={cx('index')}>{`0${i + 1}`}</span>
                <span className={cx('glyph')} aria-hidden="true" dangerouslySetInnerHTML={{__html: glyphSVG(GLYPHS[i], cx('lift'))}} />
              </div>
              <h3>{problem.title}</h3>
              <p>{problem.text}</p>
              <span className={cx('more')}>{problem.service}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
