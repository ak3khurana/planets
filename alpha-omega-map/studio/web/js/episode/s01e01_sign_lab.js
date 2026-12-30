// S01E01 segment card: THE LIGHT LAB (the letters glow).
import { bumper } from './bumper.js';
export const set = 'lab';
export const cast = [];
export async function build(S, ctx) {
  await bumper(S, ctx, { title: 'THE LIGHT LAB', sub: 'HOW DOES LIGHT WORK?', callout: 'sign_lab', at: [0, 1.6], seed: 11, glow: 0.9,
    cam: { fov: 43, pos: [0.3, 1.45, 5.0], look: [0, 2.28, 1.6], to: [0.2, 1.5, 4.55] } });
}
