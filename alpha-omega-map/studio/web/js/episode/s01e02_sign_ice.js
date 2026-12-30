// S01E02 segment card: PEMBA'S ICE SHELF.
import { bumper } from './bumper.js';
export const set = 'ice';
export const episode = 's01e02';
export const cast = [];
export async function build(S, ctx) {
  await bumper(S, ctx, { title: "PEMBA'S ICE SHELF", sub: 'THE MARGINS  ·  ANTARCTICA', callout: 'sign_ice', at: [0.6, -1.4], yaw: 14, seed: 11,
    cam: { fov: 44, pos: [-0.5, 1.15, 3.6], look: [0.5, 2.1, -1.4], to: [-0.4, 1.2, 3.1] } });
}
