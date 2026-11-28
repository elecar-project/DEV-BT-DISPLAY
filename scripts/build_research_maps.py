#!/usr/bin/env python3
"""Build research diagrams with legacy columns and compact visible rows."""
from pathlib import Path
from html import escape
import json, math, re
import xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]
PROGRESS_PATH=ROOT/'docs/assets/data/full-corpus-progress.json'
PROGRESS=json.loads(PROGRESS_PATH.read_text())['nodes'] if PROGRESS_PATH.exists() else {}
BEV_PROGRESS_PATH=ROOT/'docs/assets/data/bev-strict-progress.json'
BEV_PROGRESS=json.loads(BEV_PROGRESS_PATH.read_text())['nodes'] if BEV_PROGRESS_PATH.exists() else {}
REPORTS_PATH=ROOT/'docs/assets/reports/nodes/manifest.json'
REPORT_NODES=json.loads(REPORTS_PATH.read_text())['nodes'] if REPORTS_PATH.exists() else {}
NS={'s':'http://www.w3.org/2000/svg'}
ORIGINAL=ET.parse(ROOT/'docs/assets/img/experiment-map-full.svg').getroot()
TEMPLATES={g.get('data-id').rsplit('-',1)[-1]:g for g in ORIGINAL.findall('.//s:g[@data-id]',NS)}
STYLE=ORIGINAL.find('s:style',NS).text
HEADERS=[('1','A03：min_cluster_size'),('14','A04：UMAP'),('28','A05：停用詞'),('46','M01：主程式\n（三策略）'),('47','M02：主程式\n（單一參數）'),('70','M03：主程式\n（年份切分）'),('84','T01：比較\n（四版）'),('88','T02：驗證\n（年份切）'),('95','T03：驗證\n（分段）'),('98','T04：驗證\n（repl停）')]
FIXED='UMAP：n_neighbors=10、n_components=15、min_dist=0、cosine、seed=42。\nHDBSCAN：min_cluster_size=50、min_samples=5、eom、epsilon=0.2、euclidean。\nnr_topics=auto，分別保存初始分群與合併後結果。'
SEARCH='四版先用同一組固定參數比較，再各自使用相同搜尋規則。\n第一階段：84 組 UMAP × 30 組 HDBSCAN＝2,520 組。\n第二階段：10 組候選 UMAP × 1,344 組 HDBSCAN＝13,440 組。\n前 10 組設定 × 5 個種子，共 50 次穩定性檢查。'
STRICT='先拆分過長單句，再合成最多 3 句，只保留 12–80 字詞的段落。'
PRIMARY='orig／del／repl／repl-y 固定同一批 orig 嚴格段落；任一版本不符字詞範圍，四版共同排除並記錄原因。'
SCOPE_REASON='本輪暫不新增跨界／SUV 資料，擴充版影片清單尚未建立；既有影片中的跨界／SUV 歸組也仍待核對。'
VARIANTS={'del':(170.5,'刪除品牌與型號。'),'repl':(349.5,'品牌與型號替換為 Brand／Model。'),'repl-y':(393.0,'與 repl 使用相同文本，只在主題詞階段另加 brand、model 停用詞；不是 del。'),'orig':(527.5,'維持來源中的品牌與型號。')}
# Keep the experiment diagram in the legacy visual vocabulary. Preparation
# and audit records remain in the report index, rather than separate boxes.
HIDDEN_NODES={
    'nodes':{'review','merge','boundaries','intersection','stopword-baseline','fixed-settings'},
    'bev':{'review','energy','subset','old-bev'},
    'suv':{'review','energy','subset'},
    'suv-bev':{'review','energy','subset'},
}
DISPLAY_LABELS={
    'year-datasets':'[C]_min', 'segment-datasets':'[T3]_min',
    'input-independent-segments':'各版嚴格分段',
    'input-loose':'repl-y_tok（寬鬆段落）',
    **{'input-'+v:f'({v})_tok(para12-80)' for v in VARIANTS},
    **{'candidate-'+v:v+'・LLM1' for v in VARIANTS},
    **{'cut-'+k:label for k,label in [
        ('20-before','2020 前 (08–19)'),('20-after','2020 後 (20–25)'),
        ('18-before','2018 前 (08–17)'),('18-after','2018 後 (18–25)'),
        ('19-before','2019 前 (08–18)'),('19-after','2019 後 (19–25)'),
        ('21-before','2021 前 (08–20)'),('21-after','2021 後 (21–25)')]},
}
BEV_DISPLAY_LABELS={'version':'(repl-y)_tok(para12-80)', 'search':'repl-y',
    'strategies':'repl-y', 'model':'repl-y', 'comparison':'BEV／全年',
    'naming':'repl-y・LLM50', 'other-versions':'四版'}

def attrs(values):return ' '.join(f'{k}="{escape(str(v),quote=True)}"' for k,v in values.items())
def fitted_lines(text,width,height,preferred=13):
    size=preferred
    while size>=10:
        lines=[]
        for part in text.split('\n'):
            line='';used=0
            for c in part:
                step=size*(.96 if ord(c)>127 else .60)
                if line and used+step>width-12:lines.append(line);line='';used=0
                line+=c;used+=step
            lines.append(line)
        if len(lines)*size*1.16<=height-5:return size,lines
        size-=.5
    return size,lines

class Diagram:
    def __init__(self,view):self.view=view;self.nodes={};self.shapes=[];self.edges=[]
    def node(self,key,label,x,y,w=110,h=32,reason='',detail='',header=None,reference=False,optional=False):
        status='既有參考' if reference else '待需要時補驗' if optional else '尚未執行'
        progress=PROGRESS.get(key,{}) if self.view=='nodes' else BEV_PROGRESS.get(key,{}) if self.view=='bev' else {}
        completed=progress.get('state')=='complete'
        label=progress.get('label',label);reason=progress.get('reason',reason);detail=progress.get('detail',detail)
        label=DISPLAY_LABELS.get(key,label)
        if self.view=='bev':label=BEV_DISPLAY_LABELS.get(key,label)
        if self.view in ['suv','suv-bev'] and key=='version':label='主版本_tok(para12-80)'
        hidden=key in HIDDEN_NODES.get(self.view,set())
        if key.startswith('input-') and key in ['input-orig','input-del','input-repl','input-repl-y']:
            detail+='\n資料盤點、段落對齊、共同排除與基準設定保留於此節點的結果細節。'
        if self.view=='bev' and key=='version':
            detail+='\n沿用已定案的 118 份來源，116 份有模型可用段落，共 6,317 段。名單與車型口徑紀錄保留於此節點的結果細節。'
        status=progress.get('status',status)
        if self.view in ['suv','suv-bev'] and not header:reason=SCOPE_REASON+'\n\n'+reason;status='資料暫緩'
        if header:
            r=TEMPLATES[header].find('s:rect',NS);fill=r.get('fill');stroke=r.get('stroke');color=TEMPLATES[header].find('s:text',NS).get('fill');status='已確認流程'
        else:fill,stroke,color=('#e4efdf','#82b366','#30482b') if reference else ('#e7e7e7','#969696','#424242')
        if completed:fill,stroke,color=progress['fill'],progress['stroke'],'#263238'
        note=f'【{status}】\n{reason}'+(f'\n\n{detail}' if detail else '')
        left_aligned=('dataset-node' in TEMPLATES[header].get('class','')) if header else x==47 and y<580
        preferred=float(TEMPLATES[header].find('s:text',NS).get('font-size')) if header else 13
        size,lines=fitted_lines(label,w-18 if left_aligned else w,h,preferred)
        ty=y+h/2-(len(lines)-1)*size*1.16/2+size*.35
        tx=x+18 if left_aligned else x+w/2
        classes='node'+(' dataset-node' if left_aligned else '')+(' is-complete' if completed else ' is-reference' if reference else ' is-stage' if header else ' is-pending')
        node_id=f'{self.view}-{key}'
        a={'class':classes,'data-id':node_id,'data-label':label.replace('\n',' '),'data-node-note':note,'data-note-kind':'planned','data-note-title':label.replace('\n',' '),'data-status':status,'tabindex':0,'role':'button','aria-label':label.replace('\n',' ')+'，'+status,'aria-describedby':node_id+'-description'}
        if self.view in ['nodes','bev']:a['data-progress-state']='stage' if header else 'complete' if completed else 'reference' if reference else 'pending'
        result_url='../../results/research-node.html?node='+node_id if node_id in REPORT_NODES else None
        if result_url:a.update({'data-result-url':result_url,'role':'link'})
        spans=''.join(f'<tspan x="{tx}" dy="{0 if i==0 else size*1.16}">{escape(line)}</tspan>' for i,line in enumerate(lines))
        shape=f'<g {attrs(a)}><title data-hint-fallback="true">{escape(note)}</title><desc id="{node_id}-description">{escape(note)}</desc><rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{stroke}"/><text x="{tx}" y="{ty}" fill="{color}" font-size="{size}">{spans}</text></g>'
        if result_url:shape=f'<a href="{escape(result_url,quote=True)}" target="_top" tabindex="-1">{shape}</a>'
        if not hidden:self.shapes.append(shape)
        self.nodes[key]={'id':node_id,'label':label,'x':x,'y':y,'w':w,'h':h,'status':status,'reason':reason,'header':bool(header),'reference':reference,'hidden':hidden}
        return key
    def edge(self,source,target,color='#3399FF',via=None,start='right',end='left'):
        a,b=self.nodes[source],self.nodes[target]
        if a.get('hidden') or b.get('hidden'):return
        p=(a['x']+(a['w'] if start=='right' else 0),a['y']+a['h']/2)
        q=(b['x']+(b['w'] if end=='right' else 0),b['y']+b['h']/2)
        if via is None:
            mid=(p[0]+q[0])/2;points=[p,(mid,p[1]),(mid,q[1]),q]
        else:points=[p,*via,q]
        path='M '+' L '.join(f'{x:.1f} {y:.1f}' for x,y in points)
        self.edges.append(f'<path d="{path}" class="edge" data-source="{a["id"]}" data-target="{b["id"]}" data-color="{color}" marker-end="url(#arrow)"/>')
    def headers(self):
        details={
            '1':'新版參數敏感度尚未執行。固定 UMAP，掃描 min_cluster_size：50–400 每次增加 25，再加 500–1000 每次增加 100，共 21 組；需明列 min_samples。此項保留作後續補驗。',
            '14':'新版搜尋尚未執行。'+SEARCH,
            '28':'沿用 M02 的 170 詞加英文停用詞為共同基準，需鎖定版本與雜湊；repl-y 另加 brand、model。A05-8 repl 錯誤運行結果不納入。',
            '46':'新版三策略結果尚未產出：最低雜訊、最多主題、最佳平衡。',
            '47':'新版先用固定設定比較四版；選定主模型後，每主題做 50 次命名驗證。\n'+FIXED,
            '70':'年份比較以共同主題空間為主；各年代獨立建模作補充驗證。兩段為 2008–2019 與 2020–2025。',
            '84':'四版各主要候選先每主題命名 1 次，依代表文本與指標選定主版本及模型。',
            '88':'從同一套嚴格母資料，以 2018、2019、2021 為切點作年份敏感度驗證。',
            '95':'方式二：各文字版本各自嚴格分段。另以相同來源影片進行寬鬆分段驗證，分別記錄影響。',
            '98':'repl-y 已納入主比較，文本與 repl 相同；額外停用詞只作用於主題詞階段，Brand／Model 仍進入語意向量。'}
        for key,label in HEADERS:
            if self.view!='nodes' and key=='84':label='T01：驗證\n（範圍）'
            if self.view!='nodes' and key=='98':label='T04：補驗\n（版本）'
            if self.view!='nodes':
                details.update({
                    '14':'此分支先使用選定主文字版本；參數來源與是否另行搜尋需記錄。尚未執行新版範圍模型。',
                    '47':'此分支先使用主比較選定的文字版本建立範圍模型；不預設另外跑四個文字版本或 50 次命名。',
                    '84':'與基本主分析比較範圍改變後的主題語意、分布、雜訊與集中度；新版結果尚未建立。',
                    '88':'替代年份切點保留為必要時的補充驗證，本分支尚未執行。',
                    '95':'分段流程與寬鬆分段保留為必要時的補驗，不預設本分支全部追加執行。',
                    '98':'先使用主比較選定的文字版本，只有必要時才補其他前處理版本；尚未執行。'})
            r=TEMPLATES[key].find('s:rect',NS)
            self.node('stage-'+key,label,*(float(r.get(k)) for k in ['x','y','width','height']),reason=details[key],header=key)
    def compact(self):
        """Remove unused vertical bands without shrinking boxes or their text.

        Keep a 12-unit routing margin around occupied bands, and at most eight
        additional units between them. The same monotonic map moves rects,
        text and every edge bend, so arrows remain attached after reflow.
        """
        visible=[n for n in self.nodes.values() if not n['hidden']]
        bands=[]
        for low,high in sorted((n['y']-12,n['y']+n['h']+12) for n in visible):
            if bands and low<=bands[-1][1]:bands[-1][1]=max(bands[-1][1],high)
            else:bands.append([low,high])
        segments=[];previous_old=previous_new=None
        for low,high in bands:
            if previous_old is None:new_low=low
            else:
                gap=low-previous_old;new_low=previous_new+min(gap,8)
                segments.append((previous_old,low,previous_new,new_low))
            new_high=new_low+high-low
            segments.append((low,high,new_low,new_high))
            previous_old,previous_new=high,new_high
        def move(y):
            for low,high,new_low,new_high in segments:
                if low<=y<=high:return new_low+(y-low)*(new_high-new_low)/(high-low)
            return y+(segments[0][2]-segments[0][0] if y<segments[0][0] else segments[-1][3]-segments[-1][1])
        self.shapes=[re.sub(r'(?<=\s)y="(-?[\d.]+)"',lambda m:f'y="{move(float(m[1])):g}"',shape) for shape in self.shapes]
        def path(match):
            values=[float(n) for n in re.findall(r'-?\d+(?:\.\d+)?',match[1])]
            points=[(values[i],move(values[i+1])) for i in range(0,len(values),2)]
            unique=[]
            for point in points:
                if not unique or point!=unique[-1]:unique.append(point)
            return 'd="M '+' L '.join(f'{x:g} {y:g}' for x,y in unique)+'"'
        self.edges=[re.sub(r'\bd="([^"]+)"',path,edge,count=1) for edge in self.edges]
        for n in visible:n['y']=move(n['y'])
        return math.ceil(max(n['y']+n['h'] for n in visible)+20)
    def save(self):
        height=self.compact()
        js='''const edges=[...document.querySelectorAll('.edge')];const incoming=new Map();edges.forEach(e=>incoming.set(e.dataset.target,[...(incoming.get(e.dataset.target)||[]),e]));function clear(){edges.forEach(e=>{e.classList.remove('active');e.style.stroke='';});}function highlight(id){clear();const seen=new Set();function visit(k){(incoming.get(k)||[]).forEach(e=>{if(seen.has(e))return;seen.add(e);e.classList.add('active');e.style.stroke=e.dataset.color;visit(e.dataset.source);});}visit(id);}document.querySelectorAll('.node').forEach(n=>{n.addEventListener('mouseenter',()=>highlight(n.dataset.id));n.addEventListener('mouseleave',clear);n.addEventListener('focus',()=>highlight(n.dataset.id));n.addEventListener('blur',clear);});'''
        extra='''.node.is-pending {filter:grayscale(1);opacity:1;cursor:help}.node.is-reference,.node.is-stage{cursor:help}.node.is-pending:focus-visible rect{stroke:#525252;stroke-width:3}@media(prefers-reduced-motion:reduce){.edge.active{animation:none}}'''
        if self.view in ['nodes','bev']:extra+='.node.is-complete{cursor:help}.node.is-complete:focus-visible rect{stroke:#263238;stroke-width:3}'
        extra+='[data-result-url]{cursor:pointer!important}'
        svg=f'<svg xmlns="http://www.w3.org/2000/svg" width="1654" height="{height}" viewBox="0 0 1654 {height}" role="group" aria-label="{self.view} 研究節點地圖"><style>{STYLE}{extra}</style><defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="context-stroke"/></marker></defs>'+''.join(self.edges)+''.join(self.shapes)+f'<script><![CDATA[{js}]]></script></svg>'
        (ROOT/f'docs/assets/img/experiment-map-{self.view}.svg').write_text(svg)
        return [n for n in self.nodes.values() if not n['hidden']]

def temporal(d,main):
    for key,label,y in [('before','2020 前',646.5),('after','2020 後',693.5)]:
        d.node('year-'+key,label,927,y,100,reason='新版全年主模型尚未建立；兩段沿用同一主題空間，不能引用舊模型的數值。',detail='2008–2019／2020–2025。分別呈現段落占比與影片等權重統計，明列 noise 與分母。')
        d.edge(main,'year-'+key)
    d.node('independent','獨立建模補驗',927,574,120,reason='新版兩年代獨立模型尚未執行。',detail='不同模型的同號主題不直接視為同一主題，需以代表詞與代表文本做語意對應。')
    a=d.nodes[main];d.edge(main,'independent',via=[(915,a['y']+16),(915,590)])
    d.node('year-datasets','[C]_min',47,586,230,40,reason='年份版本由同一套母資料分組，不重複合併不同切點；新版歸組與模型尚未執行。')
    cuts=[('20-before','2020 前 (08–19)',646),('20-after','2020 後 (20–25)',692),('18-before','2018 前 (08–17)',737),('18-after','2018 後 (18–25)',782),('19-before','2019 前 (08–18)',827),('19-after','2019 後 (19–25)',873),('21-before','2021 前 (08–20)',917),('21-after','2021 後 (21–25)',959)]
    for key,label,y in cuts:
        d.node('cut-'+key,label,47,y,160,reason='此分支的新資料範圍與主模型尚未就緒；尚未建立對應年份分組。',detail='從同一套嚴格母資料分組，保留原始上傳年份與分析年份映射。',optional=d.view!='nodes' and key[:2]!='20')
        if key[:2]=='20':
            d.node('year-params-'+key,label.split(' (')[0],317,y+.5,82.5,reason='新版年代參數與補充驗證尚未執行；主分析先沿用全年共同主題空間。')
            d.edge('cut-'+key,'year-params-'+key,'#475569')
        else:
            d.node('validation-'+key,label.split(' (')[0],1217,y,100,reason='新版替代年份切點驗證尚未執行。',detail='2018／2019／2021 切點從同一母資料分組；不是將不同切點資料再加總。',optional=d.view!='nodes')
            d.edge('cut-'+key,'validation-'+key,'#475569')
            a=d.nodes[main];d.edge(main,'validation-'+key,via=[(1199,a['y']+16),(1199,y+16)])
    d.node('segment-datasets','[T3] 分段驗證',47,1017,230,40,reason='方式二與寬鬆分段分別作後續驗證，尚未執行。')
    for key,label,y,reason in [('independent-segments','各版本獨立嚴格分段',1072,'各文字版本各自從全文嚴格分段，允許段落邊界、段落數與模型可用影片數不同；尚未執行。'),('loose','相同來源・寬鬆分段',1118,'寬鬆分段驗證尚未執行。最多 3 句、以 12–80 字詞為目標，保留短尾段與原本過長單句；另報保留量及長度分布。')]:
        d.node('input-'+key,label,47,y,263,reason=reason,optional=d.view!='nodes')
        d.node('test-'+key,'方式二' if key=='independent-segments' else '寬鬆分段',1357,y,123,reason=reason,optional=d.view!='nodes')
        d.edge('input-'+key,'test-'+key,'#475569')
        a=d.nodes[main];d.edge(main,'test-'+key,via=[(1340,a['y']+16),(1340,y+16)])

def primary():
    d=Diagram('nodes');d.headers()
    for key,label,y,reason in [('review','DB分類／434原文盤點',79,'沿用現有 DB 研究分類，具體來源與能源例外另列清單；全部資料版不以 BEV 的判定作前置排除。'),('merge','orig 嚴格年份資料合併',125,'既有 orig 年份嚴格來源已存在，全年合併檔與來源對照尚未完成。只合併 2008–2019 與 2020–2025 一套完整切分。'),('boundaries','固定 orig 段落邊界',215,'尚未由嚴格 orig 建立四版共用邊界。'+STRICT),('intersection','四版共同排除',260,'四版共同合格資料尚未建立。'+PRIMARY)]:
        d.node(key,label,47,y,230,reason=reason)
    d.node('stopword-baseline','共用詞表基準',457,95,130,reason='詞表來源尚未核對。')
    d.node('fixed-settings','固定參數基準',777,95,120,reason='固定設定來源尚未核對。')
    for a,b in [('review','merge'),('merge','boundaries'),('boundaries','intersection')]:
        pa,pb=d.nodes[a],d.nodes[b];d.edge(a,b,'#475569',[(28,pa['y']+16),(28,pb['y']+16)],start='left')
    for v,(y,description) in VARIANTS.items():
        d.node('input-'+v,v+'（嚴格段落）',47,y,200,reason='新版共同合格段落尚未建立。'+description,detail=PRIMARY)
        d.edge('intersection','input-'+v,'#475569',[(35,276),(35,y+16)],start='left')
        d.node('search-'+v,v,317,y,82.5,reason='尚未對新版 '+v+' 執行聯合搜尋與種子穩定性檢查。',detail=SEARCH)
        d.node('stop-'+v,v,457,y,80,reason='尚未鎖定新版停用詞配置並套用於 '+v+'。',detail='共同基準：170 詞＋英文停用詞。'+description)
        d.node('strategies-'+v,v,627,y,80,reason='尚未產出新版 '+v+' 的三策略候選模型。',detail='最低雜訊、最多主題、最佳平衡。先完成固定參數對照，再以相同搜尋規則找各版最佳設定。')
        d.node('fixed-'+v,v+'・固定',777,y,100,reason='新版 '+v+' 的固定參數對照尚未執行；舊 M02／T01 的寬鬆結果不直接沿用為新版成果。',detail=FIXED)
        d.node('candidate-'+v,v+'・命名1次',1077,y,110,reason='新版候選模型尚未產生，尚未呼叫 LLM。',detail='四版各主要候選先每主題命名 1 次，每主題使用 6 段代表文本；完成後閱讀結果再選版。')
        d.edge('stopword-baseline','stop-'+v,'#9933FF',[(443,111),(443,y+16)],start='left')
        d.edge('fixed-settings','fixed-'+v,'#475569',[(765,111),(765,y+16)],start='left')
        d.edge('input-'+v,'search-'+v,'#475569');d.edge('search-'+v,'stop-'+v,'#9933FF');d.edge('stop-'+v,'strategies-'+v)
        d.edge('input-'+v,'fixed-'+v,'#475569',[(285,y+16),(285,y+39),(750,y+39),(750,y+16)])
        d.edge('fixed-'+v,'candidate-'+v)
        d.edge('strategies-'+v,'candidate-'+v,via=[(735,y+16),(735,y-9),(1057,y-9),(1057,y+16)])
    d.node('selection','選定主版本',1077,585,110,40,reason='四版比較尚未完成，主文字版本與模型尚未選定。',detail='一併查看 EV 語意、代表文本、主題數、雜訊、集中度與跨種子一致性；由使用者確認，不預設勝出版本。')
    for v,(y,_) in VARIANTS.items():d.edge('candidate-'+v,'selection',via=[(1195,y+16),(1195,605)],end='right')
    d.node('main50','主模型・LLM50',777,616.5,120,reason='尚未選定新版主模型，因此尚未執行每主題 50 次命名驗證。',detail='LLM 命名一致性與分群種子穩定性分別記錄。')
    d.edge('selection','main50',via=[(755,605),(755,632.5)],start='left')
    d.node('repl-y-condition','repl-y',1497,393,110,reason='repl-y 已列入四版主比較，但新版結果尚未執行。',detail='這是同一份主比較結果的停用詞條件，並非另加一輪模型。Brand／Model 仍存在於語意向量輸入中；主題詞階段額外排除 brand、model。')
    d.edge('stop-repl-y','repl-y-condition',via=[(560,409),(560,441),(1480,441),(1480,409)])
    temporal(d,'main50');return d.save()

def scope(view,bev=False,suv=False):
    d=Diagram(view);d.headers()
    reason=SCOPE_REASON if suv else '既有 BEV 結果使用舊分段，且車型需重新審查；本次 Sedan／Wagon 的嚴格分段版本尚未完成。'
    for key,label,y,why in [('review','建立擴充車型名單' if suv else '核對 BEV 影片',79,reason),('energy','確認 BEV 動力版本' if bev else 'BEV＋HEV＋PHEV',125,'需以影片實際內容核對動力版本；車系 DB 能源標記不能直接代表每部影片。'),('subset','建立嚴格範圍子集',215,'尚未建立本分支嚴格子集及實際影片、段落統計。'+STRICT),('version','套用選定的主文字版本',527.5,'主比較尚未選定勝出版本。先使用選出的 orig／del／repl／repl-y 之一；必要時再補其他版本。')]:
        d.node(key,label,47,y,230,reason=why)
    for a,b in [('review','energy'),('energy','subset'),('subset','version')]:
        pa,pb=d.nodes[a],d.nodes[b];d.edge(a,b,'#475569',[(28,pa['y']+16),(28,pb['y']+16)],start='left')
    for key,label,x,w,why in [('search','主版本',317,82.5,'本範圍的新版模型與參數檢查尚未執行。記錄沿用設定與另行調參的結果。'),('stop','主版本',457,80,'尚未按選定主版本鎖定此分支的停用詞清單與配置。'),('strategies','主版本',627,80,'本分支的候選模型尚未建立。保留三策略與穩定性設定來源，區分固定參數及另行調參的結果。'),('model','主版本',777,100,'本分支的新版範圍模型尚未執行。先使用主比較選定的文字版本。'),('comparison','範圍對照',1077,110,'基本主模型及本分支模型尚未完成，尚無範圍對照結果。以代表詞與文本對照語意，不直接對齊不同模型的 topic 編號。')]:
        d.node(key,label,x,527.5,w,reason=why,detail=reason)
    for a,b in [('version','search'),('search','stop'),('stop','strategies'),('strategies','model'),('model','comparison')]:d.edge(a,b)
    d.node('naming','候選命名',1077,573,110,reason='尚未建立新版主題，因此尚未呼叫 LLM 作對應命名。')
    d.edge('comparison','naming',via=[(1195,543.5),(1195,589)],end='right')
    d.node('other-versions','必要時補其他版',1497,527.5,110,reason='主比較尚未選定版本；此分支先使用主版本，其他文字版本僅在需要時補做。',optional=True)
    d.edge('comparison','other-versions')
    if not suv:
        d.node('old-bev','既有 BEV（舊規則）',47,349,230,reason='既有 117 份初篩文本，orig／del／repl 三版、九個模型已有結果；尚未套用本次新車型與共同嚴格段落規則。此節點僅作歷史參考。',reference=True)
    temporal(d,'model');return d.save()

if __name__=='__main__':
    inventory={'nodes':primary(),'bev':scope('bev',bev=True),'suv':scope('suv',suv=True),'suv-bev':scope('suv-bev',bev=True,suv=True)}
    # The HTML object must use the new canvas ratio, rather than the fixed
    # legacy ratio in the global stylesheet, at every zoom setting.
    page=ROOT/'docs/results.md'
    text=page.read_text()
    for view in inventory:
        svg=ET.parse(ROOT/f'docs/assets/img/experiment-map-{view}.svg').getroot()
        height=svg.get('height')
        def ratio(match):
            opening=match[1]
            old=re.search(r'\bstyle="([^"]*)"',opening)
            style=re.sub(r'aspect-ratio\s*:[^;]*;?','',old[1]).strip() if old else ''
            value=(style.rstrip(';')+'; ' if style else '')+f'aspect-ratio: 1654 / {height}'
            if old:opening=opening[:old.start()]+f'style="{value}"'+opening[old.end():]
            else:opening+=f' style="{value}"'
            return opening+'>'
        text,count=re.subn(r'(<object\b[^>]*\bid="map-'+re.escape(view)+r'"[^>]*)(>)',ratio,text,count=1)
        assert count==1,view
        text=re.sub(r'(experiment-map-'+re.escape(view)+r'\.svg\?v=)[^\s\'"}]+',r'\g<1>20261126-unified-results',text)
    page.write_text(text)
    print(json.dumps({k:len(v) for k,v in inventory.items()}))
