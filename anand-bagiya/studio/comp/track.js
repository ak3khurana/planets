// Where is everyone on screen?  For vertical Shorts: samples the film's cameras and actors
// (no drawing) and prints, per sample, the shot, the speaking actor and each visible actor's x.
// usage: node track.js timeline.json ranges.json out.json [samples_per_second]   (ranges: [[t0, t1], ...] in seconds)
const fs = require('fs');
const C = require('./lib/core');
const RD = require('./render');

async function main() {
  const [tlPath, rangesPath, outPath, rate] = process.argv.slice(2);
  const TL = JSON.parse(fs.readFileSync(tlPath, 'utf8'));
  const ranges = JSON.parse(fs.readFileSync(rangesPath, 'utf8'));
  const step = 1 / (parseFloat(rate) || 8), out = [];
  const talks = TL.perfs.filter((p) => p.kind === 'talk');
  for (const [t0, t1] of ranges) {
    const R = await RD.load(TL, t0, t1);
    const n = Math.round((t1 - t0) / step);
    for (let i = 0; i <= n; i++) {
      const t = t0 + i * step;
      const si = TL.shots.findIndex((s) => t >= s.t0 && t < s.t1);
      const shot = TL.shots[si < 0 ? TL.shots.length - 1 : si];
      const talk = talks.find((p) => t >= p.t0 && t <= p.t1);
      const row = { t: +t.toFixed(3), shot: si, card: shot.card ? shot.card.type : null, talk: talk ? talk.actor : null, actors: {} };
      const plate = R.plates[shot.set];
      if (plate && !shot.card) {
        const [cx, cy, vw] = RD.camAt(R, shot, plate, t);
        const sc = C.W / vw, x0 = cx - vw / 2;
        for (const a of shot.actors || []) {
          if (a.t0 != null && (t < a.t0 || t > a.t1)) continue;
          const b = RD.actorBox(R, plate, a, t);
          const l = (b.l - x0) * sc, r = (b.r - x0) * sc;
          if (r < 0 || l > C.W) continue;
          row.actors[a.id] = [+((l + r) / 2).toFixed(1), +(r - l).toFixed(1)];
        }
      }
      out.push(row);
    }
  }
  fs.writeFileSync(outPath, JSON.stringify(out));
  console.log('tracked', out.length);
}
main().catch((e) => { console.error(e); process.exit(1); });
