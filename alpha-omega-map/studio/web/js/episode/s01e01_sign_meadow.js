// S01E01 segment card: MEMORY MEADOW.
import { bumper } from './bumper.js';
export const set = 'margins';
export const cast = [];
export async function build(S, ctx) {
  await bumper(S, ctx, { title: 'MEMORY MEADOW', sub: 'SING IT: GENESIS 1:1', callout: 'sign_meadow', at: [-1.6, 0.6], yaw: 14, seed: 13,
    cam: { fov: 43, pos: [-1.0, 1.4, 4.1], look: [-1.6, 2.28, 0.6], to: [-1.1, 1.45, 3.65] } });
}
