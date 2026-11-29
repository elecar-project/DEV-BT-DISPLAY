/* Research video catalogue, single-text preview and accessible dataset tabs. */
(() => {
  const tablist = document.querySelector('.dataset-tabs');
  if (!tablist) return;
  const byId = (id) => document.getElementById(id);
  const base = document.querySelector('meta[name="site-baseurl"]')?.content || '';
  const asset = (path) => `${base.replace(/\/$/, '')}/${path.replace(/^\//, '')}`;
  const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = [...document.querySelectorAll('[data-dataset-panel]')];
  const pageSize = 20;
  const state = {active: null, catalog: null, manifest: null, videoRows: [], textRows: [], videoPage: 1, textPage: 1, videoId: null, textKey: null, textRequest: 0};
  const textCache = new Map();
  let manifestRequest;

  async function fetchJSON(path) {
    const response = await fetch(asset(path));
    if (!response.ok) throw new Error('資料載入失敗，請重新整理頁面。');
    return response.json();
  }
  function loadManifest() {
    if (!manifestRequest) manifestRequest = fetchJSON('assets/datasets/manifest.json?v=20261113').catch((error) => { manifestRequest = null; throw error; });
    return manifestRequest;
  }
  function loadText(file) {
    if (!textCache.has(file.url)) {
      textCache.set(file.url, fetch(asset(file.url)).then((response) => {
        if (!response.ok) throw new Error('無法載入文本，請重新選取或重新整理頁面。');
        return response.text();
      }).catch((error) => { textCache.delete(file.url); throw error; }));
    }
    return textCache.get(file.url);
  }
  window.DevBTDatasetData = {loadManifest, loadText};

  function activate(name, updateHistory = true, focus = false) {
    if (!panels.some((panel) => panel.dataset.datasetPanel === name)) name = 'videos';
    const changed = state.active !== name;
    if (changed && state.active === 'videos' && byId('video-detail').querySelector('iframe')) renderVideoDetail();
    state.active = name;
    panels.forEach((panel) => { panel.hidden = panel.dataset.datasetPanel !== name; });
    tabs.forEach((tab) => {
      const selected = tab.id === `tab-${name}`;
      tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    if (updateHistory && location.hash !== `#${name}`) history.pushState(null, '', `#${name}`);
    document.dispatchEvent(new CustomEvent('dataset-panel-change', {detail: {panel: name}}));
    if (name === 'texts' && !state.textKey && state.textRows.length) selectText(state.textRows[0].key);
  }
  function restoreFragment() {
    let fragment;
    try { fragment = decodeURIComponent(location.hash.slice(1)); } catch { fragment = ''; }
    const target = byId(fragment);
    const panel = target?.closest('[data-dataset-panel]');
    activate(panel?.dataset.datasetPanel || (['videos', 'texts', 'compare', 'cleaning'].includes(fragment) ? fragment : 'videos'), false);
    if (panel && target !== panel) requestAnimationFrame(() => target.scrollIntoView());
  }
  tablist.hidden = false;
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab.id.replace('tab-', '')));
    tab.addEventListener('keydown', (event) => {
      let next = index;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      else return;
      event.preventDefault(); activate(tabs[next].id.replace('tab-', ''), true, true);
    });
  });
  window.addEventListener('hashchange', restoreFragment);
  window.addEventListener('popstate', restoreFragment);

  const displayTitle = (name) => String(name).replace(/\.(txt)$/i, '').replace(/\s*\([^)]*(?:fps|H264|AV1|AAC|kbit)[^)]*\)\s*$/i, '').trim();
  const duration = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return '未記錄';
    const minutes = Math.floor(seconds / 60); const rest = String(seconds % 60).padStart(2, '0');
    return minutes >= 60 ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
  };
  const getVideo = (id) => state.catalog?.videos.find((video) => video.id === Number(id));
  const version = () => state.manifest?.datasets.find((dataset) => dataset.id === byId('text-version').value);
  function matchedVideo(key) {
    const ids = state.catalog?.text_links[key] || [];
    return ids.length === 1 ? getVideo(ids[0]) : null;
  }
  function setPager(kind, count) {
    const pages = Math.ceil(count / pageSize);
    state[`${kind}Page`] = Math.min(state[`${kind}Page`], pages || 1);
    const current = state[`${kind}Page`];
    byId(`${kind}-page`).textContent = pages ? `${current} / ${pages} 頁` : '0 / 0 頁';
    byId(`${kind}-prev`).disabled = current <= 1;
    byId(`${kind}-next`).disabled = current >= pages;
  }
  function preserveListFocus(list, render) {
    const focused = list.contains(document.activeElement) ? document.activeElement.closest('button')?.dataset.key : null;
    render();
    if (focused) [...list.querySelectorAll('[data-key]')].find((button) => button.dataset.key === focused)?.focus({preventScroll: true});
  }

  const exclusionBadge = (video) => video.exclusion ? `<span class="video-exclusion-badge">第${video.exclusion.phase === 1 ? '一' : '二'}期剔除</span>` : '';
  function renderExclusion(video) {
    const excluded = video.exclusion;
    if (!excluded) return '';
    const review = excluded.review || {};
    const recorded = (value) => value && !/^[-\s]+$/.test(value) && !value.includes('N/A');
    const initial = review['人工檢查'], latest = review['🆕 人工檢查'];
    const fields = [
      [recorded(latest) && latest !== initial ? '初次文本檢查' : '文本人工檢查', initial],
      ['新文本檢查', latest !== initial ? latest : null],
      ['音檔檢查', review['VS 音檔']], ['新 ASR 比對', review['🆕 VS 音檔']],
      ['原影片檢查', review['VS 原影片檔']], ['同款影片', review['ALL - 款式確認'] || review['款式確認']],
      ['觸發篩選原因', review['觸發原因']],
    ].filter(([, value]) => recorded(value));
    return `<section class="video-review" aria-labelledby="video-review-title">
      <div class="video-review-heading"><h4 id="video-review-title">審查結果</h4>${exclusionBadge(video)}</div>
      <p class="video-review-reason"><strong>剔除原因：</strong>${escape(excluded.reason)}</p>
      ${fields.length ? `<dl class="video-metadata">${fields.map(([label, value]) => `<div${label === '觸發篩選原因' ? ' class="video-review-trigger"' : ''}><dt>${escape(label)}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>` : ''}
      <p class="dataset-source">來源：${escape(excluded.phase === 1 ? 'DB 備註（video.notes）' : excluded.source)}</p>
    </section>`;
  }

  function renderVideoList() {
    setPager('video', state.videoRows.length);
    const start = (state.videoPage - 1) * pageSize;
    const list = byId('video-list');
    preserveListFocus(list, () => {
      list.innerHTML = state.videoRows.slice(start, start + pageSize).map((video) => `
        <button class="dataset-item" type="button" data-key="${video.id}" aria-pressed="${state.videoId === video.id}">
          <span class="dataset-item-meta">${escape(video.manufacturer || '未記錄廠商')} · ${escape(video.model || '未記錄車款')}</span>
          <strong>${escape(video.title)}</strong>
          <span class="dataset-item-meta">${video.year || '年份未記錄'} · ${duration(video.duration_sec)} · #${video.id}</span>
          ${exclusionBadge(video)}
        </button>`).join('') || '<p class="dataset-empty">沒有符合條件的影片。</p>';
    });
    byId('video-count').textContent = `顯示 ${state.videoRows.length.toLocaleString()} / ${state.catalog.count.toLocaleString()} 部影片`;
  }
  function renderVideoDetail() {
    const output = byId('video-detail');
    const video = getVideo(state.videoId);
    output.setAttribute('aria-busy', 'false');
    if (!video) { output.innerHTML = '<p class="dataset-empty">選擇影片以查看內容。</p>'; return; }
    const fields = [['廠商', video.manufacturer], ['車款', video.model], ['上傳年份', video.year], ['影片長度', duration(video.duration_sec)], ['影片類型', video.type], ['頻道', video.uploader]];
    const file = state.manifest?.datasets[0]?.files.find((item) => matchedVideo(item.key)?.id === video.id);
    output.innerHTML = `
      <header class="dataset-detail-heading"><span class="dataset-eyebrow">影片 #${video.id}</span><h3>${escape(video.title)}</h3></header>
      <div class="video-player${video.exclusion?.phase === 1 ? ' video-player-unavailable' : ''}">${video.exclusion?.phase === 1 ? '<p>前期紀錄：影片已轉為私人，無法取得。</p>' : video.youtube_id ? `<button type="button" class="video-play" data-play-video="${video.id}"><span class="video-play-icon" aria-hidden="true">▶</span><span>播放影片</span></button>` : '<p>此影片未提供可嵌入的播放連結。</p>'}</div>
      <div class="dataset-detail-actions"><a class="dataset-button" href="${escape(video.url)}" target="_blank" rel="noopener noreferrer">在 YouTube 開啟</a>${file ? `<button class="dataset-button" type="button" data-open-text="${escape(file.key)}">查看對應文本</button>` : `<span class="dataset-source">${video.exclusion?.phase === 1 ? '第一期已剔除，未產生初始文本。' : '初始文本版本尚未配對到此影片。'}</span>`}</div>
      <dl class="video-metadata">${fields.map(([label, value]) => `<div><dt>${label}</dt><dd>${escape(value ?? '未記錄')}</dd></div>`).join('')}</dl>
      ${renderExclusion(video)}`;
  }
  function selectVideo(id) {
    state.videoId = Number(id); renderVideoList(); renderVideoDetail();
  }
  function filterVideos() {
    if (!state.catalog) return;
    const query = byId('video-search').value.trim().toLocaleLowerCase();
    const brand = byId('video-brand').value; const year = byId('video-year').value; const order = byId('video-order').value;
    const excluded = byId('video-exclusion').value;
    state.videoRows = state.catalog.videos.filter((video) => (!brand || video.manufacturer === brand)
      && (!year || String(video.year) === year)
      && (!excluded || (excluded === 'retained' ? !video.exclusion : excluded === 'excluded' ? Boolean(video.exclusion) : video.exclusion?.phase === Number(excluded.slice(-1))))
      && (!query || [video.title, video.manufacturer, video.model, video.uploader, video.id, video.exclusion?.reason, ...Object.values(video.exclusion?.review || {})].join(' ').toLocaleLowerCase().includes(query)));
    state.videoRows.sort((a, b) => order === 'id' ? a.id - b.id : ((order === 'newest' ? (b.year ?? -Infinity) - (a.year ?? -Infinity) : (a.year ?? Infinity) - (b.year ?? Infinity)) || a.id - b.id));
    state.videoPage = 1;
    if (!state.videoRows.some((video) => video.id === state.videoId)) state.videoId = state.videoRows[0]?.id ?? null;
    renderVideoList(); renderVideoDetail();
  }
  function clearVideoFilters() {
    byId('video-search').value = ''; byId('video-brand').value = ''; byId('video-year').value = ''; byId('video-order').value = 'id'; byId('video-exclusion').value = '';
    filterVideos();
  }
  function jumpToVideo(video) {
    clearVideoFilters();
    state.videoPage = Math.floor(state.videoRows.findIndex((row) => row.id === video.id) / pageSize) + 1;
    selectVideo(video.id); activate('videos'); byId('video-detail').scrollIntoView({block: 'start'});
    byId('video-detail').querySelector('h3').tabIndex = -1; byId('video-detail').querySelector('h3').focus({preventScroll: true});
  }

  function renderTextList() {
    setPager('text', state.textRows.length);
    const start = (state.textPage - 1) * pageSize; const list = byId('text-list');
    preserveListFocus(list, () => {
      list.innerHTML = state.textRows.slice(start, start + pageSize).map((file) => {
        const video = matchedVideo(file.key);
        return `<button class="dataset-item" type="button" data-key="${escape(file.key)}" aria-pressed="${state.textKey === file.key}"><strong>${escape(displayTitle(file.name))}</strong><span class="dataset-item-meta">${video ? `${escape(video.manufacturer || '未記錄廠商')} · ${video.year || '年份未記錄'} · ` : ''}${Number(file.chars).toLocaleString()} 字元</span></button>`;
      }).join('') || '<p class="dataset-empty">沒有符合條件的文本。</p>';
    });
    byId('text-count').textContent = `顯示 ${state.textRows.length.toLocaleString()} / ${(version()?.count || 0).toLocaleString()} 份文本`;
  }
  function filterTexts(resetSelection = false) {
    const dataset = version(); if (!dataset) return;
    const query = byId('text-search').value.trim().toLocaleLowerCase();
    state.textRows = dataset.files.filter((file) => !query || `${file.name} ${file.key}`.toLocaleLowerCase().includes(query));
    state.textPage = 1;
    if (resetSelection || !state.textRows.some((file) => file.key === state.textKey)) {
      state.textRequest += 1; state.textKey = null;
      byId('text-detail').setAttribute('aria-busy', 'false');
      byId('text-detail').innerHTML = '<p class="dataset-empty">從清單選擇文本以預覽全文。</p>';
    }
    renderTextList();
    if (state.active === 'texts' && !state.textKey && state.textRows.length) selectText(state.textRows[0].key);
  }
  async function selectText(key, focus = false) {
    const dataset = version(); const file = dataset?.files.find((item) => item.key === key);
    if (!file) return;
    const request = ++state.textRequest; state.textKey = key;
    renderTextList();
    const output = byId('text-detail'); output.setAttribute('aria-busy', 'true');
    output.innerHTML = '<p class="loading-text">載入文本中…</p>';
    try {
      const text = await loadText(file);
      if (request !== state.textRequest) return;
      const video = matchedVideo(key); const candidates = state.catalog?.text_links[key] || [];
      output.innerHTML = `<header class="dataset-detail-heading"><span class="dataset-eyebrow">${escape(dataset.label)}</span><h3>${escape(displayTitle(file.name))}</h3><p class="dataset-source">${Number(file.chars).toLocaleString()} 字元${video ? ` · ${escape(video.manufacturer || '')} · ${video.year || '年份未記錄'}` : ''}</p></header>
        <div class="dataset-detail-actions"><a class="dataset-button" href="${escape(asset(file.url))}" download>下載 TXT</a>${video ? `<button class="dataset-button" type="button" data-open-video="${video.id}">查看對應影片</button>` : `<span class="dataset-source">${candidates.length > 1 ? 'DB 有同名影片，尚未確認配對。' : '尚未配對到 DB 影片。'}</span>`}</div>
        <div class="transcript-text" role="region" aria-label="文本全文" tabindex="0"></div>
        <details class="dataset-file-source"><summary>文本來源</summary><code>${escape(file.source_path)}</code></details>`;
      output.querySelector('.transcript-text').textContent = text;
      if (focus) {
        const heading = output.querySelector('h3'); heading.tabIndex = -1;
        heading.scrollIntoView({block: 'start'}); heading.focus({preventScroll: true});
      }
    } catch (error) {
      if (request === state.textRequest) output.innerHTML = `<p role="alert" class="error-text">${escape(error.message)}</p>`;
    } finally {
      if (request === state.textRequest) output.setAttribute('aria-busy', 'false');
    }
  }

  function bindControls() {
    byId('video-search').addEventListener('input', filterVideos);
    ['video-brand', 'video-year', 'video-order', 'video-exclusion'].forEach((id) => byId(id).addEventListener('change', filterVideos));
    byId('video-reset').addEventListener('click', clearVideoFilters);
    byId('video-list').addEventListener('click', (event) => {
      const button = event.target.closest('[data-key]'); if (button) selectVideo(button.dataset.key);
    });
    byId('video-detail').addEventListener('click', (event) => {
      const play = event.target.closest('[data-play-video]');
      if (play) {
        const video = getVideo(play.dataset.playVideo);
        if (!video || !/^[A-Za-z0-9_-]{11}$/.test(video.youtube_id)) return;
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.youtube-nocookie.com/embed/${video.youtube_id}?autoplay=1&rel=0`;
        iframe.title = `播放影片：${video.title}`;
        iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        iframe.allowFullscreen = true; iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        play.parentElement.replaceChildren(iframe);
        iframe.focus();
      }
      const text = event.target.closest('[data-open-text]');
      if (text && state.manifest) {
        byId('text-version').value = state.manifest.datasets[0].id; byId('text-search').value = '';
        filterTexts(true);
        state.textPage = Math.floor(state.textRows.findIndex((file) => file.key === text.dataset.openText) / pageSize) + 1;
        selectText(text.dataset.openText, true); activate('texts');
      }
    });
    byId('text-search').addEventListener('input', () => filterTexts());
    byId('text-version').addEventListener('change', () => filterTexts(true));
    byId('text-list').addEventListener('click', (event) => {
      const button = event.target.closest('[data-key]'); if (button) selectText(button.dataset.key);
    });
    byId('text-detail').addEventListener('click', (event) => {
      const button = event.target.closest('[data-open-video]');
      const video = button && getVideo(button.dataset.openVideo); if (video) jumpToVideo(video);
    });
    for (const kind of ['video', 'text']) {
      for (const [direction, offset] of [['prev', -1], ['next', 1]]) {
        byId(`${kind}-${direction}`).addEventListener('click', () => {
          state[`${kind}Page`] += offset;
          if (kind === 'video') renderVideoList(); else renderTextList();
          byId(`${kind}-list`).scrollTop = 0;
        });
      }
    }
  }
  async function init() {
    bindControls();
    const [catalogResult, manifestResult] = await Promise.allSettled([fetchJSON('assets/data/media-catalog.json?v=20261114-exclusions'), loadManifest()]);
    if (catalogResult.status === 'fulfilled') {
      state.catalog = catalogResult.value;
      const summary = state.catalog.exclusion_summary;
      byId('video-exclusion-summary').textContent = `DB ${state.catalog.count} 部影片 · 第一期剔除 ${summary.phase1} 部 · 第二期剔除 ${summary.phase2} 部 · 文本資料集 ${summary.retained_texts} 份`;
      const counts = [state.catalog.count, summary.retained, summary.phase1 + summary.phase2, summary.phase1, summary.phase2];
      [...byId('video-exclusion').options].forEach((option, i) => { option.textContent = `${['全部影片', '未剔除', '全部刪除檔', '第一期', '第二期'][i]}(${counts[i]})`; });
      byId('video-exclusion').disabled = false;
      for (const [id, values] of [
        ['video-brand', [...new Set(state.catalog.videos.map((video) => video.manufacturer).filter(Boolean))].sort()],
        ['video-year', [...new Set(state.catalog.videos.map((video) => video.year).filter(Boolean))].sort((a, b) => b - a)],
      ]) {
        for (const value of values) { const option = document.createElement('option'); option.value = value; option.textContent = value; byId(id).append(option); }
      }
      byId('video-source').textContent = `DB：${state.catalog.source.path.split('/').at(-1)} · ${state.catalog.count} 部影片`;
    } else {
      byId('video-count').textContent = '影片資料載入失敗。';
      byId('video-detail').setAttribute('aria-busy', 'false');
      byId('video-detail').innerHTML = '<p role="alert" class="error-text">無法載入 DB 影片，請重新整理頁面。</p>';
    }
    if (manifestResult.status === 'fulfilled') {
      state.manifest = manifestResult.value;
      state.manifest.datasets.forEach((dataset) => {
        const option = document.createElement('option'); option.value = dataset.id; option.textContent = `${dataset.label}（${dataset.count}）`; byId('text-version').append(option);
      });
      filterTexts();
    } else {
      byId('text-count').textContent = '文本清單載入失敗。';
      byId('text-detail').innerHTML = '<p role="alert" class="error-text">無法載入文本清單，請重新整理頁面。</p>';
    }
    if (state.catalog) filterVideos();
  }
  restoreFragment();
  init().catch((error) => { byId('video-count').textContent = error.message; });
})();
