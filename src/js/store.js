/* ============ BeadPix store: localStorage + migrations ============ */
(function () {
  'use strict';

  function createStore(options) {
    const storeKey = options.storeKey;
    const legacyKey = options.legacyKey;
    const defaults = options.defaults;

    function migrateLegacyStore() {
      if (localStorage.getItem(storeKey)) return;
      const legacy = localStorage.getItem(legacyKey);
      if (legacy) localStorage.setItem(storeKey, legacy);
    }

    function load() {
      try {
        const raw = localStorage.getItem(storeKey);
        if (raw) return JSON.parse(raw);
      } catch (e) {}
      return null;
    }

    function save(state) {
      localStorage.setItem(storeKey, JSON.stringify(state));
    }

    function seed() {
      return {
        colors: defaults.map(c => Object.assign({}, c)),
        templates: [],
        designs: []
      };
    }

    function normalize(state, saveFn) {
      let changed = false;
      if (!state.sourceMigrated) {
        if (state.templates.length === 1) {
          const t = state.templates[0];
          state.designs.forEach(d => { if (!d.sourceTemplateId) d.sourceTemplateId = t.id; });
        }
        state.sourceMigrated = true;
        changed = true;
      }
      if (!state.colorsMigrated3) {
        state.colors = defaults.map(c => Object.assign({}, c));
        state.colorsMigrated3 = true;
        changed = true;
      }
      if (changed && saveFn) saveFn();
      return state;
    }

    return {
      migrateLegacyStore: migrateLegacyStore,
      load: load,
      save: save,
      seed: seed,
      normalize: normalize
    };
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.createStore = createStore;
})();
