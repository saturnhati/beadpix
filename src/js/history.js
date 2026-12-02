/* ============ BeadPix history: undo/redo snapshots ============ */
(function () {
  'use strict';

  function createHistory(options) {
    const getGrid = options.getGrid;
    const setGrid = options.setGrid;
    const draw = options.draw;
    let stack = [];
    let index = -1;

    function reset() {
      stack = [];
      index = -1;
    }

    function snapshot() {
      stack = stack.slice(0, index + 1);
      stack.push(getGrid().slice());
      index++;
    }

    function undo() {
      if (index > 0) {
        index--;
        setGrid(stack[index].slice());
        draw();
      }
    }

    function redo() {
      if (index < stack.length - 1) {
        index++;
        setGrid(stack[index].slice());
        draw();
      }
    }

    return {
      reset: reset,
      snapshot: snapshot,
      undo: undo,
      redo: redo
    };
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.createHistory = createHistory;
})();
