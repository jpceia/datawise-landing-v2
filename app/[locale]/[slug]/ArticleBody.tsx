import {PortableText, PortableTextComponents} from '@portabletext/react';
import Image from 'next/image';
import type {ArticleHeading} from '@/lib/articleHeadings';
import {pageCx} from '../components/pages/pageCx';

const IMAGE_BASE = `https://cdn.sanity.io/images/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}`;

/** `image-<hash>-<width>x<height>-<format>` → address and size. */
function imageFromRef(ref: string) {
  const [, hash, size, format] = ref.split('-');
  const [width, height] = size.split('x').map(Number);
  return {src: `${IMAGE_BASE}/${hash}-${size}.${format}`, width, height};
}

/** Body of a Sanity article. Every article is written in Portuguese. */
export default function ArticleBody({content, headings}: {content: any[]; headings: ArticleHeading[]}) {
  const idOf = (key?: string) => headings.find(heading => heading.key === key)?.id;
  const components: PortableTextComponents = {
    types: {
      image: ({value}) =>
        value?.asset?._ref ? (
          <figure><Image {...imageFromRef(value.asset._ref)} alt={value.alt || ''} sizes="(max-width: 800px) 100vw, 720px" /></figure>
        ) : null
    },
    block: {
      h1: ({children, value}) => <h2 id={idOf(value._key)}>{children}</h2>,
      h2: ({children, value}) => <h2 id={idOf(value._key)}>{children}</h2>,
      h3: ({children, value}) => <h3 id={idOf(value._key)}>{children}</h3>
    },
    marks: {
      link: ({children, value}) => {
        const external = value?.href?.startsWith('http');
        return (
          <a href={value?.href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
            {children}
          </a>
        );
      }
    }
  };

  return (
    <article className={pageCx('prose')} id="article" lang="pt-PT">
      <PortableText value={content} components={components} />
    </article>
  );
}
