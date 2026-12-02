/* ============ BeadPix io: JSON and PNG export/import ============ */
(function () {
  'use strict';

  function createIO() {
    function exportJSON(state) {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'beadpix-backup.json';
      a.click();
      URL.revokeObjectURL(a.href);
    }

    function importJSON(onData, onError) {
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
            onData(data);
          } catch (err) { onError(); }
        };
        r.readAsText(f);
      });
      input.click();
    }

    function exportPNG(canvas, name, before, after) {
      before();
      const url = canvas.toDataURL('image/png');
      after();
      const a = document.createElement('a');
      a.href = url;
      a.download = (name || 'beadpix') + '.png';
      a.click();
    }

    return {
      exportJSON: exportJSON,
      importJSON: importJSON,
      exportPNG: exportPNG
    };
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.createIO = createIO;
})();
