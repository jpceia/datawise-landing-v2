import ReactMarkdown, {type Components} from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type {ArticleHeading} from '@/lib/articleHeadings';
import {pageCx} from '../components/pages/pageCx';

/** Markdown body of an article. */
export default function ArticleBody({body, headings}: {body: string; headings: ArticleHeading[]}) {
  const idAt = (line?: number) => headings.find(heading => heading.line === line)?.id;
  const components: Components = {
    h2: ({node, children}) => <h2 id={idAt(node?.position?.start.line)}>{children}</h2>,
    h3: ({node, children}) => <h3 id={idAt(node?.position?.start.line)}>{children}</h3>,
    a: ({href, children}) => {
      const external = href?.startsWith('http');
      return (
        <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
          {children}
        </a>
      );
    }
  };

  return (
    <article className={pageCx('prose')} id="article">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>{body}</ReactMarkdown>
    </article>
  );
}
