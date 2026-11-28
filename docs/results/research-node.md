---
title: 實驗結果
description: 嚴格分段實驗的設定、資料血緣、結果比較與原始輸出。
---

<div id="research-node-reader" data-result-assets="{{ '/assets/reports/nodes/' | relative_url }}">
<p class="reader-back"><a id="map-back" href="{{ '/results.html#nodes' | relative_url }}">返回節點檢視</a></p>
<h1 id="title">實驗結果</h1>
<p id="scope" class="reader-muted"></p>
<p id="status" role="status">載入結果中…</p><button id="retry" type="button" hidden>重新載入</button>

<div class="result-detail-layout">
  <aside class="result-settings" aria-labelledby="settings-heading">
    <h2 id="settings-heading">實驗設定</h2>
    <div id="settings-body">
    <div id="model-control" hidden><label for="model">檢視模型<select id="model"></select></label></div>
    <h3>資料血緣</h3>
    <table class="settings-table"><thead><tr><th scope="col">項目</th><th scope="col">設定</th></tr></thead><tbody id="lineage-values"></tbody></table>
    <h3>資料設定</h3>
    <table class="settings-table"><thead><tr><th scope="col">項目</th><th scope="col">設定</th></tr></thead><tbody id="dataset-values"></tbody></table>
    <div id="search-settings" hidden><h3 id="search-settings-heading">搜尋設定</h3><table class="settings-table"><thead><tr><th scope="col">項目</th><th scope="col">設定</th></tr></thead><tbody id="search-values"></tbody></table></div>
    <div id="model-settings" hidden><h3>模型參數</h3><p id="parameter-context" class="reader-muted" hidden>沿用主模型設定；本頁驗證結果列於右側。</p>
      <table class="settings-table"><thead><tr><th scope="col">項目</th><th scope="col">設定</th></tr></thead><tbody id="parameter-values"></tbody></table>
    </div>
    <nav id="section-links" class="reader-section-links" aria-label="本頁內容">
      <a href="#result-summary">結果摘要</a><a href="#comparison-section" hidden>結果比較</a><a href="#model-section" hidden>主題與代表文本</a><a href="#outputs-section" hidden>原始輸出</a>
    </nav>
    <details id="source-fold"><summary>來源資料夾與核對</summary><div id="source-folders"></div><p id="corpus-hash" class="reader-source"></p></details>
    </div>
  </aside>

  <div class="reader-content">
    <section id="result-summary" aria-labelledby="summary-heading"><h2 id="summary-heading">結果摘要</h2><p id="description"></p><p id="detail" class="reader-muted"></p>
      <div id="summary-stats" class="run-summary" hidden></div><div id="metrics" class="run-summary" hidden></div>
    </section>
    <section id="related" hidden><h2>本階段實驗</h2><div id="related-links" class="reader-related-links"></div></section>
    <section id="comparison-section" hidden aria-labelledby="comparison-heading"><h2 id="comparison-heading">結果比較</h2>
      <p id="comparison-note" class="reader-muted"></p>
      <div id="comparison-control" class="reader-controls" hidden><label for="comparison-source">比較項目<select id="comparison-source"></select></label></div>
      <div id="comparison-content"></div>
    </section>
    <section id="model-section" hidden aria-labelledby="topics-heading"><h2 id="topics-heading">主題與代表文本</h2>
      <details id="parameters"><summary>完整模型參數</summary><div id="complete-parameters"></div></details>
      <div class="reader-controls"><label for="topic-query">搜尋主題／關鍵詞<input id="topic-query" type="search" placeholder="輸入主題或關鍵詞"></label><label for="topic">主題<select id="topic"></select></label></div>
      <p class="reader-muted">主題數不含雜訊；比例以所選模型全部段落為分母。不同模型的同號主題不直接等同。</p>
      <div id="topic-content"></div>
    </section>
    <section id="outputs-section" hidden aria-labelledby="outputs-heading"><h2 id="outputs-heading">原始輸出</h2>
      <details id="output-inventory"><summary id="output-count">輸出檔案</summary><div id="output-table" class="table-scroll" tabindex="0" role="region" aria-label="原始輸出清單，可左右捲動"></div></details>
      <div class="reader-controls"><label for="output">檢視輸出<select id="output"></select></label><a id="download" class="reader-download" download>下載完整來源檔</a></div>
      <div id="file-content"></div>
      <details><summary>所選檔案的來源與核對</summary><p id="file-source" class="reader-source"></p><p id="file-hash" class="reader-source"></p></details>
    </section>
  </div>
</div>
</div>
