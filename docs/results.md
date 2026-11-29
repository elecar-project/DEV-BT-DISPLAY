---
title: 結果
description: 以實驗路徑瀏覽 DEV-BT 的 BERTopic 結果與驗證分支。
---

# 結果

<div class="results-tabs" role="tablist" aria-label="實驗結果內容" hidden>
<button id="results-tab-nodes" type="button" role="tab" aria-selected="true" aria-controls="results-panel-nodes" tabindex="0">節點檢視</button>
<button id="results-tab-bev" type="button" role="tab" aria-selected="false" aria-controls="results-panel-bev" tabindex="-1">BEV</button>
<button id="results-tab-suv" type="button" role="tab" aria-selected="false" aria-controls="results-panel-suv" tabindex="-1">SUV</button>
<button id="results-tab-suv-bev" type="button" role="tab" aria-selected="false" aria-controls="results-panel-suv-bev" tabindex="-1">SUV&BEV</button>
<button id="results-tab-legacy" type="button" role="tab" aria-selected="false" aria-controls="results-panel-legacy" tabindex="-1">舊網站節點檢視</button>
<button id="results-tab-flow" type="button" role="tab" aria-selected="false" aria-controls="results-panel-flow" tabindex="-1">流程</button>
</div>

<section id="results-panel-nodes" class="results-panel" role="tabpanel" aria-labelledby="results-tab-nodes" data-results-panel="nodes" tabindex="0">
<p class="map-scope">現有 434 份原文・全部能源・嚴格分段。四版共用 orig 段落，先固定參數比較，再分別搜尋。</p>
<div class="map-toolbar"><div><label for="map-zoom-nodes">地圖大小</label><select id="map-zoom-nodes" data-map-zoom><option value="1440">標準檢視</option><option value="2000">放大檢視</option><option value="fit">符合頁面寬度</option></select><button id="map-fit-nodes" data-map-fit type="button">縮放至頁寬</button></div><button type="button" class="map-hints-toggle" data-node-hints-toggle aria-label="節點提示" aria-pressed="true" hidden>節點提示：<span data-node-hints-state>開啟</span></button></div>
<div class="experiment-map-scroll" tabindex="0" role="region" aria-label="節點檢視節點地圖，可用方向鍵或觸控左右捲動">
<object id="map-nodes" class="experiment-map-full" type="image/svg+xml" aria-label="節點檢視研究節點地圖" data="{{ '/assets/img/experiment-map-nodes.svg?v=20261126-unified-results' | relative_url }}" style="aspect-ratio: 1654 / 927"><img src="{{ '/assets/img/experiment-map-nodes.svg?v=20261126-unified-results' | relative_url }}" alt="節點檢視研究節點地圖"></object>
</div>
<p class="map-caption">點選已完成節點會整頁開啟實驗結果與細節；節點提示可獨立開啟或關閉。舊規則成果保留於「舊網站節點檢視」。</p>

</section>

<section id="results-panel-bev" class="results-panel" role="tabpanel" aria-labelledby="results-tab-bev" data-results-panel="bev" tabindex="0">
<p class="map-scope">BEV 118 份來源・116 份模型可用原文・6,317 段共同嚴格文本。主模型：repl-y／BEV 最佳平衡；沿用 DB 車型口徑。</p>
<div class="map-toolbar"><div><label for="map-zoom-bev">地圖大小</label><select id="map-zoom-bev" data-map-zoom><option value="1440">標準檢視</option><option value="2000">放大檢視</option><option value="fit">符合頁面寬度</option></select><button id="map-fit-bev" data-map-fit type="button">縮放至頁寬</button></div><button type="button" class="map-hints-toggle" data-node-hints-toggle aria-label="節點提示" aria-pressed="true" hidden>節點提示：<span data-node-hints-state>開啟</span></button></div>
<div class="experiment-map-scroll" tabindex="0" role="region" aria-label="BEV節點地圖，可用方向鍵或觸控左右捲動">
<object id="map-bev" class="experiment-map-full" type="image/svg+xml" aria-label="BEV研究節點地圖" data="{{ '/assets/img/experiment-map-bev.svg?v=20261126-unified-results' | relative_url }}" style="aspect-ratio: 1654 / 755"><img src="{{ '/assets/img/experiment-map-bev.svg?v=20261126-unified-results' | relative_url }}" alt="BEV研究節點地圖"></object>
</div>
<p class="map-caption">點選已完成節點會整頁開啟對應的 BEV 結果、參數與驗證表格；節點提示可獨立開啟或關閉。</p>

</section>

<section id="results-panel-suv" class="results-panel" role="tabpanel" aria-labelledby="results-tab-suv" data-results-panel="suv" tabindex="0">
<p class="map-scope">Sedan／Wagon＋跨界／SUV・BEV＋HEV＋PHEV・嚴格分段。資料擴充暫緩。</p>
<div class="map-toolbar"><div><label for="map-zoom-suv">地圖大小</label><select id="map-zoom-suv" data-map-zoom><option value="1440">標準檢視</option><option value="2000">放大檢視</option><option value="fit">符合頁面寬度</option></select><button id="map-fit-suv" data-map-fit type="button">縮放至頁寬</button></div><button type="button" class="map-hints-toggle" data-node-hints-toggle aria-label="節點提示" aria-pressed="true" hidden>節點提示：<span data-node-hints-state>開啟</span></button></div>
<div class="experiment-map-scroll" tabindex="0" role="region" aria-label="SUV節點地圖，可用方向鍵或觸控左右捲動">
<object id="map-suv" class="experiment-map-full" type="image/svg+xml" aria-label="SUV研究節點地圖" data="{{ '/assets/img/experiment-map-suv.svg?v=20261126-unified-results' | relative_url }}" style="aspect-ratio: 1654 / 755"><img src="{{ '/assets/img/experiment-map-suv.svg?v=20261126-unified-results' | relative_url }}" alt="SUV研究節點地圖"></object>
</div>
<p class="map-caption">提示開啟時，可懸浮、聚焦或點按灰階節點查看原因。</p>

</section>

<section id="results-panel-suv-bev" class="results-panel" role="tabpanel" aria-labelledby="results-tab-suv-bev" data-results-panel="suv-bev" tabindex="0">
<p class="map-scope">Sedan／Wagon＋跨界／SUV・僅 BEV・嚴格分段。資料擴充暫緩。</p>
<div class="map-toolbar"><div><label for="map-zoom-suv-bev">地圖大小</label><select id="map-zoom-suv-bev" data-map-zoom><option value="1440">標準檢視</option><option value="2000">放大檢視</option><option value="fit">符合頁面寬度</option></select><button id="map-fit-suv-bev" data-map-fit type="button">縮放至頁寬</button></div><button type="button" class="map-hints-toggle" data-node-hints-toggle aria-label="節點提示" aria-pressed="true" hidden>節點提示：<span data-node-hints-state>開啟</span></button></div>
<div class="experiment-map-scroll" tabindex="0" role="region" aria-label="SUV&BEV節點地圖，可用方向鍵或觸控左右捲動">
<object id="map-suv-bev" class="experiment-map-full" type="image/svg+xml" aria-label="SUV&BEV研究節點地圖" data="{{ '/assets/img/experiment-map-suv-bev.svg?v=20261126-unified-results' | relative_url }}" style="aspect-ratio: 1654 / 755"><img src="{{ '/assets/img/experiment-map-suv-bev.svg?v=20261126-unified-results' | relative_url }}" alt="SUV&BEV研究節點地圖"></object>
</div>
<p class="map-caption">提示開啟時，可懸浮、聚焦或點按灰階節點查看原因。</p>

</section>

<section id="results-panel-legacy" class="results-panel" role="tabpanel" aria-labelledby="results-tab-legacy" data-results-panel="legacy" tabindex="0">
<p class="map-scope">舊節點中除年份切分外的 tok-para12-80 皆為<a href="{{ '/statistics.html#segmentation-note' | relative_url }}" aria-label="查看寬鬆與嚴格分段規則註解">*寬鬆</a>斷句規則。</p>
<div class="map-toolbar">
  <div><label for="map-zoom">地圖大小</label><select id="map-zoom" data-map-zoom><option value="1440">標準檢視</option><option value="2000">放大檢視</option><option value="fit">符合頁面寬度</option></select><button data-map-fit id="map-fit" type="button">縮放至頁寬</button></div>
  <div><button type="button" class="map-hints-toggle" data-node-hints-toggle aria-label="節點提示" aria-pressed="true" hidden>節點提示：<span data-node-hints-state>開啟</span></button><a href="{{ '/#experiment-catalog' | relative_url }}">使用文字索引 →</a></div>
</div>
<div class="experiment-map-scroll" tabindex="0" role="region" aria-label="DEV-BT 完整實驗地圖，可使用方向鍵或觸控左右捲動">
    <object class="experiment-map-full" type="image/svg+xml" aria-label="完整實驗地圖，所有實驗亦可由首頁文字索引開啟" data="{{ '/assets/img/experiment-map-full.svg?v=20261117-a05-wording' | relative_url }}">
    <img src="{{ '/assets/img/experiment-map-full.svg?v=20261117-a05-wording' | relative_url }}" alt="DEV-BT 完整實驗運行架構圖">
  </object>
</div>

<p class="map-caption">地圖可左右捲動。完整實驗文字索引與搜尋位於首頁。</p>

</section>

<section id="results-panel-flow" class="results-panel" role="tabpanel" aria-labelledby="results-tab-flow" data-results-panel="flow" tabindex="0">
<section class="results-flow-section" aria-labelledby="_2">
<h2 id="_2">流程簡介</h2>
<table class="process-overview-table"><colgroup><col class="process-category-column"><col class="process-stage-column"><col class="process-title-column"><col></colgroup><thead><tr><th id="process-col-category" scope="col">類別</th><th id="process-col-stage" scope="col">階段</th><th id="process-col-title" scope="col">標題</th><th id="process-col-purpose" scope="col">用途</th></tr></thead><tbody><tr><th id="process-group-parameters" scope="rowgroup" rowspan="3" headers="process-col-category">參數設定</th><th id="process-stage-a03" scope="row" headers="process-group-parameters process-col-stage">A03</th><td headers="process-group-parameters process-stage-a03 process-col-title"><span class="process-title">min_cluster_size</span></td><td headers="process-group-parameters process-stage-a03 process-col-purpose"><div class="process-purpose">掃描不同 min_cluster_size 參數（分群門檻）對主題數與雜訊比例的影響，並製作圖表。</div></td></tr><tr><th id="process-stage-a04" scope="row" headers="process-group-parameters process-col-stage">A04</th><td headers="process-group-parameters process-stage-a04 process-col-title"><span class="process-title">UMAP</span></td><td headers="process-group-parameters process-stage-a04 process-col-purpose"><div class="process-purpose">聯合搜尋 UMAP 與 HDBSCAN 參數，選出最低雜訊、最多主題、最佳平衡三種策略。</div></td></tr><tr><th id="process-stage-a05" scope="row" headers="process-group-parameters process-col-stage">A05</th><td headers="process-group-parameters process-stage-a05 process-col-title"><span class="process-title">停用詞</span></td><td headers="process-group-parameters process-stage-a05 process-col-purpose"><div class="process-purpose">修訂客製停用詞，減少品牌、車款及一般影片雜訊，保留 EV 關鍵語意。</div></td></tr></tbody><tbody><tr><th id="process-group-main" scope="rowgroup" rowspan="3" headers="process-col-category">主程式</th><th id="process-stage-m01" scope="row" headers="process-group-main process-col-stage">M01</th><td headers="process-group-main process-stage-m01 process-col-title"><span class="process-title">三策略比較</span></td><td headers="process-group-main process-stage-m01 process-col-purpose"><div class="process-purpose">比較全年三種參數策略的結果。</div></td></tr><tr><th id="process-stage-m02" scope="row" headers="process-group-main process-col-stage">M02</th><td headers="process-group-main process-stage-m02 process-col-title"><span class="process-title">單一參數</span></td><td headers="process-group-main process-stage-m02 process-col-purpose"><div class="process-purpose">以單一參數組合建立主模型，再以 LLM 多次命名檢查一致性。</div></td></tr><tr><th id="process-stage-m03" scope="row" headers="process-group-main process-col-stage">M03</th><td headers="process-group-main process-stage-m03 process-col-title"><span class="process-title">年份切分</span></td><td headers="process-group-main process-stage-m03 process-col-purpose"><div class="process-purpose">將資料分為 2008–2019 與 2020–2025，並比較不同時期的主題結構。</div></td></tr></tbody><tbody><tr><th id="process-group-validation" scope="rowgroup" rowspan="4" headers="process-col-category">驗證集</th><th id="process-stage-t01" scope="row" headers="process-group-validation process-col-stage">T01</th><td headers="process-group-validation process-stage-t01 process-col-title"><span class="process-title">品牌／車款處理</span></td><td headers="process-group-validation process-stage-t01 process-col-purpose"><div class="process-purpose">比較刪除（del）品牌／車款詞與替換（repl）為 Brand／Model 對主題結構的影響。</div></td></tr><tr><th id="process-stage-t02" scope="row" headers="process-group-validation process-col-stage">T02</th><td headers="process-group-validation process-stage-t02 process-col-title"><span class="process-title">年份切分</span></td><td headers="process-group-validation process-stage-t02 process-col-purpose"><div class="process-purpose">以 2018、2019、2021 為分界，驗證改變年份切點後的主題結構。</div></td></tr><tr><th id="process-stage-t03" scope="row" headers="process-group-validation process-col-stage">T03</th><td headers="process-group-validation process-stage-t03 process-col-title"><span class="process-title">資料篩選</span></td><td headers="process-group-validation process-stage-t03 process-col-purpose"><div class="process-purpose">依影片時長 / 廠商範圍篩選資料，驗證樣本範圍改變後的主題結構。</div></td></tr><tr><th id="process-stage-t04" scope="row" headers="process-group-validation process-col-stage">T04</th><td headers="process-group-validation process-stage-t04 process-col-title"><span class="process-title">repl停（待整理）</span></td><td headers="process-group-validation process-stage-t04 process-col-purpose"><div class="process-purpose">對應地圖中的「repl停」驗證分支；站內尚未整理完整設定與結果。</div></td></tr></tbody></table>
</section>
</section>
