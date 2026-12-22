/* L'atlas: the moving wall of drawings and the screens that grow as you reach them. */
(function () {
  "use strict";
  var ROWS = [   /* brush drawings in media/dessins; neighbours never share a colour */
    "artichaut bar citron persil oursin balance butternut toque morille langoustine carnet fenouil escargot cepe pieces".split(" "),
    "poulet radis calamar girolle saint-jacques huitre caille groseille tablier etiquette poireau sardine minuteur fraise porte-bloc".split(" ")
  ];
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var walls = [].slice.call(document.querySelectorAll("[data-wall]"));
  var rows = [];
  walls.forEach(function (w) {
    var n = +w.getAttribute("data-wall") || 2, start = Math.floor(Math.random() * ROWS[0].length);
    for (var r = 0; r < n; r++) {
      var row = document.createElement("div"), ids = ROWS[r % ROWS.length];
      row.className = "wall-row";
      for (var i = 0; i < ids.length * 2; i++) {   /* twice, so small drawings still fill a wide screen */
        var c = document.createElement("span");
        c.className = "wall-cell";
        var img = new Image();
        img.className = "art"; img.alt = ""; img.decoding = "async"; img.fetchPriority = "low";
        img.src = "media/dessins/" + ids[(i + start) % ids.length] + ".webp?v=1";
        c.appendChild(img);
        row.appendChild(c);
      }
      w.appendChild(row);
      rows.push({ el: row, wall: w, dir: r % 2 ? 1 : -1 });
    }
  });
  if (calm) return;
  /* the screens grow from 94 % as they come into view, on screens with a mouse only: on a touch tablet, rescaling
     something this large every scroll frame stutters */
  var touch = window.matchMedia && matchMedia("(hover: none) and (pointer: coarse)").matches;
  var frames = touch ? [] : [].slice.call(document.querySelectorAll(".shot-frame"));
  var queued = false;
  function paint() {
    queued = false;
    var vh = window.innerHeight, range = Math.min(320, window.innerWidth * 0.34);
    rows.forEach(function (r) {
      var b = r.wall.getBoundingClientRect();
      if (b.bottom < -80 || b.top > vh + 80) return;
      var p = Math.max(0, Math.min(1, (vh - b.top) / (vh + b.height)));
      var x = r.dir < 0 ? -p * range : (p - 1) * range;
      r.el.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
    });
    frames.forEach(function (f) {
      var b = f.getBoundingClientRect();
      if (b.bottom < -80 || b.top > vh + 80) return;
      var p = Math.max(0, Math.min(1, (vh - b.top) / (vh * 0.62)));
      f.style.transform = "scale(" + (0.94 + 0.06 * p).toFixed(4) + ")";
    });
  }
  function ask() { if (!queued) { queued = true; requestAnimationFrame(paint); } }
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  ask();
})();
