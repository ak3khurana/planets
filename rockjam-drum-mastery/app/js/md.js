/* Tiny markdown dialect shared by the app, the PDF book and the Word builder.
   Blocks:  ## h2   ### h3   #### h4   paragraphs   - bullets   1. numbered
            > quote   [ ] checklist   | tables |
            @pattern id [id...]   @grid id   @scripture Ref | text
            @tip / @warn / @church / @home / @stage / @key  text
            @figure name   @pagebreak
   Inline:  **bold**  *italic*  `BUTTON`                                     */
(function (G) {
  'use strict';
  const DM = (G.DM = G.DM || {});

  function parse(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    const out = [];
    let para = [];
    let list = null;
    const flushPara = () => {
      if (para.length) out.push({ type: 'p', text: para.join(' ') });
      para = [];
    };
    const flushList = () => {
      if (list) out.push(list);
      list = null;
    };
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      const line = raw.trim();
      if (!line) { flushPara(); flushList(); continue; }
      let m;
      if ((m = line.match(/^(#{2,4})\s+(.*)$/))) {
        flushPara(); flushList();
        out.push({ type: 'h' + m[1].length, text: m[2] });
        continue;
      }
      if ((m = line.match(/^@(\w+)\s*(.*)$/))) {
        flushPara(); flushList();
        const kind = m[1];
        const rest = m[2];
        if (kind === 'pattern' || kind === 'grid') out.push({ type: kind, ids: rest.split(/\s+/).filter(Boolean) });
        else if (kind === 'scripture') {
          const [ref, ...t] = rest.split('|');
          out.push({ type: 'scripture', ref: ref.trim(), text: t.join('|').trim() });
        } else if (kind === 'figure') out.push({ type: 'figure', name: rest.trim() });
        else if (kind === 'pagebreak') out.push({ type: 'pagebreak' });
        else out.push({ type: 'callout', kind, text: rest });
        continue;
      }
      if (line.startsWith('|')) {
        flushPara(); flushList();
        const rows = [];
        while (i < lines.length && lines[i].trim().startsWith('|')) {
          const r = lines[i].trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
          if (!r.every((c) => /^:?-{2,}:?$/.test(c))) rows.push(r);
          i++;
        }
        i--;
        out.push({ type: 'table', head: rows[0], rows: rows.slice(1) });
        continue;
      }
      if ((m = line.match(/^>\s?(.*)$/))) {
        flushPara(); flushList();
        const last = out[out.length - 1];
        if (last && last.type === 'quote') last.text += ' ' + m[1];
        else out.push({ type: 'quote', text: m[1] });
        continue;
      }
      if ((m = line.match(/^\[ \]\s+(.*)$/))) {
        flushPara();
        if (!list || list.type !== 'check') { flushList(); list = { type: 'check', items: [] }; }
        list.items.push(m[1]);
        continue;
      }
      if ((m = line.match(/^[-*]\s+(.*)$/))) {
        flushPara();
        if (!list || list.type !== 'ul') { flushList(); list = { type: 'ul', items: [] }; }
        list.items.push(m[1]);
        continue;
      }
      if ((m = line.match(/^\d+[.)]\s+(.*)$/))) {
        flushPara();
        if (!list || list.type !== 'ol') { flushList(); list = { type: 'ol', items: [] }; }
        list.items.push(m[1]);
        continue;
      }
      if (list && /^\s{2,}/.test(raw)) { list.items[list.items.length - 1] += ' ' + line; continue; }
      flushList();
      para.push(line);
    }
    flushPara(); flushList();
    return out;
  }

  /* inline runs: [{text, b, i, code}] */
  function runs(text) {
    const out = [];
    const re = /(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|`[^`]+`)/g;
    let last = 0, m;
    const s = String(text || '');
    while ((m = re.exec(s))) {
      if (m.index > last) out.push({ text: s.slice(last, m.index) });
      const t = m[0];
      if (t.startsWith('**')) out.push({ text: t.slice(2, -2), b: 1 });
      else if (t.startsWith('`')) out.push({ text: t.slice(1, -1), code: 1 });
      else out.push({ text: t.slice(1, -1), i: 1 });
      last = m.index + t.length;
    }
    if (last < s.length) out.push({ text: s.slice(last) });
    return out;
  }

  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  function inline(text) {
    return runs(text).map((r) => {
      const t = esc(r.text);
      if (r.b) return `<strong>${t}</strong>`;
      if (r.i) return `<em>${t}</em>`;
      if (r.code) return `<kbd>${t}</kbd>`;
      return t;
    }).join('');
  }

  DM.md = { parse, runs, inline, esc };
})(typeof window !== 'undefined' ? window : globalThis);
