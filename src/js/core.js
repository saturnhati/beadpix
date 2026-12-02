/* ============ BeadPix core: pure helpers ============ */
(function () {
  'use strict';

  const UNCOLORED = '@';
  const LOCKED = '#';

  function uid() {
    return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function line(x0, y0, x1, y1) {
    const pts = [];
    let dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    while (true) {
      pts.push([x0, y0]);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 > -dy) { err -= dy; x0 += sx; }
      if (e2 < dx) { err += dx; y0 += sy; }
    }
    return pts;
  }

  function templateGridToDesignGrid(tgrid) {
    return tgrid.map(c => c ? c : LOCKED);
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.core = {
    UNCOLORED: UNCOLORED,
    LOCKED: LOCKED,
    uid: uid,
    line: line,
    templateGridToDesignGrid: templateGridToDesignGrid
  };
})();
