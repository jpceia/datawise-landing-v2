import {CSSProperties} from 'react';
import type {ModuleScreen, ScreenBlock} from '@/lib/data/datawiseOs';
import {pageCx} from './pageCx';

function Block({block}: {block: ScreenBlock}) {
  switch (block.kind) {
    case 'kpis':
      return (
        <div className={pageCx('kpis')}>
          {block.items.map(({label, value}) => (
            <div key={label} className={pageCx('kpi')}><span>{label}</span><strong>{value}</strong></div>
          ))}
        </div>
      );
    case 'chips':
      return <div className={pageCx('chips-row')}>{block.items.map(text => <span key={text}>{text}</span>)}</div>;
    case 'table':
      return (
        <div className={pageCx('table-scroll')}>
          <table>
            <thead><tr>{block.head.map(name => <th key={name}>{name}</th>)}</tr></thead>
            <tbody>
              {block.rows.map((row, i) => (
                <tr key={i}>
                  {row.map((cell, j) => (
                    <td key={j}>
                      {typeof cell === 'string' ? cell : <span className={pageCx(`tag ${cell.tone}`)}>{cell.tag}</span>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'board':
      return (
        <div className={pageCx('board')}>
          {block.lanes.map(({name, cards}) => (
            <div key={name} className={pageCx('lane')}>
              <h4>{name}</h4>
              {cards.map(({title, note}) => (
                <div key={title} className={pageCx('card')}>
                  <b>{title}</b>
                  {/* Keep amounts on one line. */}
                  <span>{note.replace(/(\d) (?=\d{3}|€)/g, '$1\u00a0')}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      );
    case 'bars':
      return (
        <>
          <div className={pageCx('bars')}>
            {block.items.map(({label, height}) => <i key={label} style={{'--h': `${height}%`} as CSSProperties} />)}
          </div>
          <div className={pageCx('bars-labels')}>{block.items.map(({label}) => <span key={label}>{label}</span>)}</div>
        </>
      );
    case 'chat':
      return (
        <div className={pageCx('chat')}>
          {block.messages.map(({who, text, sources}) => (
            <p key={text} className={pageCx(who)}>
              {text}
              {sources.length > 0 && <br />}
              {sources.map(source => <cite key={source}>{source}</cite>)}
            </p>
          ))}
        </div>
      );
  }
}

/** Illustrative product screen built in HTML; the data is invented. */
export default function Screen({screen, example}: {screen: ModuleScreen; example: string}) {
  return (
    <figure className={pageCx('screen reveal')} aria-label={`${example}: ${screen.title}`}>
      <div className={pageCx('screen-bar')}>{screen.title}<small>{example}</small></div>
      <div className={pageCx('screen-body')}>
        {screen.blocks.map((block, i) => <Block key={i} block={block} />)}
      </div>
    </figure>
  );
}
