/* Keep iteration sources and result pages in a reader over the current table. */
(() => {
  if (!window.HTMLDialogElement) return;
  const links = [...document.querySelectorAll('.history-references a, .history-provenance a')];
  if (!links.length) return;
  const base = document.querySelector('meta[name="site-baseurl"]')?.content || '';
  const assetURL = `${base}/assets/data/iteration-sources.json`;
  const dialog = document.createElement('dialog');
  dialog.className = 'history-reader';
  dialog.setAttribute('aria-labelledby', 'history-reader-title');
  dialog.innerHTML = `<header class="history-reader-header"><div class="history-reader-heading"><p class="history-reader-kind">站內預覽</p><h2 id="history-reader-title">來源預覽</h2></div><button type="button" class="history-reader-close" aria-label="關閉預覽" autofocus>關閉 <span aria-hidden="true">×</span></button></header><div class="history-reader-toolbar"><button type="button" class="history-reader-back" hidden>← 返回</button><a class="history-reader-original" target="_blank" rel="noopener noreferrer">開啟原始頁面 <span aria-hidden="true">↗</span></a></div><div class="history-reader-body" tabindex="0" aria-label="預覽內容"></div>`;
  document.body.append(dialog);
  const title = dialog.querySelector('#history-reader-title');
  const kind = dialog.querySelector('.history-reader-kind');
  const body = dialog.querySelector('.history-reader-body');
  const back = dialog.querySelector('.history-reader-back');
  const original = dialog.querySelector('.history-reader-original');
  const close = dialog.querySelector('.history-reader-close');
  const focusable = (root) => [...root.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), summary, iframe, [tabindex="0"]')].filter((element) => element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
  let opener;
  let stack = [];
  let generation = 0;
  let bundlePromise;
  let frameTimer;

  const node = (tag, text, className) => {
    const element = document.createElement(tag);
    if (text != null) element.textContent = text;
    if (className) element.className = className;
    return element;
  };
  const canonical = (value) => {
    const url = new URL(value, location.href);
    url.search = ''; url.hash = '';
    return url.href;
  };
  const bundle = () => {
    if (!bundlePromise) bundlePromise = fetch(assetURL).then((response) => {
      if (!response.ok) throw new Error('source-load');
      return response.json();
    }).then((data) => {
      if (data.schema_version !== 1 || !data.sources) throw new Error('source-format');
      return data;
    }).catch((error) => { bundlePromise = null; throw error; });
    return bundlePromise;
  };
  function resetBody() {
    clearTimeout(frameTimer);
    body.querySelectorAll('iframe').forEach((frame) => { frame.src = 'about:blank'; });
    body.replaceChildren(); body.scrollTop = 0; body.dataset.view = 'source';
  }
  function message(text, retry) {
    body.append(node('p', text, 'history-reader-message'));
    if (retry) {
      const button = node('button', '重新載入', 'history-reader-retry');
      button.type = 'button'; button.addEventListener('click', renderCurrent);
      body.append(button);
    }
  }
  function section(heading, text) {
    const element = node('section', null, 'history-reader-section');
    element.append(node('h3', heading));
    if (text) element.append(node('p', text, 'history-reader-text'));
    body.append(element);
    return element;
  }
  function sourceContext(source) {
    if (!source.related?.length) return;
    const element = section('對應迭代');
    element.classList.add('history-reader-context');
    source.related.forEach((row) => {
      element.append(node('p', `${row.start}${row.end ? ` 至 ${row.end}` : ''}`, 'history-reader-date'));
      element.append(node('p', row.work), node('p', row.outcome, 'history-reader-text'));
    });
  }
  function renderNotion(source) {
    if (source.problem?.trim() && source.problem.trim() !== '-') section('問題（作者原文）', source.problem);
    if (source.solution?.trim() && source.solution.trim() !== '-') section('處理與成果（作者原文）', source.solution);
    if (source.body?.length) {
      const content = section('紀錄內容');
      source.body.forEach((block) => {
        if (block.type === 'table') {
          const details = node('details', null, 'history-reader-data');
          details.append(node('summary', `紀錄表格（${block.rows.length} 列）`));
          const scroller = node('div', null, 'history-reader-table');
          scroller.tabIndex = 0; scroller.setAttribute('role', 'region'); scroller.setAttribute('aria-label', '作者紀錄表格，可左右捲動');
          const table = node('table');
          const tbody = node('tbody');
          block.rows.forEach((values, index) => {
            const row = node('tr');
            values.forEach((value) => {
              const cell = node(block.header && index === 0 ? 'th' : 'td', value);
              if (cell.tagName === 'TH') cell.scope = 'col';
              row.append(cell);
            });
            tbody.append(row);
          });
          table.append(tbody); scroller.append(table); details.append(scroller); content.append(details);
        } else if (block.type === 'code') {
          const details = node('details', null, 'history-reader-data');
          details.append(node('summary', '程式／設定（原文）'), node('pre', block.text)); content.append(details);
        } else if (block.type === 'image') {
          const figure = node('figure'); const image = node('img');
          image.src = `${base}${block.src}`; image.alt = block.text; image.loading = 'lazy';
          figure.append(image, node('figcaption', block.text)); content.append(figure);
        } else if (block.type === 'attachment') {
          content.append(node('p', `附件：${block.text}`, 'history-reader-attachment'));
        } else {
          const tag = block.type === 'heading' ? 'h4' : block.type === 'quote' ? 'blockquote' : 'p';
          content.append(node(tag, block.text, 'history-reader-text'));
        }
      });
    }
    sourceContext(source);
  }
  function renderCommit(source) {
    const meta = node('dl', null, 'history-reader-meta');
    [['Repository', source.repo], ['Commit', source.sha], ['提交時間（UTC）', source.date.replace('T', ' ').replace('Z', '')]].forEach(([key, value]) => meta.append(node('dt', key), node('dd', value)));
    body.append(meta);
    section('提交說明', source.message);
    sourceContext(source);
    const files = section(`變更檔案（${source.files.length}）`);
    files.append(node('p', `新增 ${source.stats.additions.toLocaleString()} 行 · 刪除 ${source.stats.deletions.toLocaleString()} 行`, 'history-reader-date'));
    const list = node('ul', null, 'history-reader-files');
    const statuses = {added: '新增', modified: '修改', removed: '刪除', renamed: '更名', copied: '複製', changed: '變更'};
    source.files.forEach((file) => {
      const row = node('li');
      row.append(node('span', statuses[file.status] || file.status, 'history-reader-status'), node('code', file.filename));
      if (file.previous_filename) row.append(node('small', `原檔名：${file.previous_filename}`));
      list.append(row);
    });
    files.append(list);
  }
  function renderIndex(source) {
    body.append(node('p', source.description, 'history-reader-date'));
    const list = node('ul', null, 'history-reader-index');
    source.entries.forEach((entry) => {
      const row = node('li'); const link = node('a', entry.title);
      link.href = entry.url; link.setAttribute('aria-haspopup', 'dialog');
      link.addEventListener('click', (event) => {
        if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault(); navigate(entry.url, entry.title);
      });
      row.append(node('time', entry.date), link); list.append(row);
    });
    body.append(list);
  }
  function renderPage(url, current) {
    body.dataset.view = 'page';
    const loading = node('p', '載入頁面中…', 'history-reader-message'); loading.setAttribute('role', 'status'); body.append(loading);
    const frame = node('iframe'); frame.title = title.textContent; frame.hidden = true;
    frame.addEventListener('load', () => {
      if (current !== generation || !dialog.open) return;
      try {
        const doc = frame.contentDocument;
        if (frame.contentWindow.location.href === 'about:blank') return;
        clearTimeout(frameTimer);
        if (!doc || frame.contentWindow.location.origin !== location.origin) throw new Error('external-frame');
        const style = doc.createElement('style');
        style.textContent = '.site-header,.site-footer,.skip-link,.breadcrumbs{display:none!important}html{scroll-padding-top:16px!important}.page-shell{padding-top:24px!important}';
        doc.head.append(style);
        original.href = frame.contentWindow.location.href;
        const pageTitle = doc.querySelector('main > h1')?.textContent.trim();
        if (pageTitle) { title.textContent = pageTitle; frame.title = pageTitle; }
        doc.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') { event.preventDefault(); dialog.close(); }
          if (event.key === 'Tab') {
            const controls = focusable(doc);
            if (!controls.length || (event.shiftKey && doc.activeElement === controls[0])) {
              if (event.shiftKey) { event.preventDefault(); original.focus(); }
              else if (!controls.length) { event.preventDefault(); close.focus(); }
            } else if (!event.shiftKey && doc.activeElement === controls.at(-1)) {
              event.preventDefault(); close.focus();
            }
          }
        });
        doc.addEventListener('click', (event) => {
          const link = event.target.closest('a[href]');
          if (!link || link.hasAttribute('download') || event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          const target = new URL(link.href);
          if (!['http:', 'https:'].includes(target.protocol)) return;
          if (target.origin !== location.origin) { event.preventDefault(); navigate(target.href, link.textContent.trim()); }
          else if (link.target) link.target = '_self';
        });
        loading.remove(); frame.hidden = false;
      } catch {
        resetBody(); message('此頁面無法在站內顯示，可使用上方的原始頁面連結查看。');
      }
    });
    frame.src = url.href; body.append(frame);
    frameTimer = setTimeout(() => {
      if (current !== generation || !dialog.open) return;
      resetBody(); message('頁面載入時間較長，請重新載入。', true);
    }, 20000);
  }
  async function renderCurrent() {
    const item = stack.at(-1);
    if (!item) return;
    const current = ++generation;
    resetBody(); title.textContent = item.label || '來源預覽';
    kind.textContent = '站內預覽'; original.href = item.url;
    back.hidden = stack.length <= 1;
    const url = new URL(item.url, location.href);
    if (url.origin === location.origin && url.pathname.startsWith(`${base}/`)) {
      kind.textContent = '站內頁面'; renderPage(url, current); return;
    }
    const loading = node('p', '載入來源中…', 'history-reader-message'); loading.setAttribute('role', 'status'); body.append(loading);
    try {
      const data = await bundle();
      if (current !== generation || !dialog.open) return;
      body.replaceChildren();
      const source = data.sources[canonical(item.url)];
      if (!source) { message('此連結尚無站內預覽，可使用上方的原始頁面連結查看。'); return; }
      title.textContent = source.title.trim();
      kind.textContent = `${source.kind === 'notion' ? '作者紀錄' : source.kind === 'github' ? 'GitHub 提交' : '紀錄索引'} · 來源快照 ${data.snapshot_date}`;
      if (source.kind === 'notion') {
        body.append(node('p', `${source.date}${source.end ? ` 至 ${source.end}` : ''}`, 'history-reader-date'));
        renderNotion(source);
      } else if (source.kind === 'github') renderCommit(source);
      else renderIndex(source);
      body.scrollTop = item.scrollTop || 0;
    } catch {
      if (current !== generation || !dialog.open) return;
      body.replaceChildren(); message('來源預覽載入失敗，請重新載入。', true);
    }
  }
  function navigate(url, label) {
    if (stack.length) stack.at(-1).scrollTop = body.scrollTop;
    stack.push({url, label}); renderCurrent();
  }
  links.forEach((link) => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', (event) => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault(); opener = link; stack = [];
      document.documentElement.classList.add('history-preview-open');
      dialog.showModal(); navigate(link.href, link.title || link.textContent.trim());
    });
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    const controls = focusable(dialog);
    if (event.shiftKey && document.activeElement === controls[0]) {
      event.preventDefault(); controls.at(-1)?.focus();
    } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
      event.preventDefault(); controls[0]?.focus();
    }
  });
  back.addEventListener('click', () => { stack.pop(); renderCurrent(); back.hidden ? close.focus() : back.focus(); });
  let backdropDown = false;
  const outside = (event) => {
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
  };
  dialog.addEventListener('pointerdown', (event) => { backdropDown = event.target === dialog && outside(event); });
  dialog.addEventListener('click', (event) => { if (backdropDown && event.target === dialog && outside(event)) dialog.close(); backdropDown = false; });
  dialog.addEventListener('close', () => {
    generation += 1; resetBody(); stack = [];
    document.documentElement.classList.remove('history-preview-open');
    opener?.focus({preventScroll: true});
  });
})();
