export function sanitizeHtml(input: string): string {
  if (!input) return '';
  if (typeof window === 'undefined' || typeof DOMParser === 'undefined') {
    return input;
  }

  const doc = new DOMParser().parseFromString(input, 'text/html');
  const blockedTags = new Set([
    'SCRIPT',
    'STYLE',
    'IFRAME',
    'OBJECT',
    'EMBED',
    'FORM',
    'INPUT',
    'BUTTON',
    'META',
    'LINK',
    'BASE',
  ]);

  const walk = (node: Element) => {
    const children = Array.from(node.children);
    for (const child of children) {
      if (blockedTags.has(child.tagName)) {
        child.remove();
        continue;
      }
      for (const attr of Array.from(child.attributes)) {
        const name = attr.name.toLowerCase();
        // Strip control characters before the scheme check: browsers ignore
        // tabs/newlines inside URLs, so "jav&#x09;ascript:" must not slip through.
        const cleaned = attr.value.trim().toLowerCase();
        // eslint-disable-next-line no-control-regex -- intentional: control chars are the attack being blocked
        const val = cleaned.replace(/[\u0000-\u001F\u007F]/g, '');
        if (name.startsWith('on')) {
          child.removeAttribute(attr.name);
        } else if ((name === 'href' || name === 'src') && /^(javascript|vbscript):/.test(val)) {
          child.removeAttribute(attr.name);
        } else if (name === 'href' && val.startsWith('data:text/html')) {
          child.removeAttribute(attr.name);
        }
      }
      walk(child);
    }
  };

  walk(doc.body);
  return doc.body.innerHTML;
}

export function stripHtml(input: string): string {
  if (!input) return '';
  return input
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function hasRichMarkup(input: string): boolean {
  return /<[a-z][\s\S]*>/i.test(input);
}

export function safeHtmlProps(content: string) {
  return { dangerouslySetInnerHTML: { __html: sanitizeHtml(content) } };
}
