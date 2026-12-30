// S01E02 segment card: THE LAB (weather day).
import { bumper } from './bumper.js';
export const set = 'lab2';
export const episode = 's01e02';
export const cast = [];
export async function build(S, ctx) {
  await bumper(S, ctx, { title: 'THE LAB', sub: 'WEATHER DAY', callout: 'sign_lab2', at: [0.4, 0.2], yaw: -8, seed: 12,
    cam: { fov: 43, pos: [0.0, 1.35, 4.6], look: [0.4, 2.2, 0.2], to: [0.1, 1.4, 4.15] } });
}
