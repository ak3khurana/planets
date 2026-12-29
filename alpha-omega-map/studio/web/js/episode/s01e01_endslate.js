// S01E01 end slate (20 s, burned in; "Made for Kids" videos get no end screens): the memory verse, "Next time on
// the Map: Day Two, the waters above and the waters below!", then the logo. Hard cut in from the eye in the hedge.
export const cast = [];

export async function build(S) {
  S.cam({ pos: [0, 1, 5], look: [0, 1, 0], fov: 40 }, { t: 0 });
  S.gfx('endslate', {
    t: 0, dur: 20, verseDur: 7.5, nextDur: 5.5,
    verse: 'In the beginning God created the heaven and the earth.', ref: 'Genesis 1:1 (KJV)',
    head: 'NEXT TIME ON THE MAP', next: 'Day Two: the waters above and the waters below!', read: 'Read ahead with your family: Genesis 1:6-8',
  });
  S.music('cue:theme', { t: 0, gain: 0.34, fadeIn: 0.05, dur: 20, fadeOut: 3 });
  S.sfx('chime', { t: 0.6, gain: 0.25 }).sfx('harp_gliss_up', { t: 7.4, gain: 0.3 }).sfx('cymbal_swell_reveal', { t: 12.6, gain: 0.35 });
  S.at(20);
  S.end();
}
