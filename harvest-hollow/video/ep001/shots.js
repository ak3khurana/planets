// EP001 loader: the shot list is split across files to keep each one readable.
(function () {
  const base = document.currentScript.src.replace(/[^/]*$/, '');
  for (const f of ['shots_a.js', 'shots_b.js', 'shots_c.js', 'shots_d.js']) document.write('<script src="' + base + f + '"><\/script>');
})();
