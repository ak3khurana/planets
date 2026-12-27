/* Turns parsed course blocks into HTML. Used by the app and the PDF book.
   opts.pattern(id, kind) -> HTML for an exercise; opts.figure(name, fig) -> HTML for a figure. */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});
  const LABEL = { tip: 'Practice tip', warn: 'Caution', church: 'In the church', home: 'At home', stage: 'On stage', key: 'Key idea' };

  function tableHTML(head, rows, widths, cls) {
    const md = DM.md;
    const cols = widths ? `<colgroup>${widths.map((w) => `<col style="width:${w}%">`).join('')}</colgroup>` : '';
    return `<div class="tbl-wrap"><table class="${cls || ''}">${cols}<thead><tr>${head.map((h) => `<th>${md.inline(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => `<td data-l="${md.esc(head[i] || '')}">${md.inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  }

  function figureHTML(name, opts) {
    const fig = DM.figure(name);
    if (!fig) return '';
    if (opts && opts.figure) {
      const r = opts.figure(name, fig);
      if (r != null) return r;
    }
    if (fig.kind === 'table') return tableHTML(fig.head, fig.rows, fig.widths, 'fig-table' + (fig.rows.length > 4 && fig.head.length > 3 ? ' stack' : ''));
    return `<figure class="fig fig-${name}">${fig.svg}${fig.caption && name !== 'levels' ? `<figcaption>${DM.md.esc(fig.caption)}</figcaption>` : ''}</figure>`;
  }

  function blocksToHTML(blocks, opts) {
    const md = DM.md;
    opts = opts || {};
    return blocks.map((b) => {
      switch (b.type) {
        case 'h2': return `<h2>${md.inline(b.text)}</h2>`;
        case 'h3': return `<h3>${md.inline(b.text)}</h3>`;
        case 'h4': return `<h4>${md.inline(b.text)}</h4>`;
        case 'p': return `<p>${md.inline(b.text)}</p>`;
        case 'ul': return `<ul>${b.items.map((i) => `<li>${md.inline(i)}</li>`).join('')}</ul>`;
        case 'ol': return `<ol>${b.items.map((i) => `<li>${md.inline(i)}</li>`).join('')}</ol>`;
        case 'check': return `<ul class="checklist">${b.items.map((i) => `<li><span class="box"></span>${md.inline(i)}</li>`).join('')}</ul>`;
        case 'quote': return `<blockquote class="prayer">${md.inline(b.text)}</blockquote>`;
        case 'scripture': return `<blockquote class="scripture"><p>${md.inline(b.text)}</p><cite>${md.esc(b.ref)} (KJV)</cite></blockquote>`;
        case 'callout': return `<aside class="callout callout-${b.kind}"><b>${LABEL[b.kind] || 'Note'}</b><p>${md.inline(b.text)}</p></aside>`;
        case 'table': return tableHTML(b.head, b.rows, null, b.head.length > 3 ? 'stack' : '');
        case 'figure': return figureHTML(b.name, opts);
        case 'pattern':
        case 'grid': return b.ids.map((id) => (opts.pattern ? opts.pattern(id, b.type) : '')).join('');
        case 'pagebreak': return '<div class="pagebreak"></div>';
        default: return '';
      }
    }).join('\n');
  }

  DM.html = { blocksToHTML, tableHTML, figureHTML, LABEL };
})(typeof window !== 'undefined' ? window : globalThis);
