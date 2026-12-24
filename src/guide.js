import { Marked } from 'marked';

const markdownFiles = import.meta.glob('../docs/guide/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const GUIDE_ORDER = [
  'quickstart.md',
  'capabilities.md',
  'examples.md',
  'data-source.md',
  'sql-query.md',
  'cli.md',
  'deployment.md',
  'image-build.md',
  'requirements.md',
  'source-layout.md',
  'grafana-jwt-sso.md',
  'license.md',
];

const baseUrl = `${((import.meta.env && import.meta.env.BASE_URL) || '/').replace(/\/+$/, '')}/`;
const withBase = (path) => `${baseUrl}${String(path).replace(/^\/+/, '')}`;

const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
}[char]));
const stripTags = (value) => String(value ?? '').replace(/<[^>]+>/g, '');
const plainText = (value) => stripTags(String(value ?? '')
  .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'))
  .replace(/[`*_~]/g, '')
  .replace(/\s+/g, ' ')
  .trim();
const languageLabel = (lang = '') => {
  const key = String(lang).toLowerCase();
  if (['bash', 'shell', 'sh', 'zsh'].includes(key)) return 'Shell';
  if (key === 'sql') return 'SQL';
  if (key === 'yaml' || key === 'yml') return 'YAML';
  if (key === 'json') return 'JSON';
  if (key === 'ini') return 'INI';
  if (key === 'http') return 'HTTP';
  return key ? key.toUpperCase() : 'Text';
};

const copyIcon = '<svg class="icon " width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>';
const noticeIcon = '<svg class="icon " width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.6v.1"/></svg>';

const entries = Object.entries(markdownFiles)
  .map(([path, raw]) => {
    const file = path.split('/').pop();
    const slug = file.replace(/\.md$/i, '');
    const heading = String(raw).match(/^#\s+(.+)$/m);
    return {
      path,
      file,
      slug,
      route: `guide-${slug}`,
      raw: String(raw),
      title: heading ? plainText(heading[1]) : slug,
    };
  })
  .sort((a, b) => {
    const ai = GUIDE_ORDER.indexOf(a.file);
    const bi = GUIDE_ORDER.indexOf(b.file);
    if (ai !== -1 || bi !== -1) return (ai === -1 ? Infinity : ai) - (bi === -1 ? Infinity : bi);
    return a.file.localeCompare(b.file);
  });

const fileToRoute = new Map(entries.map((entry) => [entry.file.toLowerCase(), entry.route]));
const firstRoute = entries[0]?.route || '';

function resolveLink(href = '') {
  const value = String(href);
  if (!value) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//') || value.startsWith('#')) {
    if (value.startsWith('/guide/')) return withBase(value);
    return value;
  }
  const hashIndex = value.indexOf('#');
  const pathPart = hashIndex === -1 ? value : value.slice(0, hashIndex);
  const anchor = hashIndex === -1 ? '' : value.slice(hashIndex + 1);
  const clean = pathPart.replace(/^\.\//, '');
  if (/\.md$/i.test(clean)) {
    const route = fileToRoute.get(clean.split('/').pop().toLowerCase());
    if (route) return `#/${route}${anchor ? `/${encodeURIComponent(anchor)}` : ''}`;
    return firstRoute ? `#/${firstRoute}` : '#/';
  }
  if (clean.startsWith('assets/')) return `${withBase(`/guide/${clean}`)}${anchor ? `#${anchor}` : ''}`;
  if (clean.startsWith('/guide/')) return `${withBase(clean)}${anchor ? `#${anchor}` : ''}`;
  if (clean.startsWith('/')) return `${clean}${anchor ? `#${anchor}` : ''}`;
  return value;
}

function resolveImage(src = '') {
  const value = String(src);
  if (!value) return value;
  if (/^[a-z][a-z0-9+.-]*:/i.test(value) || value.startsWith('//')) return value;
  if (value.startsWith('/guide/')) return withBase(value);
  if (value.startsWith('assets/')) return withBase(`/guide/${value}`);
  if (value.startsWith('/')) return withBase(value);
  return value;
}

const marked = new Marked({
  gfm: true,
  renderer: {
    heading({ tokens, depth, id }) {
      const content = this.parser.parseInline(tokens);
      if (depth === 2) return `<h2>${content}</h2>`;
      return `<h${depth}${id ? ` id="${escape(id)}"` : ''}>${content}</h${depth}>`;
    },
    code({ text, lang }) {
      const label = languageLabel(lang);
      return `<div class="code-block"><div class="code-head"><span>${escape(label)}</span><button class="copy-button" type="button" data-copy="${escape(text)}" aria-label="复制">${copyIcon}<span>复制</span></button></div><pre><code>${escape(text)}</code></pre></div>`;
    },
    table(token) {
      const head = token.header.map((cell) => this.parser.parseInline(cell.tokens));
      const labels = head.map((cell) => stripTags(cell));
      const rows = token.rows.map((row) => `<tr>${row.map((cell, index) => `<td data-label="${escape(labels[index] || '')}"><span class="cell-value">${this.parser.parseInline(cell.tokens)}</span></td>`).join('')}</tr>`).join('');
      return `<div class="table-wrap"><table class="doc-table cols-${head.length}"><thead><tr>${head.map((cell) => `<th>${cell}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>`;
    },
    blockquote({ tokens }) {
      return `<aside class="notice">${noticeIcon}${this.parser.parse(tokens)}</aside>`;
    },
    link({ href, title, tokens }) {
      const resolved = resolveLink(href);
      const external = /^https?:\/\//i.test(resolved);
      const titleAttr = title ? ` title="${escape(title)}"` : '';
      const externalAttrs = external ? ' target="_blank" rel="noreferrer"' : '';
      return `<a href="${escape(resolved)}"${titleAttr}${externalAttrs}>${this.parser.parseInline(tokens)}</a>`;
    },
    image({ href, title, text }) {
      const titleAttr = title ? ` title="${escape(title)}"` : '';
      return `<img src="${escape(resolveImage(href))}" alt="${escape(text || '')}"${titleAttr} loading="lazy" decoding="async">`;
    },
  },
});

function renderDocument(entry) {
  const tokens = marked.lexer(entry.raw);
  const preamble = [];
  const sections = [];
  let current = null;
  let description = '';
  let subHeading = 0;

  for (const token of tokens) {
    if (token.type === 'heading' && token.depth === 1) continue;
    if (token.type === 'paragraph' && !description) description = plainText(token.text);
    if (token.type === 'heading' && token.depth === 2) {
      const index = sections.length + 1;
      const id = `section-${index}`;
      subHeading = 0;
      current = { label: plainText(token.text), id, tokens: [token] };
      sections.push(current);
      continue;
    }
    if (current) {
      if (token.type === 'heading' && token.depth > 2) token.id = `${current.id}-${++subHeading}`;
      current.tokens.push(token);
    } else {
      preamble.push(token);
    }
  }

  const toc = sections.map(({ label, id }) => [label, id]);
  const preambleHtml = preamble.length ? marked.parser(preamble) : '';
  const sectionsHtml = sections.map((sectionToken) => {
    const body = marked.parser(sectionToken.tokens);
    return `<section class="doc-section" id="${sectionToken.id}" tabindex="-1">${body}</section>`;
  }).join('');

  const aliases = [entry.file, entry.slug, entry.route].filter(Boolean).join(' ');
  return {
    title: entry.title,
    description: description || entry.title,
    aliases,
    toc,
    html: `${preambleHtml ? `<section class="doc-section" tabindex="-1">${preambleHtml}</section>` : ''}${sectionsHtml}`,
  };
}

export function guidePages() {
  const pages = {};
  const nav = [];
  for (const entry of entries) {
    pages[entry.route] = renderDocument(entry);
    nav.push({ label: entry.title, route: entry.route });
  }
  return { pages, nav };
}
