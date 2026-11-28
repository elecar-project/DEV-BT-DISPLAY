/* Archived U.S. charging data: separate source vintages, units and missing years. */
(() => {
  const panel = document.querySelector('#statistics-panel-charging');
  const regionPanel = document.querySelector('#statistics-panel-charging-states');
  if (!panel || !regionPanel) return;
  const base = document.querySelector('meta[name="site-baseurl"]')?.content || '';
  const byId = (id) => document.getElementById(id);
  const graph = byId('charging-trend-chart'), map = byId('charging-map'), rank = byId('charging-rank');
  const config = {responsive: true, displayModeBar: false, displaylogo: false, showTips: false, scrollZoom: false, topojsonURL: `${base}/assets/data/geo/`};
  const metrics = {stations: {label: '站點數', unit: '站點'}, ports: {label: '充電埠數', unit: '埠'}, level1: {label: 'Level 1 埠數', unit: '埠'}, level2: {label: 'Level 2 埠數', unit: '埠'}, dc_fast: {label: 'DC 快充埠數', unit: '埠'}, dc_share: {label: 'DC 快充占比', unit: '%'}};
  const sales = {sales: {label: '總銷售量', color: '#e97132', symbol: 'diamond'}, ev: {label: '純電（EV）', color: '#176eac', symbol: 'triangle-up'}, phev: {label: '插電混合（PHEV）', color: '#8053b3', symbol: 'square'}, plugin: {label: '插電式合計（EV＋PHEV）', color: '#007e80', symbol: 'circle'}, hev: {label: '混合（HEV）', color: '#b45a13', symbol: 'diamond'}, hybrid: {label: 'Hybrid（HEV＋PHEV）', color: '#ba3a4c', symbol: 'x'}};
  const defaults = {source: 'historical', metric: 'stations', sales: 'sales', start: 2007, end: 2023, breaks: true};
  const state = {...defaults, year: 2023, regionMetric: 'stations', code: 'CA'};
  let data, loading, queue = Promise.resolve(), revision = 0, mapBound = false, rankBound = false, trendBound = false;
  const active = () => !panel.hidden || !regionPanel.hidden;
  const node = (tag, text, cls) => { const el = document.createElement(tag); if (text != null) el.textContent = text; if (cls) el.className = cls; return el; };
  const format = (value, percent = false) => value == null ? '—' : value.toLocaleString('en-US', {minimumFractionDigits: percent ? 1 : 0, maximumFractionDigits: percent ? 1 : 0}) + (percent ? '%' : '');
  const scope = (s) => s.source === 'historical' ? '歷史總表：公共＋私人非住宅' : '公共充電設施';
  const available = (year, metric) => metric === 'stations' ? year <= 2010 || year >= 2014 : metric === 'ports' ? year >= 2011 : year >= 2014;
  function labelGraph(el, description) {
    el.setAttribute('aria-label', description);
    el.querySelectorAll('svg[role="img"]').forEach((svg) => svg.setAttribute('aria-label', description));
  }
  function trendData(s) {
    const metric = metrics[s.metric], sale = sales[s.sales];
    const values = data.national.map((r) => r[s.source][s.metric]);
    return [
      {type: 'scatter', name: `${metric.label}（${scope(s)}）`, x: data.years, y: values, mode: 'lines+markers', connectgaps: false, line: {color: '#009a16', width: 2.7}, marker: {color: '#009a16', symbol: 'circle', size: 7}, customdata: data.national.map((r) => [r[s.source][s.metric], s.source === 'public' && s.metric === 'stations' && r.public.stations_estimated ? '估算站點' : '原表數值']), hovertemplate: `${metric.label}：%{customdata[0]:,.0f} ${metric.unit}<br>%{customdata[1]}<extra></extra>`},
      {type: 'scatter', name: sale.label, x: data.years, y: data.national.map((r) => r.sales[s.sales] / 1000), customdata: data.national.map((r) => r.sales[s.sales]), mode: 'lines+markers', yaxis: 'y2', line: {color: sale.color, width: 2.7}, marker: {color: sale.color, symbol: sale.symbol, size: 7}, hovertemplate: `${sale.label}：%{customdata:,.0f} 台<extra></extra>`},
    ];
  }
  function trendLayout(s, exporting = false) {
    const small = !exporting && innerWidth <= 600;
    const count = Math.min(s.end - s.start + 1, small ? 5 : 17);
    const ticks = count === 1 ? [s.start] : [...new Set(Array.from({length: count}, (_, i) => Math.round(s.start + i * (s.end - s.start) / (count - 1))))];
    const change = s.source === 'historical' ? {year: 2021, text: 'OCPI 口徑調整'} : {year: 2022, text: '納入暫不可用埠'};
    const mark = s.breaks && change.year >= s.start && change.year <= s.end;
    const maxSales = Math.max(...data.national.filter((r) => r.year >= s.start && r.year <= s.end).map((r) => r.sales[s.sales] / 1000));
    return {autosize: true, height: small ? 420 : 500, margin: {l: small ? 64 : 80, r: small ? 58 : 80, t: 54, b: small ? 46 : 64}, paper_bgcolor: '#fff', plot_bgcolor: '#fff', font: {family: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', color: '#33483b', size: 12}, showlegend: false, hovermode: 'x unified', dragmode: 'zoom',
      xaxis: {range: [s.start - .2, s.end + .2], tickvals: ticks, tickformat: 'd', tickangle: small ? 0 : -45, showgrid: false, zeroline: false},
      yaxis: {title: {text: metrics[s.metric].label, font: {size: 12}, standoff: 6}, rangemode: 'tozero', tickformat: ',.0f', gridcolor: '#e2e8df', zeroline: false, fixedrange: true},
      yaxis2: {title: {text: '銷售量（千）', font: {size: 12}, standoff: 5}, overlaying: 'y', side: 'right', rangemode: 'tozero', tickformat: maxSales < 10 ? ',.1f' : ',.0f', showgrid: false, zeroline: false, fixedrange: true},
      shapes: mark ? [{type: 'line', xref: 'x', x0: change.year, x1: change.year, yref: 'paper', y0: 0, y1: 1, line: {color: '#78877c', width: 1.2, dash: 'dot'}}] : [],
      annotations: mark ? [{xref: 'x', x: change.year, yref: 'paper', y: 1.04, text: `${change.year} · ${change.text}`, xanchor: 'right', yanchor: 'bottom', showarrow: false, font: {size: small ? 10 : 12, color: '#52634d'}}] : [], hoverlabel: {bgcolor: '#fff', bordercolor: '#bdcbbf'},
    };
  }
  async function renderTrend(s) {
    byId('charging-trend-label').textContent = `${metrics[s.metric].label}（${scope(s)}）`;
    byId('charging-sales-label').textContent = sales[s.sales].label;
    byId('charging-sales-dot').className = `series-dot ${s.sales}`;
    if (!graph.data) graph.replaceChildren();
    await Plotly.react(graph, trendData(s), trendLayout(s), config);
    labelGraph(graph, `${s.start} 至 ${s.end} 年，${scope(s)}的${metrics[s.metric].label}與${sales[s.sales].label}雙軸折線圖。缺值不補零。`);
    if (!trendBound) {
      graph.on('plotly_relayout', (event) => {
        if (!Object.hasOwn(event, 'xaxis.range[0]')) return;
        const start = Math.max(2007, Math.ceil(event['xaxis.range[0]'])), end = Math.min(2023, Math.floor(event['xaxis.range[1]']));
        if (start <= end) { state.start = start; state.end = end; }
      }); trendBound = true;
      graph.on('plotly_doubleclick', () => {
        requestAnimationFrame(() => { state.start = defaults.start; state.end = defaults.end; update(); });
      });
    }
  }
  function summaryItem(label, value, unit = '') {
    const el = node('div'), dd = node('dd', value);
    if (unit) dd.append(node('small', unit));
    el.append(node('dt', label), dd); return el;
  }
  function stateDetails(s, rows, sorted, national) {
    const current = rows.find((r) => r.code === s.code), value = current[s.regionMetric], percent = s.regionMetric === 'dc_share';
    const position = sorted.findIndex((r) => r.code === s.code);
    const share = value == null || !national ? null : value / national * 100;
    const difference = value == null || national == null ? null : value - national;
    const summary = byId('charging-region-summary');
    summary.replaceChildren();
    summary.classList.toggle('has-selected-ratio', percent);
    if (percent) summary.append(summaryItem('所選州 · DC 快充占比', format(value, true)));
    summary.append(
      summaryItem(`全美 · ${metrics[s.regionMetric].label}`, format(national, percent), percent ? '' : metrics[s.regionMetric].unit),
      summaryItem(percent ? '與全美差距（百分點）' : '占全美', percent ? difference == null ? '—' : `${difference > 0 ? '+' : ''}${difference.toFixed(1)}` : format(share, true)),
      summaryItem('州／特區排序', position < 0 ? '未計算' : `${position + 1} / ${sorted.length}`),
    );
    byId('charging-state-title').textContent = `${current.name} · ${current.code}（${s.year}）`;
    const levels = byId('charging-state-levels'); levels.className = 'charging-state-levels'; levels.replaceChildren();
    for (const metric of ['stations', 'ports', 'level1', 'level2', 'dc_fast']) {
      const el = summaryItem(metrics[metric].label, current[metric] == null ? '未提供' : format(current[metric]));
      if (metric === 'ports') {
        const marker = node('a', '*', 'note-ref charging-ports-ref');
        marker.href = '#charging-ports-note'; marker.setAttribute('aria-label', '查看充電埠總數說明');
        el.querySelector('dt').prepend(marker);
      }
      el.dataset.metric = metric; el.classList.toggle('is-current', metric === s.regionMetric); levels.append(el);
    }
    byId('charging-state-note').textContent = current.data_note; byId('charging-state-note').hidden = !current.data_note;
    const wrapper = node('div', null, 'table-scroll'); wrapper.setAttribute('role', 'region'); wrapper.setAttribute('aria-label', `${s.year} 州別充電明細，可左右捲動`);
    const table = node('table', null, 'charging-state-table'), thead = node('thead'), headrow = node('tr');
    for (const text of ['州／特區', '站點', '充電埠', 'Level 1', 'Level 2', 'DC 快充']) { const th = node('th', text); th.scope = 'col'; headrow.append(th); }
    thead.append(headrow); const tbody = node('tbody');
    [...rows].sort((a, b) => a.name.localeCompare(b.name, 'en')).forEach((r) => {
      const tr = node('tr', null, r.code === s.code ? 'charging-selected-row' : ''); const th = node('th', `${r.name} · ${r.code}${r.data_note ? ' *' : ''}`); th.scope = 'row'; tr.append(th);
      for (const metric of ['stations', 'ports', 'level1', 'level2', 'dc_fast']) tr.append(node('td', format(r[metric])));
      tbody.append(tr);
    });
    table.append(thead, tbody); wrapper.append(table); byId('charging-state-table').replaceChildren(wrapper);
    requestAnimationFrame(() => { const overflow = wrapper.scrollWidth > wrapper.clientWidth + 2; wrapper.dataset.overflow = String(overflow); wrapper.tabIndex = overflow ? 0 : -1; });
  }
  async function renderRegions(s) {
    const rows = data.states.filter((r) => r.year === s.year), metric = metrics[s.regionMetric], percent = s.regionMetric === 'dc_share';
    const sorted = rows.filter((r) => r[s.regionMetric] != null).sort((a, b) => b[s.regionMetric] - a[s.regionMetric] || a.name.localeCompare(b.name, 'en'));
    const national = data.national.find((r) => r.year === s.year).historical[s.regionMetric];
    stateDetails(s, rows, sorted, national);
    const small = innerWidth <= 600, font = {family: '-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif', size: 12, color: '#33483b'};
    const description = `${s.year} 年歷史總表，${metric.label}，50 州與華盛頓特區。`;
    const traces = [{type: 'choropleth', locationmode: 'USA-states', locations: rows.map((r) => r.code), z: rows.map((r) => r[s.regionMetric]), text: rows.map((r) => `${r.name} · ${r.code}`), zmin: 0, zmax: percent ? 100 : Math.max(...sorted.map((r) => r[s.regionMetric])), colorscale: [[0, '#edf4e8'], [.2, '#bfd6b4'], [.5, '#6da977'], [1, '#12665b']], marker: {line: {color: '#fff', width: .6}}, customdata: rows.map((r) => [r.name, r.code, r.data_note]), colorbar: {orientation: 'h', x: .5, xanchor: 'center', y: -.05, len: .85, thickness: 12, title: {text: metric.unit, side: 'right'}, tickformat: percent ? '.0f' : ',.0f'}, hovertemplate: `%{text}<br>${metric.label}：%{z:${percent ? '.1f' : ',.0f'}}${percent ? '%' : ` ${metric.unit}`}<extra></extra>`},
      {type: 'choropleth', locationmode: 'USA-states', locations: [s.code], z: [0], colorscale: [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,0)']], showscale: false, marker: {line: {color: '#a45a22', width: 2.5}}, hoverinfo: 'skip'}];
    const geoLayout = {autosize: true, height: small ? 290 : 340, margin: {l: 0, r: 0, t: 38, b: 36}, title: {text: `${s.year} · ${metric.label}`, x: .5, font: {size: 14}}, paper_bgcolor: '#fff', font, geo: {scope: 'usa', projection: {type: 'albers usa', scale: .82}, showlakes: false, showland: true, landcolor: '#f0f2ed', subunitcolor: '#cbd5c8', bgcolor: '#fff'}};
    const top = sorted.slice(0, 10).reverse();
    const bars = [{type: 'bar', orientation: 'h', x: top.map((r) => r[s.regionMetric]), y: top.map((r) => r.name), customdata: top.map((r) => [r.code, r.name]), marker: {color: top.map((r) => r.code === s.code ? '#a45a22' : '#12665b')}, text: top.map((r) => format(r[s.regionMetric], percent)), textposition: 'outside', cliponaxis: false, hovertemplate: `%{customdata[1]} · %{customdata[0]}<br>${metric.label}：%{x:${percent ? '.1f' : ',.0f'}}${percent ? '%' : ` ${metric.unit}`}<extra></extra>`}];
    await Promise.all([
      Plotly.react(map, traces, geoLayout, config),
      Plotly.react(rank, bars, {autosize: true, height: 320, margin: {l: small ? 108 : 120, r: small ? 38 : 55, t: 30, b: 36}, title: {text: `${s.year} · ${metric.label}`, font: {size: 14}}, font, paper_bgcolor: '#fff', plot_bgcolor: '#fff', xaxis: {rangemode: 'tozero', tickformat: percent ? '.0f' : ',.0f', ticksuffix: percent ? '%' : '', gridcolor: '#e2e8df', fixedrange: true}, yaxis: {automargin: true, fixedrange: true}, showlegend: false}, config),
    ]);
    labelGraph(map, description + '可由州／特區選單選取，或點擊地圖。'); labelGraph(rank, description + '前十名排行。');
    if (!mapBound) { map.on('plotly_click', (e) => { const code = e.points?.[0]?.location; if (code) selectState(code); }); mapBound = true; }
    if (!rankBound) { rank.on('plotly_click', (e) => { const code = e.points?.[0]?.customdata?.[0]; if (code) selectState(code); }); rankBound = true; }
  }
  function showError(error) {
    for (const id of ['charging-status', 'charging-region-status']) byId(id).textContent = error.message || '充電圖表載入失敗，仍可下載 CSV。';
    byId('charging-retry').hidden = false; byId('charging-region-retry').hidden = false;
    if (!graph.data) graph.replaceChildren(node('p', '充電資料暫時無法載入。可重新載入或下載 CSV。', 'error-text'));
  }
  function update() {
    const requested = ++revision;
    queue = queue.catch(() => {}).then(async () => {
      if (requested !== revision || !data || !active()) return;
      const s = {...state};
      if (!panel.hidden) {
        if (graph.data) await Plotly.Plots.resize(graph);
        await renderTrend(s);
        byId('charging-status').textContent = `${s.start}–${s.end} · ${scope(s)}`; byId('charging-retry').hidden = true;
      }
      if (!regionPanel.hidden) {
        for (const el of [map, rank]) if (el.data) await Plotly.Plots.resize(el);
        await renderRegions(s);
        byId('charging-region-status').textContent = `${s.year} 年 · 公共＋私人非住宅設施。${s.regionNote || ''}`;
        byId('charging-region-retry').hidden = true;
      }
    }).catch(showError);
    return queue;
  }
  function selectState(code) { state.code = code; byId('charging-state').value = code; update(); }
  function regionYear(year) {
    state.year = Number(year); byId('charging-year-slider').value = String(year); byId('charging-year-output').value = String(year);
    for (const option of byId('charging-map-metric').options) option.disabled = !available(state.year, option.value);
    let note = '';
    if (!available(state.year, state.regionMetric)) {
      state.regionMetric = state.year <= 2010 ? 'stations' : 'ports'; byId('charging-map-metric').value = state.regionMetric;
      note = `此年未提供原指標，已切換為${metrics[state.regionMetric].label}。`;
    }
    state.regionNote = note;
    byId('charging-region-status').textContent = `${state.year} 年 · 公共＋私人非住宅設施。${note}`; return update();
  }
  function addOption(select, value, label) { const option = node('option', label); option.value = String(value); select.append(option); }
  async function load() {
    if (data) return update();
    if (loading) return loading;
    loading = (async () => {
      if (!window.Plotly) throw new Error('圖表程式未載入，請重新整理或下載 CSV。');
      byId('charging-status').textContent = '載入充電資料中…'; byId('charging-region-status').textContent = '載入充電資料中…';
      const response = await fetch(`${base}/assets/data/charging-statistics.json`);
      if (!response.ok) throw new Error('無法載入充電數據，請重新載入。');
      const result = await response.json(); if (result.schema_version !== 1 || result.national?.length !== 17 || result.states?.length !== 867) throw new Error('充電資料格式不正確。');
      data = result;
      byId('charging-state').replaceChildren();
      for (const row of data.states.filter((r) => r.year === 2023).sort((a, b) => a.name.localeCompare(b.name, 'en'))) addOption(byId('charging-state'), row.code, `${row.name} · ${row.code}`);
      byId('charging-state').value = state.code;
      for (const current of [panel, regionPanel]) current.querySelectorAll('.charging-controls select,.charging-controls button,.charging-controls input,#charging-breaks,#charging-year-slider,#charging-svg,#charging-png,#charging-map-png').forEach((el) => { el.disabled = false; });
      await regionYear(state.year);
    })().catch(showError).finally(() => { loading = null; });
    return loading;
  }
  for (const [id, key] of [['charging-source', 'source'], ['charging-trend-metric', 'metric'], ['charging-sales-type', 'sales']]) byId(id).addEventListener('change', (e) => { state[key] = e.target.value; update(); });
  byId('charging-breaks').addEventListener('change', (e) => { state.breaks = e.target.checked; update(); });
  byId('charging-year-slider').addEventListener('input', (e) => regionYear(e.target.value));
  byId('charging-map-metric').addEventListener('change', (e) => { state.regionMetric = e.target.value; update(); });
  byId('charging-state').addEventListener('change', (e) => selectState(e.target.value));
  byId('charging-retry').addEventListener('click', load);
  byId('charging-region-retry').addEventListener('click', load);
  for (const formatName of ['svg', 'png']) byId(`charging-${formatName}`).addEventListener('click', async () => {
    const button = byId(`charging-${formatName}`); button.disabled = true;
    const clone = node('div'); clone.setAttribute('aria-hidden', 'true'); clone.style.cssText = 'position:fixed;left:-10000px;top:0;width:1400px;height:650px;'; document.body.append(clone);
    try {
      await queue; const s = {...state};
      const layout = {...trendLayout(s, true), width: 1400, height: 650, autosize: false, showlegend: true, margin: {l: 90, r: 100, t: 120, b: 110}, title: {text: `充電設施與年銷售量（${s.start}–${s.end}）`, x: .5}, legend: {orientation: 'h', x: .5, xanchor: 'center', y: 1.18}};
      layout.annotations.push({xref: 'paper', yref: 'paper', x: 0, y: -.24, xanchor: 'left', showarrow: false, text: '設施為年末存量；銷售為當年新車數，總銷售量＝HEV＋PHEV＋EV。缺年不補零；資料依原表口徑。', font: {size: 12, color: '#52634d'}});
      await Plotly.newPlot(clone, trendData(s), layout, {...config, staticPlot: true});
      await Plotly.downloadImage(clone, {format: formatName, filename: `charging-${s.source}-${s.metric}-${s.sales}-${s.start}-${s.end}`, width: 1400, height: 650, scale: formatName === 'png' ? 2 : 1});
    } catch { byId('charging-status').textContent = '圖表匯出失敗，可下載原始 CSV。'; }
    finally { Plotly.purge(clone); clone.remove(); button.disabled = false; }
  });
  byId('charging-map-png').addEventListener('click', async () => {
    const button = byId('charging-map-png'); button.disabled = true;
    const clone = node('div'); clone.setAttribute('aria-hidden', 'true'); clone.style.cssText = 'position:fixed;left:-10000px;top:0;width:1200px;height:700px;'; document.body.append(clone);
    try {
      await queue; const s = {...state};
      const layout = {...JSON.parse(JSON.stringify(map.layout)), width: 1200, height: 700, autosize: false, margin: {l: 20, r: 20, t: 80, b: 100}, title: {text: `${s.year} 年美國${metrics[s.regionMetric].label}分布`, x: .5, font: {size: 20}}, annotations: [{xref: 'paper', yref: 'paper', x: 0, y: -.15, xanchor: 'left', showarrow: false, text: '公共＋私人非住宅；未提供或未計算值不補零。來源：historical-station-counts.xlsx，依當年原表口徑。', font: {size: 12, color: '#52634d'}}]};
      await Plotly.newPlot(clone, JSON.parse(JSON.stringify(map.data)), layout, {...config, staticPlot: true});
      await Plotly.downloadImage(clone, {format: 'png', filename: `charging-map-${s.year}-${s.regionMetric}`, width: 1200, height: 700, scale: 2});
    }
    catch { byId('charging-region-status').textContent = '地圖匯出失敗，可下載州別 CSV。'; }
    finally { Plotly.purge(clone); clone.remove(); button.disabled = false; }
  });
  document.addEventListener('statistics-panel-change', (event) => { if (['charging', 'charging-states'].includes(event.detail.panel)) load(); });
  let resize;
  window.addEventListener('resize', () => { if (!active() || !data) return; cancelAnimationFrame(resize); resize = requestAnimationFrame(update); });
  if (active()) load();
})();
