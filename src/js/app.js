/* ============ Hama Editor ============ */
(function () {
  'use strict';

  const STORE_KEY = 'hama-editor:v1';
  const H = window.HAMA;
  const UNCOLORED = '@';
  const LOCKED = '#';

  /* ---------- state ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }
  function save() {
    localStorage.setItem(STORE_KEY, JSON.stringify(state));
  }

  let state = load();
  if (!state || !Array.isArray(state.colors) || !state.colors.length) {
    state = {
      colors: H.DEFAULT_COLORS.map(c => Object.assign({}, c)),
      templates: [],
      designs: []
    };
    save();
  }
  if (!state.sourceMigrated) {
    if (state.templates.length === 1) {
      const t = state.templates[0];
      state.designs.forEach(d => { if (!d.sourceTemplateId) d.sourceTemplateId = t.id; });
    }
    state.sourceMigrated = true;
    save();
  }
  if (!state.colorsMigrated3) {
    state.colors = H.DEFAULT_COLORS.map(c => Object.assign({}, c));
    state.colorsMigrated3 = true;
    save();
  }

  function colorByCode(code) { return state.colors.find(c => c.code === code); }
  function uid() { return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7); }

  let promptResolve = null;
  let confirmResolve = null;
  function promptValue(title, placeholder, value) {
    return new Promise(res => {
      promptResolve = res;
      document.getElementById('prompt-title').textContent = title;
      const inp = document.getElementById('prompt-input');
      inp.placeholder = placeholder || '';
      inp.value = value || '';
      document.getElementById('prompt-modal').classList.remove('hidden');
      inp.focus();
    });
  }
  function settlePrompt(v) {
    document.getElementById('prompt-modal').classList.add('hidden');
    if (promptResolve) { promptResolve(v); promptResolve = null; }
  }
  function confirmValue(message, onlyOk) {
    return new Promise(res => {
      confirmResolve = res;
      document.getElementById('confirm-message').textContent = message;
      document.getElementById('confirm-cancel').style.display = onlyOk ? 'none' : '';
      document.getElementById('confirm-modal').classList.remove('hidden');
    });
  }
  function settleConfirm(v) {
    document.getElementById('confirm-modal').classList.add('hidden');
    if (confirmResolve) { confirmResolve(v); confirmResolve = null; }
  }

  /* ---------- current canvas ---------- */
  let grid = [];
  let gw = 0, gh = 0;
  let curType = null;   // 'template' | 'design' | null
  let curId = null;
  let curName = '';

  let selectedTool = 'pencil';
  let selectedColor = state.colors.length ? state.colors[0].code : null;
  let selectedBrand = 'all';
  let zoom = 1;
  let cell = 20;
  let showGrid = true;

  let traceImg = null;
  let traceScale = 1;
  let traceX = 0, traceY = 0;
  let traceOpacity = 0.5;
  let traceVisible = true;
  let traceMoveMode = false;

  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');

  /* ---------- theme tokens + bead rendering ---------- */
  const tokenCache = {};
  function cssToken(name) {
    if (!tokenCache[name]) {
      tokenCache[name] = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }
    return tokenCache[name];
  }
  function beadFill(code) {
    if (code === UNCOLORED) return cssToken('--uncolored');
    const color = colorByCode(code);
    return color ? color.hex : cssToken('--line');
  }
  function drawBead(px, py, fill) {
    const gap = Math.max(1, Math.floor(cell * 0.08));
    const size = Math.max(1, cell - gap * 2);
    const radius = Math.max(1, size * 0.22);
    ctx.fillStyle = fill;
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(px + gap, py + gap, size, size, radius);
    } else {
      ctx.rect(px + gap, py + gap, size, size);
    }
    ctx.fill();
  }

  /* ---------- tools ---------- */
  const TOOLS = [
    { id: 'pencil', title: 'Penna', icon: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>' },
    { id: 'eraser', title: 'Gomma', icon: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>' },
    { id: 'select', title: 'Seleziona e sposta', icon: '<rect x="4" y="4" width="16" height="16" rx="1" stroke-dasharray="3 3"/><path d="M12 9v6M9 12h6"/>' },
    { id: 'fill', title: 'Riempi', icon: '<path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/>' },
    { id: 'picker', title: 'Contagocce', icon: '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>' },
    { id: 'undo', title: 'Annulla', icon: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>' },
    { id: 'redo', title: 'Ripeti', icon: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13"/>' },
    { id: 'clear', title: 'Svuota tutto', icon: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>' }
  ];

  const SVG_ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

  function renderTools() {
    const box = document.getElementById('tools');
    box.innerHTML = '';
    TOOLS.forEach(t => {
      const b = document.createElement('button');
      b.className = 'tool' + (selectedTool === t.id ? ' active' : '');
      b.innerHTML = '<svg ' + SVG_ATTRS + '>' + t.icon + '</svg>';
      b.title = t.title;
      b.addEventListener('click', () => { selectTool(t.id); });
      box.appendChild(b);
    });
  }
  function selectTool(id) {
    if (id === 'undo') { undo(); return; }
    if (id === 'redo') { redo(); return; }
    if (id === 'clear') { clearAll(); return; }
    if (id !== 'select') { sel = null; selecting = false; moving = false; moveBuffer = null; }
    selectedTool = id;
    renderTools();
    draw();
  }

  /* ---------- history ---------- */
  let history = [];
  let histIdx = -1;
  function snapshot() {
    history = history.slice(0, histIdx + 1);
    history.push(grid.slice());
    histIdx++;
  }
  function undo() {
    if (histIdx > 0) { histIdx--; grid = history[histIdx].slice(); draw(); }
  }
  function redo() {
    if (histIdx < history.length - 1) { histIdx++; grid = history[histIdx].slice(); draw(); }
  }
  async function clearAll() {
    if (!gw) return;
    if (!(await confirmValue('Svuotare tutto il disegno?'))) return;
    snapshot();
    grid = grid.map(c => (c === LOCKED ? LOCKED : null));
    draw();
  }

  /* ---------- canvas ---------- */
  function resizeCanvas() {
    canvas.width = gw * cell;
    canvas.height = gh * cell;
  }
  function baseFit() {
    const wrap = document.getElementById('canvas-wrap');
    const availW = Math.max(60, wrap.clientWidth - 32);
    const availH = Math.max(60, wrap.clientHeight - 32);
    return Math.max(3, Math.floor(Math.min(availW / gw, availH / gh)));
  }
  function applyCell() {
    if (!gw) { draw(); return; }
    cell = Math.max(3, Math.round(baseFit() * zoom));
    draw();
  }
  function fitTrace() {
    if (!traceImg || !gw) return;
    const w = traceImg.naturalWidth, h = traceImg.naturalHeight;
    const cw = gw * cell, ch = gh * cell;
    const scale = Math.min(cw / w, ch / h) * 0.9;
    traceScale = scale;
    traceX = (cw - w * scale) / 2;
    traceY = (ch - h * scale) / 2;
    updateTraceInfo();
  }
  function zoomTraceAt(mx, my, factor) {
    if (!traceImg || !gw) return;
    const s0 = traceScale, s1 = Math.max(0.02, s0 * factor);
    traceX = mx - (mx - traceX) * (s1 / s0);
    traceY = my - (my - traceY) * (s1 / s0);
    traceScale = s1;
    updateTraceInfo();
    draw();
  }
  function zoomTrace(factor) {
    const cw = gw * cell, ch = gh * cell;
    zoomTraceAt(cw / 2, ch / 2, factor);
  }
  function setTraceScale(s) {
    const cw = gw * cell, ch = gh * cell;
    zoomTraceAt(cw / 2, ch / 2, s / traceScale);
  }
  function updateTraceInfo() {
    const el = document.getElementById('trace-info');
    if (!el) return;
    if (!traceImg || !gw) { el.textContent = 'scala: —'; return; }
    el.textContent = '1 px = ' + (traceScale / cell).toFixed(2) + ' celle';
  }
  function updateTraceUI() {
    const mv = document.getElementById('trace-move');
    if (mv) mv.classList.toggle('on', traceMoveMode);
    const tg = document.getElementById('trace-toggle');
    if (tg) tg.textContent = traceVisible ? '●' : '○';
    canvas.style.cursor = (traceMoveMode && traceImg) ? 'move' : 'crosshair';
  }
  function draw() {
    if (!gw) {
      canvas.width = 520; canvas.height = 260;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = cssToken('--canvas');
      ctx.fillRect(0, 0, 520, 260);
      ctx.fillStyle = cssToken('--muted');
      ctx.font = '22px "VT323", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CREA UN TEMPLATE O UN DESIGN', 260, 118);
      ctx.fillText('(pulsanti + a destra)', 260, 150);
      ctx.textAlign = 'left';
      return;
    }
    resizeCanvas();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (traceImg && traceVisible) {
      ctx.globalAlpha = traceOpacity;
      ctx.drawImage(traceImg, traceX, traceY, traceImg.naturalWidth * traceScale, traceImg.naturalHeight * traceScale);
      ctx.globalAlpha = 1;
    }
    for (let y = 0; y < gh; y++) {
      for (let x = 0; x < gw; x++) {
        const code = grid[y * gw + x];
        if (code && code !== LOCKED) {
          drawBead(x * cell, y * cell, beadFill(code));
        }
      }
    }
    if (showGrid) {
      ctx.strokeStyle = 'rgba(232, 241, 255, 0.10)';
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
    if (sel) {
      ctx.save();
      ctx.strokeStyle = cssToken('--accent-2');
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(sel.x * cell, sel.y * cell, sel.w * cell, sel.h * cell);
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (moving && moveBuffer) {
      ctx.save();
      ctx.globalAlpha = 0.6;
      moveBuffer.forEach(b => {
        drawBead((b.sx + moveDX) * cell, (b.sy + moveDY) * cell, beadFill(b.code));
      });
      ctx.restore();
    }
    if (pasting && clipboard) {
      ctx.save();
      ctx.globalAlpha = 0.6;
      clipboard.cells.forEach(c => {
        drawBead((pasteCell.x + c.dx) * cell, (pasteCell.y + c.dy) * cell, beadFill(c.code));
      });
      ctx.restore();
    }
  }

  function cellFromEvent(e) {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor((e.clientX - r.left) / cell);
    const y = Math.floor((e.clientY - r.top) / cell);
    return { x, y };
  }

  function setCell(x, y, code) {
    if (x < 0 || y < 0 || x >= gw || y >= gh) return;
    if (grid[y * gw + x] === LOCKED) return;
    grid[y * gw + x] = code;
  }
  function getCell(x, y) {
    if (x < 0 || y < 0 || x >= gw || y >= gh) return null;
    return grid[y * gw + x];
  }

  function floodFill(x, y, code) {
    if (!gw) return;
    const target = grid[y * gw + x];
    if (target === code) return;
    const stack = [[x, y]];
    while (stack.length) {
      const [cx, cy] = stack.pop();
      if (cx < 0 || cy < 0 || cx >= gw || cy >= gh) continue;
      const idx = cy * gw + cx;
      if (grid[idx] !== target) continue;
      grid[idx] = code;
      stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
    }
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

  /* ---------- painting ---------- */
  let painting = false;
  let lastCell = null;
  let strokeTookSnapshot = false;
  let panning = false;
  let panStartX = 0, panStartY = 0, panStartTX = 0, panStartTY = 0;

  let sel = null;
  let selecting = false;
  let selStart = null;
  let moving = false;
  let moveBuffer = null;
  let moveStartCell = null;
  let moveDX = 0, moveDY = 0;

  let clipboard = null;
  let pasting = false;
  let pasteCell = { x: 0, y: 0 };
  let lastMouseCell = { x: 0, y: 0 };

  function applyToCell(x, y) {
    if (selectedTool === 'pencil') setCell(x, y, isTemplateMode() ? UNCOLORED : selectedColor);
    else if (selectedTool === 'eraser') setCell(x, y, null);
  }

  canvas.addEventListener('mousedown', (e) => {
    if (!gw) return;
    if (pasting && e.button === 0) {
      snapshot();
      clipboard.cells.forEach(c => {
        const dx = pasteCell.x + c.dx, dy = pasteCell.y + c.dy;
        if (dx >= 0 && dy >= 0 && dx < gw && dy < gh && grid[dy * gw + dx] !== LOCKED) {
          grid[dy * gw + dx] = c.code;
        }
      });
      pasting = false;
      draw();
      return;
    }
    if (e.button === 2) { pick(e); return; }
    if (traceMoveMode && traceImg) {
      panning = true;
      panStartX = e.clientX; panStartY = e.clientY;
      panStartTX = traceX; panStartTY = traceY;
      return;
    }
    const { x, y } = cellFromEvent(e);

    if (selectedTool === 'select') {
      if (sel && x >= sel.x && x < sel.x + sel.w && y >= sel.y && y < sel.y + sel.h) {
        snapshot();
        moveBuffer = [];
        for (let yy = sel.y; yy < sel.y + sel.h; yy++) {
          for (let xx = sel.x; xx < sel.x + sel.w; xx++) {
            const code = grid[yy * gw + xx];
            if (code && code !== LOCKED) {
              moveBuffer.push({ sx: xx, sy: yy, code });
              grid[yy * gw + xx] = null;
            }
          }
        }
        moving = true;
        moveStartCell = { x, y };
        moveDX = 0; moveDY = 0;
        draw();
      } else {
        selecting = true;
        selStart = { x, y };
        sel = { x, y, w: 1, h: 1 };
        draw();
      }
      return;
    }

    if (selectedTool === 'fill') {
      if (getCell(x, y) === LOCKED) return;
      snapshot();
      floodFill(x, y, isTemplateMode() ? UNCOLORED : selectedColor);
      draw();
      return;
    }
    if (selectedTool === 'picker') { pick(e); return; }

    snapshot();
    strokeTookSnapshot = true;
    painting = true;
    lastCell = { x, y };
    applyToCell(x, y);
    draw();
  });

  window.addEventListener('mousemove', (e) => {
    if (gw) {
      const c = cellFromEvent(e);
      lastMouseCell = { x: Math.max(0, Math.min(gw - 1, c.x)), y: Math.max(0, Math.min(gh - 1, c.y)) };
    }
    if (pasting) {
      pasteCell = {
        x: Math.max(0, Math.min(gw - clipboard.w, lastMouseCell.x)),
        y: Math.max(0, Math.min(gh - clipboard.h, lastMouseCell.y))
      };
      draw();
      return;
    }
    if (panning) {
      traceX = panStartTX + (e.clientX - panStartX);
      traceY = panStartTY + (e.clientY - panStartY);
      draw();
      return;
    }
    if (selecting) {
      const { x, y } = cellFromEvent(e);
      const cx = Math.max(0, Math.min(gw - 1, x)), cy = Math.max(0, Math.min(gh - 1, y));
      const x0 = Math.min(selStart.x, cx), y0 = Math.min(selStart.y, cy);
      const x1 = Math.max(selStart.x, cx), y1 = Math.max(selStart.y, cy);
      sel = { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
      draw();
      return;
    }
    if (moving) {
      const { x, y } = cellFromEvent(e);
      moveDX = x - moveStartCell.x;
      moveDY = y - moveStartCell.y;
      draw();
      return;
    }
    if (!painting) return;
    const { x, y } = cellFromEvent(e);
    if (lastCell && (lastCell.x !== x || lastCell.y !== y)) {
      line(lastCell.x, lastCell.y, x, y).forEach(([px, py]) => applyToCell(px, py));
      lastCell = { x, y };
      draw();
    }
  });

  window.addEventListener('mouseup', () => {
    if (selecting) {
      selecting = false;
    } else if (moving) {
      moveBuffer.forEach(b => {
        const dx = b.sx + moveDX, dy = b.sy + moveDY;
        if (dx >= 0 && dy >= 0 && dx < gw && dy < gh && grid[dy * gw + dx] !== LOCKED) {
          grid[dy * gw + dx] = b.code;
        }
      });
      moving = false; moveBuffer = null; sel = null;
      draw();
    }
    panning = false;
    painting = false;
    lastCell = null;
    strokeTookSnapshot = false;
  });

  canvas.addEventListener('contextmenu', (e) => { e.preventDefault(); pick(e); });

  function pick(e) {
    if (!gw || isTemplateMode()) return;
    const { x, y } = cellFromEvent(e);
    const code = getCell(x, y);
    if (code && code !== LOCKED && code !== UNCOLORED) { selectedColor = code; renderPalette(); }
  }

  function isTemplateMode() { return curType === 'template'; }

  function copySelection() {
    if (!sel || !gw) return;
    const cells = [];
    for (let yy = sel.y; yy < sel.y + sel.h; yy++) {
      for (let xx = sel.x; xx < sel.x + sel.w; xx++) {
        const code = grid[yy * gw + xx];
        if (code && code !== LOCKED) cells.push({ dx: xx - sel.x, dy: yy - sel.y, code });
      }
    }
    if (cells.length) clipboard = { w: sel.w, h: sel.h, cells };
  }
  function cutSelection() {
    if (!sel || !gw) return;
    copySelection();
    snapshot();
    for (let yy = sel.y; yy < sel.y + sel.h; yy++) {
      for (let xx = sel.x; xx < sel.x + sel.w; xx++) {
        if (grid[yy * gw + xx] !== LOCKED) grid[yy * gw + xx] = null;
      }
    }
    sel = null;
    draw();
  }
  function startPaste() {
    if (!clipboard || !clipboard.cells.length || !gw) return;
    pasting = true;
    pasteCell = {
      x: Math.max(0, Math.min(gw - clipboard.w, lastMouseCell.x)),
      y: Math.max(0, Math.min(gh - clipboard.h, lastMouseCell.y))
    };
    draw();
  }

  /* ---------- palette ---------- */
  function renderPalette() {
    const box = document.getElementById('palette');
    box.innerHTML = '';
    state.colors
      .filter(c => selectedBrand === 'all' || c.brand === selectedBrand)
      .forEach(c => {
        const s = document.createElement('div');
        s.className = 'swatch' + (c.code === selectedColor ? ' selected' : '');
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.style.background = c.hex;
        const nm = document.createElement('span');
        nm.className = 'nm';
        nm.textContent = c.code + (c.name ? ' ' + c.name : '');
        nm.title = c.code + ' — ' + (c.name || '') + (c.brand ? ' (' + c.brand + ')' : '');
        s.appendChild(chip); s.appendChild(nm);
        s.addEventListener('click', () => { selectedColor = c.code; renderPalette(); });
        s.addEventListener('dblclick', () => openColorModal(c));
        s.addEventListener('contextmenu', (e) => { e.preventDefault(); openColorModal(c); });
        box.appendChild(s);
      });
  }

  /* ---------- color modal ---------- */
  let editingColor = null;
  function openColorModal(color) {
    editingColor = color || null;
    document.getElementById('color-modal-title').textContent = color ? 'Modifica colore' : 'Nuovo colore';
    document.getElementById('color-code').value = color ? color.code : '';
    document.getElementById('color-name').value = color ? color.name : '';
    document.getElementById('color-hex').value = color ? color.hex : '#ff0000';
    const cb = document.getElementById('color-brand');
    if (cb.options.length === 0) populateBrandSelect(cb, false);
    cb.value = color ? (color.brand || '') : (selectedBrand === 'all' ? '' : selectedBrand);
    document.getElementById('color-del').style.display = color ? '' : 'none';
    document.getElementById('color-modal').classList.remove('hidden');
  }
  function closeColorModal() {
    document.getElementById('color-modal').classList.add('hidden');
  }
  function populateBrandSelect(sel, includeAll) {
    sel.innerHTML = '';
    const first = document.createElement('option');
    first.value = includeAll ? 'all' : '';
    first.textContent = includeAll ? 'Tutte' : 'Altro';
    sel.appendChild(first);
    (H.BRANDS || []).forEach(b => {
      const o = document.createElement('option');
      o.value = b; o.textContent = b;
      sel.appendChild(o);
    });
  }
  document.getElementById('btn-add-color').addEventListener('click', () => openColorModal(null));
  document.getElementById('color-save').addEventListener('click', () => {
    const code = document.getElementById('color-code').value.trim() || uid();
    const name = document.getElementById('color-name').value.trim() || code;
    const brand = document.getElementById('color-brand').value;
    const hex = document.getElementById('color-hex').value;
    if (editingColor) {
      Object.assign(editingColor, { code, name, brand, hex });
    } else {
      if (colorByCode(code)) { confirmValue('Codice già esistente.', true); return; }
      state.colors.push({ code, name, brand, hex });
    }
    save(); renderPalette(); closeColorModal();
  });
  document.getElementById('color-del').addEventListener('click', async () => {
    if (!editingColor) return;
    const used = grid.includes(editingColor.code);
    if (used && !(await confirmValue('Questo colore è usato nel disegno corrente. Eliminare comunque?'))) return;
    state.colors = state.colors.filter(c => c !== editingColor);
    if (selectedColor === editingColor.code) selectedColor = state.colors.length ? state.colors[0].code : null;
    save(); renderPalette(); draw(); closeColorModal();
  });

  /* ---------- canvas open / doc header ---------- */
  function openCanvas(type, id, name, w, h, cells) {
    grid = cells.slice();
    gw = w; gh = h;
    curType = type; curId = id; curName = name;
    history = []; histIdx = -1;
    snapshot();
    updateDocHeader();
    updateModeUI();
    zoom = 1;
    applyCell();
    if (traceImg) { fitTrace(); draw(); }
  }

  function updateModeUI() {
    const tpl = isTemplateMode();
    document.getElementById('mode-note').classList.toggle('hidden', !tpl);
    document.getElementById('palette').classList.toggle('dim', tpl);
  }

  function updateDocHeader() {
    const kind = document.getElementById('doc-kind');
    const name = document.getElementById('doc-name');
    const size = document.getElementById('doc-size');
    if (!gw) {
      kind.textContent = '—'; kind.style.display = 'none';
      name.value = ''; size.textContent = '';
      return;
    }
    kind.style.display = '';
    kind.textContent = curType === 'template' ? 'TEMPLATE' : 'DESIGN';
    name.value = curName;
    let dims = gw + ' × ' + gh;
    if (curType === 'design' && curId) {
      const d = state.designs.find(x => x.id === curId);
      if (d && d.sourceTemplateId) {
        const tn = templateNameById(d.sourceTemplateId);
        if (tn) dims += ' · da: ' + tn;
      }
    }
    size.textContent = dims;
  }

  /* ---------- templates / designs ---------- */
  function templateGridToDesignGrid(tgrid) {
    return tgrid.map(c => c ? c : LOCKED);
  }
  function templateNameById(id) {
    const t = state.templates.find(x => x.id === id);
    return t ? t.name : null;
  }

  function renderLists() {
    const tl = document.getElementById('template-list');
    tl.innerHTML = '';
    state.templates.forEach(t => {
      const it = document.createElement('div');
      it.className = 'item' + (curType === 'template' && curId === t.id ? ' active' : '');
      const nm = document.createElement('span');
      nm.className = 'nm'; nm.textContent = t.name; nm.title = 'Modifica';
      nm.addEventListener('click', () => openCanvas('template', t.id, t.name, t.width, t.height, t.grid));
      const sz = document.createElement('span');
      sz.className = 'sz'; sz.textContent = t.width + '×' + t.height;
      const use = document.createElement('button');
      use.textContent = '▸'; use.title = 'Nuovo design da questo';
      use.addEventListener('click', async () => {
        const name = await promptValue('Nuovo design dal template', 'Nome del design', t.name);
        if (name == null) return;
        const d = { id: uid(), name: name.trim() || t.name, width: t.width, height: t.height, grid: templateGridToDesignGrid(t.grid), sourceTemplateId: t.id };
        state.designs.push(d); save(); renderLists();
        openCanvas('design', d.id, d.name, d.width, d.height, d.grid);
      });
      const del = document.createElement('button');
      del.textContent = '✕'; del.title = 'Elimina';
      del.addEventListener('click', async () => {
        if (!(await confirmValue('Eliminare il template "' + t.name + '"?'))) return;
        state.templates = state.templates.filter(x => x.id !== t.id);
        save(); renderLists();
      });
      it.appendChild(nm); it.appendChild(sz); it.appendChild(use); it.appendChild(del);
      tl.appendChild(it);
    });

    const dl = document.getElementById('design-list');
    dl.innerHTML = '';
    state.designs.forEach(d => {
      const it = document.createElement('div');
      it.className = 'item' + (curType === 'design' && curId === d.id ? ' active' : '');
      const wrap = document.createElement('div');
      wrap.className = 'nm-wrap';
      const nm = document.createElement('span');
      nm.className = 'nm'; nm.textContent = d.name; nm.title = 'Apri';
      nm.addEventListener('click', () => openCanvas('design', d.id, d.name, d.width, d.height, d.grid));
      wrap.appendChild(nm);
      if (d.sourceTemplateId) {
        const src = document.createElement('span');
        src.className = 'src';
        src.textContent = 'da: ' + (templateNameById(d.sourceTemplateId) || '—');
        wrap.appendChild(src);
      }
      const sz = document.createElement('span');
      sz.className = 'sz'; sz.textContent = d.width + '×' + d.height;
      const del = document.createElement('button');
      del.textContent = '✕'; del.title = 'Elimina';
      del.addEventListener('click', async () => {
        if (!(await confirmValue('Eliminare il design "' + d.name + '"?'))) return;
        state.designs = state.designs.filter(x => x.id !== d.id);
        save(); renderLists();
      });
      it.appendChild(wrap); it.appendChild(sz); it.appendChild(del);
      dl.appendChild(it);
    });
  }

  function newTemplate() {
    document.getElementById('tpl-name').value = '';
    document.getElementById('tpl-w').value = 29;
    document.getElementById('tpl-h').value = 29;
    document.getElementById('tpl-modal').classList.remove('hidden');
  }

  function populateNewSource() {
    const sel = document.getElementById('new-source');
    sel.innerHTML = '';
    const o = document.createElement('option');
    o.value = 'blank'; o.textContent = 'Vuoto';
    sel.appendChild(o);
    state.templates.forEach(t => {
      const o2 = document.createElement('option');
      o2.value = t.id; o2.textContent = 'Template: ' + t.name;
      sel.appendChild(o2);
    });
  }

  function openNewModal() {
    populateNewSource();
    document.getElementById('new-name').value = '';
    document.getElementById('new-source').value = 'blank';
    document.getElementById('new-w').value = 29;
    document.getElementById('new-h').value = 29;
    toggleNewDims();
    document.getElementById('new-modal').classList.remove('hidden');
  }
  function toggleNewDims() {
    document.getElementById('new-dims').style.display =
      document.getElementById('new-source').value === 'blank' ? 'flex' : 'none';
  }
  function createNewDesign() {
    const name = document.getElementById('new-name').value.trim() || 'design';
    const src = document.getElementById('new-source').value;
    if (src === 'blank') {
      const w = Math.max(1, parseInt(document.getElementById('new-w').value, 10) || 29);
      const h = Math.max(1, parseInt(document.getElementById('new-h').value, 10) || 29);
      const d = { id: uid(), name, width: w, height: h, grid: new Array(w * h).fill(null) };
      state.designs.push(d); save(); renderLists();
      openCanvas('design', d.id, d.name, d.width, d.height, d.grid);
    } else {
      const t = state.templates.find(x => x.id === src);
      if (!t) return;
      const d = { id: uid(), name, width: t.width, height: t.height, grid: templateGridToDesignGrid(t.grid), sourceTemplateId: t.id };
      state.designs.push(d); save(); renderLists();
      openCanvas('design', d.id, d.name, d.width, d.height, d.grid);
    }
    document.getElementById('new-modal').classList.add('hidden');
  }

  function saveCurrent() {
    if (!gw) return;
    const name = document.getElementById('doc-name').value.trim() || curName || 'senza nome';
    curName = name;
    if (curType === 'template' && curId) {
      const t = state.templates.find(x => x.id === curId);
      if (t) { t.name = name; t.grid = grid.slice(); }
      save(); renderLists(); updateDocHeader();
    } else if (curType === 'design' && curId) {
      const d = state.designs.find(x => x.id === curId);
      if (d) { d.name = name; d.grid = grid.slice(); }
      save(); renderLists(); updateDocHeader();
    } else {
      const d = { id: uid(), name, width: gw, height: gh, grid: grid.slice() };
      state.designs.push(d); save(); renderLists();
      curType = 'design'; curId = d.id; curName = name;
      updateDocHeader();
    }
  }

  async function saveAsTemplate() {
    if (!gw) return;
    const name = await promptValue('Salva come template', 'Nome del template', curName || 'template');
    if (name == null || !name.trim()) return;
    const t = { id: uid(), name: name.trim() || 'template', width: gw, height: gh, grid: grid.map(c => (c && c !== LOCKED) ? UNCOLORED : null) };
    state.templates.push(t); save(); renderLists();
  }

  /* ---------- count / png / import / export ---------- */
  function beadCount() {
    const counts = {};
    grid.forEach(code => { if (code && code !== LOCKED) counts[code] = (counts[code] || 0) + 1; });
    const uncolored = counts[UNCOLORED] || 0;
    delete counts[UNCOLORED];
    const rows = Object.keys(counts)
      .map(code => ({ code, q: counts[code] }))
      .sort((a, b) => b.q - a.q);
    const box = document.getElementById('count-list');
    box.innerHTML = '';
    if (!rows.length && !uncolored) {
      const empty = document.createElement('p');
      empty.className = 'empty-note';
      empty.textContent = 'Nessuna perlina.';
      box.appendChild(empty);
    }
    if (uncolored > 0) {
      const row = document.createElement('div');
      row.className = 'count-row';
      const chip = document.createElement('span');
      chip.className = 'chip'; chip.style.background = cssToken('--uncolored');
      const n = document.createElement('span');
      n.className = 'n'; n.textContent = 'Da colorare';
      const q = document.createElement('span');
      q.className = 'q'; q.textContent = uncolored;
      row.appendChild(chip); row.appendChild(n); row.appendChild(q);
      box.appendChild(row);
    }
    rows.forEach(r => {
      const c = colorByCode(r.code);
      const row = document.createElement('div');
      row.className = 'count-row';
      const chip = document.createElement('span');
      chip.className = 'chip'; chip.style.background = c ? c.hex : cssToken('--line');
      const n = document.createElement('span');
      n.className = 'n'; n.textContent = (c ? c.code + ' ' + c.name : r.code);
      const q = document.createElement('span');
      q.className = 'q'; q.textContent = r.q;
      row.appendChild(chip); row.appendChild(n); row.appendChild(q);
      box.appendChild(row);
    });
    document.getElementById('count-modal').classList.remove('hidden');
  }

  function exportPNG() {
    if (!gw) return;
    const oldGrid = showGrid, oldVis = traceVisible;
    showGrid = false; traceVisible = false;
    draw();
    const url = canvas.toDataURL('image/png');
    showGrid = oldGrid; traceVisible = oldVis;
    draw();
    const a = document.createElement('a');
    a.href = url;
    a.download = (curName || 'hama') + '.png';
    a.click();
  }

  function exportJSON() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'hama-editor-backup.json';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  function importJSON() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.addEventListener('change', () => {
      const f = input.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const data = JSON.parse(r.result);
          if (!Array.isArray(data.colors) || !Array.isArray(data.templates) || !Array.isArray(data.designs)) throw new Error('bad');
          state = data;
          save(); renderPalette(); renderLists();
          if (selectedColor && !colorByCode(selectedColor)) selectedColor = state.colors.length ? state.colors[0].code : null;
          draw();
        } catch (err) { confirmValue('File non valido.', true); }
      };
      r.readAsText(f);
    });
    input.click();
  }

  /* ---------- header buttons ---------- */
  function init() {
    renderTools();
    renderPalette();
    const bf = document.getElementById('brand-filter');
    populateBrandSelect(bf, true);
    bf.value = selectedBrand;
    bf.addEventListener('change', () => { selectedBrand = bf.value; renderPalette(); });
    renderLists();
    draw();

    document.getElementById('doc-name').addEventListener('change', (e) => { curName = e.target.value.trim(); saveCurrent(); });
    document.getElementById('btn-new').addEventListener('click', openNewModal);
    document.getElementById('btn-new-design').addEventListener('click', openNewModal);
    document.getElementById('btn-new-template').addEventListener('click', newTemplate);
    document.getElementById('btn-save').addEventListener('click', saveCurrent);
    document.getElementById('btn-save-template').addEventListener('click', saveAsTemplate);
    document.getElementById('btn-count').addEventListener('click', beadCount);
    document.getElementById('btn-png').addEventListener('click', exportPNG);
    document.getElementById('btn-import').addEventListener('click', importJSON);
    document.getElementById('btn-export').addEventListener('click', exportJSON);

    document.getElementById('btn-zoom-in').addEventListener('click', () => { zoom = Math.min(4, zoom + 0.25); applyCell(); });
    document.getElementById('btn-zoom-out').addEventListener('click', () => { zoom = Math.max(0.25, zoom - 0.25); applyCell(); });
    document.getElementById('btn-grid').addEventListener('click', () => { showGrid = !showGrid; draw(); });

    window.addEventListener('resize', () => { if (gw) applyCell(); });

    document.getElementById('trace-load').addEventListener('click', () => document.getElementById('trace-file').click());
    document.getElementById('trace-file').addEventListener('change', (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const img = new Image();
      img.onload = () => {
        traceImg = img;
        if (gw) fitTrace(); else { traceScale = 1; traceX = 0; traceY = 0; }
        traceVisible = true;
        updateTraceUI();
        draw();
      };
      img.src = URL.createObjectURL(f);
    });
    document.getElementById('trace-zoom-in').addEventListener('click', () => zoomTrace(1.05));
    document.getElementById('trace-zoom-out').addEventListener('click', () => zoomTrace(1 / 1.05));
    document.getElementById('trace-1to1').addEventListener('click', () => setTraceScale(cell));
    document.getElementById('trace-fit').addEventListener('click', () => { fitTrace(); draw(); });
    document.getElementById('trace-move').addEventListener('click', () => { traceMoveMode = !traceMoveMode; updateTraceUI(); });
    document.getElementById('trace-toggle').addEventListener('click', () => { traceVisible = !traceVisible; updateTraceUI(); draw(); });
    document.getElementById('trace-clear').addEventListener('click', () => { traceImg = null; traceMoveMode = false; updateTraceUI(); updateTraceInfo(); draw(); });
    document.getElementById('trace-opacity').addEventListener('input', (e) => { traceOpacity = e.target.value / 100; draw(); });
    updateTraceUI();

    canvas.addEventListener('wheel', (e) => {
      if (!traceImg || !gw) return;
      e.preventDefault();
      const r = canvas.getBoundingClientRect();
      zoomTraceAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0015));
    }, { passive: false });

    window.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && (e.key === 'c' || e.key === 'C')) { copySelection(); }
      else if (mod && (e.key === 'x' || e.key === 'X')) { cutSelection(); }
      else if (mod && (e.key === 'v' || e.key === 'V')) { e.preventDefault(); startPaste(); }
      else if (e.key === 'Escape') { sel = null; selecting = false; moving = false; moveBuffer = null; pasting = false; draw(); }
    });

    document.getElementById('new-source').addEventListener('change', toggleNewDims);
    document.getElementById('new-ok').addEventListener('click', createNewDesign);
    document.getElementById('new-cancel').addEventListener('click', () => document.getElementById('new-modal').classList.add('hidden'));

    function bindModal(id, onClose) {
      const o = document.getElementById(id);
      o.querySelectorAll('.x').forEach(b => b.addEventListener('click', () => { o.classList.add('hidden'); if (onClose) onClose(); }));
      o.addEventListener('click', (e) => { if (e.target === o) { o.classList.add('hidden'); if (onClose) onClose(); } });
    }
    bindModal('color-modal');
    bindModal('new-modal');
    bindModal('count-modal');
    bindModal('tpl-modal');
    bindModal('prompt-modal', () => settlePrompt(null));
    bindModal('confirm-modal', () => settleConfirm(false));

    document.getElementById('tpl-ok').addEventListener('click', () => {
      const name = document.getElementById('tpl-name').value.trim() || 'template';
      const w = Math.max(1, parseInt(document.getElementById('tpl-w').value, 10) || 29);
      const h = Math.max(1, parseInt(document.getElementById('tpl-h').value, 10) || 29);
      document.getElementById('tpl-modal').classList.add('hidden');
      const t = { id: uid(), name, width: w, height: h, grid: new Array(w * h).fill(null) };
      state.templates.push(t); save(); renderLists();
      openCanvas('template', t.id, t.name, t.width, t.height, t.grid);
    });
    document.getElementById('tpl-cancel').addEventListener('click', () => document.getElementById('tpl-modal').classList.add('hidden'));

    document.getElementById('prompt-ok').addEventListener('click', () => settlePrompt(document.getElementById('prompt-input').value));
    document.getElementById('prompt-cancel').addEventListener('click', () => settlePrompt(null));
    document.getElementById('prompt-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') settlePrompt(document.getElementById('prompt-input').value); });

    document.getElementById('confirm-ok').addEventListener('click', () => settleConfirm(true));
    document.getElementById('confirm-cancel').addEventListener('click', () => settleConfirm(false));
  }

  document.addEventListener('DOMContentLoaded', init);
})();
