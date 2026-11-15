/* Industry chart. All research counts are generated offline. */
(() => {
  const graph = document.querySelector('#industry-chart');
  if (!graph) return;
  const base = document.querySelector('meta[name="site-baseurl"]')?.content || '';
  const byId = (id) => document.getElementById(id);
  const series = [
    {key: 'manufacturers', label: '廠商累計', color: '#009a16', symbol: 'circle'},
    {key: 'hev', label: '混合（HEV）', color: '#b45a13', symbol: 'diamond'},
    {key: 'phev', label: '插電混合（PHEV）', color: '#8053b3', symbol: 'square'},
    {key: 'ev', label: '純電（EV）', color: '#176eac', symbol: 'triangle-up'},
    {key: 'hybrid', label: 'Hybrid（HEV＋PHEV）', color: '#ba3a4c', symbol: 'x', dash: 'dash'},
    {key: 'sales', label: '總銷售量', color: '#e97132', symbol: 'diamond'},
  ];
  const defaults = {manufacturers: true, hev: true, phev: true, ev: true, hybrid: false, sales: false, stages: true};
  const state = {rows: [], start: 1991, end: 2024, min: 1991, max: 2024, ...defaults};
  const controls = {
    ...Object.fromEntries(Object.keys(defaults).map((key) => [key, byId(`show-${key}`)])),
  };
  const markers = [
    {year: 1999, title: '第一次商業化', short: '商業化'},
    {year: 2008, title: '企業數量起飛', short: '企業起飛'},
    {year: 2020, title: '銷售量起飛', short: '銷售起飛'},
  ];

  function salesAxis() {
    const values = state.rows.filter((row) => row.year >= state.start && row.year <= state.end)
      .flatMap((row) => series.filter((item) => item.key !== 'manufacturers' && state[item.key])
        .map((item) => row[item.key]).filter((value) => value !== null));
    const max = Math.max(0, ...values) / 1000;
    if (!max) return {range: [0, 1], dtick: .2, tickformat: ',.1f'};
    const roughStep = max * 1.08 / 5;
    const magnitude = 10 ** Math.floor(Math.log10(roughStep));
    const step = [1, 2, 2.5, 5, 10].find((size) => size * magnitude >= roughStep) * magnitude;
    let precision = 0;
    while (precision < 6 && Math.abs(step * 10 ** precision - Math.round(step * 10 ** precision)) > 1e-7) precision += 1;
    return {range: [0, Math.ceil(max * 1.08 / step) * step], dtick: step, tickformat: `,.${precision}f`};
  }

  function layout(exporting = false) {
    const small = !exporting && window.innerWidth <= 600;
    const step = exporting ? 1 : small ? 5 : window.innerWidth < 1000 ? 2 : 1;
    const count = Math.min(5, state.end - state.start + 1);
    const ticks = small
      ? count === 1 ? [state.start] : Array.from({length: count}, (_, index) => Math.round(state.start + (state.end - state.start) * index / (count - 1)))
      : state.rows.filter((row) => row.year >= state.start && row.year <= state.end && (row.year === state.start || row.year === state.end || row.year % step === 0)).map((row) => row.year);
    const shapes = [];
    const annotations = [];
    if (state.stages) {
      markers.filter((m) => m.year >= state.start && m.year <= state.end).forEach((marker) => {
        shapes.push({type: 'line', xref: 'x', x0: marker.year, x1: marker.year, yref: 'paper', y0: 0, y1: 1, line: {color: '#67736a', width: 1.4, dash: 'dot'}});
        annotations.push({xref: 'x', x: marker.year, yref: 'paper', y: 1.04, text: small ? `${marker.year}<br>${marker.short}` : `${marker.year} · ${marker.title}`, showarrow: false, font: {size: small ? 10 : 12, color: '#33483b'}, yanchor: 'bottom', xanchor: marker.year === state.start ? 'left' : marker.year === state.end ? 'right' : 'center'});
      });
    }
    return {
      autosize: true, height: small ? 420 : 500, margin: {l: small ? 48 : 68, r: small ? 60 : 82, t: small ? 58 : 62, b: small ? 48 : 64},
      font: {family: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans TC", sans-serif', color: '#33483b', size: 12},
      paper_bgcolor: '#fff', plot_bgcolor: '#fff', showlegend: false, hovermode: 'x unified', dragmode: 'zoom',
      xaxis: {range: [state.start - 0.25, state.end + 0.25], tickvals: [...new Set(ticks)], tickformat: 'd', tickangle: small ? 0 : -45, ticklabelstandoff: 5, showgrid: false, zeroline: false, showspikes: true, spikemode: 'across', spikesnap: 'cursor', spikecolor: '#819587', spikethickness: 1},
      yaxis: {title: {text: '廠商累計', font: {size: 12}, standoff: small ? 4 : 12}, range: [0, 70], dtick: 10, gridcolor: '#e2e8df', zeroline: false, fixedrange: true},
      yaxis2: {title: {text: '銷售量（千）', font: {size: 12}, standoff: small ? 4 : 12}, overlaying: 'y', side: 'right', ...salesAxis(), showgrid: false, zeroline: false, fixedrange: true},
      hoverlabel: {bgcolor: '#fff', bordercolor: '#bdcbbf', font: {size: 12}}, shapes, annotations,
    };
  }

  function traces() {
    const x = state.rows.map((row) => row.year);
    return series.map((item) => {
      const manufacturer = item.key === 'manufacturers';
      const values = state.rows.map((row) => row[item.key]);
      return {
        name: item.label, x, y: values.map((value) => value === null ? null : value / (manufacturer ? 1 : 1000)),
        customdata: values, mode: 'lines+markers', type: 'scatter', connectgaps: false,
        yaxis: manufacturer ? 'y' : 'y2', visible: state[item.key],
        line: {color: item.color, width: 2.7, dash: item.dash || 'solid'},
        marker: {color: item.color, size: 6, symbol: item.symbol},
        hovertemplate: `${item.label}：%{customdata:,.0f}${manufacturer ? ' 家' : ' 台'}<extra></extra>`,
      };
    });
  }

  async function render() {
    document.querySelector('.chart-stages').hidden = !state.stages;
    await Plotly.react(graph, traces(), layout(), {responsive: true, displayModeBar: false, displaylogo: false, showTips: false, scrollZoom: false, doubleClick: 'reset'});
    const selected = series.filter((item) => state[item.key]).map((item) => item.label);
    const description = `${state.start} 至 ${state.end} 年折線圖；左軸為廠商累計，右軸為銷售量（千）。顯示：${selected.join('、') || '未選擇數列'}。`;
    graph.setAttribute('aria-label', description);
    graph.querySelectorAll('svg[role="img"]').forEach((svg) => svg.setAttribute('aria-label', description));
    byId('chart-status').textContent = selected.length ? `${state.start}–${state.end}，${state.end - state.start + 1} 年` : '請勾選要呈現的資料。';
  }

  async function init() {
    if (!window.Plotly) throw new Error('圖表程式未載入，請重新整理頁面，或下載圖表數據 CSV。');
    const response = await fetch(`${base}/assets/data/statistics.json`);
    if (!response.ok) throw new Error('無法載入圖表數據，請稍後重試或下載圖表數據 CSV。');
    const data = await response.json(); state.rows = data.workbook.rows;
    state.min = state.start = Math.min(...state.rows.map((row) => row.year));
    state.max = state.end = Math.max(...state.rows.map((row) => row.year));
    graph.replaceChildren();
    await render();
    graph.on('plotly_relayout', (event) => {
      if (!Object.prototype.hasOwnProperty.call(event, 'xaxis.range[0]')) return;
      const start = Math.max(state.min, Math.ceil(event['xaxis.range[0]']));
      const end = Math.min(state.max, Math.floor(event['xaxis.range[1]']));
      if (start > end) return;
      state.start = start; state.end = end;
      byId('chart-status').textContent = `${start}–${end}，${end - start + 1} 年`;
    });
    for (const name of Object.keys(defaults)) {
      controls[name].addEventListener('change', () => { state[name] = controls[name].checked; render().catch(showError); });
    }
    graph.on('plotly_doubleclick', () => {
      requestAnimationFrame(() => {
        state.start = state.min; state.end = state.max; render().catch(showError);
      });
    });
    for (const format of ['svg', 'png']) {
      byId(`chart-${format}`).addEventListener('click', async () => {
        if (!series.some((item) => state[item.key])) {
          byId('chart-status').textContent = '請先勾選至少一個數列再匯出。';
          return;
        }
        const button = byId(`chart-${format}`); button.disabled = true;
        const exportGraph = document.createElement('div');
        exportGraph.setAttribute('aria-hidden', 'true');
        exportGraph.style.cssText = 'position:fixed;left:-10000px;top:0;width:1400px;height:650px;';
        document.body.append(exportGraph);
        try {
          const exportLayout = layout(true);
          Object.assign(exportLayout, {
            width: 1400, height: 650, autosize: false, showlegend: true,
            margin: {l: 90, r: 100, t: 130, b: 90},
            title: {text: `廠商累計與銷售量（${state.start}–${state.end}）`, x: .5, xanchor: 'center', y: .98, yanchor: 'top', font: {size: 20}},
            legend: {orientation: 'h', x: .5, xanchor: 'center', y: 1.16, yanchor: 'top'},
          });
          exportLayout.annotations.push({xref: 'paper', yref: 'paper', x: 0, y: -.16, xanchor: 'left', showarrow: false, text: '廠商：廠商數與銷售量圖表.xlsx・工作表1；銷售：銷售量_1999-2024.xlsx・1-19。Hybrid＝HEV＋PHEV；右軸：千台。', font: {size: 12, color: '#58675d'}});
          await Plotly.newPlot(exportGraph, traces(), exportLayout, {staticPlot: true, displayModeBar: false});
          await Plotly.downloadImage(exportGraph, {format, filename: `manufacturers-sales-${state.start}-${state.end}`, width: 1400, height: 650, scale: format === 'png' ? 2 : 1});
        }
        catch { byId('chart-status').textContent = '匯出失敗，請稍後再試或下載 CSV。'; }
        finally { Plotly.purge(exportGraph); exportGraph.remove(); button.disabled = false; }
      });
    }
    let pendingResize;
    window.addEventListener('resize', () => {
      if (graph.closest('[data-statistics-panel]')?.hidden) return;
      cancelAnimationFrame(pendingResize); pendingResize = requestAnimationFrame(() => render().catch(showError));
    });
    document.addEventListener('statistics-panel-change', (event) => {
      if (event.detail.panel === 'manufacturers' && graph.data) Plotly.Plots.resize(graph).then(render).catch(showError);
    });
  }

  function showError(error) {
    byId('chart-status').textContent = error.message || '圖表載入失敗。';
    if (!graph.querySelector('.main-svg')) {
      graph.replaceChildren(); const message = document.createElement('p'); message.className = 'error-text'; message.setAttribute('role', 'alert'); message.textContent = error.message; graph.append(message);
    }
  }

  init().catch(showError);
})();
