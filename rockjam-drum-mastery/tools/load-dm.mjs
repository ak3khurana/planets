// Loads the app's shared content and renderers (plain browser scripts) into Node.
import fs from 'fs';
import vm from 'vm';
import path from 'path';
import { fileURLToPath } from 'url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = ['notation', 'md', 'audio', 'data-patterns', 'data-ref', 'course-1', 'course-2', 'course-3', 'course-4', 'figures', 'render-html'];

export function loadDM() {
  if (!globalThis.window) globalThis.window = globalThis;
  for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, 'app/js', f + '.js'), 'utf8'), { filename: f + '.js' });
  return globalThis.DM;
}

// Book structure shared by the PDF and Word builders.
export const PART_BLURB = {
  'Part I — The Heart of the Drummer': 'Why a Christian plays the drums, and the attitude that turns practice into faithful service. Begin here.',
  Appendices: 'Reference tables, the 52-week roadmap, level exams, workbook pages and Scripture for the musician.',
};

export function structure(DM) {
  const parts = [];
  const front = [];
  for (const c of DM.course) {
    if (!/^Part /.test(c.part)) { front.push(c); continue; }
    let p = parts.find((x) => x.name === c.part);
    if (!p) { p = { name: c.part, level: c.level, chapters: [] }; parts.push(p); }
    p.chapters.push(c);
  }
  parts.push({ name: 'Appendices', level: null, chapters: DM.appendix.map((a) => Object.assign({ checks: [] }, a)) });
  for (const p of parts) {
    const m = p.name.match(/^Part ([IVX]+) — (.*)$/);
    p.roman = m ? m[1] : '';
    p.title = m ? m[2].replace(/^Level \d: /, '') : p.name;
    p.levelInfo = p.level != null && /Level/.test(p.name) ? DM.LEVELS[p.level] : null;
    p.blurb = PART_BLURB[p.name] || (p.levelInfo ? p.levelInfo.goal : '');
  }
  return { front, parts };
}

export function chapLabel(c) {
  if (c.id === 'c00') return 'Introduction';
  if (c.id.startsWith('a')) return 'Appendix ' + c.id.slice(1);
  return 'Chapter ' + +c.id.slice(1);
}
export function chapTitle(c) { return c.title.replace(/^Appendix [A-Z] — /, ''); }

export function tempoUnit(DM, p) {
  const t = DM.notation.parseTS(p.ts);
  return DM.notation.isCompound(t) ? 'dotted quarter' : t.d === 8 ? 'eighth note' : 'quarter note';
}
