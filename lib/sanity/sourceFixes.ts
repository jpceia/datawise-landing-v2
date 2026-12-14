/**
 * Corrections to broken source links in Sanity articles, matched by the stored address.
 * An entry stops having any effect once the article itself is corrected, and can then be deleted.
 */
const SOURCE_FIXES: Record<string, {href: string; label: string} | null> = {
  // Cut at the first space when it was pasted.
  'https://www.mckinsey.com/~/media/mckinsey/business': {
    href: 'https://www.mckinsey.com/~/media/mckinsey/business%20functions/quantumblack/our%20insights/the%20state%20of%20ai/2025/the-state-of-ai-how-organizations-are-rewiring-to-capture-value_final.pdf',
    label: 'The state of AI: How organizations are rewiring to capture value (PDF)'
  },
  // No longer published: the whole reference is removed.
  'https://www2.deloitte.com/content/dam/Deloitte/us/Documents/technology-media-telecommunications/blue-prism-white-paper-final.pdf': null
};

/** Returns the article body with the known broken references corrected or removed. */
export function fixSources(body: any[]): any[] {
  return body.flatMap(block => {
    const link = block.markDefs?.find((mark: any) => mark.href in SOURCE_FIXES);
    if (!link) return [block];

    const fix = SOURCE_FIXES[link.href];
    if (!fix) return [];

    // The text after the link is the rest of the cut address, so it goes too.
    const linked = block.children.findIndex((span: any) => span.marks?.includes(link._key));
    return [{
      ...block,
      markDefs: block.markDefs.map((mark: any) => (mark === link ? {...mark, href: fix.href} : mark)),
      children: [...block.children.slice(0, linked), {...block.children[linked], text: fix.label}]
    }];
  });
}
