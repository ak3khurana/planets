// S01E01 episode card: "LET THERE BE LIGHT", hung in the golden hills of the Margins.
import { bumper } from './bumper.js';
export const set = 'margins';
export const cast = [];
export async function build(S, ctx) {
  await bumper(S, ctx, { title: 'LET THERE BE LIGHT', sub: 'EPISODE 1  ·  GENESIS 1:1-5', callout: 'sign_title', tCall: 0.7, at: [-1.0, 2.2], seed: 5,
    cam: { fov: 43, pos: [-0.75, 1.45, 5.6], look: [-1.0, 2.28, 2.2], to: [-0.8, 1.5, 5.15] } });
}
