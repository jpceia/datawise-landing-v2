import {Fragment} from 'react';

/** Renders a title from the content files: the part inside `<accent>` goes in blue. */
export default function Accent({text}: {text: string}) {
  const parts = text.split(/<\/?accent>/);

  return (
    <>
      {parts.map((part, i) => (i % 2 ? <span key={i}>{part}</span> : <Fragment key={i}>{part}</Fragment>))}
    </>
  );
}
