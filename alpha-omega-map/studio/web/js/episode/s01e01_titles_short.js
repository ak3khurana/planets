// The short main title used by every episode (about 11.5 s): see buildTitles in s01e01_titles.js.
import { buildTitles } from './s01e01_titles.js';
export { set, cast } from './s01e01_titles.js';
export async function build(S, ctx) { return buildTitles(S, ctx, true); }
