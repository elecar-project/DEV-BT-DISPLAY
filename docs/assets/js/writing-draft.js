/* Draft editing is browser-local; research outputs and source tables are read-only. */
(() => {
  const tablist = document.querySelector('.writing-tabs');
  if (!tablist) return;
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[data-writing-panel]')];
  const status = document.getElementById('writing-status');
  const storageKey = 'dev-bt-writing:20261129-v1';
  const drafts = Object.fromEntries(panels.map(panel => {
    const id = panel.dataset.writingPanel;
    return [id, {title: panel.querySelector('h2').textContent, text: document.getElementById(`writing-text-${id}`).value}];
  }));
  function prose(id, text) {
    const target = document.getElementById(`writing-prose-${id}`);
    target.replaceChildren(...text.split(/\n\s*\n/).map(value => {
      const paragraph = document.createElement('p');
      paragraph.textContent = value;
      return paragraph;
    }));
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '{}');
    Object.keys(drafts).forEach(id => {
      if (typeof saved[id] !== 'string') return;
      drafts[id].text = saved[id];
      document.getElementById(`writing-text-${id}`).value = saved[id];
      prose(id, saved[id]);
    });
  } catch { status.textContent = '瀏覽器暫存目前無法讀取，仍可編輯及下載。'; }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(Object.fromEntries(Object.entries(drafts).map(([id, part]) => [id, part.text]))));
      status.textContent = '稿件已暫存於目前瀏覽器，請下載保留。';
    } catch { status.textContent = '瀏覽器無法暫存，請下載全部稿件以保留修改。'; }
  }
  function activate(id, history = true, focus = false) {
    if (!drafts[id]) id = 'cleaning';
    panels.forEach(panel => { panel.hidden = panel.dataset.writingPanel !== id; });
    tabs.forEach(tab => {
      const selected = tab.id === `writing-tab-${id}`;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    if (history && location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`);
    // Shared table preparation also handles hidden-to-visible panels.
    document.dispatchEvent(new CustomEvent('dataset-panel-change', {detail: {panel: id}}));
  }
  function restore() {
    let hash;
    try { hash = decodeURIComponent(location.hash.slice(1)); } catch { hash = ''; }
    const target = document.getElementById(hash);
    const panel = target?.closest('[data-writing-panel]');
    activate(drafts[hash] ? hash : panel?.dataset.writingPanel || 'cleaning', false);
    if (target) requestAnimationFrame(() => target.scrollIntoView());
  }
  tablist.hidden = false;
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab.id.replace('writing-tab-', '')));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault(); activate(tabs[next].id.replace('writing-tab-', ''), true, true);
    });
  });
  document.querySelectorAll('[data-edit-part]').forEach(editor => {
    editor.addEventListener('input', () => {
      const id = editor.dataset.editPart;
      drafts[id].text = editor.value;
      prose(id, editor.value);
      save();
    });
  });
  document.querySelectorAll('.writing-edit').forEach(button => {
    button.addEventListener('click', () => {
      const id = button.dataset.part;
      const editor = document.getElementById(`writing-editor-${id}`);
      editor.hidden = !editor.hidden;
      document.getElementById(`writing-prose-${id}`).hidden = !editor.hidden;
      button.setAttribute('aria-expanded', String(!editor.hidden));
      button.textContent = editor.hidden ? '編輯本節初稿' : '完成編輯';
      if (!editor.hidden) document.getElementById(`writing-text-${id}`).focus();
    });
  });
  document.querySelectorAll('.writing-copy').forEach(button => {
    button.addEventListener('click', async () => {
      const part = drafts[button.dataset.part];
      try {
        await navigator.clipboard.writeText(`${part.title}\n\n${part.text}`);
        status.textContent = '已複製本節稿件。';
      } catch {
        status.textContent = '瀏覽器不允許直接複製；可開啟編輯後選取文字，或下載全部稿件。';
      }
    });
  });
  document.getElementById('writing-download').addEventListener('click', () => {
    const sources = [...document.querySelectorAll('.writing-references li a')].map(a => `${a.textContent}\n${a.href}`).join('\n');
    const text = Object.values(drafts).map(part => `${part.title}\n\n${part.text}`).join('\n\n') + `\n\n參考來源\n${sources}\n`;
    const objectURL = URL.createObjectURL(new Blob(['\ufeff', text], {type: 'text/plain;charset=utf-8'}));
    const anchor = document.createElement('a'); anchor.href = objectURL; anchor.download = 'DEV-BT_撰寫草稿.txt';
    anchor.click(); setTimeout(() => URL.revokeObjectURL(objectURL), 1000);
    status.textContent = '已下載目前六節稿件，包含此瀏覽器的修改。';
  });
  window.addEventListener('hashchange', restore);
  window.addEventListener('popstate', restore);
  restore();
})();
