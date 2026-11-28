---
title: 資料集
description: 研究影片資料、各版本文本預覽與資料集比較。
---

# 資料集

<div class="dataset-tabs" role="tablist" aria-label="資料集內容" hidden>
  <button id="tab-videos" type="button" role="tab" aria-selected="true" aria-controls="panel-videos">影片資料</button>
  <button id="tab-texts" type="button" role="tab" aria-selected="false" aria-controls="panel-texts" tabindex="-1">文本預覽</button>
  <button id="tab-compare" type="button" role="tab" aria-selected="false" aria-controls="panel-compare" tabindex="-1">資料比較</button>
</div>

<section id="panel-videos" class="dataset-panel" role="tabpanel" aria-labelledby="tab-videos" data-dataset-panel="videos">
  <h2>影片資料</h2>
  <p id="video-exclusion-summary" class="dataset-source"></p>
  <div class="dataset-filters">
    <div class="dataset-field dataset-search-field"><label for="video-search">搜尋影片、廠商或車款</label><input id="video-search" type="search" placeholder="輸入標題、廠商、車款或影片 ID"></div>
    <div class="dataset-field"><label for="video-brand">廠商</label><select id="video-brand"><option value="">全部廠商</option></select></div>
    <div class="dataset-field"><label for="video-year">上傳年份</label><select id="video-year"><option value="">全部年份</option></select></div>
    <div class="dataset-field"><label for="video-order">排序</label><select id="video-order"><option value="id">影片 ID</option><option value="newest">年份由新到舊</option><option value="oldest">年份由舊到新</option></select></div>
    <div class="dataset-field"><label for="video-exclusion">查看刪除檔</label><select id="video-exclusion" disabled><option value="">全部影片</option><option value="retained">未剔除</option><option value="excluded">全部刪除檔</option><option value="phase1">第一期(3)</option><option value="phase2">第二期(20)</option></select></div>
    <button id="video-reset" class="dataset-button" type="button">清除篩選</button>
  </div>
  <p id="video-count" class="dataset-count" role="status">載入 DB 影片資料中…</p>
  <div class="dataset-browser">
    <div class="dataset-list-column">
      <div id="video-list" class="dataset-item-list" aria-label="影片清單"></div>
      <nav class="dataset-pagination" aria-label="影片清單分頁"><button id="video-prev" type="button" disabled>上一頁</button><span id="video-page"></span><button id="video-next" type="button" disabled>下一頁</button></nav>
    </div>
    <section id="video-detail" class="dataset-detail" aria-label="選取的影片" aria-busy="true"><p class="loading-text">載入影片資料中…</p></section>
  </div>
  <p id="video-source" class="dataset-source"></p>
</section>

<section id="panel-texts" class="dataset-panel" role="tabpanel" aria-labelledby="tab-texts" data-dataset-panel="texts">
  <h2>所有文本預覽</h2>
  <div class="dataset-filters transcript-filters">
    <div class="dataset-field"><label for="text-version">文本版本</label><select id="text-version"></select></div>
    <div class="dataset-field dataset-search-field"><label for="text-search">搜尋文本標題</label><input id="text-search" type="search" placeholder="輸入標題或關鍵字"></div>
  </div>
  <p id="text-count" class="dataset-count" role="status">載入文本清單中…</p>
  <div class="dataset-browser">
    <div class="dataset-list-column">
      <div id="text-list" class="dataset-item-list" aria-label="文本清單"></div>
      <nav class="dataset-pagination" aria-label="文本清單分頁"><button id="text-prev" type="button" disabled>上一頁</button><span id="text-page"></span><button id="text-next" type="button" disabled>下一頁</button></nav>
    </div>
    <section id="text-detail" class="dataset-detail" aria-label="選取的文本" aria-busy="false"><p class="loading-text">從清單選擇文本以預覽全文。</p></section>
  </div>
</section>

<section id="panel-compare" class="dataset-panel" role="tabpanel" aria-labelledby="tab-compare" data-dataset-panel="compare">


<h2 id="_2">資料集左右比對</h2>

<p class="compare-help">檔案清單以原始文字的 SHA-1 判斷是否相同；「忽略大小寫／標點」只影響選定檔案的文字比對，不會改變清單的分類。檔名配對會正規化品牌前綴與媒體格式後綴；年份依研究的 upload year 記錄，不由影片標題中的車款年份推定。匯出時的來源路徑保留於文本資訊。</p>
<noscript><p class="table-note">文本比對需要啟用 JavaScript；下方資料集清單與各實驗的輸出附件仍可閱讀。</p></noscript>
<div class="dataset-compare">
  <div class="compare-controls">
    <div class="compare-field">
      <label for="dataset-left">左側資料集</label>
      <select id="dataset-left"></select>
    </div>
    <div class="compare-field">
      <label for="dataset-right">右側資料集</label>
      <select id="dataset-right"></select>
    </div>
    <div class="compare-field">
      <label for="dataset-status">狀態</label>
      <select id="dataset-status">
        <option value="all">全部</option>
        <option value="same">兩邊相同</option>
        <option value="different">兩邊都有但不同</option>
        <option value="missing">單側缺少</option>
      </select>
    </div>
    <div class="compare-field">
      <label for="dataset-search">搜尋檔名</label>
      <input id="dataset-search" type="search" placeholder="輸入檔名或關鍵字">
    </div>
    <div class="compare-field">
      <label for="dataset-preview">預覽模式</label>
      <select id="dataset-preview">
        <option value="full">顯示完整左右比對</option>
        <option value="diff">只顯示差異與前後文</option>
      </select>
    </div>
    <div class="compare-field checkbox-field">
      <label>
        <input id="dataset-ignore-case" type="checkbox" checked>
        忽略大小寫
      </label>
    </div>
    <div class="compare-field checkbox-field">
      <label>
        <input id="dataset-ignore-punctuation" type="checkbox" checked>
        忽略標點符號
      </label>
    </div>
  </div>

  <div id="dataset-summary" class="compare-summary"></div>

  <div class="file-list-header">
    <h3>檔案對照</h3>
    <span id="dataset-file-count" role="status"></span>
  </div>
  <div id="dataset-file-list" class="file-list"></div>

  <div id="dataset-compare-output" class="compare-output" aria-busy="true">
    <p class="loading-text">載入資料集 manifest 中...</p>
  </div>
</div>

<details class="dataset-inventory">
<summary><h2 id="_1">資料集清單</h2></summary>
<table>
<thead>
<tr>
<th>資料集</th>
<th>說明</th>
<th>位置</th>
<th>狀態</th>
</tr>
</thead>
<tbody>
<tr>
<td>初始 txt</td>
<td>454 個原始逐字稿 <code>.txt</code></td>
<td><code>#運行BERTopic整理/#1. 原始文本/01-初始 txt/2. 文字稿－txt/</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>刪除 20 份無人聲 dataset</td>
<td>434 筆 HuggingFace dataset，刪除無人聲或不適用文本後的版本</td>
<td><code>#運行BERTopic整理/#2.1 清理後輸入資料集（dataset）/02.0-刪除 20 份無人聲 dataset/05.24_txt-test_deleted(434)_dataset/</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>LLM 清理 del</td>
<td>434 筆 Hugging Face Dataset；刪除廠商與款式名稱</td>
<td><code>Result/06.03_A02/R06.03_A02-pre_LLM(del)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>LLM 清理 repl</td>
<td>434 筆 Hugging Face Dataset；廠商與款式名稱替換為 <code>Brand</code>、<code>Model</code></td>
<td><code>Result/06.03_A02/R06.03_A02-pre_LLM(repl)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>年份切分 08-19</td>
<td>240 筆；以 2020 作為切分點的前段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-01-pre_LLM(orig)_08-19(240)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>年份切分 20-25</td>
<td>194 筆；以 2020 作為切分點的後段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-01-pre_LLM(orig)_20-25(194)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集1 08-17</td>
<td>177 筆；以 2018 作為切分點的前段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-02-pre_LLM(orig)_08-17(177)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集1 18-25</td>
<td>257 筆；以 2018 作為切分點的後段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-02-pre_LLM(orig)_18-25(257)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集1 08-18</td>
<td>221 筆；以 2019 作為切分點的前段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-03-pre_LLM(orig)_08-18(221)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集1 19-25</td>
<td>213 筆；以 2019 作為切分點的後段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-03-pre_LLM(orig)_19-25(213)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集1 08-20</td>
<td>288 筆；以 2021 作為切分點的前段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-04-pre_LLM(orig)_08-20(288)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集1 21-25</td>
<td>146 筆；以 2021 作為切分點的後段資料</td>
<td><code>Result/06.13_[A]/06.13_[A]-04-pre_LLM(orig)_21-25(146)_dataset</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集2：600–2159 秒</td>
<td>103 個 <code>.txt</code>；篩選範圍 10:00–35:59，實際樣本 602–2122 秒</td>
<td><code>#運行BERTopic整理/#2.1 清理後輸入資料集（dataset）/02.1-驗證集2 1-35 分鐘_(103)/06.03_600-2159sec(103)/</code></td>
<td>已載入比對器</td>
</tr>
<tr>
<td>驗證集3 刪除頭尾各五家廠商</td>
<td>237 個 <code>.txt</code>，刪除頭尾各五家廠商後的資料</td>
<td><code>#運行BERTopic整理/#2.1 清理後輸入資料集（dataset）/02.2-驗證集3 刪除頭尾各五家廠商_(237)/06.03_廠商去頭尾各5家(237)/</code></td>
<td>已載入比對器</td>
</tr>
</tbody>
</table>
</details>

</section>

<noscript><p class="table-note">影片清單、文本預覽與分頁切換需要啟用 JavaScript。資料比較中的資料集清單仍可閱讀。</p></noscript>
<script defer src="{{ '/assets/js/datasets.js?v=20261114-exclusions' | relative_url }}"></script>
<script defer src="{{ '/assets/js/dataset-compare.js?v=20261113-tabs' | relative_url }}"></script>
