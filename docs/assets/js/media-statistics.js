/* DB-backed manufacturer, year and duration summaries with in-page details. */
(() => {
  const panel = document.querySelector('#statistics-panel-media');
  if (!panel) return;
  const byId = (id) => document.getElementById(id);
  const base = document.querySelector('meta[name="site-baseurl"]')?.content || '';
  const state = {view: 'models', scope: 'retained', coverage: 'with-videos', query: '', brandSort: 'name', duration: {mode: 'fixed', width: 300, cuts: [60, 180, 300, 600, 1200, 1800, 3600], min: 0, max: Infinity}};
  const subTabs = [...panel.querySelectorAll('[role="tab"]')];
  const subPanels = [...panel.querySelectorAll('[data-media-panel]')];
  let data, loading, brands, groups, reports, fileModels, fileBrands, opener, stack = [], dialog;
  const count = (value) => value.toLocaleString('en-US');
  const nameCompare = (a, b) => a.localeCompare(b, 'en', {sensitivity: 'base'});
  const el = (tag, text, cls) => {
    const result = document.createElement(tag);
    if (text != null) result.textContent = text;
    if (cls) result.className = cls;
    return result;
  };
  const hybrid = (group) => group.energy_codes.some((code) => ['HYBR', 'PHEV'].includes(code));
  const electric = (group) => group.energy_codes.includes('ELEC');
  const matchesGroup = (group, query) => [group.name, ...group.variants.map((v) => v.name)].join(' ').toLocaleLowerCase().includes(query);
  const unique = (rows) => [...new Map(rows.map((row) => [row.id, row])).values()];
  const fileScope = () => state.scope.startsWith('files-');
  const scopedVideos = () => data.videos.filter((video) => state.scope === 'all' || (state.scope === 'retained' ? !video.exclusion : video.exclusion?.phase !== 1));
  const mb = (value) => Number(value).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  function reportSum(rows) {
    return {videos: rows.reduce((s, r) => s + r.videos, 0), duration_seconds: rows.reduce((s, r) => s + r.duration_seconds, 0), size_mb: (rows.reduce((s, r) => s + Math.round(Number(r.size_mb) * 100), 0) / 100).toFixed(2)};
  }
  function appendReportTotals(row, value) {
    row.append(cell(time(value.duration_seconds), true), cell(mb(value.size_mb), true));
  }
  function reportMeta(value, videos, prefix) {
    const result = el('div', null, 'media-dialog-meta'); result.setAttribute('role', 'status');
    result.append(el('p', `${prefix} · 報表原範圍 ${value.videos} 部影片${value.manufacturers == null ? '' : `、${value.manufacturers} 家廠商`} · ${time(value.duration_seconds)} · ${mb(value.size_mb)} MB`),
      el('p', `DB 納入文本對照清單：${videos.length} 部、${new Set(videos.map((v) => v.manufacturer_id)).size} 家廠商。此視窗保留 DB 紀錄對照；時長採 DB 原值，大小只補入可唯一對應的檔案。實際逐片統計請選「影片檔案」。`));
    return result;
  }
  function totals(rows) {
    return {count: rows.length, manufacturers: new Set(rows.map((v) => v.manufacturer_id)).size, groups: new Set(rows.map((v) => v.group_id)).size,
      duration: rows.reduce((sum, v) => sum + (v.duration_us ?? (v.duration_sec ?? 0) * 1e6), 0) / 1e6, durationKnown: rows.filter((v) => v.duration_sec != null).length,
      size: rows.reduce((sum, v) => sum + (v.size_bytes ?? 0), 0), sizeKnown: rows.filter((v) => v.size_bytes != null).length};
  }
  function time(seconds) {
    const milliseconds = Math.floor((Math.round(seconds * 1e6) + 500) / 1000), fraction = milliseconds % 1000;
    return `${Math.floor(milliseconds / 3600000)}h${String(Math.floor(milliseconds % 3600000 / 60000)).padStart(2, '0')}m${String(Math.floor(milliseconds % 60000 / 1000)).padStart(2, '0')}${fraction ? '.' + String(fraction).padStart(3, '0') : ''}s`;
  }
  function measured(total, kind) {
    if (!total.count) return '—';
    const known = kind === 'duration' ? total.durationKnown : total.sizeKnown;
    if (!known) return '未記錄';
    const value = kind === 'duration' ? time(total.duration) : (total.size / 1e6).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});
    return value + (known < total.count ? `（${known}/${total.count} 部已記錄）` : '');
  }
  function cell(text, numeric = false, tag = 'td') {
    return el(tag, text, numeric ? 'media-numeric' : '');
  }
  function numberButton(value, label, view, bar) {
    if (!value) return el('span', '0');
    const button = el('button', null, 'media-number-link' + (bar ? ' media-model-count' : ''));
    button.type = 'button'; button.setAttribute('aria-label', label); button.setAttribute('aria-haspopup', 'dialog');
    if (bar) { const fill = el('span', null, `media-count-bar ${bar.kind}`); fill.style.width = `${bar.percent}%`; fill.setAttribute('aria-hidden', 'true'); button.append(fill); }
    button.append(el('span', count(value)));
    button.addEventListener('click', () => openDetails(view, button));
    return button;
  }
  function plainButton(text, label, view) {
    const button = el('button', text, 'media-number-link');
    button.type = 'button'; button.setAttribute('aria-label', label); button.setAttribute('aria-haspopup', 'dialog');
    button.addEventListener('click', () => openDetails(view, button)); return button;
  }
  function numericCell(value, label, view, bar) {
    const td = cell(null, true); td.append(numberButton(value, label, view, bar)); return td;
  }
  function table(headers, label) {
    const wrapper = el('div', null, 'table-scroll media-table-scroll');
    wrapper.setAttribute('role', 'region'); wrapper.setAttribute('aria-label', label);
    const result = el('table', null, 'media-data-table'), head = el('thead'), row = el('tr');
    headers.forEach((text) => { const th = cell(text, false, 'th'); th.scope = 'col'; row.append(th); });
    head.append(row); result.append(head); wrapper.append(result);
    requestAnimationFrame(() => {
      const horizontal = wrapper.scrollWidth > wrapper.clientWidth + 2;
      wrapper.dataset.overflow = String(horizontal);
      wrapper.tabIndex = horizontal || wrapper.scrollHeight > wrapper.clientHeight + 2 ? 0 : -1;
    });
    return {wrapper, table: result};
  }
  function appendTotals(row, rows) {
    const sum = totals(rows), duration = cell(measured(sum, 'duration'), true);
    if (rows.length === 1 && rows[0].kind !== 'file' && rows[0].file_duration_sec != null && Math.abs(rows[0].file_duration_sec - rows[0].duration_sec) >= 2) duration.append(el('small', `檔案實測 ${time(rows[0].file_duration_sec)}`, 'media-detail-small'));
    row.append(duration, cell(measured(sum, 'size'), true));
  }
  function summary() {
    const sum = totals(scopedVideos()), output = byId('media-statistics-summary'); output.replaceChildren();
    if (state.scope === 'report') {
      const total = data.file_report.totals['01_by_manufacturer.csv'];
      [['影片／部', total.videos], ['廠商／家', data.file_report.manufacturers.length], ['型號／群組', data.file_report.models.length], ['總長度', time(total.duration_seconds)]].forEach(([label, value]) => {
        const item = el('div'); item.append(el('dt', label), el('dd', value)); output.append(item);
      });
      return;
    }
    [['影片／部', count(sum.count)], ['廠商／家', count(sum.manufacturers)], ['型號／群組', count(sum.groups)], ['總長度', sum.durationKnown ? time(sum.duration) : '未記錄']].forEach(([label, value]) => {
      const item = el('div'), dd = el('dd', value);
      if (label === '總長度' && fileScope() && sum.durationKnown) {
        dd.replaceChildren(); value.split(/(?<=[hm])/).forEach((part, index) => { if (index) dd.append(el('wbr')); dd.append(document.createTextNode(part)); });
      }
      if (label === '總長度' && sum.durationKnown < sum.count) dd.append(el('small', `${sum.durationKnown}/${sum.count} 部已記錄`));
      item.append(el('dt', label), dd); output.append(item);
    });
  }
  function renderModels() {
    byId('media-model-coverage').disabled = state.scope === 'report';
    byId('media-model-coverage').options[0].textContent = state.scope === 'report' ? '報表有列的型號群組' : '有影片的型號群組';
    byId('media-model-coverage').value = state.scope === 'report' ? 'with-videos' : state.coverage;
    if (state.scope === 'report') return renderReportModels();
    const videos = scopedVideos(), activeIds = new Set(videos.map((v) => v.group_id)), query = state.query.trim().toLocaleLowerCase();
    const pool = data.groups.filter((group) => state.coverage === 'all' || activeIds.has(group.id));
    const hasUnassigned = pool.some((g) => !brands.has(g.manufacturer_id));
    const manufacturers = [...data.manufacturers, ...(hasUnassigned ? [{id: 0, name: '未指定廠商'}] : [])];
    const rows = manufacturers.map((brand) => {
      const owned = pool.filter((g) => brand.id ? g.manufacturer_id === brand.id : !brands.has(g.manufacturer_id));
      const selected = owned.filter((g) => !query || brand.name.toLocaleLowerCase().includes(query) || matchesGroup(g, query));
      const ids = new Set(selected.map((g) => g.id));
      return {...brand, models: selected, videos: videos.filter((v) => v.manufacturer_id === brand.id && ids.has(v.group_id)),
        hybrid: selected.filter(hybrid), electric: selected.filter(electric), unknown: selected.filter((g) => !g.energy_codes.length)};
    }).filter((brand) => brand.models.length);
    rows.sort((a, b) => (state.brandSort === 'models' ? b.models.length - a.models.length : state.brandSort === 'videos' ? b.videos.length - a.videos.length : 0) || nameCompare(a.name, b.name));
    const unknown = rows.some((brand) => brand.unknown.length), maxHybrid = Math.max(1, ...rows.map((b) => b.hybrid.length)), maxElectric = Math.max(1, ...rows.map((b) => b.electric.length));
    const headers = ['廠商', '混合型號（HEV＋PHEV）', '純電型號（EV）', ...(unknown ? ['未分類型號'] : []), '型號合計（去重）', '影片總數', '總長度', '總大小（MB）'];
    const result = table(headers, '廠商與型號數量，可捲動並點選明細'), body = el('tbody');
    for (const brand of rows) {
      const tr = el('tr'); tr.dataset.manufacturerId = brand.id;
      const th = cell(brand.name, false, 'th'); th.scope = 'row'; tr.append(th);
      for (const [key, category] of [['hybrid', '混合'], ['electric', '純電'], ...(unknown ? [['unknown', '未分類']] : []), ['models', '全部']]) {
        tr.append(numericCell(brand[key].length, `${brand.name}，${category}型號 ${brand[key].length} 個，查看明細`,
          {kind: 'models', title: `${brand.name} · ${category}型號`, models: brand[key], videos: brand.videos, manufacturerId: brand.id, sort: 'name'},
          ['hybrid', 'electric'].includes(key) ? {kind: key, percent: brand[key].length / (key === 'hybrid' ? maxHybrid : maxElectric) * 100} : null));
      }
      tr.append(numericCell(brand.videos.length, `${brand.name}，${brand.videos.length} 部影片，查看清單`, {kind: 'videos', title: `${brand.name} · 影片`, videos: brand.videos}));
      appendTotals(tr, brand.videos);
      body.append(tr);
    }
    result.table.append(body);
    if (rows.length) {
      const footer = el('tfoot'), tr = el('tr'); tr.append(cell('顯示合計', false, 'th'), cell(count(rows.reduce((s, r) => s + r.hybrid.length, 0)), true), cell(count(rows.reduce((s, r) => s + r.electric.length, 0)), true));
      if (unknown) tr.append(cell(count(rows.reduce((s, r) => s + r.unknown.length, 0)), true));
      tr.append(cell(count(rows.reduce((s, r) => s + r.models.length, 0)), true), cell(count(rows.reduce((s, r) => s + r.videos.length, 0)), true));
      appendTotals(tr, unique(rows.flatMap((r) => r.videos)));
      footer.append(tr); result.table.append(footer);
    }
    byId('media-manufacturer-table').replaceChildren(rows.length ? result.wrapper : el('p', '沒有符合條件的廠商或型號。', 'media-empty'));
    const unassigned = rows.find((brand) => brand.id === 0);
    byId('media-model-status').textContent = `顯示 ${rows.filter((brand) => brand.id !== 0).length} 家廠商、${rows.reduce((sum, r) => sum + r.models.length, 0)} 個型號群組${unassigned ? `（含 ${unassigned.models.length} 個未指定廠商群組，另列）` : ''}。影片數與時長採目前範圍的 DB 紀錄；大小只加總可唯一對應的檔案。`;
  }
  function renderReportModels() {
    const query = state.query.trim().toLocaleLowerCase(), candidates = scopedVideos();
    const rows = data.manufacturers.map((brand) => {
      const owned = data.file_report.models.filter((r) => r.manufacturer_id === brand.id).map((r) => groups.get(r.group_id));
      const models = owned.filter((g) => !query || brand.name.toLocaleLowerCase().includes(query) || matchesGroup(g, query));
      const ids = new Set(models.map((g) => g.id));
      return {...brand, models, hybrid: models.filter(hybrid), electric: models.filter(electric), videos: candidates.filter((v) => ids.has(v.group_id)), value: models.length === owned.length ? fileBrands.get(brand.id) : reportSum(models.map((g) => fileModels.get(g.id)))};
    }).filter((r) => r.models.length);
    rows.sort((a, b) => (state.brandSort === 'models' ? b.models.length - a.models.length : state.brandSort === 'videos' ? b.value.videos - a.value.videos : 0) || nameCompare(a.name, b.name));
    const result = table(['廠商', '混合型號（HEV＋PHEV）', '純電型號（EV）', '型號合計（去重）', '報表影片總數', '報表總長度', '報表大小（MB）'], '檔案報表廠商與型號統計，可捲動並查看 DB 對照'), body = el('tbody');
    const maximum = {hybrid: Math.max(1, ...rows.map((r) => r.hybrid.length)), electric: Math.max(1, ...rows.map((r) => r.electric.length))};
    rows.forEach((brand) => {
      const tr = el('tr'); tr.dataset.manufacturerId = brand.id;
      const th = cell(brand.name, false, 'th'); th.scope = 'row'; tr.append(th);
      for (const [key, title] of [['hybrid', '混合'], ['electric', '純電'], ['models', '全部']]) {
        tr.append(numericCell(brand[key].length, `${brand.name}，報表${title}型號 ${brand[key].length} 個，查看明細`, {kind: 'models', title: `${brand.name} · ${title}型號`, models: brand[key], videos: brand.videos, manufacturerId: brand.id, fileReport: true, sort: 'name'}, key === 'models' ? null : {kind: key, percent: brand[key].length / maximum[key] * 100}));
      }
      tr.append(numericCell(brand.value.videos, `${brand.name}，報表 ${brand.value.videos} 部影片，查看 DB ${brand.videos.length} 部對照`, {kind: 'videos', title: `${brand.name} · DB 影片對照`, videos: brand.videos, fileReport: true, reportSummary: brand.value}));
      appendReportTotals(tr, brand.value); body.append(tr);
    });
    result.table.append(body);
    if (rows.length) {
      const footer = el('tfoot'), tr = el('tr');
      const whole = rows.length === 45 && rows.reduce((n, r) => n + r.models.length, 0) === 131;
      const total = whole ? data.file_report.totals['01_by_manufacturer.csv'] : reportSum(rows.map((r) => r.value));
      tr.append(cell(whole ? '原表總計' : '顯示列合計', false, 'th'), cell(count(rows.reduce((n, r) => n + r.hybrid.length, 0)), true), cell(count(rows.reduce((n, r) => n + r.electric.length, 0)), true), cell(count(rows.reduce((n, r) => n + r.models.length, 0)), true), cell(count(total.videos), true));
      appendReportTotals(tr, total); footer.append(tr); result.table.append(footer);
    }
    byId('media-manufacturer-table').replaceChildren(rows.length ? result.wrapper : el('p', '沒有符合條件的廠商或型號。', 'media-empty'));
    byId('media-model-status').textContent = `檔案報表：顯示 ${rows.length} 家廠商、${rows.reduce((n, r) => n + r.models.length, 0)} 個型號群組。點選型號查看報表數值，點選影片數查看 DB 對照。廠商列大小相加為 56,453.52 MB，原表總計為 56,453.54 MB；搜尋部分型號時加總所選型號列。`;
  }
  function summaryTable(entries, targetId, label) {
    const result = table([label, '影片總數', '總長度', '總大小（MB）', '總廠商數'], label + '影片統計，可捲動並點選明細'), body = el('tbody');
    for (const entry of entries) {
      const tr = el('tr'); tr.dataset.bucket = entry.key;
      const heading = cell(entry.label, false, 'th'); heading.scope = 'row'; tr.append(heading);
      tr.append(numericCell(entry.videos.length, `${entry.label}，${entry.videos.length} 部影片，查看清單`, {kind: 'videos', title: `${entry.label} · 影片`, videos: entry.videos}));
      appendTotals(tr, entry.videos);
      const n = new Set(entry.videos.map((v) => v.manufacturer_id)).size;
      tr.append(numericCell(n, `${entry.label}，${n} 家廠商，查看廠商與影片表格`, {kind: 'manufacturers', title: `${entry.label} · 廠商與影片`, videos: entry.videos, sort: 'count'}));
      body.append(tr);
    }
    result.table.append(body);
    const all = unique(entries.flatMap((entry) => entry.videos)), total = totals(all), footer = el('tfoot'), tr = el('tr');
    tr.append(cell(entries.some((entry) => entry.key === 'unknown') ? '合計（含未記錄，去重）' : '合計（去重）', false, 'th'), numericCell(total.count, `合計 ${total.count} 部影片，查看清單`, {kind: 'videos', title: '目前範圍 · 全部影片', videos: all}));
    appendTotals(tr, all);
    tr.append(numericCell(total.manufacturers, `合計 ${total.manufacturers} 家廠商，查看廠商與影片`, {kind: 'manufacturers', title: '目前範圍 · 廠商與影片', videos: all, sort: 'count'}));
    footer.append(tr); result.table.append(footer);
    byId(targetId).replaceChildren(entries.length ? result.wrapper : el('p', '目前範圍沒有影片。', 'media-empty'));
  }
  function renderYears() {
    if (state.scope === 'report') return renderReportYears();
    const videos = scopedVideos(), years = [...new Set(videos.map((v) => v.year).filter((v) => v != null))].sort((a, b) => b - a);
    const entries = years.map((year) => ({key: year, label: `${year} 年`, videos: videos.filter((v) => v.year === year)}));
    const missing = videos.filter((v) => v.year == null);
    if (missing.length) entries.push({key: 'unknown', label: '年份未記錄', videos: missing});
    summaryTable(entries, 'media-year-table', '上傳年份');
  }
  function renderReportYears() {
    const result = table(['上傳年份', '報表影片總數', '報表總長度', '報表大小（MB）', '報表廠商數'], '檔案報表上傳年份統計，可捲動並查看 DB 對照'), body = el('tbody'), videos = scopedVideos();
    [...data.file_report.years].sort((a, b) => b.year - a.year).forEach((value) => {
      const candidates = videos.filter((v) => v.year === value.year), tr = el('tr'); tr.dataset.bucket = value.year;
      const th = cell(`${value.year} 年`, false, 'th'); th.scope = 'row'; tr.append(th);
      const view = {title: `${value.year} 年 · DB 對照`, videos: candidates, fileReport: true, reportSummary: value};
      tr.append(numericCell(value.videos, `${value.year} 年，報表 ${value.videos} 部，查看 DB ${candidates.length} 部對照`, {...view, kind: 'videos'}));
      appendReportTotals(tr, value);
      tr.append(numericCell(value.manufacturers, `${value.year} 年，報表 ${value.manufacturers} 家廠商，查看廠商與 DB 影片`, {...view, kind: 'manufacturers', reportYear: value.year, sort: 'count'})); body.append(tr);
    });
    result.table.append(body);
    const total = data.file_report.totals['03_by_upload_year.csv'], footer = el('tfoot'), tr = el('tr');
    tr.append(cell('原表總計', false, 'th'), cell(count(total.videos), true)); appendReportTotals(tr, total); tr.append(cell(count(data.file_report.manufacturers.length), true)); footer.append(tr); result.table.append(footer);
    const note = el('p', '來源：03 上傳年份統計；廠商數由 04 年份×廠商交叉表計數。年份列大小相加為 56,453.52 MB，與原表總計差 0.02 MB，保留原值。', 'data-source');
    byId('media-year-table').replaceChildren(result.wrapper, note);
  }
  function renderDuration() {
    byId('media-duration-error').hidden = true;
    const setting = state.duration, source = scopedVideos(), missing = source.filter((v) => v.duration_sec == null);
    const videos = source.filter((v) => v.duration_sec != null && v.duration_sec >= setting.min && v.duration_sec <= setting.max), buckets = new Map();
    for (const video of videos) {
      let start, end;
      if (setting.mode === 'fixed') { start = Math.floor(video.duration_sec / setting.width) * setting.width; end = start + setting.width; }
      else { start = [...setting.cuts].reverse().find((n) => n <= video.duration_sec) ?? 0; end = setting.cuts.find((n) => n > video.duration_sec) ?? Infinity; }
      const visibleStart = Math.max(start, setting.min), visibleEnd = Math.min(end - 1, setting.max);
      const label = fileScope() ? (setting.max < end ? `${count(visibleStart)}–${count(setting.max)} 秒（含上限）` : Number.isFinite(end) ? `${count(visibleStart)}–未滿 ${count(end)} 秒` : `${count(visibleStart)} 秒以上`) : Number.isFinite(visibleEnd) ? `${count(visibleStart)}–${count(visibleEnd)} 秒` : `${count(visibleStart)} 秒以上`;
      if (!buckets.has(start)) buckets.set(start, {key: `${start}-${end}`, start, label, videos: []});
      buckets.get(start).videos.push(video);
    }
    const entries = [...buckets.values()].sort((a, b) => a.start - b.start);
    if (missing.length) entries.push({key: 'unknown', label: '長度未記錄（另列）', videos: missing});
    summaryTable(entries, 'media-duration-table', '影片秒數區間');
    byId('media-duration-status').textContent = `${count(setting.min)}–${Number.isFinite(setting.max) ? count(setting.max) : '不限'} 秒範圍內 ${count(videos.length)} 部影片、${new Set(videos.map((v) => v.manufacturer_id)).size} 家廠商${missing.length ? `；另列長度未記錄 ${missing.length} 部` : ''}。`;
  }
  function renderCurrent() {
    if (!data) return;
    summary();
    ({models: renderModels, years: renderYears, duration: renderDuration})[state.view]();
  }
  function activate(view, history = true, focus = false) {
    if (!['models', 'years', 'duration'].includes(view)) return;
    state.view = view;
    subPanels.forEach((p) => { p.hidden = p.dataset.mediaPanel !== view; });
    panel.querySelectorAll('[data-media-controls]').forEach((group) => { group.hidden = group.dataset.mediaControls !== view; });
    subTabs.forEach((tab) => {
      const selected = tab.id === `media-tab-${view}`;
      tab.setAttribute('aria-selected', String(selected)); tab.tabIndex = selected ? 0 : -1;
      if (selected && focus) tab.focus();
    });
    if (history && location.hash !== `#media-${view}`) window.history.pushState(null, '', `#media-${view}`);
    renderCurrent();
  }
  function restore() {
    const fragment = location.hash.slice(1);
    if (['media-models', 'media-years', 'media-duration'].includes(fragment)) activate(fragment.slice(6), false);
  }
  function applyDuration(event) {
    event.preventDefault();
    const mode = byId('media-duration-mode').value, width = Number(byId('media-duration-width').value), min = Number(byId('media-duration-min').value), rawMax = byId('media-duration-max').value.trim(), max = rawMax ? Number(rawMax) : Infinity;
    const rawCuts = byId('media-duration-cuts').value.trim().split(/[,，、;\s]+/), cuts = [...new Set(rawCuts.map(Number))].sort((a, b) => a - b);
    let message = '';
    if (!Number.isInteger(min) || min < 0 || (max !== Infinity && (!Number.isInteger(max) || max < min))) message = '請輸入有效秒數範圍，上限必須大於或等於下限。';
    else if (mode === 'fixed' && (!Number.isInteger(width) || width < 1 || width > 86400)) message = '每組秒數請填入 1–86,400 的整數。';
    else if (mode === 'custom' && (!rawCuts[0] || cuts.length > 200 || cuts.some((n) => !Number.isInteger(n) || n < 0 || n > 86400))) message = '自訂分界請填入 0–86,400 的整數，以逗號分隔，最多 200 個。';
    byId('media-duration-error').textContent = message; byId('media-duration-error').hidden = !message;
    if (message) return;
    state.duration = {mode, width, min, max, cuts: cuts.filter((n) => n > 0)}; renderDuration();
  }
  function energyLabel(group) {
    const result = el('span');
    if (hybrid(group)) result.append(el('span', '混合', 'media-energy'));
    if (electric(group)) result.append(el('span', '純電', 'media-energy'));
    if (!group.energy_codes.length) result.append(el('span', '未分類', 'media-energy'));
    return result;
  }
  function modelDetails(group) {
    const th = cell(null, false, 'th'); th.scope = 'row'; th.append(el('span', group.name));
    if (group.variants.length) {
      const detail = el('details'), list = el('ul'); detail.append(el('summary', `型號版本（${group.variants.length}）`));
      group.variants.forEach((variant) => list.append(el('li', `${variant.name} · ${variant.energy_codes.join('／')} · DB 年份 ${variant.years.join('、') || '未記錄'}`)));
      detail.append(list); th.append(detail);
    }
    return th;
  }
  function setupDialog() {
    dialog = el('dialog', null, 'history-reader media-statistics-dialog'); dialog.setAttribute('aria-labelledby', 'media-dialog-title');
    dialog.innerHTML = '<header class="history-reader-header"><div class="history-reader-heading"><p class="history-reader-kind">影片統計明細</p><h2 id="media-dialog-title"></h2></div><button type="button" class="history-reader-close" aria-label="關閉影片統計明細" autofocus>關閉 ×</button></header><div class="history-reader-toolbar"><button type="button" class="history-reader-back" hidden>← 返回</button><div class="media-dialog-field"><label for="media-dialog-search">搜尋明細</label><input id="media-dialog-search" type="search" placeholder="廠商、型號、影片標題或 ID"></div><div class="media-dialog-field media-dialog-sort"><label for="media-dialog-sort">明細排序</label><select id="media-dialog-sort"></select></div></div><div class="history-reader-body" tabindex="0" aria-label="影片統計明細內容"></div>';
    document.body.append(dialog);
    dialog.querySelector('.history-reader-close').addEventListener('click', () => dialog.close());
    dialog.querySelector('.history-reader-back').addEventListener('click', () => {
      stack.pop(); renderDialog();
      dialog.querySelector(stack.length > 1 ? '.history-reader-back' : '.history-reader-close').focus();
    });
    for (const [id, key, event] of [['media-dialog-search', 'query', 'input'], ['media-dialog-sort', 'sort', 'change']]) {
      byId(id).addEventListener(event, (e) => { Object.assign(stack.at(-1), {[key]: e.target.value, scroll: 0}); renderDialog(); });
    }
    const controls = () => [...dialog.querySelectorAll('button:not(:disabled),input,select,[tabindex="0"],summary')].filter((n) => n.getClientRects().length);
    dialog.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const all = controls();
      if (e.shiftKey && document.activeElement === all[0]) { e.preventDefault(); all.at(-1)?.focus(); }
      else if (!e.shiftKey && document.activeElement === all.at(-1)) { e.preventDefault(); all[0]?.focus(); }
    });
    let backdrop = false;
    const outside = (e) => { const r = dialog.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
    dialog.addEventListener('pointerdown', (e) => { backdrop = e.target === dialog && outside(e); });
    dialog.addEventListener('click', (e) => { if (backdrop && e.target === dialog && outside(e)) dialog.close(); backdrop = false; });
    dialog.addEventListener('close', () => {
      stack = []; document.documentElement.classList.remove('history-preview-open');
      dialog.querySelector('.history-reader-body').replaceChildren(); opener?.focus({preventScroll: true});
    });
  }
  function openDetails(view, trigger) {
    if (!dialog) setupDialog();
    if (!dialog.open) {
      opener = trigger; stack = [view]; document.documentElement.classList.add('history-preview-open'); dialog.showModal();
    } else {
      stack.at(-1).scroll = dialog.querySelector('.history-reader-body').scrollTop; stack.push(view);
    }
    renderDialog();
    if (stack.length > 1) dialog.querySelector('.history-reader-back').focus();
  }
  function modelTable(view, body, query) {
    const models = view.models.filter((group) => !query || matchesGroup(group, query)), pool = view.videos;
    const selected = (group) => pool.filter((v) => v.group_id === group.id);
    models.sort((a, b) => (view.sort === 'count' ? selected(b).length - selected(a).length : view.sort === 'duration' ? totals(selected(b)).duration - totals(selected(a)).duration : 0) || nameCompare(a.name, b.name));
    const videos = unique(models.flatMap(selected));
    body.append(view.fileReport ? reportMeta(reportSum(models.map((g) => fileModels.get(g.id))), videos, `所選型號列合計 · ${models.length} / ${view.models.length} 個型號群組`) : meta(videos, `${models.length} / ${view.models.length} 個型號群組`));
    if (view.fileReport) {
      data.file_report.match_review.filter((r) => models.some((g) => g.id === r.group_id)).forEach((r) => body.append(el('p', `比對審查：${r.title}（${r.year} 年）僅手動對應車款，未提供 video_id。`, 'data-source')));
    }
    const result = table(['型號（車款群組）', '分類', ...(view.fileReport ? ['報表影片總數', '報表總長度', '報表大小（MB）'] : ['影片總數', '總長度', '總大小（MB）'])], '型號與影片統計，可左右捲動'), tbody = el('tbody');
    models.forEach((group) => {
      const rows = selected(group), tr = el('tr'); tr.dataset.groupId = group.id;
      const energy = cell(null); energy.append(energyLabel(group));
      const value = view.fileReport ? fileModels.get(group.id) : null;
      tr.append(modelDetails(group), energy, numericCell(value ? value.videos : rows.length, value ? `${group.name}，報表 ${value.videos} 部，查看 DB ${rows.length} 部對照` : `${group.name}，${rows.length} 部影片，查看清單`, {kind: 'videos', title: `${group.name} · ${value ? 'DB 影片對照' : '影片'}`, videos: rows, fileReport: view.fileReport, reportSummary: value}));
      if (value) appendReportTotals(tr, value); else appendTotals(tr, rows); tbody.append(tr);
    });
    result.table.append(tbody); body.append(models.length ? result.wrapper : el('p', '沒有符合條件的型號。', 'media-empty'));
  }
  function meta(videos, prefix) {
    const total = totals(videos), result = el('div', null, 'media-dialog-meta'); result.setAttribute('role', 'status');
    result.append(el('p', `${prefix} · ${total.count} 部影片 · ${total.manufacturers} 家廠商`), el('p', `總長度：${measured(total, 'duration')}；總大小（MB）：${measured(total, 'size')}`)); return result;
  }
  function videoTable(view, body, query) {
    const videos = view.videos.filter((v) => !query || [v.title, v.filename, v.id, v.year, brands.get(v.manufacturer_id).name, groups.get(v.group_id).name].join(' ').toLocaleLowerCase().includes(query));
    const rowNumber = (v) => v.kind === 'file' ? v.file_index : v.id;
    const order = (a, b) => (view.sort === 'year' ? (b.year ?? -1) - (a.year ?? -1) : view.sort === 'id' ? rowNumber(a) - rowNumber(b) : (b.duration_sec ?? -1) - (a.duration_sec ?? -1)) || rowNumber(a) - rowNumber(b);
    body.append(view.fileReport ? reportMeta(view.reportSummary, videos, `顯示 DB 對照 ${videos.length} / ${view.videos.length} 部`) : meta(videos, `顯示 ${videos.length} / ${view.videos.length} 部`));
    if (view.fileReport) {
      const summary = view.reportSummary;
      data.file_report.match_review.filter((r) => summary.group_id != null ? r.group_id === summary.group_id : summary.year != null ? r.year === summary.year : r.manufacturer_id === summary.manufacturer_id).forEach((r) => body.append(el('p', `待對應：${r.title}（${r.year} 年）；審查表僅手動對應車款，未提供 video_id。`, 'data-source')));
    }
    const result = table(['廠商', '型號', '影片', '上傳年份', '長度', '大小（MB）', '篩選狀態'], '影片明細表格，可左右捲動');
    const grouped = view.kind === 'manufacturers';
    const sections = grouped ? [...new Set(videos.map((v) => v.manufacturer_id))].map((id) => ({id, rows: videos.filter((v) => v.manufacturer_id === id)})).sort((a, b) => (view.sort === 'count' ? b.rows.length - a.rows.length : 0) || nameCompare(brands.get(a.id).name, brands.get(b.id).name)) : [{rows: videos}];
    const missingBrands = grouped && view.fileReport && view.reportYear != null ? data.file_report.year_manufacturers.filter((r) => r.counts[view.reportYear] > 0 && !sections.some((s) => s.id === r.manufacturer_id) && (!query || brands.get(r.manufacturer_id).name.toLocaleLowerCase().includes(query) || data.file_report.match_review.some((m) => m.manufacturer_id === r.manufacturer_id && m.year === view.reportYear && m.title.toLocaleLowerCase().includes(query)))) : [];
    for (const section of sections) {
      const tbody = el('tbody'); section.rows.sort(order);
      section.rows.forEach((video, index) => {
        const tr = el('tr');
        if (video.kind === 'file') tr.dataset.fileIndex = video.file_index;
        else tr.dataset.videoId = video.id;
        if (!grouped) tr.append(cell(brands.get(video.manufacturer_id).name));
        else if (!index) { const th = cell(brands.get(section.id).name, false, 'th'); th.scope = 'rowgroup'; th.rowSpan = section.rows.length; const reportCount = view.reportYear == null ? null : data.file_report.year_manufacturers.find((r) => r.manufacturer_id === section.id)?.counts[view.reportYear]; th.append(el('small', reportCount == null ? `${section.rows.length} 部影片` : `報表 ${reportCount} 部／DB ${section.rows.length} 部`, 'media-detail-small')); tr.append(th); }
        const title = cell(video.title, false, 'th'); title.scope = 'row'; title.className = 'media-dialog-video-title';
        if (video.kind === 'file') {
          const match = video.video_id != null ? `DB #${video.video_id}` : video.candidate_video_ids.length ? `DB 候選 #${video.candidate_video_ids.join('、#')}；檔案僅計一次` : '依審查表對應車款；尚無 DB video_id';
          title.append(el('small', `檔案 #${video.file_index} · ${match}`)); title.title = video.filename;
        } else title.append(el('small', `影片 #${video.id}`));
        tr.append(cell(groups.get(video.group_id).name), title, cell(video.year ?? '未記錄', true));
        appendTotals(tr, [video]);
        const status = cell(video.exclusion ? `第${video.exclusion.phase === 1 ? '一' : '二'}期剔除` : video.kind === 'file' ? '分析用檔案' : '納入文本');
        if (video.exclusion) status.title = video.exclusion.reason;
        tr.append(status); tbody.append(tr);
      });
      result.table.append(tbody);
    }
    missingBrands.forEach((brand) => {
      const tbody = el('tbody'), tr = el('tr'); tr.dataset.reportMissingManufacturerId = brand.manufacturer_id;
      const heading = cell(brands.get(brand.manufacturer_id).name, false, 'th'); heading.scope = 'rowgroup'; heading.append(el('small', `報表 ${brand.counts[view.reportYear]} 部／DB 0 部`, 'media-detail-small'));
      const detail = cell('本年份 DB 對照未找到影片；報表仍列入此廠商。'); detail.colSpan = 6;
      data.file_report.match_review.filter((r) => r.manufacturer_id === brand.manufacturer_id && r.year === view.reportYear).forEach((r) => detail.append(el('p', `${r.title}（車款 ${groups.get(r.group_id).name}）：僅手動對應車款，尚無 DB video_id；實測時長與容量另見「影片檔案」。`)));
      tr.append(heading, detail); tbody.append(tr); result.table.append(tbody);
    });
    body.append(videos.length || missingBrands.length ? result.wrapper : el('p', '沒有符合條件的影片。', 'media-empty'));
  }
  function reportTable(view, body, query) {
    const reference = data.report_reference;
    const rows = reference.rows.filter((r) => (!view.manufacturerId || r.manufacturer_id === view.manufacturerId) && (!query || r.manufacturer.toLocaleLowerCase().includes(query)));
    rows.sort((a, b) => (view.sort === 'size' ? Number(b.size_mb) - Number(a.size_mb) : view.sort === 'count' ? b.videos - a.videos : 0) || nameCompare(a.manufacturer, b.manufacturer));
    const description = el('div', null, 'media-dialog-meta');
    description.append(el('p', '既有彙總為 45 家廠商、434 部影片；保留截圖 MB 原值。最新逐片 Bytes 與實測時長另列於「影片檔案」，未覆寫此彙總。'), el('p', `原報表頁尾：${time(reference.footer.duration_seconds)}、${reference.footer.size_mb} MB；45 列大小相加為 ${reference.row_size_sum_mb} MB，與頁尾差 ${reference.footer_minus_row_sum_mb} MB，均保留原值。`), el('p', 'Hyundai：原報表 38 部／目前 DB 納入文本 37 部；Toyota：原報表 51 部／DB 52 部。下表對照固定採 DB「納入文本」範圍。'));
    body.append(description);
    const result = table(['廠商', '原報表影片數', '原報表總長度', '原報表大小（MB）', 'DB 納入文本影片數', 'DB 納入文本總長度'], '廠商原報表與 DB 對照，可左右捲動'), tbody = el('tbody');
    rows.forEach((r) => { const tr = el('tr'), name = cell(r.manufacturer, false, 'th'); name.scope = 'row'; tr.append(name, cell(count(r.videos), true), cell(time(r.duration_seconds), true), cell(r.size_mb, true), cell(count(r.db_retained.videos), true), cell(time(r.db_retained.duration_seconds), true)); tbody.append(tr); });
    result.table.append(tbody); body.append(result.wrapper);
    const sources = el('details'); sources.append(el('summary', '原始報表截圖'));
    reference.sources.forEach((source) => {
      const figure = el('figure'), image = el('img'); image.src = `${base}/${source.asset}`; image.alt = source.source_path.split('/').at(-1); image.loading = 'lazy'; figure.append(image, el('figcaption', image.alt)); sources.append(figure);
    }); body.append(sources);
  }
  function renderDialog() {
    const view = stack.at(-1), body = dialog.querySelector('.history-reader-body');
    byId('media-dialog-title').textContent = view.title; dialog.querySelector('.history-reader-back').hidden = stack.length < 2;
    const search = byId('media-dialog-search'); if (search.value !== (view.query || '')) search.value = view.query || '';
    const sort = byId('media-dialog-sort');
    const choices = view.kind === 'models' ? [['name', '型號名稱'], ['count', '影片數由多到少'], ['duration', '總長度由長到短']] : view.kind === 'report' ? [['name', '廠商名稱'], ['size', '原報表大小由大到小'], ['count', '原報表影片數由多到少']] : view.kind === 'manufacturers' ? [['count', '廠商影片數由多到少'], ['name', '廠商名稱']] : [['duration', '影片長度由長到短'], ['year', '上傳年份由新到舊'], ['id', '影片 ID']];
    sort.replaceChildren(...choices.map(([value, label]) => { const option = el('option', label); option.value = value; return option; }));
    view.sort ||= choices[0][0]; sort.value = view.sort;
    body.replaceChildren();
    const query = (view.query || '').trim().toLocaleLowerCase();
    if (view.kind === 'models') modelTable(view, body, query);
    else if (view.kind === 'report') reportTable(view, body, query);
    else videoTable(view, body, query);
    body.scrollTop = view.scroll || 0;
  }
  function measurementAudit() {
    const result = table(['影片', 'DB ID', 'DB 秒數', '檔案實測秒數', '差異秒數'], '檔案與 DB 時長差異，可左右捲動'), body = el('tbody');
    data.file_inventory.audit.duration_differences_at_least_2_seconds.forEach((value) => {
      const row = el('tr'), name = cell(value.title, false, 'th'); name.scope = 'row';
      row.append(name, cell(value.video_id, true), cell(value.db_duration_seconds, true), cell(value.file_duration_seconds.toFixed(6), true), cell(value.difference_seconds.toFixed(6), true)); body.append(row);
    });
    result.table.append(body); const target = byId('media-measurement-differences'); target.replaceChildren(result.wrapper);
    target.closest('details').addEventListener('toggle', (e) => { if (e.target.open) result.wrapper.tabIndex = 0; });
  }
  async function load() {
    if (data) return renderCurrent();
    if (loading) return loading;
    loading = (async () => {
      byId('media-statistics-status').textContent = '載入影片統計中…';
      const response = await fetch(`${base}/assets/data/video-statistics.json?v=20261115-inventory`);
      if (!response.ok) throw new Error('影片統計載入失敗，請重新載入。');
      const result = await response.json();
      if (result.schema_version !== 3 || !Array.isArray(result.videos) || result.videos.length !== 457 || !Array.isArray(result.groups) || !result.groups.length || !Array.isArray(result.manufacturers) || !Array.isArray(result.report_reference?.rows) || !Array.isArray(result.file_report?.models) || !Array.isArray(result.file_report?.years) || !Array.isArray(result.file_inventory?.files) || result.file_inventory.files.length !== 454) throw new Error('影片統計資料格式不正確。');
      brands = new Map(result.manufacturers.map((r) => [r.id, r])); groups = new Map(result.groups.map((r) => [r.id, r])); reports = new Map(result.report_reference.rows.map((r) => [r.manufacturer_id, r])); data = result;
      fileModels = new Map(result.file_report.models.map((r) => [r.group_id, r])); fileBrands = new Map(result.file_report.manufacturers.map((r) => [r.manufacturer_id, r]));
      measurementAudit();
      panel.querySelectorAll('input,select,button').forEach((control) => { control.disabled = false; });
      renderCurrent(); byId('media-statistics-status').textContent = '來源：DB 影片紀錄；時長採 DB 原值，大小補入可唯一對應的影片檔案。'; byId('media-statistics-retry').hidden = true;
    })().catch((error) => { byId('media-statistics-status').textContent = error.message; byId('media-statistics-retry').hidden = false; }).finally(() => { loading = null; });
    return loading;
  }
  subTabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab.id.slice(10)));
    tab.addEventListener('keydown', (event) => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % subTabs.length;
      else if (event.key === 'ArrowLeft') next = (index + subTabs.length - 1) % subTabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = subTabs.length - 1;
      else return;
      event.preventDefault(); activate(subTabs[next].id.slice(10), true, true);
    });
  });
  byId('media-statistics-scope').addEventListener('change', (e) => { state.scope = e.target.value; renderCurrent(); });
  byId('media-model-coverage').addEventListener('change', (e) => { state.coverage = e.target.value; renderModels(); });
  byId('media-model-search').addEventListener('input', (e) => { state.query = e.target.value; renderModels(); });
  byId('media-brand-sort').addEventListener('change', (e) => { state.brandSort = e.target.value; renderModels(); });
  byId('media-duration-mode').addEventListener('change', (e) => {
    const custom = e.target.value === 'custom'; byId('media-duration-width-field').hidden = custom; byId('media-duration-width').required = !custom; byId('media-duration-cuts-field').hidden = !custom;
  });
  byId('media-duration-form').addEventListener('submit', applyDuration);
  byId('media-statistics-retry').addEventListener('click', load);
  document.addEventListener('statistics-panel-change', (event) => { if (event.detail.panel === 'media') load(); });
  window.addEventListener('hashchange', restore); window.addEventListener('popstate', restore);
  panel.querySelector('.media-statistics-tabs').hidden = false;
  activate(state.view, false); restore();
  if (!panel.hidden) load();
})();
