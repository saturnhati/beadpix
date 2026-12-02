/* ============ BeadPix modals: prompt and confirm ============ */
(function () {
  'use strict';

  function createModals() {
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

    function bind() {
      document.getElementById('prompt-ok').addEventListener('click', () => settlePrompt(document.getElementById('prompt-input').value));
      document.getElementById('prompt-cancel').addEventListener('click', () => settlePrompt(null));
      document.getElementById('prompt-input').addEventListener('keydown', (e) => {
        if (e.key === 'Enter') settlePrompt(document.getElementById('prompt-input').value);
      });
      document.getElementById('confirm-ok').addEventListener('click', () => settleConfirm(true));
      document.getElementById('confirm-cancel').addEventListener('click', () => settleConfirm(false));
    }

    return {
      promptValue: promptValue,
      confirmValue: confirmValue,
      settlePrompt: settlePrompt,
      settleConfirm: settleConfirm,
      bind: bind
    };
  }

  window.BEADPIX = window.BEADPIX || {};
  window.BEADPIX.createModals = createModals;
})();
