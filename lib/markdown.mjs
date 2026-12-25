// Small Markdown subset: headings (##-####), paragraphs, lists, blockquotes,
// bold, italic and links. Enough for brochure-site copy, with no dependencies.

export const esc = (value) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const inline = (text) =>
  esc(text)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2">$1</a>');

export function markdown(source) {
  const out = [];
  let paragraph = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) out.push(`<p>${inline(paragraph.join(' '))}</p>`);
    paragraph = [];
  };
  const flushList = () => {
    if (list) {
      const items = list.items.map((item) => `<li>${inline(item)}</li>`).join('');
      out.push(`<${list.tag}>${items}</${list.tag}>`);
    }
    list = null;
  };
  const addItem = (tag, text) => {
    flushParagraph();
    if (list?.tag !== tag) {
      flushList();
      list = { tag, items: [] };
    }
    list.items.push(text);
  };

  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trim();
    let match;
    if (!line) {
      flushParagraph();
      flushList();
    } else if ((match = line.match(/^(#{2,4})\s+(.*)$/))) {
      flushParagraph();
      flushList();
      const level = match[1].length;
      out.push(`<h${level}>${inline(match[2])}</h${level}>`);
    } else if ((match = line.match(/^[-*]\s+(.*)$/))) {
      addItem('ul', match[1]);
    } else if ((match = line.match(/^\d+\.\s+(.*)$/))) {
      addItem('ol', match[1]);
    } else if ((match = line.match(/^>\s?(.*)$/))) {
      flushParagraph();
      flushList();
      out.push(`<blockquote><p>${inline(match[1])}</p></blockquote>`);
    } else {
      flushList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  flushList();
  return out.join('\n');
}

// Splits "---\nkey: value\n---\nbody" into { meta, body }.
export function parsePage(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { meta: {}, body: source };
  const meta = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(':');
    if (colon > 0) meta[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
  }
  return { meta, body: match[2] };
}
