/* ============ BeadPix views: toolbar, palette and lists ============ */
(function () {
  'use strict';

  const SVG_ATTRS = 'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';

  const TOOLS = [
    { id: 'pencil', titleKey: 'tool.pencil', icon: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>' },
    { id: 'eraser', titleKey: 'tool.eraser', icon: '<path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21"/><path d="M22 21H7"/><path d="m5 11 9 9"/>' },
    { id: 'select', titleKey: 'tool.select', icon: '<rect x="4" y="4" width="16" height="16" rx="1" stroke-dasharray="3 3"/><path d="M12 9v6M9 12h6"/>' },
    { id: 'fill', titleKey: 'tool.fill', icon: '<path d="m19 11-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11Z"/><path d="m5 2 5 5"/><path d="M2 13h15"/><path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4Z"/>' },
    { id: 'picker', titleKey: 'tool.picker', icon: '<path d="m2 22 1-1h3l9-9"/><path d="M3 21v-3l9-9"/><path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3l.4.4Z"/>' },
    { id: 'undo', titleKey: 'tool.undo', icon: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>' },
    { id: 'redo', titleKey: 'tool.redo', icon: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13"/>' },
    { id: 'clear', titleKey: 'tool.clear', icon: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><path d="M10 11v6M14 11v6"/>' }
  ];

  function tr(key, vars) {
    return window.BEADPIX.i18n.t(key, vars);
  }

  function renderTools(box, selectedTool, onSelect) {
    box.innerHTML = '';
    TOOLS.forEach(tool => {
      const b = document.createElement('button');
      b.className = 'tool' + (selectedTool === tool.id ? ' active' : '');
      b.innerHTML = '<svg ' + SVG_ATTRS + '>' + tool.icon + '</svg>';
      b.title = tr(tool.titleKey);
      b.addEventListener('click', () => onSelect(tool.id));
      box.appendChild(b);
    });
  }

  function renderPalette(box, colors, brand, selectedColor, handlers) {
    box.innerHTML = '';
    colors
      .filter(c => brand === 'all' || c.brand === brand)
      .forEach(c => {
        const s = document.createElement('div');
        s.className = 'swatch' + (c.code === selectedColor ? ' selected' : '');
        const chip = document.createElement('span');
        chip.className = 'chip';
        chip.style.background = c.hex;
        const nm = document.createElement('span');
        nm.className = 'nm';
        nm.textContent = c.code + (c.name ? ' ' + c.name : '');
        nm.title = c.code + ' · ' + (c.name || '') + (c.brand ? ' (' + c.brand + ')' : '');
        s.appendChild(chip); s.appendChild(nm);
        s.addEventListener('click', () => handlers.onSelect(c.code));
        s.addEventListener('dblclick', () => handlers.onEdit(c));
        s.addEventListener('contextmenu', (e) => { e.preventDefault(); handlers.onEdit(c); });
        box.appendChild(s);
      });
  }

  function renderTemplateList(container, templates, current, handlers) {
    container.innerHTML = '';
    templates.forEach(t => {
      const it = document.createElement('div');
      it.className = 'item' + (current.type === 'template' && current.id === t.id ? ' active' : '');
      const nm = document.createElement('span');
      nm.className = 'nm'; nm.textContent = t.name; nm.title = tr('list.edit');
      nm.addEventListener('click', () => handlers.onOpen(t));
      const sz = document.createElement('span');
      sz.className = 'sz'; sz.textContent = t.width + '×' + t.height;
      const use = document.createElement('button');
      use.textContent = '▸'; use.title = tr('list.useTemplate');
      use.addEventListener('click', () => handlers.onUse(t));
      const del = document.createElement('button');
      del.textContent = '✕'; del.title = tr('list.delete');
      del.addEventListener('click', () => handlers.onDelete(t));
      it.appendChild(nm); it.appendChild(sz); it.appendChild(use); it.appendChild(del);
      container.appendChild(it);
    });
  }

  function renderDesignList(container, designs, current, handlers) {
    container.innerHTML = '';
    designs.forEach(d => {
      const it = document.createElement('div');
      it.className = 'item' + (current.type === 'design' && current.id === d.id ? ' active' : '');
      const wrap = document.createElement('div');
      wrap.className = 'nm-wrap';
      const nm = document.createElement('span');
      nm.className = 'nm'; nm.textContent = d.name; nm.title = tr('list.open');
      nm.addEventListener('click', () => handlers.onOpen(d));
      wrap.appendChild(nm);
      if (d.sourceTemplateId) {
        const src = document.createElement('span');
        src.className = 'src';
        src.textContent = tr('list.from', { name: handlers.sourceName(d) });
        wrap.appendChild(src);
      }
      const sz = document.createElement('span');
      sz.className = 'sz'; sz.textContent = d.width + '×' + d.height;
      const del = document.createElement('button');
      del.textContent = '✕'; del.title = tr('list.delete');
      del.addEventListener('click', () => handlers.onDelete(d));
      it.appendChild(wrap); it.appendChild(sz); it.appendChild(del);
      container.appendChild(it);
    });
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.views = {
    TOOLS: TOOLS,
    renderTools: renderTools,
    renderPalette: renderPalette,
    renderTemplateList: renderTemplateList,
    renderDesignList: renderDesignList
  };
})();
