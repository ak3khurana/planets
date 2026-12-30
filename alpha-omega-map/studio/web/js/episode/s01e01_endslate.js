// S01E01 end slate (16 s, burned in; "Made for Kids" videos get no end screens): the memory verse, then "Next time on
// the Map" with Episode 2's own footage playing in a window (laid underneath this layer in post, see
// out/render/endslate_next.sh), then the logo. Hard cut in from the eye in the hedge.
export const cast = [];
export const NEXT_AT = 5.0, NEXT_DUR = 8.0;

export async function build(S) {
  S.cam({ pos: [0, 1, 5], look: [0, 1, 0], fov: 40 }, { t: 0 });
  S.gfx('endslate', {
    t: 0, dur: 16, verseDur: NEXT_AT, nextDur: NEXT_DUR, window: true,
    verse: 'In the beginning God created the heaven and the earth.', ref: 'Genesis 1:1 (KJV)',
    head: 'NEXT TIME ON THE MAP', next: 'Day Two: is there WATER in the SKY?!', read: 'Read ahead with your family: Genesis 1:6-8',
    mission: 'Tonight, switch off the lights with your family, say "Let there be light!" together, then switch them back on.',
    clue: { n: 1, letter: 'I', total: 8 },
  });
  // the theme carries the verse, ducks under the clips' dialogue, and returns for the logo
  S.music('cue:theme', { t: 0, gain: 0.34, fadeIn: 0.05, dur: NEXT_AT + 0.4, fadeOut: 0.6 });
  S.music('cue:theme', { t: NEXT_AT, gain: 0.12, offset: NEXT_AT, fadeIn: 0.3, dur: NEXT_DUR, fadeOut: 0.5 });
  S.music('cue:theme', { t: NEXT_AT + NEXT_DUR - 0.2, gain: 0.34, offset: NEXT_AT + NEXT_DUR - 0.2, fadeIn: 0.4, dur: 16 - NEXT_AT - NEXT_DUR + 0.2, fadeOut: 2.2 });
  S.sfx('chime', { t: 0.6, gain: 0.25 }).sfx('whoosh', { t: NEXT_AT - 0.25, gain: 0.35 }).sfx('cymbal_swell_reveal', { t: NEXT_AT + NEXT_DUR - 1.2, gain: 0.3 });
  S.at(16);
  S.end();
}
