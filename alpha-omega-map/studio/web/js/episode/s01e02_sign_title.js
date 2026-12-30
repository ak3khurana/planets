// S01E02 episode card: "THE WATERS ABOVE", hung over the sea of the second day, under the low lid of mist.
import { bumper } from './bumper.js';
export const set = 'waters';
export const episode = 's01e02';
export const cast = [];
export async function build(S, ctx) {
  // the lid is lifted just enough to clear the top of the sign; the sky has not opened yet
  S.after((t) => { ctx.set.state.lift = 0.09; ctx.set.state.wind = 0.15; ctx.set.update(t); });
  await bumper(S, ctx, { title: 'THE WATERS ABOVE', sub: 'EPISODE 2  ·  GENESIS 1:6-8', callout: 'sign_title2', tCall: 0.7, at: [-0.4, 1.2], seed: 6,
    cam: { fov: 46, pos: [-0.1, 1.2, 5.6], look: [-0.4, 1.62, 1.2], to: [-0.15, 1.22, 5.1] } });
}
