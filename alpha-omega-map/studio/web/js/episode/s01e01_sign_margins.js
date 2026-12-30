// S01E01 segment card: THE MARGINS.
import { bumper } from './bumper.js';
export const set = 'margins';
export const cast = [];
export async function build(S, ctx) {
  await bumper(S, ctx, { title: 'THE MARGINS', sub: 'MEET THE ARK CREW', callout: 'sign_margins', at: [1.2, 1.6], yaw: -12, seed: 7,
    cam: { fov: 43, pos: [0.75, 1.4, 5.0], look: [1.2, 2.28, 1.6], to: [0.85, 1.45, 4.55] } });
}
