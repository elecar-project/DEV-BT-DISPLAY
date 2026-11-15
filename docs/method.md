---
title: 附錄
description: 依作者紀錄與 GitHub 歷程整理資料處理、ASR、主題模型及展示頁的主要迭代與成果。
---

# 附錄

依日期整理資料處理、ASR、文本與主題模型，以及展示頁的主要進展。

<section class="history-section" aria-labelledby="display-history">
<h2 id="display-history">展示頁迭代</h2>
<div class="table-scroll"><table class="history-table" aria-labelledby="display-history"><colgroup><col class="history-date-col"><col class="history-work-col"><col class="history-result-col"><col class="history-source-col"></colgroup><thead><tr><th scope="col">日期</th><th scope="col">工作內容</th><th scope="col">成果</th><th scope="col">來源／結果</th></tr></thead><tbody><tr><th scope="row"><time datetime="2026-11-13">2026-11-13</time></th><td>核對研究資料標籤，調整展示頁的可讀性與響應式版面。</td><td data-outcome-source="curated_summary">校正資料口徑與頁面說明，改善手機導覽、表格可視性及橫向捲動提示，並更新資源版本。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/1ead895820626e3c27c058c53a601e426a08bfc6" title="Correct research data labels and improve responsive display">資料與版面</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/e748f3b1ac3aa13c7dda28d52fdd58949f9b1687" title="Show horizontal table scrolling hints and refresh asset versions">表格提示</a></td></tr><tr><th scope="row"><time datetime="2026-06-23">2026-06-23</time></th><td>加入 T03 樣本篩選驗證，補上 LLM 使用流程說明。</td><td data-outcome-source="curated_summary">完成時長／廠商篩選的結果入口，並記錄 OpenRouter 在文本清理與主題命名中的用途。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/d88448ff4833b2562e679572266627a210e1b833" title="Publish T03 validation results">T03 結果</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/e81bd933ee05c7ced19ca3f5c5a1820770a52c27" title="Document OpenRouter LLM workflows">LLM 流程</a></td></tr><tr><th scope="row"><time datetime="2026-06-21">2026-06-21</time></th><td>整理停用詞版本與 M01／M02／M03、T01／T02 的展示內容。</td><td data-outcome-source="curated_summary">新增模型策略、LLM 命名、品牌處理與年份切分結果頁，修正流程節點與頁面連結。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/c8859dad7a7c041ac251ef2d0df081bd26ce29d4" title="Publish A05 stopword version history">停用詞歷程</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/1573d571db41b7df2f85addbd61c0c863f50dc1f" title="Publish M02 LLM validation results">M02 結果</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/e9f2867ee7a6929e1bde0648ff5e4394fd56c615" title="Publish T02 year boundary validation results">T02 結果</a></td></tr><tr><th scope="row"><time datetime="2026-06-20">2026-06-20</time></th><td>擴充 A03 分群門檻與 A04 UMAP 的結果展示。</td><td data-outcome-source="curated_summary">加入比較總覽、設定與圖表，並標示尚未準備的流程節點。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/c66077fd764b16712e3b1a992edcb4a38244d4ea" title="Add A03 min cluster sensitivity results">A03 結果</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/1bc3cec9b584d76391fd0889afc18af571d64f43" title="Add A04 UMAP search results">A04 結果</a></td></tr><tr><th scope="row"><time datetime="2026-06-19">2026-06-19</time></th><td>加入實驗流程圖與結果節點。</td><td data-outcome-source="curated_summary">以流程圖連結實驗結果，並修正結果頁的參數表格。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/9ec75c7270104508d50a2175ce1eeeee60cd79e2" title="Add experiment map for results">實驗流程圖</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/3623d82a0c3c78128da4e5466fc6168a899ff748" title="Fix result settings tables">參數表格</a></td></tr><tr><th scope="row"><time datetime="2026-06-18">2026-06-18</time></th><td>建立繁體中文研究展示站，整理研究資料與結果入口。</td><td data-outcome-source="curated_summary">加入 GitHub Pages／Jekyll 頁面、結果詳頁與資料集比較器，提供逐詞差異及研究流程圖。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/1931268843736f9d29e562db2f76b593f05ee567" title="Add GitHub Pages research display skeleton">展示站</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/b6ffd08fe7d3a53a80cda40edd95148c23c5a6eb" title="Add static dataset comparison browser">資料比較</a><a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commit/98c8f82f087180be78039c0ac26e30aa5b25104c" title="Add word-level dataset diff view">逐詞差異</a></td></tr></tbody></table></div>
</section>

<section class="history-section" aria-labelledby="research-history">
<h2 id="research-history">文本與主題模型迭代</h2>
<div class="table-scroll"><table class="history-table" aria-labelledby="research-history"><colgroup><col class="history-date-col"><col class="history-work-col"><col class="history-result-col"><col class="history-source-col"></colgroup><thead><tr><th scope="col">日期</th><th scope="col">工作內容</th><th scope="col">成果</th><th scope="col">來源／結果</th></tr></thead><tbody><tr><th scope="row"><time datetime="2026-11-03">2026-11-03</time></th><td>彙整 1031_DATA 的文本與 BEV 研究資料。</td><td data-outcome-source="curated_summary">收錄 BEV 子集、三種前處理研究輸出、模型比較、驗證紀錄及 BEV_results.html 互動報告。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT/commit/d3569fa67f7e5a3905120e596c00732201d824fd" title="1031-找全部文本、做BEV">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-07-09">2026-07-09</time></th><td>將樣本篩選驗證與補充實驗結果歸檔。</td><td data-outcome-source="curated_summary">收錄 T03 時長篩選 103 份、廠商篩選 237 份的驗證結果，以及 A03、M03 的補充輸出。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT/commit/add5e371309f03db02962737a6f61d2097247ecd" title="備份ALL">GitHub</a><a href="{{ '/results/t03-overview.html' | relative_url }}" title="T03 結果">T03 結果</a></td></tr><tr><th scope="row"><time datetime="2026-06-09">2026-06-09</time><span class="history-date-end">至 <time datetime="2026-06-22">2026-06-22</time></span></th><td>持續進行參數、年份切分與主模型／驗證實驗。</td><td data-outcome-source="curated_summary">保存 M02、M03、T02 與年份資料集的輸出，以及分群門檻和 UMAP 掃描資料；GitHub 於 06/17 收錄此階段成果。</td><td class="history-references"><a href="https://evcar.notion.site/7eb943b94ff9837ab68481975243a4b5" title="測試各種參數">作者紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/2c4556b45a8782bc7613eac49ca3cf560c63809a" title="跑到 T02-5re">GitHub</a><a href="{{ '/results/t02-overview.html' | relative_url }}" title="T02 結果">T02 結果</a></td></tr><tr><th scope="row"><time datetime="2026-06-18">2026-06-18</time></th><td>整理 B／C 系列資料處理與 BERTopic 工具。</td><td data-outcome-source="curated_summary">提供 LLM 清理、資料集比較、篩選與切句工具；保存 orig／del／repl 的原文、單句與段落資料，以及 BERTopic 基本運行、肘狀圖與批次腳本工具。</td><td class="history-references"><a href="https://evcar.notion.site/8a0943b94ff983e8828081f569410dcb" title="#B、#C 打包">打包紀錄</a><a href="https://evcar.notion.site/2b4943b94ff98225b02b818a17d60e60" title="0.4.4 Tokenizer">資料切分</a><a href="{{ '/tools.html' | relative_url }}" title="工具&amp;參數">工具&amp;參數</a></td></tr><tr><th scope="row"><time datetime="2026-06-03">2026-06-03</time><span class="history-date-end">至 <time datetime="2026-06-05">2026-06-05</time></span></th><td>累積分群門檻、UMAP 與停用詞的調整紀錄，整理主題模型流程。</td><td data-outcome-source="curated_summary">保存 A03／A04 參數比較、A05 停用詞修訂及 A06 試跑封存；啟動 M01-8，並補齊資料蒐集與 BERTopic 流程圖。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT/commit/be8d990e45b5057678bef58afd142d29e062e159" title="跑加入 min 圖片等資料">分群掃描</a><a href="https://github.com/elecar-project/DEV-BT/commit/2df516b6d0b77de8fa061315a7ceee53e47d85f0" title="Add A04 results and A03 charts">A03／A04 輸出</a><a href="https://github.com/elecar-project/DEV-BT/commit/10dbdc73b147231de8819dbf9720a03342786b05" title="A06-8.3試跑結束並加入A05-8-REV停用詞設定(完)、A05-8.4(all)&amp;(human)停用詞設定(完)、Main01_M01-8跑">停用詞與 M01</a><a href="https://evcar.notion.site/4c7943b94ff983a9b0be01f6434aa0d4" title="BERTopic 流程圖、參數">流程紀錄</a></td></tr><tr><th scope="row"><time datetime="2026-06-03">2026-06-03</time></th><td>建立原文與清理／替換資料集的左右比較，整理主題過碎的可能改善方向。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="a1b943b9-4ff9-8228-9ec9-814c43716616"><strong class="history-outcome-title">左右比對</strong><div class="history-outcome-text">1. 輸入 dataset 格式
2. 可視化左右比較
3. (未來即用) 本機 bat 產 exe</div></div><div class="history-outcome-note" data-notion-record="efb943b9-4ff9-832f-a660-01b2d820b34a"><strong class="history-outcome-title">LMArena 問解方</strong><div class="history-outcome-text">[ 給出的解方 ] ✅參考；❌不參考
✅以 3-5 句合併 (或 100-150 字)
✅調 UMAP（不壓太多語意維度）
✅c-TF-IDF reduction 減少主題數量
❌改用不同 clustering 方法</div></div></td><td class="history-references"><a href="https://evcar.notion.site/a1b943b94ff982289ec9814c43716616" title="左右比對">文本比對</a><a href="https://evcar.notion.site/efb943b94ff9832fa66001b2d820b34a" title="LMArena 問解方">候選方向</a></td></tr><tr><th scope="row"><time datetime="2026-06-02">2026-06-02</time></th><td>整理廠商／車款字典、資料集格式及影片敘述統計，建立 LLM 品牌處理對照。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="22b943b9-4ff9-8315-8f40-012dfde7814b"><div class="history-outcome-text">影片的總數量/總時長/總大小：
1. 以廠商為單位表格
2. 以型號為單位比格
3. 年分（上傳）為單位表格
4. 型號 v.s. 年分（上傳）矩陣
5. 年分（首現）為單位表格
6. 型號 v.s. 年分（首現）矩陣</div></div></td><td class="history-references"><a href="https://evcar.notion.site/22b943b94ff983158f40012dfde7814b" title="影片敘述統計">影片統計</a><a href="https://github.com/elecar-project/DEV-BT/commit/87a0620848a2f5ef8b8f6bbfb65e318689dec4ac" title="feat: implement LLM pre-processing and brand/model sanitization">LLM 處理</a><a href="https://github.com/elecar-project/DEV-BT/commit/5c2ef6ad09aa7e81f92e5bf20cb742e0905b5a7a" title="整理廠商與型號資料">廠商車款字典</a></td></tr><tr><th scope="row"><time datetime="2026-05-26">2026-05-26</time><span class="history-date-end">至 <time datetime="2026-05-29">2026-05-29</time></span></th><td>針對 434 份主要分析資料試跑前處理與 BERTopic，加入品牌／車款處理對照及 OpenRouter 命名。</td><td data-outcome-source="curated_summary">產生有／無品牌刪除的試跑報告、代表語句與 min_cluster_size 掃描紀錄，並保存 API 測試報告。</td><td class="history-references"><a href="https://github.com/elecar-project/DEV-BT/commit/a2e4069f528b4d0d24921be27a79ff0ddd3af972" title="Generate test run report for Pre-process dataset">初次試跑</a><a href="https://github.com/elecar-project/DEV-BT/commit/67c54a2af1fd7f3c29acf792b0d0e2ec4c2cdd41" title="feat: support OpenRouter for BERTopic topic labeling">命名串接</a><a href="https://github.com/elecar-project/DEV-BT/commit/a79cf9f7c21c0c9e40659e9dbc13fa63e6673f2d" title="Implement BERTopic test run for 05.29 with brand removal comparison">對照試跑</a></td></tr></tbody></table></div>
</section>

<section class="history-section" aria-labelledby="audio-history">
<h2 id="audio-history">資料與 ASR 工具迭代</h2>
<div class="table-scroll"><table class="history-table" aria-labelledby="audio-history"><colgroup><col class="history-date-col"><col class="history-work-col"><col class="history-result-col"><col class="history-source-col"></colgroup><thead><tr><th scope="col">日期</th><th scope="col">工作內容</th><th scope="col">成果</th><th scope="col">來源／結果</th></tr></thead><tbody><tr><th scope="row"><time datetime="2026-05-25">2026-05-25</time></th><td>拆開前處理與 BERTopic 應用程式。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="bc6943b9-4ff9-8244-a64a-01910dacf367"><div class="history-outcome-text">將原本前處理、BERTopic 合在一起的 APP 分開</div></div></td><td class="history-references"><a href="https://evcar.notion.site/bc6943b94ff98244a64a01910dacf367" title="分開APP">作者紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/261ad5a1daa6849de99468c0b1a519c5359831a9" title="前處理與BERTopic分開、加入 txt 檔案">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-05-24">2026-05-24</time></th><td>開發批次 TXT 清除工具，整理不適用的研究樣本。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="c09943b9-4ff9-83f3-bbcc-0176e873102a"><strong class="history-outcome-title">0.3.6_刪TXT檔</strong><div class="history-outcome-text">#A7_批次自動刪除TXT
1. 輸入後檔名自動比對批次刪除 TXT
2. 有直接刪除與防呆模式
3. (未來即用) Github Action 產 exe</div></div><div class="history-outcome-note" data-notion-record="429943b9-4ff9-8205-87df-81e63cdc0483"><strong class="history-outcome-title">刪TXT檔</strong><div class="history-outcome-text">刪除其中 22 個（除掉重合的 20）</div></div></td><td class="history-references"><a href="https://evcar.notion.site/c09943b94ff983f3bbcc0176e873102a" title="0.3.6_刪TXT檔">工具紀錄</a><a href="https://evcar.notion.site/429943b94ff9820587df81e63cdc0483" title="刪TXT檔">樣本整理</a><a href="https://github.com/elecar-project/DEV-BT/commit/9f77bab8de944e1a111fa2dcdfad0e2c1e539e2d" title="新增 TXT-delete、補上前版本系列">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-05-23">2026-05-23</time></th><td>確認實際使用的 ASR 模型，補做 large-v3 與 medium.en 的比較。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="18d943b9-4ff9-8287-be8c-8106f7417d3d"><strong class="history-outcome-title">ASR缺轉4-PC</strong><div class="history-outcome-text">實際跑 large-v3</div></div><div class="history-outcome-note" data-notion-record="869943b9-4ff9-8392-9120-81c36bae01cd"><strong class="history-outcome-title">TXTcp2-PC</strong><div class="history-outcome-text">使用的程式同 [參照] 
1. 新版有好一點，但不多
2. 有 20 較好、418 打平（16較差）</div></div></td><td class="history-references"><a href="https://evcar.notion.site/18d943b94ff98287be8c8106f7417d3d" title="ASR缺轉4-PC">模型確認</a><a href="https://evcar.notion.site/869943b94ff98392912081c36bae01cd" title="TXTcp2-PC">比較紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/53aaafed6337444697a122a1f9304e1b567b762f" title="確定系統 Ver.1 #A 音檔ASR 流程版本">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-05-22">2026-05-22</time></th><td>逐筆複核較差、空白與缺檔樣本。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="391943b9-4ff9-8225-ad30-817d2b25d10b"><div class="history-outcome-text">較差 18 中
  • 🟢 1 與之前空白同
  • 🟡 1 與之前的錯誤同
  • 🟢 1 缺檔 (volvo 2016)</div><details class="history-outcome-more"><summary>展開其餘解決內容</summary><div class="history-outcome-text">  • 🟢 11 檔案沒有問題
  • 🟡 4 檔案歸為空白 (僅幾句)
     ◦ ⁉️ 其中 1 影片與空白重合
空白 14 中
  • 🟢 13 與之前同
  • 🟡 1 是新抓的
  • ❗ 3 之前空白此沒抓(要刪)
—————————————
[ 總結 ]：17(+5) 影片無人聲
✅ 15(+4) 同款影片還有兩個以上 
⚠️ 2 同款影片剩一個
❌ 1(+1) 無同款其他影片</div></details></div></td><td class="history-references"><a href="https://evcar.notion.site/391943b94ff98225ad30817d2b25d10b" title="比較新 ASR-TXTcp 抓表格">作者紀錄</a></td></tr><tr><th scope="row"><time datetime="2026-05-21">2026-05-21</time></th><td>以非英文、異常符號及幻覺重複等指標比較新舊 ASR 輸出。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="158943b9-4ff9-8252-b85d-815a1918a786"><div class="history-outcome-text">#A5-1_比較舊&amp;新 ASR 效果
1. 錯詞＆非英文＆幻覺復句 比較
2. 新版非英文、幻覺重複有明顯下降
3. 有 298 較好、138 打平（18較差）
4. (未來即用) Github Action 產 exe</div></div></td><td class="history-references"><a href="https://evcar.notion.site/158943b94ff98252b85d815a1918a786" title="0.3.5.1_TXTcp-PC">作者紀錄</a></td></tr><tr><th scope="row"><time datetime="2026-05-20">2026-05-20</time></th><td>在可使用 GPU 的環境調整 Whisper／VAD 參數，以 medium.en 重跑。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="c49943b9-4ff9-83eb-8399-01e4a0af02bc"><div class="history-outcome-text">#A3_確認效果更好的 ASR 流程
1. 確認 DevContainer 可連接 GPU
2. 出錯的四個都成功出逐字稿
3. 重新全跑新的 py（medium.en）</div><details class="history-outcome-more"><summary>展開其餘解決內容</summary><div class="history-outcome-text">—————————————
【 參數設定 】
  • ASR_BATCH_SIZE 16：GPU 加速
  • language “en&quot;：抓取英文
  • medium.en：英文專用模型
  • beam_size 5：解碼搜尋寬度
      ◦ 產生文字時從 5 結果去擇優
  • best_of 5：嘗試多輸出擇優
  • temperature (0.0, 0.2, 0.4)
      ◦ 先 0.0，不理想再到較高
  • condition_on_previous_textFalse
      ◦ 上下文依賴 
      ◦ 關可避免一直重復前段的錯誤
—————————————
  • vad_filter True：語音活動偵測
  • vad_parameters  { } 設定如下
      ◦ threshold 0.35 判斷是否人聲
          [參照] 🔽易抓人聲，但也易吃噪音
      ◦ min_speech_duration_ms 250
          [參照] 至少多長算人聲(毫秒)
          [參照] 🔺會漏短句，🔽會吃雜音
      ◦ max_speech_duration_s 30
          [參照] 單一語音片段最長切到 (秒)
          [參照] 🔺會轉錄不穩 / 記憶體壓力
      ◦ min_silence_duration_ms 500
          [參照] 靜音多久切成下一段(毫秒)
          [參照] 🔺單一段落長，🔽切分碎
      ◦ speech_pad_ms 250
          [參照] 人聲前後多留音，避免切頭尾
          [參照] 人聲太弱可以🔺
—————————————
  • compression_ratio_threshold
      ◦ 2.2：擋重複&amp;異文，🔽越嚴
  • log_prob_threshold -1.0
      ◦ 模型信心分數的門檻，🔺越嚴
      ◦ 語句預測與可疑程度(抓幻覺)
      ◦ 和 temperature 的(.0,.2,.4)連動
  • no_speech_threshold 0.6
      ◦ 判斷無語音門檻
      ◦ 漏人聲可🔽，有幻覺可🔺
—————————————
【 清理轉錄結果的邏輯設定 】
  • 清掉多餘空白
  • 跳過空白段落
  • 刪掉連續重複句
      ◦ 上下段完全相同則跳過不寫入</div></details></div></td><td class="history-references"><a href="https://evcar.notion.site/c49943b94ff983eb839901e4a0af02bc" title="0.3.5_ASR缺轉3-PC">作者紀錄</a></td></tr><tr><th scope="row"><time datetime="2026-05-17">2026-05-17</time><span class="history-date-end">至 <time datetime="2026-05-19">2026-05-19</time></span></th><td>建立異常文本篩查，搭配原影片、音檔與 DB 人工複核。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="131943b9-4ff9-833d-8874-817a24a34d3f"><strong class="history-outcome-title">0.3.4.4_抓髒文本</strong><div class="history-outcome-text">#A5_快速抓可能的髒文本
1. 用 文字量/秒、轉換倍率  抓髒文本
2. (未來即用) Github Action 產 exe</div></div><div class="history-outcome-note" data-notion-record="751943b9-4ff9-82a0-bb81-01aed0100e00"><strong class="history-outcome-title">抓髒文本</strong><div class="history-outcome-text">1. 人工比對文字檔/音檔/原影片檔
2. 配合 DB，確認 needvd_id 相同片
—————————————
[ 總結 ]：17 影片無人聲
✅ 15 同款影片還有兩個以上 
⚠️ 2 同款影片剩一個
❌ 1 無同款其他影片</div></div><div class="history-outcome-note" data-notion-record="e3f943b9-4ff9-8234-8c42-01ad00e95cf9"><strong class="history-outcome-title">0.3.4.5_找 DB</strong><div class="history-outcome-text">#A6_快速搜尋 DB 找 id 同影片數 
1. 設定成輸入標題可以直接找
2. 採半精準搜索，沒有一定要名全同
3. 輸出表格（含其他 id 相同影片）
4. (未來即用) Github Action 產 exe</div></div></td><td class="history-references"><a href="https://evcar.notion.site/131943b94ff9833d8874817a24a34d3f" title="0.3.4.4_抓髒文本">異常篩查</a><a href="https://evcar.notion.site/751943b94ff982a0bb8101aed0100e00" title="抓髒文本">人工複核</a><a href="https://evcar.notion.site/e3f943b94ff982348c4201ad00e95cf9" title="0.3.4.5_找 DB">DB 查詢</a></td></tr><tr><th scope="row"><time datetime="2026-05-16">2026-05-16</time></th><td>實際整理轉錄輸出與比較表格。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="228943b9-4ff9-8237-b4a4-813ad2e09186"><div class="history-outcome-text">實做輸出拆分 &amp; 比較表格</div></div></td><td class="history-references"><a href="https://evcar.notion.site/228943b94ff98237b4a4813ad2e09186" title="表格轉換">作者紀錄</a></td></tr><tr><th scope="row"><time datetime="2026-05-13">2026-05-13</time></th><td>執行全量 ASR，並開發輸出拆分及檔案統計功能。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="9c5943b9-4ff9-82f6-85ec-813a7331304b"><strong class="history-outcome-title">0.3.4.2_ALL-ASR</strong><div class="history-outcome-text">大概跑了 15  小時（6~21）</div></div><div class="history-outcome-note" data-notion-record="504943b9-4ff9-82a5-90c2-01bcd5080d4f"><strong class="history-outcome-title">0.3.4.3_輸出拆分、表格轉換</strong><div class="history-outcome-text">#A3_V2A輸出拆分、製比較表格
1. 將程式輸出分 txt、src、json檔案夾
2. 製作表格（檔案大小 &amp; 轉換時間）
3. (未來即用) Github Action 產 exe</div></div></td><td class="history-references"><a href="https://evcar.notion.site/9c5943b94ff982f685ec813a7331304b" title="0.3.4.2_ALL-ASR">全量轉錄</a><a href="https://evcar.notion.site/504943b94ff982a590c201bcd5080d4f" title="0.3.4.3_輸出拆分、表格轉換">輸出整理</a></td></tr><tr><th scope="row"><time datetime="2026-05-12">2026-05-12</time></th><td>重新轉錄六篇問題文本，並比較輸出內容。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="271943b9-4ff9-82d8-926e-81bf89af3816"><strong class="history-outcome-title">重6ASR</strong><div class="history-outcome-text">實做六個髒文本的 ASR</div></div><div class="history-outcome-note" data-notion-record="977943b9-4ff9-82d9-a62c-01d53c1642f2"><strong class="history-outcome-title">重6TXTcp</strong><div class="history-outcome-text">1. 目前六個皆已可正常輸出
2. 感覺 -v3 效果比 large 好</div></div></td><td class="history-references"><a href="https://evcar.notion.site/271943b94ff982d8926e81bf89af3816" title="重6ASR">重跑紀錄</a><a href="https://evcar.notion.site/977943b94ff982d9a62c01d53c1642f2" title="重6TXTcp">比對紀錄</a></td></tr><tr><th scope="row"><time datetime="2026-05-03">2026-05-03</time></th><td>進行整批 RMS／反相檢查，並測試 ASR 工具。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="c85943b9-4ff9-83c6-93d9-01eccb15321f"><div class="history-outcome-text">#A2_RMS（批次）
1. 意料之外只檢出 2 反相音檔
2. 需重新試驗 RMS、ASR</div></div></td><td class="history-references"><a href="https://evcar.notion.site/c85943b94ff983c693d901eccb15321f" title="ALL-RMS">作者紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/c42e457a345c811eee3da5ccbbebab56cc3f2bb4" title="ASR_v2 Action">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-05-02">2026-05-02</time></th><td>將 V2A 與 RMS 改為可讀取廠商子資料夾的批次流程。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="df2943b9-4ff9-83c0-86cd-0198a1856b0a"><div class="history-outcome-text">ver.5 流程重跑定案
#A1_V2A（批次）
改成丟資料夾路徑自動讀取裡面的子資料夾，並在輸出路徑創建與輸出相同名稱資料夾並放置輸出的資料</div></div></td><td class="history-references"><a href="https://evcar.notion.site/df2943b94ff983c086cd0198a1856b0a" title="0.3.4_批次 V2A">作者紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/5247f5f0c7cee4c26ef2706707aade74b1d8ace2" title="V2A_v3 Action">GitHub</a><a href="https://github.com/elecar-project/DEV-BT/commit/9351c28da39f199ee84dcf6c7aa0261c03c18753" title="RMS_v2">RMS 提交</a></td></tr><tr><th scope="row"><time datetime="2026-04-30">2026-04-30</time></th><td>修正 V2A 執行時反覆報錯的問題。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="93d943b9-4ff9-8307-802b-81ad1d53c413"><div class="history-outcome-text">已修正問題（雖然我不知道是怎麼變好的……？）</div></div></td><td class="history-references"><a href="https://evcar.notion.site/93d943b94ff98307802b81ad1d53c413" title="修正 V2A">作者紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/37ebc137b3dc65d94d6b6710c3d7d8220773b57f" title="NEW A2V Action">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-04-29">2026-04-29</time></th><td>建立影片轉音檔工具，處理原先音檔取得與轉換不穩定的情況。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="c1c943b9-4ff9-8200-81f7-810104649efc"><div class="history-outcome-text">1. 改利用程式先影片轉音檔
2. streamlit 實測需電腦有 ffmpeg
3. (未來即用) Github Action 產 exe</div></div></td><td class="history-references"><a href="https://evcar.notion.site/c1c943b94ff9820081f7810104649efc" title="0.3.3.6_影轉音">作者紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/e7b515acbd56b1f83cb3bcae87ddfe4afee07076" title="V2A Action">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-04-28">2026-04-28</time></th><td>檢查左右聲道、RMS 與 ASR 輸入，製作聲道預覽及文本左右比對工具。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="3d2943b9-4ff9-82d5-b864-017d263c8f60"><strong class="history-outcome-title">0.3.3.3_檢測音檔</strong><div class="history-outcome-text">1. 左右聲道幾乎完全反相
2. ASR 轉 mono 時聲音被抵消
3. 利用 ipynb 預轉換、觀測</div></div><div class="history-outcome-note" data-notion-record="f19943b9-4ff9-83f5-9920-0150de437f7a"><strong class="history-outcome-title">0.3.3.4_批次 RMS</strong><div class="history-outcome-text">1. 修改版會自動建議需要聽的檔
2. 其他沒有反相的不動
3. 從 ipynb 轉 streamlit
4. (校PC用) 推上 HF
5. (上傳耗時) Github Action 產 exe</div></div></td><td class="history-references"><a href="https://evcar.notion.site/3d2943b94ff982d5b864017d263c8f60" title="0.3.3.3_檢測音檔">反相排查</a><a href="https://evcar.notion.site/f19943b94ff983f599200150de437f7a" title="0.3.3.4_批次 RMS">RMS 工具</a><a href="https://github.com/elecar-project/DEV-BT/commit/c59591880a0863cf851c68f62d523ada3c7728c4" title="TXT-Compare 給 Github Action">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-04-27">2026-04-27</time></th><td>比較兩版清理提示詞與 12 種模型，並挑出問題較多的逐字稿追查來源。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="d58943b9-4ff9-82f4-9acb-817b4e52e755"><strong class="history-outcome-title">測試各 1.0 LLM</strong><div class="history-outcome-text">1. 設定 2 個 prompt 版本
2. 12 種價低&amp;性能中等模型
3. 測試相同設定下效能
—————————————
目前看起來 openai/gpt-5.4-mini 在雙版本測試下效果皆佳</div></div><div class="history-outcome-note" data-notion-record="e90943b9-4ff9-8246-bf2a-812cae22f8e0"><strong class="history-outcome-title">0.3.3.1_whisper ASR</strong><div class="history-outcome-text">ver.2 改為檢查whisper本身問題
1. CLI 下載影片--&gt;whisper 檢視問題
2. 現在有新的 ASR 模型
3. 之前下載的影片檔都還在
4. (改) notebook 嘗試各種 ASR</div></div></td><td class="history-references"><a href="https://evcar.notion.site/d58943b94ff982f49acb817b4e52e755" title="測試各 1.0 LLM ">模型比較</a><a href="https://evcar.notion.site/e90943b94ff98246bf2a812cae22f8e0" title="0.3.3.1_whisper ASR">ASR 排查</a></td></tr><tr><th scope="row"><time datetime="2026-04-26">2026-04-26</time></th><td>迭代 Streamlit 前處理介面、LLM 清理、資料集匯入／匯出與逐檔預覽。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="f89943b9-4ff9-824f-831d-0150855fdaef"><strong class="history-outcome-title">0.2</strong><div class="history-outcome-text">1. 新增匯入功能
2. 增加三種dataset匯出
3. BERTopic改為匯入dataset</div></div><div class="history-outcome-note" data-notion-record="796943b9-4ff9-82d5-81d6-818ecf3cca57"><strong class="history-outcome-title">HF Space</strong><div class="history-outcome-text">1. 設定 workflow
2. 取得 HF_TOKEN
3. GH 設定 Secret
3. 上傳至 HuggingFace Space，確定之後可於本機之外運行</div></div></td><td class="history-references"><a href="https://evcar.notion.site/f89943b94ff9824f831d0150855fdaef" title="0.2">資料集紀錄</a><a href="https://evcar.notion.site/796943b94ff982d581d6818ecf3cca57" title="HF Space">同步紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/8b0166863e04c5f62775ed4b461b956bd56cec29" title="Add batch preprocessing workflow">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-04-25">2026-04-25</time></th><td>建立 VS Code／DevContainer 開發環境，開始以程式助理維護研究工具。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="40f943b9-4ff9-836e-8bef-81db4e48acd4"><div class="history-outcome-text">1. VScode
2. DevContainer
3. Codex/Claudecode</div></div></td><td class="history-references"><a href="https://evcar.notion.site/40f943b94ff9836e8bef81db4e48acd4" title="基礎設定">作者紀錄</a><a href="https://github.com/elecar-project/DEV-BT/commit/42d3409148243e81dec73120efeaa14b54de7934" title="Initial commit">GitHub</a></td></tr><tr><th scope="row"><time datetime="2026-04-16">2026-04-16</time></th><td>準備原始研究資料與開發檔案。</td><td data-outcome-source="notion_solution"><div class="history-outcome-note" data-notion-record="166943b9-4ff9-8226-8a52-816b0ac327e5"><div class="history-outcome-text">初始資料準備</div></div></td><td class="history-references"><a href="https://evcar.notion.site/166943b94ff982268a52816b0ac327e5" title="初始資料">作者紀錄</a></td></tr></tbody></table></div>
</section>

<details class="history-provenance"><summary>整理來源與範圍</summary><p>交叉核對作者的公開 Notion 紀錄、DEV-BT 與 DEV-BT-DISPLAY 的 main 分支提交歷程；成果欄優先採用對應 Notion「解決」欄的文字，空白時沿用 GitHub／研究輸出整理。略過額度回充、費用紀錄、空白項目、純合併與重複更名。ASR 比較數字保留作者當時的自動檢查口徑，不視為人工標註的辨識準確率。</p><p><a href="https://evcar.notion.site/e9d943b94ff9827689e5817c49c3e552?v=d2e943b94ff982109ce7880b36a6de5b">作者紀錄</a> · <a href="https://github.com/elecar-project/DEV-BT/commits/main/">DEV-BT 提交歷程</a> · <a href="https://github.com/elecar-project/DEV-BT-DISPLAY/commits/main/">展示頁提交歷程</a></p></details>
