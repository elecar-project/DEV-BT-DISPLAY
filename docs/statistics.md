---
title: 數據
description: 廠商與影片統計、廠商銷售量圖表、充電設施銷售量與州別分布，以及研究文本資料量。
---

# 數據

<div class="statistics-tabs" role="tablist" aria-label="數據頁內容" hidden>
  <button id="statistics-tab-media" type="button" role="tab" aria-selected="true" aria-controls="statistics-panel-media">廠商/影片統計</button>
  <button id="statistics-tab-video-data" type="button" role="tab" aria-selected="false" aria-controls="statistics-panel-video-data" tabindex="-1">影片資料量統計</button>
  <button id="statistics-tab-manufacturers" type="button" role="tab" aria-selected="false" tabindex="-1" aria-controls="statistics-panel-manufacturers">廠商/銷售量圖表</button>
  <button id="statistics-tab-charging" type="button" role="tab" aria-selected="false" aria-controls="statistics-panel-charging" tabindex="-1">電動樁/銷售量圖表</button>
  <button id="statistics-tab-charging-states" type="button" role="tab" aria-selected="false" aria-controls="statistics-panel-charging-states" tabindex="-1">電動樁/洲分布圖</button>
</div>

<section id="statistics-panel-media" class="statistics-panel" role="tabpanel" aria-labelledby="statistics-tab-media" data-statistics-panel="media" tabindex="0">
<div class="media-statistics-tabs" role="tablist" aria-label="影片統計分類" hidden>
  <button id="media-tab-models" type="button" role="tab" aria-selected="true" aria-controls="media-models">廠商/型號</button>
  <button id="media-tab-years" type="button" role="tab" aria-selected="false" aria-controls="media-years" tabindex="-1">各年份統計</button>
  <button id="media-tab-duration" type="button" role="tab" aria-selected="false" aria-controls="media-duration" tabindex="-1">影片長度統計</button>
</div>
<div class="media-statistics-controls">
  <div class="charging-field"><label for="media-statistics-scope">統計範圍</label><select id="media-statistics-scope" disabled><option value="all">全部 DB 影片（457）</option><option value="phase1-removed">DB 排除第一期（454）</option><option value="retained" selected>DB 納入文本（434）</option></select></div>
  <div class="media-model-controls" data-media-controls="models">
    <div class="charging-field"><label for="media-model-coverage">型號範圍</label><select id="media-model-coverage" disabled><option value="with-videos">有影片的型號群組</option><option value="all">全部 DB 型號群組</option></select></div>
    <div class="charging-field"><label for="media-brand-sort">排序</label><select id="media-brand-sort" disabled><option value="name">廠商名稱</option><option value="models">型號數由多到少</option><option value="videos">影片數由多到少</option></select></div>
    <div class="charging-field media-search-field"><label for="media-model-search">搜尋廠商或型號</label><input id="media-model-search" type="search" placeholder="例如 BMW、Ioniq" disabled></div>
  </div>
  <form id="media-duration-form" class="media-duration-controls" data-media-controls="duration" hidden>
    <div class="charging-field"><label for="media-duration-mode">分組方式</label><select id="media-duration-mode" disabled><option value="fixed">固定秒數間隔</option><option value="custom">自訂秒數分界</option></select></div>
    <div class="charging-field" id="media-duration-width-field"><label for="media-duration-width">每組秒數</label><input id="media-duration-width" type="number" min="1" max="86400" step="1" value="300" required disabled></div>
    <div class="charging-field" id="media-duration-cuts-field" hidden><label for="media-duration-cuts">分界秒數（以逗號分隔）</label><input id="media-duration-cuts" type="text" value="60, 180, 300, 600, 1200, 1800, 3600" disabled></div>
    <div class="charging-field"><label for="media-duration-min">秒數下限（含）</label><input id="media-duration-min" type="number" min="0" max="86400" step="1" value="0" required disabled></div>
    <div class="charging-field"><label for="media-duration-max">秒數上限（含）</label><input id="media-duration-max" type="number" min="0" max="86400" step="1" placeholder="不限制" disabled></div>
    <button type="submit" disabled>套用分組</button>
  </form>
</div>
<dl id="media-statistics-summary" class="charging-summary"></dl>
<section id="media-models" class="media-statistics-panel" data-media-panel="models" role="tabpanel" aria-labelledby="media-tab-models" tabindex="0">
  <p id="media-model-status" class="media-visually-hidden" role="status"></p>
  <div id="media-manufacturer-table"></div>
</section>
<section id="media-years" class="media-statistics-panel" data-media-panel="years" role="tabpanel" aria-labelledby="media-tab-years" tabindex="0">
  <p class="data-source">依影片上傳年份統計；點選影片數查看影片清單，點選廠商數查看按廠商分組的影片表格。</p>
  <div id="media-year-table"></div>
</section>
<section id="media-duration" class="media-statistics-panel" data-media-panel="duration" role="tabpanel" aria-labelledby="media-tab-duration" tabindex="0">
  <p id="media-duration-error" class="error-text" role="alert" hidden></p>
  <p class="data-source">依 DB 影片秒數分組，區間含下界、不含上界，例如 0 至未滿 300 秒、300 至未滿 600 秒。上下限篩選皆含輸入值，只列出有影片的區間；長度缺值另列。</p>
  <p id="media-duration-status" class="data-source" role="status"></p>
  <div id="media-duration-table"></div>
</section>
<div class="chart-actions"><span id="media-statistics-status" role="status">載入影片統計中…</span><button id="media-statistics-retry" type="button" hidden>重新載入</button><a href="{{ '/assets/data/video-statistics.json' | relative_url }}" download>下載影片統計來源 JSON</a></div>
<details class="data-details"><summary>來源與統計口徑</summary>
  <p>統計範圍採 DB 影片紀錄：全部 457 筆；排除第一期 3 筆後為 454 筆；再排除第二期 20 筆後，納入文本為 434 筆。廠商、型號、年份及影片清單均隨目前選擇的範圍更新。</p>
  <p>時長採 DB 原始秒數；大小由 <code>1113_DATA/影片大小與長度統計_ALL454.csv</code> 補入可唯一對應的影片 Bytes，依目前範圍加總。Toyota Crown 的同一檔案對到 DB #400、#401，兩筆大小均保留缺值，避免重複計入；DB 前期 3 部私人影片沒有檔案。<a href="{{ '/assets/data/video-file-report/files-all454.csv' | relative_url }}" download>下載檔案大小對照 CSV</a>。</p>
  <p>來源為 <code>#運行BERTopic整理/ver.5.7_EVcar-URL.db</code>。影片依 DB 的車款群組與廠商關聯統計；型號的混合／純電分類彙整該群組所含型號版本，未逐片推定動力類型。</p>
  <p>「有影片的型號群組」只計目前統計範圍中有影片的車款；「全部 DB 型號群組」另包含尚無影片或未分類的群組，其中 36 個未指定廠商、尚無影片與動力分類的群組另列，未計入廠商家數。兩類都有的型號會在混合、純電欄分別列出，型號與影片合計均依 ID 去重。</p>
  <p>總長度只加總已記錄的影片秒數，缺值不補成零；部分有值時同時標註記錄覆蓋數。總大小只採影片檔案 bytes，1 MB＝1,000,000 bytes，未取得影片大小時顯示「未記錄」。</p>
  <p>DB 有 2 筆型號版本的廠商欄與車款群組歸屬不同，本頁採影片對應的車款群組廠商；保留原始 DB，差異列於下載 JSON。</p>
  <details><summary>檔案實測與 DB 時長差異（至少 2 秒）</summary><div id="media-measurement-differences"></div></details>
</details>
</section>

<section id="statistics-panel-video-data" class="statistics-panel" role="tabpanel" aria-labelledby="statistics-tab-video-data" data-statistics-panel="video-data" tabindex="0">
<section class="data-section" aria-labelledby="text-counts">
<h2 id="text-counts">資料量統計</h2>
<div class="run-summary data-summary"><div class="run-stat data-original-count"><strong>454</strong><span>原始逐字稿／份</span></div><div class="run-stat"><strong>434</strong><span>主要分析原文／份</span></div><div class="run-stat"><strong>31,883</strong><span>全年 orig 單句／筆</span></div><div class="run-stat"><strong>11,136</strong><span>全年 orig 寬鬆<a class="note-ref" href="#segmentation-note" aria-label="查看寬鬆與嚴格分段說明">*</a>段落/筆</span></div></div>
<p class="data-source">下表直接計數 Arrow 資料。不同版本可能包含同一份原文；單句與段落分開統計。「tok」為單句，含「para」為段落；部分舊實驗頁標為句數，本頁依實際欄位區分。</p>
<div class="table-scroll"><table class="data-counts-table"><thead><tr><th scope="col">資料範圍</th><th scope="col">前處理</th><th scope="col">原文/份</th><th scope="col">單句/筆(tok)</th><th scope="col">寬鬆<a class="note-ref" href="#segmentation-note" aria-label="查看寬鬆與嚴格分段說明">*</a>段落/筆(tok_para12-80)</th></tr></thead><tbody class="scope-group"><tr><th scope="rowgroup" rowspan="3">全年</th><td class="preprocess-label">orig(原始資料)</td><td class="count-number">434</td><td class="count-number">31,883</td><td class="count-number">11,136</td></tr><tr><td class="preprocess-label">del(刪除廠商/品牌)</td><td class="count-number">434</td><td class="count-number">31,474</td><td class="count-number">10,945</td></tr><tr><td class="preprocess-label">repl(替換廠商/品牌)</td><td class="count-number">434</td><td class="count-number">31,503</td><td class="count-number">10,978</td></tr></tbody><tbody class="scope-group"><tr><th scope="rowgroup" rowspan="3">600–2159 秒</th><td class="preprocess-label">orig(原始資料)</td><td class="count-number">103</td><td class="count-number">14,461</td><td class="count-number">5,016</td></tr><tr><td class="preprocess-label">del(刪除廠商/品牌)</td><td class="count-number">103</td><td class="count-number">14,266</td><td class="count-number">4,913</td></tr><tr><td class="preprocess-label">repl(替換廠商/品牌)</td><td class="count-number">103</td><td class="count-number">14,276</td><td class="count-number">4,925</td></tr></tbody><tbody class="scope-group"><tr><th scope="rowgroup" rowspan="3">廠商去頭尾各 5 家</th><td class="preprocess-label">orig(原始資料)</td><td class="count-number">237</td><td class="count-number">18,792</td><td class="count-number">6,547</td></tr><tr><td class="preprocess-label">del(刪除廠商/品牌)</td><td class="count-number">237</td><td class="count-number">18,538</td><td class="count-number">6,411</td></tr><tr><td class="preprocess-label">repl(替換廠商/品牌)</td><td class="count-number">237</td><td class="count-number">18,554</td><td class="count-number">6,428</td></tr></tbody></table></div>
<details class="data-details"><summary>資料版本差異</summary><ul>
<li>原始 454 份文本移除 20 份無人聲或不適用文本後，主要分析版本為 434 份；這是文本樣本的篩選。</li>
<li>全年 orig／del／repl 均為 434 份原文。品牌與車款文字刪除、替換後，切句與合段結果不同：del 比 orig 少 409 筆單句、191 段；repl 少 380 筆單句、158 段，原文份數並未減少。</li>
<li>時長篩選保留 103 份、廠商篩選保留 237 份；表格分別列出各樣本與前處理版本。</li>
</ul></details>
</section>

<section class="data-section" aria-labelledby="year-audit">
<h2 id="year-audit">年份切分核對</h2>
<div class="table-scroll"><table class="year-audit-table"><thead><tr><th scope="col" rowspan="2">切分點</th><th scope="col" rowspan="2">前段/後段</th><th scope="colgroup" colspan="2">原文/份</th><th scope="colgroup" colspan="2">單句/筆(tok)</th><th scope="colgroup" colspan="2">嚴格<a class="note-ref" href="#segmentation-note" aria-label="查看寬鬆與嚴格分段說明">*</a>段落/筆(tok_para12-80)</th></tr><tr><th scope="col">數量</th><th scope="col" class="total-heading">總和</th><th scope="col">數量</th><th scope="col" class="total-heading">總和</th><th scope="col">數量</th><th scope="col" class="total-heading">總和</th></tr></thead><tbody class="year-group"><tr><th scope="rowgroup" rowspan="2">2018</th><th scope="row">2008–2017</th><td class="count-number">177</td><td class="total-number" rowspan="2">434</td><td class="count-number">12,062</td><td class="total-number" rowspan="2">31,883</td><td class="count-number">8,193</td><td class="total-number" rowspan="2">21,840</td></tr><tr><th scope="row">2018–2025</th><td class="count-number">257</td><td class="count-number">19,821</td><td class="count-number">13,647</td></tr></tbody><tbody class="year-group"><tr><th scope="rowgroup" rowspan="2">2019</th><th scope="row">2008–2018</th><td class="count-number">221</td><td class="total-number" rowspan="2">434</td><td class="count-number">15,003</td><td class="total-number" rowspan="2">31,883</td><td class="count-number">10,208</td><td class="total-number" rowspan="2">21,840</td></tr><tr><th scope="row">2019–2025</th><td class="count-number">213</td><td class="count-number">16,880</td><td class="count-number">11,632</td></tr></tbody><tbody class="year-group"><tr><th scope="rowgroup" rowspan="2">2020</th><th scope="row">2008–2019</th><td class="count-number">240</td><td class="total-number" rowspan="2">434</td><td class="count-number">16,474</td><td class="total-number" rowspan="2">31,883</td><td class="count-number">11,160</td><td class="total-number" rowspan="2">21,840</td></tr><tr><th scope="row">2020–2025</th><td class="count-number">194</td><td class="count-number">15,409</td><td class="count-number">10,680</td></tr></tbody><tbody class="year-group"><tr><th scope="rowgroup" rowspan="2">2021</th><th scope="row">2008–2020</th><td class="count-number">288</td><td class="total-number" rowspan="2">434</td><td class="count-number">21,601</td><td class="total-number" rowspan="2">31,883</td><td class="count-number">14,566</td><td class="total-number" rowspan="2">21,840</td></tr><tr><th scope="row">2021–2025</th><td class="count-number">146</td><td class="count-number">10,282</td><td class="count-number">7,274</td></tr></tbody></table></div>
<div class="audit-findings">
  <aside id="segmentation-note" class="segmentation-note" tabindex="-1" aria-labelledby="segmentation-title">
    <h3 id="segmentation-title">* 寬鬆與嚴格分段</h3>
    <dl><div><dt>寬鬆</dt><dd>以最多 3 句合併、12–80 字詞為目標；較短的尾段與原本超過 80 字詞的單句仍可能保留。</dd></div><div><dt>嚴格</dt><dd>先拆分過長單句，再組成最多 3 句的段落，只保留 12–80 字詞的有效段落；無法組成有效段落的片段會被排除。</dd></div></dl>
  </aside>
  <section><h3>嚴格分段會篩除不合範圍的片段</h3><p>全年寬鬆段落有 <strong>490</strong> 筆不在 12–80 字詞內（391 筆過短、99 筆過長）；嚴格版為 0 筆。</p><p>嚴格版拆分長句並捨棄無法組成有效段落的片段，<code>word_count</code> 合計減少 <strong>960</strong>，並有 <strong>2 份原文</strong> 沒有留下有效段落，因此模型可用原文為 432 份。</p></section>
</div>
<details class="data-details"><summary>分段規則與未留下有效段落的原文</summary><p>重現程式：<code>#B1-4【資料清理與切分】(v0.4.1-0.4.4)/#B4(v0.4.4.0)TXT-tok【切句子】_V0(exe)/tokenize_hf_dataset.py</code>；兩種規則皆使用 <code>min_words=12</code>、<code>max_words=80</code>、<code>max_sentences=3</code>，差別為 <code>build_paragraphs</code> 與 <code>build_paragraphs_strict</code>。</p><ul><li>Mercedes Benz The All Electric EQE; This is for all senses (2160p 25fps AV1 128kbit AAC)</li><li>Mitsubishi Mitsubishi i MiEV electric car in Vancouver Part 7 (180p 30fps H264 96kbit AAC)</li></ul></details>
</section>
</section>

<section id="statistics-panel-manufacturers" class="statistics-panel" role="tabpanel" aria-labelledby="statistics-tab-manufacturers" data-statistics-panel="manufacturers" tabindex="0">
<section class="data-section" aria-labelledby="industry-title">
  <header class="data-section-heading"><h2 id="industry-title">廠商累計與銷售量</h2><span>1991–2024</span></header>
  <div class="chart-series-groups">
    <fieldset class="chart-series"><legend>廠商數（左軸）</legend><label><input id="show-manufacturers" type="checkbox" checked><span class="series-dot manufacturers" aria-hidden="true"></span>廠商累計</label></fieldset>
    <fieldset class="chart-series chart-sales-series"><legend>銷售量（右軸：千）</legend><label><input id="show-hev" type="checkbox" checked><span class="series-dot hev" aria-hidden="true"></span>混合（HEV）</label><label><input id="show-phev" type="checkbox" checked><span class="series-dot phev" aria-hidden="true"></span>插電混合（PHEV）</label><label><input id="show-ev" type="checkbox" checked><span class="series-dot ev" aria-hidden="true"></span>純電（EV）</label><label><input id="show-hybrid" type="checkbox"><span class="series-dot hybrid" aria-hidden="true"></span>Hybrid（HEV＋PHEV）</label><label><input id="show-sales" type="checkbox"><span class="series-dot sales" aria-hidden="true"></span>總銷售量</label></fieldset>
    <label class="chart-stage-toggle"><input id="show-stages" type="checkbox" checked>階段標記</label>
  </div>
  <div id="industry-chart" class="industry-chart" role="img" aria-label="1991 至 2024 年廠商累計與銷售量雙軸折線圖；左軸為廠商累計，右軸為銷售量千單位"><p class="loading-text">載入圖表中…</p></div>
  <div class="chart-stages"><span><b>1991–1998</b>孵化階段</span><span><b>1999–2007</b>企業數量起飛前階段</span><span><b>2008–2019</b>銷售量起飛前階段</span><span><b>2020–2024</b>成長期</span></div>
  <div class="chart-actions"><a href="{{ '/assets/data/manufacturers-sales.csv' | relative_url }}" download>下載圖表數據 CSV</a><button id="chart-svg" type="button">下載 SVG</button><button id="chart-png" type="button">下載 PNG</button><span id="chart-status" role="status"></span></div>
</section>
</section>

<section id="statistics-panel-charging" class="statistics-panel" role="tabpanel" aria-labelledby="statistics-tab-charging" data-statistics-panel="charging" tabindex="0">
<section class="data-section" aria-labelledby="charging-trend-title">
  <header class="data-section-heading"><h2 id="charging-trend-title">充電設施與年銷售量</h2><span>全美 · 2007–2023</span></header>
  <div class="charging-settings charging-controls">
    <div class="charging-field charging-source-field"><div class="charging-field-heading"><label for="charging-source">充電資料範圍</label><a class="note-ref" href="#charging-scope-note" aria-label="查看充電資料範圍說明">*</a></div><select id="charging-source" disabled><option value="historical">歷史總表（公共＋私人非住宅）</option><option value="public">公共充電設施</option></select></div>
    <div class="charging-field"><div class="charging-field-heading"><label for="charging-trend-metric">設施指標</label><a class="note-ref" href="#charging-metric-note" aria-label="查看設施指標說明">*</a></div><select id="charging-trend-metric" disabled><option value="stations">站點數</option><option value="ports">充電埠數</option></select></div>
    <div class="charging-field"><label for="charging-sales-type">銷售類型</label><select id="charging-sales-type" disabled><option value="sales">總銷售量</option><option value="ev">純電（EV）</option><option value="phev">PHEV</option><option value="plugin">EV＋PHEV</option><option value="hev">HEV</option><option value="hybrid">Hybrid</option></select></div>
  </div>
  <div class="charging-legend"><span><i class="series-dot manufacturers" aria-hidden="true"></i><span id="charging-trend-label">站點數</span></span><span><i id="charging-sales-dot" class="series-dot sales" aria-hidden="true"></i><span id="charging-sales-label">總銷售量</span></span><label class="chart-stage-toggle"><input id="charging-breaks" type="checkbox" checked disabled>口徑變更標記</label></div>
  <div id="charging-trend-chart" class="industry-chart" role="img" aria-label="充電設施與年銷售量雙軸折線圖"><p class="loading-text">選擇此分頁後載入充電資料…</p></div>
  <p id="charging-trend-note" class="data-source">統計口徑與缺年<a class="note-ref" href="#charging-counting-note" aria-label="查看統計口徑與缺年說明">*</a></p>
  <div class="chart-actions"><a href="{{ '/assets/data/charging-national.csv' | relative_url }}" download>下載全美年度 CSV</a><button id="charging-svg" type="button" disabled>下載 SVG</button><button id="charging-png" type="button" disabled>下載 PNG</button><span id="charging-status" role="status"></span><button id="charging-retry" type="button" hidden>重新載入</button></div>
</section>

<div class="audit-findings charging-notes">
  <aside id="charging-scope-note" class="segmentation-note" tabindex="-1" aria-labelledby="charging-scope-note-title">
    <h3 id="charging-scope-note-title">* 充電資料範圍</h3>
    <dl><div><dt>歷史總表（公共＋私人非住宅）</dt><dd>包含公共充電設施，以及公司、車隊等限定對象使用的非住宅設施；不包含住宅家用充電設備。</dd></div><div><dt>公共充電設施</dt><dd>只統計供公眾使用的充電設施。</dd></div></dl>
    <details class="charging-note-sources"><summary>來源版本補充</summary><p>公共設施檔的 2007–2013 年站點為估算；2022 年起，埠數同時納入可用與暫時不可用設施。歷史資料的 2021 年也受 OCPI 計數方式與資料串接變更影響，跳升不能全視為當年新增。</p><p>兩個檔案的 2023 年站點總數不同：公共設施檔為 64,641，歷史總表為 64,315。保留各自原值，分開呈現，不合併或相減推算私人數量。</p><p>全美公開設施：<code>1113_DATA/10972_public_ev_charging_infrastructure_4-4-24.xlsx</code>，EV Charging Infrastructure；州別與歷史總表：<code>1113_DATA/historical-station-counts.xlsx</code>，2007–2023 年工作表。銷售量沿用 <code>1113_DATA/銷售量_1999-2024.xlsx</code>，1-19。</p></details>
  </aside>
  <aside id="charging-metric-note" class="segmentation-note" tabindex="-1" aria-labelledby="charging-metric-note-title">
    <h3 id="charging-metric-note-title">* 設施指標</h3>
    <dl><div><dt>站點數（station locations）</dt><dd>設有充電設備的地點數，一個地點計為一個站點。</dd></div><div><dt>充電埠數（ports）</dt><dd>可同時為車輛充電的埠數；一個站點可包含多個充電埠。</dd></div></dl>
    <p>例如：一個站點設有 6 個充電埠，可同時服務 6 台車，計為 1 個站點、6 個充電埠。</p>
  </aside>
  <aside id="charging-counting-note" class="segmentation-note" tabindex="-1" aria-labelledby="charging-counting-note-title">
    <h3 id="charging-counting-note-title">* 統計口徑與缺年</h3>
    <p>站點（station locations）與充電埠（ports／早期 outlets）分開呈現。設施數為年末存量；銷售量為當年新車銷售量，總銷售量包含 HEV、PHEV、EV。</p>
    <p>歷史總表包含公共與私人非住宅設施。2007–2010 年只有站點數；2011–2013 年只有埠數；2014 年起兩者皆有。缺值保留，不補零或跨缺年連線。</p>
  </aside>
</div>
</section>

<section id="statistics-panel-charging-states" class="statistics-panel" role="tabpanel" aria-labelledby="statistics-tab-charging-states" data-statistics-panel="charging-states" tabindex="0">
<section class="data-section" aria-labelledby="charging-region-title">
  <header class="data-section-heading"><h2 id="charging-region-title">州別充電設施</h2><span>50 州＋華盛頓特區</span></header>
  <p class="data-source">使用歷史總表的公共與私人非住宅設施。銷售量原檔只有全美數字，地圖不推估各州銷售量。</p>
  <p id="charging-region-status" class="data-source" role="status"></p>
  <button id="charging-region-retry" type="button" hidden>重新載入</button>
  <div class="charging-region-grid">
    <section class="charging-chart-card charging-map-card" aria-labelledby="charging-map-title">
      <header class="charging-map-heading"><h3 id="charging-map-title">州別分布</h3>
      <div class="charging-region-controls charging-controls">
    <div class="charging-field"><label for="charging-map-metric">地圖與排行指標</label><select id="charging-map-metric" disabled><option value="stations">站點數</option><option value="ports">*充電埠數</option><option value="level1">Level 1 埠數</option><option value="level2">Level 2 埠數</option><option value="dc_fast">DC 快充埠數</option><option value="dc_share">DC 快充占比</option></select></div>
    <div class="charging-field"><label for="charging-state">州／特區</label><select id="charging-state" disabled></select></div>
  </div>
      </header>
      <div class="charging-year-slider"><label for="charging-year-slider">年份軸</label><input id="charging-year-slider" type="range" min="2007" max="2023" value="2023" step="1" disabled><output id="charging-year-output" for="charging-year-slider">2023</output></div>
      <div id="charging-map" class="charging-map" role="img" aria-label="美國州別充電設施分布圖"></div>
      <p id="charging-ports-note" class="charging-ports-note" role="note" tabindex="-1"><strong>*充電埠數</strong>是總數，包含 Level 1、Level 2、DC 快充等類型。</p>
      <button id="charging-map-png" type="button" disabled>下載地圖 PNG</button>
    </section>
    <section class="charging-chart-card charging-region-insights" aria-labelledby="charging-state-title">
      <div class="charging-state-detail"><h3 id="charging-state-title">California · CA</h3><dl id="charging-state-levels"></dl><dl id="charging-region-summary" class="charging-summary"></dl><p id="charging-state-note" class="data-source" hidden></p></div>
      <h3 id="charging-rank-title">州別排行 · 前 10 名</h3><div id="charging-rank" class="charging-rank" role="img" aria-label="充電設施州別前十名長條圖"></div>
    </section>
  </div>
  <div class="chart-actions"><a href="{{ '/assets/data/charging-states.csv' | relative_url }}" download>下載州別歷年 CSV</a></div>
  <details class="data-details"><summary>州別明細（所選年份）</summary><div id="charging-state-table"></div></details>
</section>

<details class="data-details charging-provenance"><summary>資料口徑與來源</summary><ul>
<li>使用歷史總表的公共與私人非住宅設施，站點與充電埠分開統計。設施數為年末存量。</li>
<li>歷史總表包含公共與私人非住宅設施。2007–2010 年只有站點數；2011–2013 年只有埠數；2014 年起兩者皆有。缺值保留，不補零或跨缺年連線。</li>
<li>2021 年受 OCPI 計數方式與資料串接變更影響，跳升不能全視為當年新增。</li>
<li>總埠數包含 legacy 等項目，未必等於 Level 1、Level 2、DC 快充的合計。2016 年 Georgia 原表的分級合計 2,892 高於總埠數 1,493；原值保留，該州該年的 DC 快充占比不計算。</li>
<li>來源：<code>1113_DATA/historical-station-counts.xlsx</code>，2007–2023 年工作表，50 州與華盛頓特區。</li>
</ul></details>
</section>

<noscript><p class="table-note">影片統計、互動圖表與分頁切換需要 JavaScript；可下載影片統計來源 JSON，並閱讀研究文本統計及兩份充電資料 CSV。</p></noscript>
<script defer src="{{ '/assets/js/statistics-tabs.js?v=20261114-media' | relative_url }}"></script>
<script defer src="{{ '/assets/js/media-statistics.js?v=20261126-controls-layout' | relative_url }}"></script>
<script defer src="{{ '/assets/js/vendor/plotly-3.5.0.min.js' | relative_url }}"></script>
<script defer src="{{ '/assets/js/statistics.js?v=20261114-notes' | relative_url }}"></script>
<script defer src="{{ '/assets/js/charging-statistics.js?v=20261117-map-controls' | relative_url }}"></script>
