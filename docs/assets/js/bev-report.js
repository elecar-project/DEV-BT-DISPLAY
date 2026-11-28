(() => {
  'use strict';
  const links = [...document.querySelectorAll('[data-bev-report]')];
  if (!links.length || typeof HTMLDialogElement === 'undefined') return;
  const dialog = document.createElement('dialog');
  dialog.className = 'bev-result-reader';
  dialog.setAttribute('aria-labelledby', 'bev-reader-title');
  dialog.innerHTML = '<header class="bev-reader-header"><h2 id="bev-reader-title">BEV 結果與驗證</h2><button type="button" class="bev-reader-close" autofocus>關閉</button></header><iframe title="BEV 結果與驗證內容" class="bev-reader-frame"></iframe>';
  document.body.append(dialog);
  const frame = dialog.querySelector('iframe'), close = dialog.querySelector('button');
  let opener = null, backdrop = false;
  links.forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); opener = link;
      frame.src = link.href;
      dialog.showModal(); close.focus();
    });
  });
  frame.addEventListener('load', () => {
    try {
      const doc = frame.contentDocument;
      doc?.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !doc.querySelector('dialog[open]')) {
          event.preventDefault(); dialog.close();
        }
      });
    } catch (error) { /* The close button remains available for restricted frames. */ }
  });
  close.addEventListener('click', () => dialog.close());
  const outside = (event) => {
    const r = dialog.getBoundingClientRect();
    return event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom;
  };
  dialog.addEventListener('pointerdown', (event) => { backdrop = event.target === dialog && outside(event); });
  dialog.addEventListener('click', (event) => { if (backdrop && event.target === dialog && outside(event)) dialog.close(); backdrop = false; });
  dialog.addEventListener('close', () => { frame.src = 'about:blank'; opener?.focus({preventScroll: true}); });
})();
