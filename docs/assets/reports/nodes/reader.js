/* Read-only result browser; all content comes from verified static exports. */
(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const reader = $('research-node-reader');
  if (!reader) return;
  const assetsBase = new URL(reader.dataset.resultAssets, location.href);
  const nodeId = new URLSearchParams(location.search).get('node');
  const view = nodeId?.startsWith('bev-') ? 'bev' : 'nodes';
  const mapBack = $('map-back');
  mapBack.hash = view;
  mapBack.textContent = view === 'bev' ? '返回 BEV 節點檢視' : '返回節點檢視';
  let manifest, node, modelPayload, outputIds = [], comparisonRequest = 0, modelRequest = 0, fileRequest = 0;
  const cache = new Map();
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text != null) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const pct = (value) => (Number(value) * 100).toFixed(2) + '%';
  const count = (value) => Number(value).toLocaleString('en-US');
  const names = {fixed: '固定參數', lowest_noise: '最低雜訊', most_topics: '最多主題', best_balance: '最佳平衡',
    'inherited-main': '沿用主模型參數', 'tuned-lowest_noise': '年代調參・最低雜訊',
    'tuned-most_topics': '年代調參・最多主題', 'tuned-best_balance': '年代調參・最佳平衡'};
  const headings = {topic:'主題',Topic:'主題',Count:'段落數',Name:'原關鍵詞摘要',variant:'版本',model:'模型',
    label:'命名',modal_label:'最常見名稱',trials:'命名次數',modal_share:'眾數比例',
    paragraph_uid:'段落 ID',source_index:'原文來源索引',title:'原文標題',representative_text:'代表文本',
    word:'關鍵詞',weight:'權重',period:'期間',cut:'年份切點',paragraphs:'段落數',usable_documents:'模型可用原文',
    n_clusters:'主題數',noise_ratio:'雜訊比例',largest_topic_ratio:'最大主題比例',seed:'隨機種子',
    min_cluster_size:'min_cluster_size',min_samples:'min_samples',decision:'BEV 篩選狀態',
    common_paragraphs:'共同有效段落',strict_paragraphs:'嚴格段落',effective_year:'分析年份',
    adjusted_rand_all_paragraphs:'ARI（全部段落）',paragraph_share_including_noise:'段落占比（含雜訊）',
    video_equal_weight_share:'原文等權重占比', strategy:'候選策略', name:'模型', phase:'階段',
    paragraphs:'段落／段', usable_documents:'模型可用原文／份', initial_topics:'初始主題數', final_topics:'合併後主題數',
    initial_noise:'初始雜訊比例', final_noise:'合併後雜訊比例', largest_topic:'最大主題比例', balance:'balance score',
    n_neighbors:'n_neighbors', n_components:'n_components', min_dist:'min_dist', balance_score:'balance score',
    largest_topic_ratio:'最大主題比例', top3_topic_ratio:'前三主題比例', min_samples:'min_samples',
    cluster_selection_method:'分群方法', cluster_selection_epsilon:'epsilon',
    pairwise_exact_agreement:'成對完全一致率', unique_labels:'不同命名數', modal_label_count:'眾數命名次數',
    source_documents:'原文／份', strict_paragraphs:'嚴格段落／段', word_count:'字詞數',
    selection_label:'候選策略', umap:'UMAP', hdbscan:'HDBSCAN', hdbscan_min_cluster_size:'min_cluster_size',
    hdbscan_min_samples:'min_samples', candidate_name:'主題名稱', unique_normalized_labels:'不同命名數',
    modal_count:'眾數命名次數', all_paragraphs_denominator:'全部段落分母', nonnoise_paragraphs_denominator:'非雜訊段落分母',
    paragraph_share_excluding_noise:'段落占比（不含雜訊）'};
  async function get(url) {
    url = new URL(url, assetsBase).href;
    if (!cache.has(url)) cache.set(url, fetch(url).then((r) => {
      if (!r.ok) throw new Error('結果檔案載入失敗，請重新載入。');
      return r.json();
    }).catch((error) => { cache.delete(url); throw error; }));
    return cache.get(url);
  }
  function selectOptions(target, entries) {
    target.replaceChildren(...entries.map(([id, text]) => {
      const option = el('option', text); option.value = id; return option;
    }));
  }
  function jsonView(value) {
    const root = el('div');
    const simple = Object.entries(value || {}).filter(([,v]) => v == null || typeof v !== 'object');
    if (simple.length) {
      const dl = el('dl', null, 'reader-properties');
      simple.forEach(([key, value]) => {
        const row = el('div'); row.append(el('dt', headings[key] || key), el('dd', String(value ?? '—'))); dl.append(row);
      });
      root.append(dl);
    }
    Object.entries(value || {}).filter(([,v]) => v && typeof v === 'object').forEach(([key, value]) => {
      const d = el('details'); d.append(el('summary', headings[key] || key), el('pre', JSON.stringify(value,null,2))); root.append(d);
    });
    return root;
  }
  function showTopic() {
    const result = $('topic-content'); result.replaceChildren();
    const t = modelPayload.topics.find((t) => String(t.id) === $('topic').value);
    if (!t) { result.append(el('p','沒有符合搜尋的主題。','reader-empty')); return; }
    result.append(el('h3', t.id < 0 ? '雜訊／離群' : t.label || `Topic ${t.id}`),
      el('p',`${count(t.count)} 段 · ${pct(t.count / modelPayload.summary.paragraphs)}`),
      el('p',t.words.join('、')));
    t.representatives.forEach((r) => {
      const b = el('blockquote',r.representative_text);
      b.append(el('p',`${r.title} · source_index ${r.source_index} · ${r.paragraph_uid}`,'reader-source')); result.append(b);
    });
    if (!t.representatives.length) result.append(el('p',t.id < 0 ? '雜訊保留在分母中，不由 LLM 強制命名。' : '此主題沒有保存代表文本。','reader-muted'));
  }
  function filterTopics() {
    const q = $('topic-query').value.trim().toLowerCase();
    selectOptions($('topic'), modelPayload.topics.filter(t =>
      !q || `${t.id} ${t.label || ''} ${t.words.join(' ')}`.toLowerCase().includes(q)).map(t=>
      [String(t.id), `${t.id < 0 ? '雜訊／離群' : t.label || 'Topic '+t.id} · ${count(t.count)} 段`])
      .sort((a,b)=>(Number(a[0])<0?1:0)-(Number(b[0])<0?1:0)||Number(a[0])-Number(b[0])));
    showTopic();
  }
  async function showModel() {
    const request = ++modelRequest;
    try {
      const entry = manifest.models[$('model').value];
      const data = await get(entry.url);
      if (request !== modelRequest) return;
      modelPayload = data;
      const s = data.summary, m = s.final_metrics, initial = s.initial_metrics;
      stats($('metrics'), [['有效原文／份',count(s.usable_documents)],['段落／段',count(s.paragraphs)],
        ['初始主題數',initial.n_clusters],['合併後主題數',m.n_clusters],['雜訊比例',pct(m.noise_ratio)],['最大主題比例',pct(m.largest_topic_ratio)]]);
      $('complete-parameters').replaceChildren(jsonView({...s.config,nr_topics:s.nr_topics}));
      sidebar(entry);
      outputs(data.assets);
      $('topic-query').value = ''; filterTopics();
    } catch(error) { $('status').textContent = error.message; $('retry').hidden = false; }
  }
  function filtered(rows, asset = {}) {
    return rows.filter(r => (!node.variant || asset.name !== 'candidate_labels.csv' || r.variant === node.variant) &&
      (!node.cut || !Object.hasOwn(r,'cut') || r.cut === node.cut) &&
      (!node.period || !Object.hasOwn(r,'period') || r.period === node.period));
  }
  function tableView(data, asset) {
    const root = el('div'), controls = el('div',null,'reader-controls'), label = el('label','搜尋表格'), search = el('input');
    search.type = 'search'; search.placeholder = '輸入文字或數值'; label.append(search); controls.append(label);
    const note = el('p',null,'reader-muted'), wrap = el('div',null,'table-scroll'); wrap.tabIndex = 0; wrap.setAttribute('role','region'); wrap.setAttribute('aria-label',asset.title+'，可左右捲動');
    const table = el('table'), head = el('thead'), hr = el('tr'), body = el('tbody');
    data.columns.forEach(key=>{const th=el('th',headings[key]||key);th.scope='col';hr.append(th);});head.append(hr);table.append(head,body);wrap.append(table);
    const pager = el('div',null,'reader-pager'), prev = el('button','上一頁'), next = el('button','下一頁'), state = el('span');
    prev.type = next.type = 'button'; state.setAttribute('role','status'); pager.append(prev,state,next);
    let page=0;
    function draw() {
      const query = search.value.trim().toLowerCase(), all = filtered(data.rows,asset).filter(r=>!query||Object.values(r).join(' ').toLowerCase().includes(query));
      const totalPages=Math.max(1,Math.ceil(all.length/50));page=Math.min(page,totalPages-1);body.replaceChildren();
      all.slice(page*50,page*50+50).forEach(r=>{const tr=el('tr');data.columns.forEach(key=>{const v=r[key];tr.append(el('td',v == null ? '—' : Object.hasOwn(names,v) ? names[v] : v));});body.append(tr);});
      note.textContent=`顯示 ${count(all.length)} 筆；來源共 ${count(data.total_rows)} 筆。`+(data.preview_rows<data.total_rows?`此處預覽前 ${count(data.preview_rows)} 筆，完整資料請下載來源檔。`:'');
      state.textContent=`第 ${page+1}／${totalPages} 頁`;prev.disabled=page===0;next.disabled=page>=totalPages-1;
    }
    prev.onclick=()=>{page--;draw();};next.onclick=()=>{page++;draw();};search.oninput=()=>{page=0;draw();};
    root.append(controls,note,wrap,pager);draw();return root;
  }
  async function showFile() {
    const request = ++fileRequest, asset=manifest.assets[$('output').value];
    $('file-content').replaceChildren(el('p','載入結果檔案中…'));
    $('download').href=new URL(asset.download, assetsBase).href; $('download').setAttribute('download',asset.name);
    $('file-source').textContent=asset.source; $('file-hash').textContent='SHA-256：'+asset.sha256;
    try {
      const data=await get(asset.url);if(request!==fileRequest)return;
      $('file-content').replaceChildren(data.kind==='table'?tableView(data,asset):data.kind==='json'?jsonView(data.value):el('pre',data.text));
    } catch(error) { $('file-content').replaceChildren(el('p',error.message)); $('retry').hidden=false; }
  }
  function stats(target, values) {
    target.hidden = !values.length;
    target.replaceChildren(...values.map(([label, value]) => {
      const box = el('div',null,'run-stat'); box.append(el('strong',value),el('span',label)); return box;
    }));
  }
  function rows(target, values) {
    target.replaceChildren(...values.filter(([,value])=>value!=null && value!=='').map(([name,value])=>{
      const tr=el('tr'),th=el('th',name),td=el('td'); th.scope='row';
      td.append(typeof value==='object'?value:document.createTextNode(String(value)));tr.append(th,td);return tr;
    }));
  }
  function section(id, visible) {
    $(id).hidden=!visible;
    const link=$('section-links').querySelector(`a[href="#${id}"]`);
    if(link)link.hidden=!visible;
  }
  function sidebar(entry) {
    const context=manifest.contexts[view],s=entry?.summary,variant=s?.variant||node.variant||['repl-y','orig','del','repl'].find(v=>nodeId.endsWith('-'+v));
    const processing={orig:'維持來源中的廠商與型號',del:'刪除廠商與型號',repl:'替換為 Brand／Model','repl-y':'替換為 Brand／Model；主題詞另移除 brand、model'};
    rows($('lineage-values'),[['研究範圍',view==='bev'?'BEV 定案範圍':'全部能源'],['母資料來源',el('code',context.data_source)],
      ['主題空間',node.cut?'沿用全年共同主題空間':null],['年份切點',node.cut],['期間',node.period==='before'?'切點之前':node.period==='after'?'切點起':null]]);
    let segmentation=context.segmentation;
    if(entry?.path.includes('/segmentation/loose/')||nodeId.endsWith('-loose'))segmentation='寬鬆分段：最多 3 句，以 12–80 字詞為目標；可保留短尾段與原本過長單句。';
    else if(entry?.path.includes('/segmentation/strict-independent/')||nodeId.endsWith('-independent-segments'))segmentation='各文字版本獨立嚴格分段，最多 3 句，只保留 12–80 字詞。';
    rows($('dataset-values'),[['母資料原文／份',count(context.source_documents)],
      [s?(node.models.length?'本模型可用原文／份':'母模型可用原文／份'):'母資料可用原文／份',count(s?.usable_documents??context.usable_documents)],
      [s?(node.models.length?'本模型段落／段':'母模型段落／段'):'母資料段落／段',count(s?.paragraphs??context.paragraphs)],
      ['文字版本',variant],['廠商與型號',processing[variant]],['分段規則',segmentation]]);
    $('model-settings').hidden=!s;
    $('parameter-context').hidden=!s||!!node.models.length;
    if(s)rows($('parameter-values'),[['Embedding',el('code',context.embedding_model)],
      ['UMAP',`n_neighbors=${s.config.umap_n_neighbors}；n_components=${s.config.umap_n_components}；min_dist=${s.config.umap_min_dist}；seed=${s.config.umap_random_state}`],
      ['HDBSCAN',`min_cluster_size=${s.config.hdbscan_min_cluster_size}；min_samples=${s.config.hdbscan_min_samples??'預設（同 min_cluster_size）'}；${s.config.hdbscan_cluster_selection_method}；epsilon=${s.config.hdbscan_cluster_selection_epsilon}`],
      ['Topic reduction',s.nr_topics],['客製停用詞／個',s.custom_stopwords]]);
    const key=nodeId.slice(view.length+1),sensitivity=key==='stage-1',search=key==='stage-14'||key==='search'||key.startsWith('search-');
    $('search-settings').hidden=!sensitivity&&!search;
    if(sensitivity) {
      $('search-settings-heading').textContent='敏感度設定';
      rows($('search-values'),[['Embedding',context.embedding_model],['UMAP','固定'],
        ['min_cluster_size',context.sensitivity_rules.mcs.join('、')],['min_samples',context.sensitivity_rules.min_samples],
        ['組數',context.sensitivity_rules.mcs.length]]);
    }else if(search) {
      const r=context.search_rules,umaps=r.umap_neighbors.length*r.umap_dimensions.length*r.umap_min_dist.length,
        coarse=r.coarse_mcs.length*r.coarse_ms.length,fine=r.fine_mcs.length*r.fine_ms.length*r.fine_method.length*r.fine_epsilon.length;
      rows($('search-values'),[['Embedding',context.embedding_model],['第一階段',`${umaps} 組 UMAP × ${coarse} 組 HDBSCAN`],
        ['第二階段',`${r.top_umaps} 組 UMAP × ${count(fine)} 組 HDBSCAN`],
        ['穩定性',`前 ${r.stability_top} 組 × ${context.seeds.length} 個種子`],['種子',context.seeds.join('、')]]);
    }
    const folders=[...new Set([...(entry?[entry.path]:[]),...node.assets.map(id=>manifest.assets[id].source.split('/').slice(0,-1).join('/'))])];
    $('source-folders').replaceChildren(...folders.map(f=>{const p=el('p');p.append(el('code',f));return p;}));
    $('corpus-hash').textContent=s?'語料 SHA-256：'+s.corpus_sha256:'母資料驗證 SHA-256：'+context.data_validation_sha256;
  }
  function pageTitle() {
    const key=nodeId.slice(view.length+1);
    if(key.startsWith('stage-'))return node.label;
    const kinds=[[/^search(?:-|$)/,'A04｜UMAP 與 HDBSCAN 搜尋'],[/^stop(?:-|$)/,'A05｜停用詞'],
      [/^strategies(?:-|$)/,'M01｜三策略比較'],[/^(?:fixed-|model$|selection$)/,'M02｜主模型'],
      [/^(?:main50|naming)$/,'M02｜命名驗證'],[/^candidate-/,'T01｜候選命名'],
      [/^year-params-/,'A04｜年代參數'],[/^(?:year-(?:before|after)$|independent$)/,'M03｜年份比較'],
      [/^validation-/,'T02｜年份切點驗證'],[/^(?:test-|input-(?:loose|independent-segments))/,'T03｜分段驗證'],
      [/^comparison$/,'T01｜範圍對照'],[/^(?:other-versions|repl-y-condition)$/,'T04｜版本驗證'],
      [/^(?:input-|version$|cut-)/,'資料集']];
    const prefix=kinds.find(([pattern])=>pattern.test(key))?.[1];
    return prefix?prefix+'｜'+node.label:node.label||nodeId;
  }
  async function summaryStats() {
    if(node.models.length)return;
    const asset=node.assets.map(id=>manifest.assets[id]).find(a=>a.name==='validation.json');
    if(!asset)return;
    const data=await get(asset.url),v=data.value||{};
    const fields=[['source_documents','原文／份'],['common_paragraphs','共同段落／段'],['common_usable_documents','可用原文／份'],
      ['topics','命名主題／個'],['trials','命名總次數'],['trials_per_topic','每主題命名／次'],
      ['stage1_trials','第一階段／組'],['stage2_trials','第二階段／組'],['stability_trials','穩定性／次']];
    if(!('common_paragraphs' in v))fields.push(['paragraphs','段落／段'],['usable_documents','可用原文／份']);
    stats($('summary-stats'),fields.filter(([key])=>typeof v[key]==='number').map(([key,label])=>[label,count(v[key])]));
  }
  function outputs(modelAssets=[]) {
    const previous=$('output').value;
    outputIds=[...new Set([...node.assets,...modelAssets])];
    section('outputs-section',!!outputIds.length);
    if(!outputIds.length)return;
    const ordered=outputIds.slice().sort((a,b)=>{
      const rank=x=>manifest.assets[x].name.endsWith('.csv')?0:manifest.assets[x].name==='summary.json'?1:2;return rank(a)-rank(b);
    });
    selectOptions($('output'),ordered.map(id=>[id,manifest.assets[id].title+' · '+manifest.assets[id].name]));
    if(ordered.includes(previous))$('output').value=previous;
    const table=el('table',null,'output-table'),head=el('thead'),hr=el('tr'),body=el('tbody');
    ['檔案','用途','檢視'].forEach(t=>{const th=el('th',t);th.scope='col';hr.append(th);});head.append(hr);table.append(head,body);
    ordered.forEach(id=>{
      const a=manifest.assets[id],tr=el('tr'),name=el('td'),link=el('a',a.name),action=el('td'),button=el('button','查看');
      link.href=new URL(a.download,assetsBase).href;link.download=a.name;name.append(link);button.type='button';
      button.setAttribute('aria-label','查看 '+a.title+'（'+a.name+'）');
      button.onclick=()=>{$('output').value=id;showFile();$('file-content').scrollIntoView({block:'start'});};
      action.append(button);tr.append(name,el('td',a.title),action);body.append(tr);
    });
    $('output-table').replaceChildren(table);
    $('output-count').textContent=`輸出檔案（${ordered.length}）`;
    $('output-inventory').open=ordered.length<=12;
    showFile();
  }
  function prepareComparison() {
    const preferred=['selected_configs.csv','a03_sensitivity.csv','naming_consistency.csv','semantic_naming_consistency.csv',
      'topic_shares.csv','share_changes.csv','semantic_alignment.csv','model_comparison.csv','candidate_labels.csv','per_document_audit.csv'];
    const entries=[];
    if(node.models.length)entries.push(['models',node.models.length>1?'模型／策略比較':'初始分群與主題合併比較']);
    preferred.forEach(name=>node.assets.forEach(id=>{
      const a=manifest.assets[id];
      if(a.name===name) {
        const variant=a.source.match(/\/(?:search|models)\/(orig|del|repl-y|repl)\//)?.[1];
        entries.push([id,a.title+(variant?' · '+variant:'')]);
      }
    }));
    section('comparison-section',!!entries.length);
    $('comparison-control').hidden=entries.length<2;
    selectOptions($('comparison-source'),entries);
    if(entries.length)showComparison();
  }
  function comparisonData(data,asset) {
    let columns=data.columns,records=data.rows;
    if(asset.name==='selected_configs.csv') {
      columns=['selection_label','umap','hdbscan','n_clusters','noise_ratio','largest_topic_ratio','balance_score'];
      records=records.map(r=>({...r,umap:`neighbors ${r.umap_n_neighbors} / components ${r.umap_n_components} / min dist ${r.umap_min_dist}`,
        hdbscan:`cluster ${r.hdbscan_min_cluster_size} / samples ${r.hdbscan_min_samples||'預設（同 cluster）'} / ${r.hdbscan_cluster_selection_method} / eps ${r.hdbscan_cluster_selection_epsilon}`}));
    }else if(asset.name==='a03_sensitivity.csv') {
      columns=['hdbscan_min_cluster_size','hdbscan_min_samples','n_clusters','noise_ratio','largest_topic_ratio','balance_score'].filter(k=>data.columns.includes(k));
    }else if(asset.name==='naming_consistency.csv') {
      columns=['topic','trials','modal_label','unique_normalized_labels','modal_share','pairwise_exact_agreement'];
    }
    const percentage=new Set(['noise_ratio','largest_topic_ratio','top3_topic_ratio','modal_share','pairwise_exact_agreement',
      'paragraph_share_including_noise','paragraph_share_excluding_noise','video_equal_weight_share']);
    return {...data,columns,rows:records.map(r=>Object.fromEntries(Object.entries(r).map(([key,value])=>
      [key,percentage.has(key)&&value!==''&&value!=null&&Number.isFinite(Number(value))?pct(value):
        key==='balance_score'&&Number.isFinite(Number(value))?Number(value).toFixed(3):value])))};
  }
  async function showComparison() {
    const request=++comparisonRequest,id=$('comparison-source').value;
    $('comparison-content').replaceChildren(el('p','載入比較中…'));
    try {
      if(id==='models') {
        const records=node.models.map(id=>manifest.models[id]);
        const data=records.length>1?records.map(m=>({variant:m.variant,model:names[m.name]||m.name,
          usable_documents:count(m.summary.usable_documents),paragraphs:count(m.summary.paragraphs),initial_topics:m.summary.initial_metrics.n_clusters,
          final_topics:m.summary.final_metrics.n_clusters,final_noise:pct(m.summary.final_metrics.noise_ratio),
          largest_topic:pct(m.summary.final_metrics.largest_topic_ratio),balance:m.summary.final_metrics.balance_score.toFixed(3)})):
          [['初始分群',records[0].summary.initial_metrics],['auto 合併後',records[0].summary.final_metrics]].map(([phase,m])=>
            ({phase,n_clusters:m.n_clusters,noise_ratio:pct(m.noise_ratio),largest_topic_ratio:pct(m.largest_topic_ratio),balance_score:m.balance_score.toFixed(3)}));
        $('comparison-note').textContent='初始分群與 auto 合併後的主題數分開計算；比例以各模型全部段落（含雜訊）為分母。不同模型的同號主題不直接對齊。';
        $('comparison-content').replaceChildren(tableView({rows:data,columns:Object.keys(data[0]),total_rows:data.length,preview_rows:data.length},{title:'模型結果比較'}));
      } else {
        const asset=manifest.assets[id],data=await get(asset.url);
        if(request!==comparisonRequest)return;
        $('comparison-note').textContent=asset.name==='selected_configs.csv'?'搜尋比較使用初始 HDBSCAN 分群指標；主模型結果另列 auto 合併後的指標。':
          asset.name.includes('naming_consistency')?'命名一致性與分群的隨機種子穩定性分開計算。':
          asset.name==='topic_shares.csv'?'共同主題空間沿用母模型的主題編號；各占比的分母依欄位分開呈現。':'';
        $('comparison-content').replaceChildren(tableView(comparisonData(data,asset),asset));
      }
    }catch(error){$('comparison-content').replaceChildren(el('p',error.message));}
  }
  async function load() {
    try {
      manifest=await get('manifest.json');node=manifest.nodes[nodeId];
      if(!node)throw new Error('此節點尚未提供已完成的實驗結果。');
      $('scope').textContent=manifest.scopes[view];$('title').textContent=pageTitle();
      document.title=($('title').textContent)+' · 實驗結果';$('description').textContent=node.reason;$('detail').textContent=node.detail;
      const breadcrumb=document.querySelector('.breadcrumbs [aria-current="page"]');
      if(breadcrumb)breadcrumb.textContent=$('title').textContent;
      $('status').textContent='';$('retry').hidden=true;
      $('related').hidden=!node.children?.length;
      $('related-links').replaceChildren(...(node.children||[]).map(id=>{const a=el('a',manifest.nodes[id].label||id);a.href='?node='+encodeURIComponent(id);return a;}));
      section('model-section',!!node.models.length);
      $('model-control').hidden=!node.models.length;
      selectOptions($('model'),node.models.map(id=>{const m=manifest.models[id];const context=m.path.split('/years/')[1]?.split('/')[0]||m.path.split('/segmentation/')[1]?.split('/models')[0]||'';
        return [id,`${context?context+' · ':''}${m.variant}／${names[m.name]||m.name}`];}));
      sidebar(node.models.length?manifest.models[node.models[0]]:manifest.models[node.context_model]);
      prepareComparison();
      if(node.models.length)await showModel();else outputs();
      await summaryStats();
    } catch(error) { $('status').textContent=error.message;$('retry').hidden=false; }
  }
  $('model').addEventListener('change',showModel);$('topic-query').addEventListener('input',filterTopics);
  $('topic').addEventListener('change',showTopic);$('output').addEventListener('change',showFile);
  $('comparison-source').addEventListener('change',showComparison);
  $('retry').addEventListener('click',load);load();
})();
