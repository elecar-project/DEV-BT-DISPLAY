---
title: 結果
description: 以實驗路徑瀏覽 DEV-BT 的 BERTopic 結果與驗證分支。
---

# 結果

<div class="results-tabs" role="tablist" aria-label="實驗結果內容" hidden>
  <button id="results-tab-nodes" type="button" role="tab" aria-selected="true" aria-controls="results-panel-nodes">節點檢視</button>
  <button id="results-tab-flow" type="button" role="tab" aria-selected="false" aria-controls="results-panel-flow" tabindex="-1">流程</button>
</div>

<section id="results-panel-nodes" class="results-panel" role="tabpanel" aria-labelledby="results-tab-nodes" data-results-panel="nodes" tabindex="0">
<p>本頁依實驗的資料血緣與處理順序呈現。可點擊的節點已有完整結果與設定摘要；其他節點保留在地圖中，待後續整理後開放。</p>
<div class="map-toolbar">
  <div><label for="map-zoom">地圖大小</label><select id="map-zoom"><option value="1440">標準檢視</option><option value="2000">放大檢視</option><option value="fit">符合頁面寬度</option></select><button id="map-fit" type="button">縮放至頁寬</button></div>
  <a href="{{ '/#experiment-catalog' | relative_url }}">使用文字索引 →</a>
</div>
<div class="experiment-map-scroll" tabindex="0" role="region" aria-label="DEV-BT 完整實驗地圖，可使用方向鍵或觸控左右捲動">
    <object class="experiment-map-full" type="image/svg+xml" aria-label="完整實驗地圖，所有實驗亦可由首頁文字索引開啟" data="{{ '/assets/img/experiment-map-full.svg?v=20261113' | relative_url }}">
    <img src="{{ '/assets/img/experiment-map-full.svg?v=20261113' | relative_url }}" alt="DEV-BT 完整實驗運行架構圖">
  </object>
</div>

<p class="map-caption">地圖可左右捲動。完整實驗文字索引與搜尋位於首頁。</p>
</section>

<section id="results-panel-flow" class="results-panel" role="tabpanel" aria-labelledby="results-tab-flow" data-results-panel="flow" tabindex="0">
<section class="results-flow-section" aria-labelledby="_2">
<h2 id="_2">流程簡介</h2>
<table class="process-overview-table"><colgroup><col class="process-category-column"><col class="process-stage-column"><col class="process-title-column"><col></colgroup><thead><tr><th id="process-col-category" scope="col">類別</th><th id="process-col-stage" scope="col">階段</th><th id="process-col-title" scope="col">標題</th><th id="process-col-purpose" scope="col">用途</th></tr></thead><tbody><tr><th id="process-group-parameters" scope="rowgroup" rowspan="3" headers="process-col-category">參數設定</th><th id="process-stage-a03" scope="row" headers="process-group-parameters process-col-stage">A03</th><td headers="process-group-parameters process-stage-a03 process-col-title"><span class="process-title">min_cluster_size</span></td><td headers="process-group-parameters process-stage-a03 process-col-purpose"><div class="process-purpose">掃描不同文本版本的 min_cluster_size，觀察分群門檻對主題數與雜訊比例的影響。</div></td></tr><tr><th id="process-stage-a04" scope="row" headers="process-group-parameters process-col-stage">A04</th><td headers="process-group-parameters process-stage-a04 process-col-title"><span class="process-title">UMAP</span></td><td headers="process-group-parameters process-stage-a04 process-col-purpose"><div class="process-purpose">聯合搜尋 UMAP 與 HDBSCAN 參數，保留最低雜訊、最多主題及最佳平衡三種候選策略。</div></td></tr><tr><th id="process-stage-a05" scope="row" headers="process-group-parameters process-col-stage">A05</th><td headers="process-group-parameters process-stage-a05 process-col-title"><span class="process-title">停用詞</span></td><td headers="process-group-parameters process-stage-a05 process-col-purpose"><div class="process-purpose">依主題代表詞修訂客製停用詞，減少品牌、車款及一般影片雜訊，保留 EV 關鍵語意。</div></td></tr></tbody><tbody><tr><th id="process-group-main" scope="rowgroup" rowspan="3" headers="process-col-category">主程式</th><th id="process-stage-m01" scope="row" headers="process-group-main process-col-stage">M01</th><td headers="process-group-main process-stage-m01 process-col-title"><span class="process-title">三策略比較</span></td><td headers="process-group-main process-stage-m01 process-col-purpose"><div class="process-purpose">在全年資料上比較三種參數策略及主題表徵結果，保留作為歷史對照。</div></td></tr><tr><th id="process-stage-m02" scope="row" headers="process-group-main process-col-stage">M02</th><td headers="process-group-main process-stage-m02 process-col-title"><span class="process-title">單一參數</span></td><td headers="process-group-main process-stage-m02 process-col-purpose"><div class="process-purpose">以選定的單一參數組合建立全年主模型，再以 LLM 多次命名檢查主題名稱的一致性。</div></td></tr><tr><th id="process-stage-m03" scope="row" headers="process-group-main process-col-stage">M03</th><td headers="process-group-main process-stage-m03 process-col-title"><span class="process-title">年份切分</span></td><td headers="process-group-main process-stage-m03 process-col-purpose"><div class="process-purpose">將資料分為 2008–2019 與 2020–2025，分別建模並比較不同時期的主題結構。</div></td></tr></tbody><tbody><tr><th id="process-group-validation" scope="rowgroup" rowspan="4" headers="process-col-category">驗證集</th><th id="process-stage-t01" scope="row" headers="process-group-validation process-col-stage">T01</th><td headers="process-group-validation process-stage-t01 process-col-title"><span class="process-title">品牌／車款處理</span></td><td headers="process-group-validation process-stage-t01 process-col-purpose"><div class="process-purpose">比較刪除品牌／車款詞（del）與替換為 Brand／Model（repl），檢查文本處理方式對主題結構的影響。</div></td></tr><tr><th id="process-stage-t02" scope="row" headers="process-group-validation process-col-stage">T02</th><td headers="process-group-validation process-stage-t02 process-col-title"><span class="process-title">年份切分</span></td><td headers="process-group-validation process-stage-t02 process-col-purpose"><div class="process-purpose">以 2018、2019、2021 為分界，檢查改變年份切點後，前後兩段的主題結構是否穩定。</div></td></tr><tr><th id="process-stage-t03" scope="row" headers="process-group-validation process-col-stage">T03</th><td headers="process-group-validation process-stage-t03 process-col-title"><span class="process-title">資料篩選</span></td><td headers="process-group-validation process-stage-t03 process-col-purpose"><div class="process-purpose">依影片時長或廠商範圍篩選資料，檢查樣本範圍改變後的主題結構。</div></td></tr><tr><th id="process-stage-t04" scope="row" headers="process-group-validation process-col-stage">T04</th><td headers="process-group-validation process-stage-t04 process-col-title"><span class="process-title">repl停（待整理）</span></td><td headers="process-group-validation process-stage-t04 process-col-purpose"><div class="process-purpose">對應地圖中的「repl停」驗證分支；站內尚未整理完整設定與結果。</div></td></tr></tbody></table>
</section>

<section class="results-flow-section" aria-labelledby="_3">
<h2 id="_3">已整理結果</h2>
<table>
<thead>
<tr>
<th>終點</th>
<th>實驗意義</th>
<th>目前狀態</th>
</tr>
</thead>
<tbody>
<tr>
<td><a href="{{ '/results/a03-2-del-tok.html' | relative_url }}">A03-2：del + tok min_cluster_size 掃描</a></td>
<td>21 組 HDBSCAN 最小群集大小的敏感度分析</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/m02-llm30.html' | relative_url }}">8New-LLM30</a></td>
<td>最佳參數模型，LLM 命名 30 次驗證</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/m02-llm50.html' | relative_url }}">8New-LLM50</a></td>
<td>另一次模型運行及 50 次命名驗證；分群為 34 主題，非 LLM30 的同一分群</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/m01-8-historical.html' | relative_url }}">M01-8 三策略主程式</a></td>
<td>歷史比較用途：A05-8.4 human 停用詞與三種候選策略的完整重跑</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/m03-2020-before.html' | relative_url }}">2020 前</a></td>
<td>年份切分後的 2008-2019 主題模型</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/m03-2020-after.html' | relative_url }}">2020 後</a></td>
<td>年份切分後的 2020-2025 主題模型</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/t01-overview.html' | relative_url }}">T01 刪除／替換驗證</a></td>
<td>比較刪除品牌／車款與替換為 Brand／Model 的主題結構</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/t02-overview.html' | relative_url }}">T02 年份切分驗證</a></td>
<td>以 2018、2019、2021 為界比較前後兩段資料</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/t03-overview.html' | relative_url }}">T03 資料篩選驗證</a></td>
<td>比較影長 600–2159 秒與去頭尾各 5 家廠商的資料篩選結果</td>
<td>可檢視</td>
</tr>
<tr>
<td>其他 T04 節點</td>
<td>驗證與敏感度分析</td>
<td>待整理</td>
</tr>
</tbody>
</table>
</section>

<section class="results-flow-section" aria-labelledby="a03-min_cluster_size">
<h2 id="a03-min_cluster_size">A03 min_cluster_size 掃描</h2>
<table>
<thead>
<tr>
<th>節點</th>
<th>資料處理版本</th>
<th>目前狀態</th>
</tr>
</thead>
<tbody>
<tr>
<td><a href="{{ '/results/a03-min-cluster-overview.html' | relative_url }}">A03 整體比較</a></td>
<td>A03-2、3、5、5.1、6、6.1、7、8 的中英文掃描圖比較</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-2-del-tok.html' | relative_url }}">A03-2</a></td>
<td>del + tok</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-3-del-tok-para12-80.html' | relative_url }}">A03-3</a></td>
<td>del + tok + 段落 12-80</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-5-repl-tok.html' | relative_url }}">A03-5</a></td>
<td>repl + tok</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-5-1-repl-y-tok.html' | relative_url }}">A03-5.1</a></td>
<td>repl-y + tok</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-6-repl-tok-para12-80.html' | relative_url }}">A03-6</a></td>
<td>repl + tok + 段落 12-80</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-6-1-repl-y-tok-para12-80.html' | relative_url }}">A03-6.1</a></td>
<td>repl-y + tok + 段落 12-80</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-7-orig-tok.html' | relative_url }}">A03-7</a></td>
<td>orig + tok</td>
<td>可檢視</td>
</tr>
<tr>
<td><a href="{{ '/results/a03-8-orig-tok-para12-80.html' | relative_url }}">A03-8</a></td>
<td>orig + tok + 段落 12-80</td>
<td>可檢視</td>
</tr>
</tbody>
</table>
</section>

<section class="results-flow-section" aria-labelledby="a04-umap">
<h2 id="a04-umap">A04 UMAP 搜尋</h2>
<p>可直接查看：<a href="{{ '/results/a04-umap-overview.html' | relative_url }}">A04 整體比較</a>、<a href="{{ '/results/a04-2-del-tok.html' | relative_url }}">A04-2</a>、<a href="{{ '/results/a04-3-del-tok-para12-80.html' | relative_url }}">A04-3</a>、<a href="{{ '/results/a04-5-repl-tok.html' | relative_url }}">A04-5</a>、<a href="{{ '/results/a04-6-repl-tok-para12-80.html' | relative_url }}">A04-6</a>、<a href="{{ '/results/a04-7-orig-tok.html' | relative_url }}">A04-7</a>、<a href="{{ '/results/a04-8-orig-tok-para12-80.html' | relative_url }}">A04-8</a>、<a href="{{ '/results/a04-b01-08-19.html' | relative_url }}">A04｜2020 前（2008-2019）</a>、<a href="{{ '/results/a04-b01-20-25.html' | relative_url }}">A04｜2020 後（2020-2025）</a>。</p>
</section>

<section class="results-flow-section" aria-labelledby="a05">
<h2 id="a05">A05 停用詞設計</h2>
<p><a href="{{ '/results/a05-stopwords-overview.html' | relative_url }}">A05 停用詞總覽</a>呈現正確的 A05-6 與 A05-8 orig REV 詞表迭代；流程圖的 6、8 節點可分別進入其分支頁，人工精選版為 <a href="{{ '/results/a05-8-orig-rev-human-stopwords.html' | relative_url }}">A05-8.4 human</a>。</p>
</section>

<section class="results-flow-section" aria-labelledby="min_cluster_size">
<h2 id="min_cluster_size">年份切分 min_cluster_size 掃描</h2>
<table>
<thead>
<tr>
<th>資料集</th>
<th>實驗頁面</th>
<th>目前狀態</th>
</tr>
</thead>
<tbody>
<tr>
<td>2008-2019，240 份資料</td>
<td><a href="{{ '/results/b01-08-19-min-cluster.html' | relative_url }}">B01 2008-2019</a></td>
<td>可檢視</td>
</tr>
<tr>
<td>2020-2025，194 份資料</td>
<td><a href="{{ '/results/b01-20-25-min-cluster.html' | relative_url }}">B01 2020-2025</a></td>
<td>可檢視</td>
</tr>
</tbody>
</table>
</section>
</section>
