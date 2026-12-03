/* ============ BeadPix i18n: Italian and English ============ */
(function () {
  'use strict';

  const STORAGE_KEY = 'beadpix:lang';

  const STRINGS = {
    it: {
      'lang.label': 'Lingua',
      'doc.placeholder': 'nome progetto',
      'doc.none': 'n/d',
      'doc.template': 'TEMPLATE',
      'doc.design': 'DESIGN',
      'btn.new': 'Nuovo',
      'btn.save': 'Salva',
      'btn.saveTemplate': 'Salva come template',
      'btn.count': 'Conteggio',
      'btn.import': 'Importa',
      'btn.export': 'Esporta',
      'btn.zoomOut': 'Zoom -',
      'btn.zoomIn': 'Zoom +',
      'btn.grid': 'Griglia',
      'btn.delete': 'Elimina',
      'btn.cancel': 'Annulla',
      'btn.create': 'Crea',
      'btn.ok': 'OK',

      'trace.head': 'TRACING',
      'trace.load': 'Carica immagine',
      'trace.zoomOut': 'Riduci (passo fine)',
      'trace.zoomIn': 'Ingrandisci (passo fine)',
      'trace.oneToOne': '1 pixel = 1 cella',
      'trace.fit': 'Adatta alla griglia',
      'trace.fitShort': 'Adatta',
      'trace.infoNone': 'scala: n/d',
      'trace.infoCells': '1 px = {n} celle',
      'trace.move': 'Sposta immagine (trascina sul canvas)',
      'trace.moveShort': 'Sposta',
      'trace.toggle': 'Mostra/nascondi',
      'trace.clear': 'Rimuovi immagine',
      'trace.opacity': 'Opacità',

      'palette.head': 'PERLINE',
      'palette.filter': 'Filtra per marca',
      'palette.add': 'Aggiungi colore',
      'brand.all': 'Tutte',
      'brand.other': 'Altro',
      'mode.note': 'Template: penna = perlina · gomma = vuoto',

      'canvas.empty': 'CREA UN TEMPLATE O UN DESIGN',
      'canvas.emptyHint': '(pulsanti + a destra)',

      'list.template': 'TEMPLATE',
      'list.templateHint': 'Clicca un template per modificarlo · ▸ per usarlo come nuovo design',
      'list.design': 'DESIGN',
      'list.edit': 'Modifica',
      'list.useTemplate': 'Nuovo design da questo',
      'list.delete': 'Elimina',
      'list.open': 'Apri',
      'list.from': 'da: {name}',
      'doc.from': ' · da: {name}',
      'list.none': 'n/d',

      'modal.color': 'Colore',
      'modal.code': 'Codice',
      'modal.name': 'Nome',
      'modal.brand': 'Marca',
      'modal.colorLabel': 'Colore',
      'modal.newDesign': 'Nuovo design',
      'modal.designName': 'nome design',
      'modal.from': 'Da',
      'modal.width': 'Larghezza (perline)',
      'modal.height': 'Altezza (perline)',
      'modal.count': 'Conteggio perline',
      'modal.newTemplate': 'Nuovo template',
      'modal.templateName': 'nome template',
      'modal.prompt': 'Titolo',
      'modal.confirm': 'Conferma',

      'color.editTitle': 'Modifica colore',
      'color.newTitle': 'Nuovo colore',
      'color.exists': 'Codice già esistente.',
      'color.used': 'Questo colore è usato nel disegno corrente. Eliminare comunque?',
      'confirm.clear': 'Svuotare tutto il disegno?',

      'design.untitled': 'senza nome',
      'design.defaultName': 'design',
      'template.defaultName': 'template',
      'template.newDesignTitle': 'Nuovo design dal template',
      'template.designName': 'Nome del design',
      'template.delete': 'Eliminare il template "{name}"?',
      'design.delete': 'Eliminare il design "{name}"?',
      'template.saveTitle': 'Salva come template',
      'template.namePrompt': 'Nome del template',
      'source.blank': 'Vuoto',
      'source.template': 'Template: {name}',

      'count.uncolored': 'Da colorare',
      'count.empty': 'Nessuna perlina.',
      'import.invalid': 'File non valido.',

      'tool.pencil': 'Penna',
      'tool.eraser': 'Gomma',
      'tool.select': 'Seleziona e sposta',
      'tool.fill': 'Riempi',
      'tool.picker': 'Contagocce',
      'tool.undo': 'Annulla',
      'tool.redo': 'Ripeti',
      'tool.clear': 'Svuota tutto',

      'gate.title': 'BeadPix è per desktop',
      'gate.body': "L'editor usa tre pannelli e il mouse. Apri la demo da un computer, oppure allarga la finestra."
    },

    en: {
      'lang.label': 'Language',
      'doc.placeholder': 'project name',
      'doc.none': 'n/a',
      'doc.template': 'TEMPLATE',
      'doc.design': 'DESIGN',
      'btn.new': 'New',
      'btn.save': 'Save',
      'btn.saveTemplate': 'Save as template',
      'btn.count': 'Count',
      'btn.import': 'Import',
      'btn.export': 'Export',
      'btn.zoomOut': 'Zoom -',
      'btn.zoomIn': 'Zoom +',
      'btn.grid': 'Grid',
      'btn.delete': 'Delete',
      'btn.cancel': 'Cancel',
      'btn.create': 'Create',
      'btn.ok': 'OK',

      'trace.head': 'TRACING',
      'trace.load': 'Load image',
      'trace.zoomOut': 'Zoom out (fine step)',
      'trace.zoomIn': 'Zoom in (fine step)',
      'trace.oneToOne': '1 pixel = 1 cell',
      'trace.fit': 'Fit to grid',
      'trace.fitShort': 'Fit',
      'trace.infoNone': 'scale: n/a',
      'trace.infoCells': '1 px = {n} cells',
      'trace.move': 'Move image (drag on canvas)',
      'trace.moveShort': 'Move',
      'trace.toggle': 'Show/hide',
      'trace.clear': 'Remove image',
      'trace.opacity': 'Opacity',

      'palette.head': 'BEADS',
      'palette.filter': 'Filter by brand',
      'palette.add': 'Add color',
      'brand.all': 'All',
      'brand.other': 'Other',
      'mode.note': 'Template: pencil = bead · eraser = empty',

      'canvas.empty': 'CREATE A TEMPLATE OR A DESIGN',
      'canvas.emptyHint': '(+ buttons on the right)',

      'list.template': 'TEMPLATE',
      'list.templateHint': 'Click a template to edit it · ▸ to use it as a new design',
      'list.design': 'DESIGN',
      'list.edit': 'Edit',
      'list.useTemplate': 'New design from this',
      'list.delete': 'Delete',
      'list.open': 'Open',
      'list.from': 'from: {name}',
      'doc.from': ' · from: {name}',
      'list.none': 'n/a',

      'modal.color': 'Color',
      'modal.code': 'Code',
      'modal.name': 'Name',
      'modal.brand': 'Brand',
      'modal.colorLabel': 'Color',
      'modal.newDesign': 'New design',
      'modal.designName': 'design name',
      'modal.from': 'From',
      'modal.width': 'Width (beads)',
      'modal.height': 'Height (beads)',
      'modal.count': 'Bead count',
      'modal.newTemplate': 'New template',
      'modal.templateName': 'template name',
      'modal.prompt': 'Title',
      'modal.confirm': 'Confirm',

      'color.editTitle': 'Edit color',
      'color.newTitle': 'New color',
      'color.exists': 'Code already exists.',
      'color.used': 'This color is used in the current drawing. Delete it anyway?',
      'confirm.clear': 'Clear the whole drawing?',

      'design.untitled': 'untitled',
      'design.defaultName': 'design',
      'template.defaultName': 'template',
      'template.newDesignTitle': 'New design from template',
      'template.designName': 'Design name',
      'template.delete': 'Delete template "{name}"?',
      'design.delete': 'Delete design "{name}"?',
      'template.saveTitle': 'Save as template',
      'template.namePrompt': 'Template name',
      'source.blank': 'Blank',
      'source.template': 'Template: {name}',

      'count.uncolored': 'Uncolored',
      'count.empty': 'No beads.',
      'import.invalid': 'Invalid file.',

      'tool.pencil': 'Pencil',
      'tool.eraser': 'Eraser',
      'tool.select': 'Select and move',
      'tool.fill': 'Fill',
      'tool.picker': 'Picker',
      'tool.undo': 'Undo',
      'tool.redo': 'Redo',
      'tool.clear': 'Clear all',

      'gate.title': 'BeadPix is a desktop editor',
      'gate.body': 'The editor uses three panels and a mouse. Open the demo on a computer, or make the window larger.'
    }
  };

  function detect() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'it' || saved === 'en') return saved;
    } catch (e) {}
    const nav = (navigator.language || 'en').toLowerCase();
    return nav.indexOf('it') === 0 ? 'it' : 'en';
  }

  let lang = detect();

  function t(key, vars) {
    const table = STRINGS[lang] || STRINGS.en;
    let out = table[key];
    if (out == null) out = STRINGS.en[key];
    if (out == null) out = key;
    if (vars) {
      out = out.replace(/\{(\w+)\}/g, function (match, name) {
        return vars[name] != null ? vars[name] : match;
      });
    }
    return out;
  }

  function setLang(next) {
    if (next !== 'it' && next !== 'en') return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch (e) {}
  }

  function apply(root) {
    const scope = root || document;
    scope.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    scope.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    scope.querySelectorAll('[data-i18n-title]').forEach(function (el) {
      el.title = t(el.dataset.i18nTitle);
    });
    scope.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-lang]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(btn.dataset.lang === lang));
    });
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.i18n = {
    get lang() { return lang; },
    t: t,
    setLang: setLang,
    detect: detect,
    apply: apply,
    STORAGE_KEY: STORAGE_KEY
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { apply(document); });
  } else {
    apply(document);
  }
})();
