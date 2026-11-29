---
title: 資料集
description: 研究影片資料、文本預覽、資料集比較與 LLM 資料清理紀錄。
---

# 資料集

<div class="dataset-tabs" role="tablist" aria-label="資料集內容" hidden>
  <button id="tab-videos" type="button" role="tab" aria-selected="true" aria-controls="panel-videos">影片資料</button>
  <button id="tab-texts" type="button" role="tab" aria-selected="false" aria-controls="panel-texts" tabindex="-1">文本預覽</button>
  <button id="tab-compare" type="button" role="tab" aria-selected="false" aria-controls="panel-compare" tabindex="-1">資料比較</button>
  <button id="tab-cleaning" type="button" role="tab" aria-selected="false" aria-controls="panel-cleaning" tabindex="-1">資料清理</button>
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

<!-- BEGIN LLM_CLEANING_AUDIT -->
<section id="panel-cleaning" class="dataset-panel cleaning-panel" role="tabpanel" aria-labelledby="tab-cleaning" data-dataset-panel="cleaning">
<h2>資料清理</h2>
<p class="cleaning-scope">A02 · 434 份逐字稿 · LLM 清理前後比對</p>
<nav class="cleaning-jump" aria-label="資料清理章節"><a href="#cleaning-model">模型與 Prompt</a><a href="#cleaning-summary">保留與刪除統計</a><a href="#cleaning-review">人工抽查</a><a href="#cleaning-categories">清理項目</a></nav>

<section id="cleaning-model" class="cleaning-section"><h3>LLM 模型、參數與 Prompt</h3><table><thead><tr><th scope="col">項目</th><th scope="col">設定</th><th scope="col">依據</th></tr></thead><tbody><tr><td>呼叫模型</td><td><code>openai/gpt-5.4-mini</code></td><td>執行報告</td></tr><tr><td>實際回傳模型</td><td><code>openai/gpt-5.4-mini-20260317</code></td><td>434 筆快取</td></tr><tr><td>temperature</td><td>0.1</td><td>執行報告確認</td></tr><tr><td>max_tokens</td><td>24,000</td><td>程式預設；未保存本輪 request</td></tr><tr><td>每次輸入上限</td><td>20,000 字元／chunk</td><td>程式預設；依空白切段</td></tr><tr><td>top_p／seed</td><td>程式未指定</td><td>未記錄供應端實際採用值</td></tr></tbody></table>
<p class="cleaning-note">本頁呈現 A02 的清理紀錄。模型與 temperature 有執行紀錄可核對；其餘參數列出程式預設，原快取未保存完整 API request。</p>
<details class="cleaning-disclosure"><summary>執行參數</summary><p>程式預設：timeout 600 秒；失敗重試 2 次（最多 3 次嘗試）；workers 4。</p></details>
<details class="cleaning-disclosure"><summary>System Prompt（原文）</summary><pre lang="en"><code>You clean Whisper ASR transcripts for research topic modeling.
Return only the cleaned transcript. Do not summarize, translate, classify, or add commentary.
Preserve the original meaning and order.
Repair missing or awkward punctuation so sentence boundaries are readable.
Remove repeated sentences, repeated fragments, and meaningless filler loops caused by ASR hallucinations.
Remove obvious transcription artifacts such as repeated &quot;uh&quot;, &quot;um&quot;, &quot;[Music]&quot;, and duplicated captions when they add no meaning.
Preserve valid English even if grammar is imperfect, fragmented, or colloquial.
Preserve vehicle brand and model names in this LLM step; a deterministic dictionary pass will delete or neutralize them after the LLM cleaning.</code></pre></details>
<details class="cleaning-disclosure"><summary>User Prompt（原文）</summary><pre lang="en"><code>Clean this transcript chunk and return only the cleaned transcript:

{text}</code></pre><p class="cleaning-note">{text} 代入當次逐字稿片段。</p></details>
<p class="cleaning-note">此輪 Prompt 要求保留原意、順序、有效英文及廠商／型號名稱，修正標點並移除重複與明顯轉錄雜訊。沒有獨立的「刪除非英文」指令，亦未要求刪除所有非 EV 內容。</p></section>

<section id="cleaning-summary" class="cleaning-section"><h3>整體保留率與刪除率</h3><div class="cleaning-metrics"><div class="cleaning-metric"><span>原文相符保留率</span><strong>98.572%</strong><small>476,380 字詞</small></div><div class="cleaning-metric"><span>純刪除率</span><strong>0.933%</strong><small>4,511 字詞</small></div><div class="cleaning-metric"><span>改寫／對齊差異率</span><strong>0.495%</strong><small>2,390 字詞</small></div></div>
<p class="cleaning-note">分母為原始 483,281 字詞。相符保留、純刪除、改寫來源三項合計 100%。「相符」依文字對齊判定，不代表語意或內容正確率。</p>
<table><thead><tr><th scope="col">統計項目</th><th scope="col">數量</th><th scope="col">比例／分母</th></tr></thead><tbody><tr><td>輸入／成功處理逐字稿</td><td>434／434 份</td><td>API 成功率 100%；不代表內容品質通過率</td></tr><tr><td>原始／清理後字詞</td><td>483,281／478,372</td><td>採本頁正規化分詞口徑</td></tr><tr><td>原文相符保留</td><td>476,380</td><td>98.572%／原始字詞</td></tr><tr><td>純刪除</td><td>4,511</td><td>0.933%／原始字詞</td></tr><tr><td>改寫／對齊差異（原文側）</td><td>2,390</td><td>0.495%／原始字詞</td></tr><tr><td>純新增／改寫輸出</td><td>280／1,712</td><td>輸出側數量，另列；不加入原始字詞的三項比例</td></tr><tr><td>原始／清理後字元</td><td>2,784,894／2,764,083</td><td>含空白與標點；僅呈現長度變化</td></tr></tbody></table>
<details class="cleaning-disclosure"><summary>統計口徑與計算方式</summary>
<p>以空白分詞，進行 Unicode NFKC 正規化、統一大小寫，移除標點與符號；排除正規化後為空的詞。每份全文以 SequenceMatcher（autojunk=False）對齊。</p>
<ul><li>原文相符保留率＝對齊相同字詞 ÷ 原始字詞。</li><li>純刪除率＝只有原文、沒有對應輸出的字詞 ÷ 原始字詞。</li><li>改寫／對齊差異率＝被替換片段的原始字詞 ÷ 原始字詞；可能包含拼寫修正、合併拆詞或內容改寫。</li></ul>
<p>補標點與大小寫修正不計入字詞刪除。這裡的詞數與嚴格分段使用的 word_count 口徑不同；原 CSV 的「LLM 刪修比例」是字元長度絕對差，另有平均方式差異，不能當成本頁純刪除率。</p></details></section>

<section id="cleaning-review" class="cleaning-section"><h3>人工抽查結果</h3>
<div class="cleaning-review-status"><strong>尚無已完成的人工抽查紀錄</strong><p>目前無法提供人工通過率或誤刪率。下列案例依字詞刪除／改寫比例由高至低選取，供後續抽查；不代表已經人工通過。</p></div>
<table><thead><tr><th scope="col">待抽查文本</th><th scope="col">刪除＋改寫占原文</th><th scope="col">狀態</th></tr></thead><tbody><tr><td>Volvo  2016 Volvo XC90 Reveal (128kbit AAC) side</td><td>65.252%</td><td>待人工確認</td></tr><tr><td>Mitsubishi  Full length profile of the Mitsubishi i MiEV   english (720p 30fps H264 128kbit AAC)</td><td>34.783%</td><td>待人工確認</td></tr><tr><td>Maserati  GranTurismo; An Italian Dream – Chap 1 (1080p 25fps H264 128kbit AAC)</td><td>27.830%</td><td>待人工確認</td></tr><tr><td>Infiniti  The All New Infiniti Q50   Distinctive Design (800p 25fps H264 128kbit AAC)</td><td>27.273%</td><td>待人工確認</td></tr><tr><td>Ferrari  Ferrari Competizioni GT ¦ Ferrari 296 GT3; Aerodynamics Guided by the Wind (1080p 25fps H264 128kbit AAC)</td><td>22.581%</td><td>待人工確認</td></tr><tr><td>Buick  2011 Buick Regal Reveal (480p 30fps H264 128kbit AAC)</td><td>21.850%</td><td>待人工確認</td></tr></tbody></table>
<details class="cleaning-example"><summary>該文本最大差異片段（節錄，待抽查） · Volvo  2016 Volvo XC90 Reveal (128kbit AAC) side</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">and reposition occupants in their seat, helping to mitigate injury. Two, auto brake at intersections. It alerts and automatically applies the brakes if you inadvertently turn into an oncoming vehicle. The body construction is a new technology. It&#x27;s a new technology. It&#x27;s a new technology. The body construction is sophisticated. The safety cell is made up of ultra-high strength steel alloy, 33% boron steel, one of the strongest steels available. That means maximum protection in all types of accidents. Feel safer and less stressed. Harness the option of cross-traffic alert, a series of radars that detect vehicles from 30 meters away. Now you can reverse out of tight spaces with confidence. The all-new XC90. A new safety, a new beginning. Think the all-new XC90. Know the pinnacle of Swedish a…</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>該文本最大差異片段（節錄，待抽查） · Mitsubishi  Full length profile of the Mitsubishi i MiEV   english (720p 30fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">I would like to see a car that has a price, that is in front of the car. I would like to see a car that has a price, that is in front of the car. I would like to see a car that has a price, that is in front of the car. I would like to see a car that has a price, that is in front of the car.</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>該文本最大差異片段（節錄，待抽查） · Maserati  GranTurismo; An Italian Dream – Chap 1 (1080p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>該文本最大差異片段（節錄，待抽查） · Infiniti  The All New Infiniti Q50   Distinctive Design (800p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">I think it&#x27;s important for us to make sure that our players have the same quality as us. That&#x27;s why I think it&#x27;s important for us to make sure that our players have the same quality as us. I think it&#x27;s important for us to make sure that our players have the same quality as us.</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>該文本最大差異片段（節錄，待抽查） · Ferrari  Ferrari Competizioni GT ¦ Ferrari 296 GT3; Aerodynamics Guided by the Wind (1080p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">There is no doubt that you are a student. There is no doubt that you are a student. There is no doubt that you are a student. There is no doubt that you are a student. There is no doubt that you are a student. There is no doubt that you are a student. There is no doubt that you are a student. There is no doubt that you are a student. There is no doubt that you are a student.</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>該文本最大差異片段（節錄，待抽查） · Buick  2011 Buick Regal Reveal (480p 30fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">We are. We are. You and I. Let&#x27;s do it. We are. We are. You and I. Let&#x27;s do it. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We are. We</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details></section>

<section id="cleaning-categories" class="cleaning-section"><h3>清理項目與代表案例</h3>
<p class="cleaning-note">原快取沒有逐片段的刪除原因。以下為程式規則挑出的候選；純刪除中含非拉丁字母的詞先獨立列出，其餘片段依轉錄標記、語助詞、重複片段順序互斥分配，剩餘留待判讀。比例皆以原始字詞為分母。</p><table><thead><tr><th scope="col">純刪除候選分類</th><th scope="col">字詞數</th><th scope="col">占原始字詞</th><th scope="col">判定範圍</th></tr></thead><tbody><tr><td>非拉丁字母候選</td><td>5</td><td>0.001%</td><td>含非拉丁字母的詞先獨立列出；僅為字形檢查</td></tr><tr><td>轉錄標記候選</td><td>0</td><td>0.000%</td><td>完整的 [Music] 等括號標記</td></tr><tr><td>語助詞候選</td><td>17</td><td>0.004%</td><td>整段僅由 uh、um、oh 等候選詞組成</td></tr><tr><td>重複片段候選</td><td>207</td><td>0.043%</td><td>至少 3 詞的完整片段，在輸出仍存在或原文重複</td></tr><tr><td>其餘純刪除（待判讀）</td><td>4,282</td><td>0.886%</td><td>其餘片段，保留原文供判讀</td></tr></tbody></table>
<section class="cleaning-category"><h4>非英文片段</h4><p>完整的非英文刪除量與移除率：<strong>待語言與語境判讀</strong>。字形檢查可定位中、日、韓、俄文字母；德文、法文等拉丁字母語言無法只靠這項規則辨識。人名、地名與專業用語也需要保留判斷。</p><table><thead><tr><th scope="col">非拉丁字母檢查</th><th scope="col">字詞數</th><th scope="col">占全部原始字詞</th></tr></thead><tbody><tr><td>原文含非拉丁字母</td><td>5</td><td>0.001%</td></tr><tr><td>對齊保留</td><td>0</td><td>0.000%</td></tr><tr><td>純刪除</td><td>5</td><td>0.001%</td></tr><tr><td>改寫來源</td><td>0</td><td>0.000%</td></tr></tbody></table>
<details class="cleaning-example"><summary>字形檢查案例（待判讀） · Volvo  2016 Volvo XC90 Reveal (128kbit AAC) side</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">reat car for all. Messy... And it&#x27;s better, compared to old siemprechins. Feeling so compact... And not a rodent right? 엄청 Ganz It&#x27;s such a great car. Don&#x27;t forget to order a credit card or think of me, and try me out on all my stories. Like </p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details></section><section class="cleaning-category"><h4>重複內容</h4><p>尋找至少 3 詞的完整重複片段；只有純刪除片段納入候選，不能涵蓋被改寫或近似重複的所有情況。</p><p class="cleaning-category-count">純刪除候選：<strong>207 字詞</strong> · 占原文 0.043%。</p><p class="cleaning-note">既有 CSV 另外記錄 210 次重複句處理，屬句界／文字正規化的啟發式統計，與本頁字詞候選不同，不能相加。</p><details class="cleaning-example"><summary>程式規則候選（待判讀） · Mercedes Benz  The New S Class ¦ Engineering the World’s Best Car (1080p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">we can use them as a matter of fact, we can use them as a matter of fact,</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>程式規則候選（待判讀） · BMW  BMW I3, For Owners, BMW USA (720p 30fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">BMW iRemote app allows you to control
and monitor your BMW iVehicle using your smartphone.
The</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>程式規則候選（待判讀） · BMW  BMW i8 top speed run ¦ Car Driving Down The Road ¦ BMW i8 review top gear 2015 (720p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">it&#x27;s a 2 plus 2, it&#x27;s a little bit more,</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details></section><section class="cleaning-category"><h4>無意義語助詞</h4><p>找出整段僅含 uh、um、oh 等詞的純刪除片段。詞本身不一定無意義，仍需檢查語境。</p><p class="cleaning-category-count">純刪除候選：<strong>17 字詞</strong> · 占原文 0.004%。</p><details class="cleaning-example"><summary>程式規則候選（待判讀） · BMW  BMW TODAY – Episode 22; THE 4. (1080p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">um</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>程式規則候選（待判讀） · BMW  BMW i8 top speed run ¦ Car Driving Down The Road ¦ BMW i8 review top gear 2015 (720p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">Um...</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>程式規則候選（待判讀） · Bugatti Rimac  NEVERA REVEALED ¦ Production model of the all electric Rimac hypercar (1080p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">uh</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details></section><section class="cleaning-category"><h4>轉錄雜訊</h4><p>僅自動計算完整的 [Music]、[Applause] 等括號標記。沒有命中不代表沒有 ASR 幻覺；其他無意義辨識結果仍待判讀。</p><p class="cleaning-category-count">純刪除候選：<strong>0 字詞</strong> · 占原文 0.000%。</p><p class="cleaning-note">未命中這項保守規則，因此沒有可列出的候選案例。</p></section><section class="cleaning-category"><h4>其餘刪除與改寫</h4><p>無法用前述保守規則歸因的純刪除保留在此，不強制判成雜訊。改寫片段另外計量，需檢查是否改變原意。</p><p class="cleaning-category-count">純刪除候選：<strong>4,282 字詞</strong> · 占原文 0.886%。</p><details class="cleaning-example"><summary>程式規則候選（待判讀） · Volvo  2016 Volvo XC90 Reveal (128kbit AAC) side</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">and reposition occupants in their seat, helping to mitigate injury. Two, auto brake at intersections. It alerts and automatically applies the brakes if you inadvertently turn into an oncoming vehicle. The body construction is a new technology. It&#x27;s a new technology. It&#x27;s a new technology. The body construction is sophisticated. The safety cell is made up of ultra-high strength steel alloy, 33% boron steel, one of the strongest steels available. That means maximum protection in all types of accidents. Feel safer and less stressed. Harness the option of cross-traffic alert, a series of radars that detect vehicles from 30 meters away. Now you can reverse out of tight spaces with confidence. The all-new XC90. A new safety, a new beginning. Think the all-new XC90. Know the pinnacle of Swedish automotive design and innovation. Notice the striking LED headlights inspired by the hammer of Scandinavian god, Thor. They offer both unsurpassed design and functionality. Attention is in the detail. Interior color combinations. The interior is made of leather upholsteries and decor of carbon fiber, walnut, birch, metal, and aluminum. Remember 1959, the date of Volvo&#x27;s invention of the three-point seat belt. Never forget Nils Bolin who gifted this invention to the automotive industry. Today, every vehicle in the world has a touch of Swedish safety in it. And tucked into the side, a small Swedish flag, an understated symbol of Sweden&#x27;s pride in craftsmanship. The all-new XC90. A new design, a new beginning. The all-new XC90 doesn&#x27;t just think about the driver. It also considers its six additional passengers. Breathe easy with the interior clean zone air quality system. It measures the quality of air coming into the passenger compartments. Its charcoal multi-filter means cleaner, fresher, filtered air inside the car. The all-new XC90. A new design, a new beginning. The all-new XC90. A new design, a new beginning. Gain control of the four-zone electronic climate control. Give passengers in the second and third rows the ability to change their own environment, all without distracting the driver. Convenience can be found in the power-operated tailgate. With hands full it&#x27;s no fuss. Just one press to open, load, unload, and another to shut. And with keyless entry, one swipe of your foot under the rear bumper will open and close the tailgate. Its seven-seat design has been further refined. The seven-seat design is a new addition to the XC90. The all-new XC90 is a new design. It&#x27;s a new design. It&#x27;s a new design. It&#x27;s a new design. It&#x27;s a new design. It&#x27;s a new design. It&#x27;s a new design. It&#x27;s a new design. The second row has three individually adjustable seats, for added legroom in the third row. It also includes an in-built child booster cushion. Turn it up, and it&#x27;ll be all-new. And the XC90 XC90 has a new design. It&#x27;s a new design. The five-seat it up with the option of premium sound by bowers and wilkins create an astonishing soundscape with 1400 watts to 19 speakers throughout the car the all-new xc90 a new comfort a new beginning my name is andrew vogel i&#x27;m here at the museum the claremont collections i&#x27;m the vice president of sales and marketing it&#x27;s a it&#x27;s a lovely expression of one man&#x27;s passion for the automobile this museum uh as a small child always enjoyed the automobile and enjoyed it for the uh the the sounds the shapes the smells of it all as i got older i realized it&#x27;s all really more moving sculpture i like the two tone and the matte finish on the wood well so even even this if i turn it here in theory i could go right into this space right i had to remember to look outside it&#x27;s so cool it&#x27;s one of those cars that will go anywhere do anything that that we&#x27;ve come to appreciate and at some level expect in an automobile now all of that wrapped in a volvo safety package right going now so they</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>程式規則候選（待判讀） · Maserati  GranTurismo; An Italian Dream – Chap 1 (1080p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of a Grand Tour of</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details><details class="cleaning-example"><summary>程式規則候選（待判讀） · Ford  All New Focus reveal   Live Stream (1080p 25fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">I decided to go to Mongolia five times a week. I had the desire to do something that would not be my passion, with the Yutari, or with another, but in regards to what I want, and at a time when I feel the necessity to grow. Let&#x27;s see if we can find a way to focus on the future.
One of the most important things is that we don&#x27;t have to go to the river. At the end of the day, the only thing I can say is that it&#x27;s going to be in the direction of the sea, and it&#x27;s going to be the sea. We&#x27;ve seen so many things in the past, magic. At the end of the day, we don&#x27;t have to go to the sea because of the events, the libraries, the bamboo, we just go to the sea.</p></div>
<div><strong>清理後</strong><p lang="en">（此片段已刪除）</p></div></div></details></section><section class="cleaning-category"><h4>標點與格式修正</h4><p>原 CSV 記錄標點增加或修正共 <strong>30,543 次</strong>，為字元對齊的啟發式結果；不能解讀成修正句數或人工正確率。空白及大小寫差異不計入本頁字詞刪除率。</p>
<details class="cleaning-example"><summary>相符字詞與標點對照 · Acura  2020 Acura ILX; Exterior &amp; Interior Design Walkaround (1080p 24fps H264 128kbit AAC)</summary>
<div class="cleaning-example-pair"><div><strong>清理前</strong><p lang="en">Hey, I&#x27;m Bradley Hasenmaier, and I am thrilled to share a few</p></div>
<div><strong>清理後</strong><p lang="en">Hey, I&#x27;m Bradley Hasenmaier, and I am thrilled to share a few</p></div></div></details></section>
<section class="cleaning-category"><h4>有意義內容的保留</h4><p>依 Prompt，文法不完整、口語與片段式英文仍應保留。原文相符保留 476,380 字詞（98.572%）僅是文字對齊結果；是否保留得當、是否誤刪，仍待人工抽查。</p></section></section>

<section class="cleaning-section"><h3>與其他處理階段分開統計</h3>
<table><thead><tr><th scope="col">階段</th><th scope="col">本輪資料與數量</th><th scope="col">統計範圍</th></tr></thead><tbody><tr><td>影片篩選</td><td>454 份原始逐字稿 → 434 份納入文本</td><td>前期排除 20 份，不計入這裡的 LLM 刪除率</td></tr><tr><td>LLM 清理</td><td>434 份成功處理，完整前後文字均有保存</td><td>本頁保留、刪除與改寫統計</td></tr><tr><td>廠商／型號處理</td><td>詞表匹配 9,685 次</td><td>LLM 之後的規則處理；del 刪除、repl 替換，不計入 LLM 刪除率</td></tr><tr><td>嚴格分段</td><td><a href="{{ '/statistics.html#segmentation-note' | relative_url }}">查看寬鬆／嚴格分段註解</a></td><td>後續依長度與合段規則篩除，另行統計</td></tr></tbody></table></section>
<section class="cleaning-section"><h3>統計下載與來源</h3><div class="dataset-detail-actions">
<a class="dataset-button" download href="{{ '/assets/reports/cleaning/a02-document-audit.csv' | relative_url }}">逐份統計 CSV</a>
<a class="dataset-button" download href="{{ '/assets/reports/cleaning/a02-diff-spans.csv' | relative_url }}">差異片段與候選分類 CSV</a>
<a class="dataset-button" download href="{{ '/assets/reports/cleaning/a02-audit.json' | relative_url }}">統計與計算口徑 JSON</a></div>
<p class="dataset-source">來源：Result/06.03_A02/ 的 openrouter_cache.jsonl、pre_stats.csv、pre-test.py 與 pre-LLM-result.md（檔名前綴 R06.03_A02）。下載 JSON 保留各來源 SHA-256 與統計方法，CSV 保留差異片段供核對。</p></section>
</section>
<!-- END LLM_CLEANING_AUDIT -->

<noscript><p class="table-note">影片清單、文本預覽與分頁切換需要啟用 JavaScript。資料集清單與資料清理紀錄仍可閱讀。</p></noscript>
<script defer src="{{ '/assets/js/datasets.js?v=20261129-cleaning' | relative_url }}"></script>
<script defer src="{{ '/assets/js/dataset-compare.js?v=20261113-tabs' | relative_url }}"></script>
