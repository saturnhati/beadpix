/* ============ BeadPix renderer: canvas drawing ============ */
(function () {
  'use strict';

  const { LOCKED, UNCOLORED } = window.BEADPIX.core;

  function createRenderer(options) {
    const canvas = options.canvas;
    const ctx = options.ctx;
    const colorFor = options.colorFor;
    const tokenCache = {};

    function cssToken(name) {
      if (!tokenCache[name]) {
        tokenCache[name] = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      }
      return tokenCache[name];
    }

    function beadFill(code) {
      if (code === UNCOLORED) return cssToken('--uncolored');
      const color = colorFor(code);
      return color ? color.hex : cssToken('--line');
    }

    function drawBead(px, py, fill, cell) {
      ctx.fillStyle = fill;
      ctx.fillRect(px, py, cell, cell);
    }

    function draw(frame) {
      const grid = frame.grid;
      const gw = frame.gw;
      const gh = frame.gh;
      const cell = frame.cell;
      const trace = frame.trace;
      const selection = frame.selection;

      canvas.width = gw * cell;
      canvas.height = gh * cell;
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (trace && trace.img && trace.visible) {
        ctx.globalAlpha = trace.opacity;
        ctx.drawImage(trace.img, trace.x, trace.y, trace.img.naturalWidth * trace.scale, trace.img.naturalHeight * trace.scale);
        ctx.globalAlpha = 1;
      }

      for (let y = 0; y < gh; y++) {
        for (let x = 0; x < gw; x++) {
          const code = grid[y * gw + x];
          if (code && code !== LOCKED) {
            drawBead(x * cell, y * cell, beadFill(code), cell);
          }
        }
      }

      if (frame.showGrid) {
        ctx.strokeStyle = 'rgba(232, 241, 255, 0.16)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (let y = 0; y < gh; y++) {
          for (let x = 0; x < gw; x++) {
            if (grid[y * gw + x] === LOCKED) continue;
            const px = x * cell + 0.5, py = y * cell + 0.5;
            ctx.moveTo(px, py); ctx.lineTo(px + cell, py);
            ctx.moveTo(px, py + cell); ctx.lineTo(px + cell, py + cell);
            ctx.moveTo(px, py); ctx.lineTo(px, py + cell);
            ctx.moveTo(px + cell, py); ctx.lineTo(px + cell, py + cell);
          }
        }
        ctx.stroke();
      }

      if (selection) {
        ctx.save();
        ctx.strokeStyle = cssToken('--accent-2');
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(selection.x * cell, selection.y * cell, selection.w * cell, selection.h * cell);
        ctx.setLineDash([]);
        ctx.restore();
      }

      if (frame.moving && frame.moveBuffer) {
        ctx.save();
        ctx.globalAlpha = 0.6;
        frame.moveBuffer.forEach(b => {
          drawBead((b.sx + frame.moveDX) * cell, (b.sy + frame.moveDY) * cell, beadFill(b.code), cell);
        });
        ctx.restore();
      }

      if (frame.pasting && frame.clipboard) {
        ctx.save();
        ctx.globalAlpha = 0.6;
        frame.clipboard.cells.forEach(c => {
          drawBead((frame.pasteCell.x + c.dx) * cell, (frame.pasteCell.y + c.dy) * cell, beadFill(c.code), cell);
        });
        ctx.restore();
      }
    }

    return {
      draw: draw,
      cssToken: cssToken
    };
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.createRenderer = createRenderer;
})();
