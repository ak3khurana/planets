// EP007 loader: shared base (plates, helpers, cut registry) first, then one file per part of the episode.
// Each part file wraps itself in its own function scope and talks to the base only through cut(), trans()
// and the shared helpers, so names never collide between parts.
(function () {
  const base = document.currentScript.src.replace(/[^/]*$/, '');
  for (const f of ['shots_a.js', 'shots_b.js', 'shots_c.js', 'shots_d.js', 'shots_e.js']) document.write('<script src="' + base + f + '"><\/script>');
})();
