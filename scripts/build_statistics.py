#!/usr/bin/env python3
"""Build the internal statistics page from the workbook and research datasets.

python3 scripts/build_statistics.py --source-root /workspaces/Dev-BT
Read-only for the research source; writes only the display source's docs/ assets.
Requires pyarrow and the existing tokenizer's dependencies for rule reproduction.
"""
from __future__ import annotations
import argparse, collections, csv, hashlib, html, importlib.util, io, json, re, subprocess
from datetime import datetime, timezone
from pathlib import Path
from zipfile import ZipFile
import xml.etree.ElementTree as ET
import pyarrow as pa
import pyarrow.ipc as ipc

NS = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
TOKENIZER = '#B1-4【資料清理與切分】(v0.4.1-0.4.4)/#B4(v0.4.4.0)TXT-tok【切句子】_V0(exe)/tokenize_hf_dataset.py'
PREFIX = 'Result/06.03_A02/R06.03_A02-pre_LLM'
SPLITS = [(2018, '02', '08-17', 177, '18-25', 257), (2019, '03', '08-18', 221, '19-25', 213), (2020, '01', '08-19', 240, '20-25', 194), (2021, '04', '08-20', 288, '21-25', 146)]

def clean(value): return re.sub(r'\s+', ' ', str(value or '')).strip()
def esc(value): return html.escape(str(value))
def link(path, label): return '<a href="{{ \'' + path + '\' | relative_url }}">' + esc(label) + '</a>'
def num(value): return f'{value:,}' if isinstance(value, int) else '—'

def workbook(path):
    with ZipFile(path) as archive:
        strings = []
        if 'xl/sharedStrings.xml' in archive.namelist():
            strings = [''.join(si.itertext()) for si in ET.fromstring(archive.read('xl/sharedStrings.xml')).findall('s:si', NS)]
        sheet = ET.fromstring(archive.read('xl/worksheets/sheet1.xml'))
        records, missing = [], []
        for row in sheet.findall('s:sheetData/s:row', NS)[1:]:
            values = {}
            for cell in row.findall('s:c', NS):
                value = cell.find('s:v', NS)
                if value is None: continue
                value = value.text
                if cell.attrib.get('t') == 's': value = strings[int(value)]
                values[re.sub(r'\d', '', cell.attrib['r'])] = value
            if not values.get('A'): continue
            year = int(float(values['A']))
            if not values.get('B') or not values.get('C'):
                missing.append({'year': year, 'sales': values.get('B'), 'manufacturers': values.get('C')})
                continue
            records.append({'year': year, 'sales': int(float(values['B'])), 'manufacturers': int(float(values['C']))})
        chart = ET.fromstring(archive.read('xl/charts/chart1.xml'))
        units = [e.attrib.get('val') for e in chart.iter() if e.tag.endswith('}builtInUnit')]
        assert 'thousands' in units
    assert len(records) == 34 and records[0]['year'] == 1991 and records[-1]['year'] == 2024
    return records, missing

def sales_workbook(path):
    """Read the current 1-19 sheet by name; do not mix in the old series."""
    with ZipFile(path) as archive:
        strings = []
        if 'xl/sharedStrings.xml' in archive.namelist():
            strings = [''.join(si.itertext()) for si in ET.fromstring(archive.read('xl/sharedStrings.xml')).findall('s:si', NS)]
        relationships = {item.attrib['Id']: item.attrib['Target'] for item in ET.fromstring(archive.read('xl/_rels/workbook.xml.rels'))}
        sheets = ET.fromstring(archive.read('xl/workbook.xml')).find('s:sheets', NS)
        sheet = next(item for item in sheets if item.attrib['name'] == '1-19')
        target = relationships[sheet.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']]
        target = target.lstrip('/') if target.startswith('/') else 'xl/' + target
        cells = {}
        for cell in ET.fromstring(archive.read(target)).findall('.//s:sheetData/s:row/s:c', NS):
            value = cell.find('s:v', NS)
            if value is not None:
                value = value.text
                if cell.attrib.get('t') == 's': value = strings[int(value)]
            elif cell.attrib.get('t') == 'inlineStr':
                value = ''.join(cell.find('s:is', NS).itertext())
            else: continue
            cells[cell.attrib['r']] = value
    labels = {'Hybrid electric': 'hev', 'Plug-in hybrid-electric': 'phev', 'Electric': 'ev', 'ALL CAR': 'sales'}
    source_rows = {key: int(ref[1:]) for ref, value in cells.items() if re.fullmatch(r'A\d+', ref) and (key := labels.get(value))}
    assert set(source_rows) == set(labels.values()), 'Missing sales categories in 1-19'
    records, revised_years = [], []
    for ref, value in cells.items():
        if not re.fullmatch(r'[A-Z]+2', ref): continue
        match = re.fullmatch(r'(\(R\)\s*)?(\d{4})', clean(value))
        if not match: continue
        year = int(match[2]); column = ref[:-1]; record = {'year': year}
        for key, row in source_rows.items():
            raw = cells.get(f'{column}{row}')
            assert raw is not None, f'Missing {key} for {year}; a blank must not become zero'
            number = float(raw)
            assert number.is_integer() and number >= 0, f'Invalid sales count: {year} {key}'
            record[key] = int(number)
        record['hybrid'] = record['hev'] + record['phev']
        assert record['hybrid'] + record['ev'] == record['sales'], f'Sales total mismatch: {year}'
        records.append(record)
        if match[1]: revised_years.append(year)
    records.sort(key=lambda row: row['year'])
    assert [row['year'] for row in records] == list(range(1999, 2025))
    return records, revised_years

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-root', type=Path, required=True)
    args = parser.parse_args()
    root = args.source_root.resolve(); site = Path(__file__).resolve().parents[1]
    output = site / 'docs/assets/data'; output.mkdir(parents=True, exist_ok=True)
    cache = {}
    def rows(relative):
        if relative not in cache:
            result = []
            for path in sorted((root / relative).glob('*.arrow')):
                with pa.memory_map(str(path), 'r') as data: result.extend(ipc.open_stream(data).read_all().to_pylist())
            if not result: raise ValueError('No Arrow rows: ' + relative)
            cache[relative] = result
        return cache[relative]
    def stats(relative):
        records = rows(relative)
        text = 'sentence' if 'sentence' in records[0] else 'transcript'
        counts = [r.get('word_count', 0) for r in records]
        return {'path': relative, 'rows': len(records), 'effective_texts': len({clean(r['title']) for r in records if clean(r[text])}), 'word_count': sum(counts), 'outside_12_80': sum(n < 12 or n > 80 for n in counts) if text == 'sentence' else None}
    def counter(records, column): return collections.Counter((clean(r['title']), clean(r[column])) for r in records)

    xlsx = root / '1113_DATA/廠商數與銷售量圖表.xlsx'
    series, missing = workbook(xlsx)
    sales_xlsx = root / '1113_DATA/銷售量_1999-2024.xlsx'
    sales_records, revised_years = sales_workbook(sales_xlsx)
    sales_by_year = {row['year']: row for row in sales_records}
    for row in series:
        sales = sales_by_year.get(row['year'])
        if sales is not None:
            assert row['sales'] == sales['sales'], f'Original total differs in {row["year"]}'
        for key in ['hev', 'phev', 'ev', 'hybrid']:
            row[key] = sales[key] if sales is not None else None
    manifest = json.loads((site / 'docs/assets/datasets/manifest.json').read_text())
    base_path = next(d.get('current_source', d['source']) for d in manifest['datasets'] if d['id'] == 'deleted-20-no-voice')
    base_texts = rows(base_path)
    full_sentences = rows(PREFIX + '(orig)_tok_dataset')
    full_paragraphs = rows(PREFIX + '(orig)_tok(para12-80)_dataset')
    profiles = []
    for size, label in [(434, '全年'), (103, '600–2159 秒'), (237, '廠商去頭尾各 5 家')]:
        for variant in ['orig', 'del', 'repl']:
            suffix = '' if size == 434 else f'-({size})'
            sent = stats(PREFIX + f'({variant}){suffix}_tok_dataset')
            para = stats(PREFIX + f'({variant}){suffix}_tok(para12-80)_dataset')
            profiles.append({'scope': label, 'variant': variant, 'source_texts': size, 'sentence_rows': sent['rows'], 'paragraph_rows': para['rows'], 'effective_texts': para['effective_texts'], 'sentence_path': sent['path'], 'paragraph_path': para['path']})

    split_records = []
    for year, ident, before, before_n, after, after_n in SPLITS:
        raw_paths = [f'Result/06.13_[A]/06.13_[A]-{ident}-pre_LLM(orig)_{period}({count})_dataset' for period, count in [(before, before_n), (after, after_n)]]
        prefixes = [f'Result/06.13_[B]tok/06.13_[B]{ident}-pre_LLM(orig)_{period}({count})' for period, count in [(before, before_n), (after, after_n)]]
        sentence_paths = [p + '_tok_dataset' for p in prefixes]; paragraph_paths = [p + '_tok(para12-80)_dataset' for p in prefixes]
        raw = sum((rows(p) for p in raw_paths), []); sentences = sum((rows(p) for p in sentence_paths), []); paragraphs = sum((rows(p) for p in paragraph_paths), [])
        assert counter(raw, 'transcript') == counter(base_texts, 'transcript'), year
        assert counter(sentences, 'sentence') == counter(full_sentences, 'sentence'), year
        split_records.append({'year': year, 'periods': [before, after], 'raw': [stats(p)['rows'] for p in raw_paths], 'sentences': [stats(p)['rows'] for p in sentence_paths], 'paragraphs': [stats(p)['rows'] for p in paragraph_paths], 'effective_texts': [stats(p)['effective_texts'] for p in paragraph_paths], 'paragraph_paths': paragraph_paths, 'same_source_texts': True, 'same_sentence_content': True, 'paragraph_delta': len(paragraphs) - len(full_paragraphs)})
        if year == 2020: split_paragraphs = paragraphs
        assert counter(paragraphs, 'sentence') == counter(sum((rows(p) for p in split_records[0]['paragraph_paths']), []), 'sentence')

    spec = importlib.util.spec_from_file_location('research_tokenizer', root / TOKENIZER)
    tokenizer = importlib.util.module_from_spec(spec); spec.loader.exec_module(tokenizer)
    by_title = collections.defaultdict(list)
    for row in full_sentences: by_title[row['title']].append(row)
    reproduced = {}
    for mode, builder in [('loose', tokenizer.build_paragraphs), ('strict', tokenizer.build_paragraphs_strict)]:
        reproduced[mode] = []
        for title, sentences in by_title.items():
            reproduced[mode].extend({'title': title, **paragraph} for paragraph in builder(sentences, 12, 80, 3))
    assert counter(reproduced['loose'], 'sentence') == counter(full_paragraphs, 'sentence')
    assert counter(reproduced['strict'], 'sentence') == counter(split_paragraphs, 'sentence')
    omitted = sorted({clean(r['title']) for r in full_paragraphs} - {clean(r['title']) for r in split_paragraphs})
    paragraph_audit = {'loose_rows': len(full_paragraphs), 'strict_rows': len(split_paragraphs), 'delta': len(split_paragraphs)-len(full_paragraphs), 'loose_outside_range': stats(PREFIX+'(orig)_tok(para12-80)_dataset')['outside_12_80'], 'strict_outside_range': 0, 'word_count_difference': sum(r['word_count'] for r in full_paragraphs)-sum(r['word_count'] for r in split_paragraphs), 'effective_texts': [434, len({clean(r['title']) for r in split_paragraphs})], 'omitted_titles': omitted, 'loose_reproduced': True, 'strict_reproduced': True, 'tokenizer_source': TOKENIZER}

    # The old display summary has a one-row typo, not a filtering difference.
    correction_log = json.loads((root / 'Result/T03_Validation/06.24_T03-2(orig-237-new-tp-X)/06.24_T03-2(orig-237-new-tp-X)_run_log.json').read_text())
    assert correction_log['rows'] == stats(PREFIX+'(orig)-(237)_tok(para12-80)_dataset')['rows'] == 6547
    for name in ['t03-overview.md', 't03-trimmed-manufacturers.md']:
        path = site / 'docs/results' / name
        path.write_text(path.read_text().replace('6,546', '6,547').replace('>6546<', '>6547<'))

    payload = {'built_at': datetime.now(timezone.utc).isoformat(), 'source_commit': subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip(), 'workbook': {'path':str(xlsx.relative_to(root)),'sheet':'工作表1','sha256':hashlib.sha256(xlsx.read_bytes()).hexdigest(),'sales_axis_divisor':1000,'rows':series,'missing':missing}, 'sales_workbook': {'path':str(sales_xlsx.relative_to(root)), 'sheet':'1-19', 'sha256':hashlib.sha256(sales_xlsx.read_bytes()).hexdigest(), 'rows':sales_records, 'revised_years':revised_years, 'hybrid_definition':'hev + phev', 'before_1999':'Category counts are unavailable (null), not zero.'}, 'profiles':profiles,'year_splits':split_records,'paragraph_audit':paragraph_audit,'corrections':[{'page':'t03-trimmed-manufacturers','previous_display':6546,'verified_rows':6547,'source':'Result/T03_Validation/06.24_T03-2(orig-237-new-tp-X)/06.24_T03-2(orig-237-new-tp-X)_run_log.json'}]}
    (output/'statistics.json').write_text(json.dumps(payload,ensure_ascii=False,indent=2)+'\n')
    def write_csv(name, columns, records):
        with (output/name).open('w',encoding='utf-8-sig',newline='') as handle:
            writer=csv.DictWriter(handle,fieldnames=columns,extrasaction='ignore');writer.writeheader();writer.writerows(records)
    write_csv('manufacturers-sales.csv',['year','manufacturers','sales','hev','phev','ev','hybrid'],series)

    variant_labels = {'orig': '原始資料', 'del': '刪除廠商/品牌', 'repl': '替換廠商/品牌'}
    profile_groups = []
    for scope in dict.fromkeys(p['scope'] for p in profiles):
        group = [p for p in profiles if p['scope'] == scope]
        body = []
        for index, profile in enumerate(group):
            row = '<tr>'
            if index == 0:
                row += f'<th scope="rowgroup" rowspan="{len(group)}">{esc(scope)}</th>'
            row += '<td class="preprocess-label">' + esc(profile['variant'] + '(' + variant_labels[profile['variant']] + ')') + '</td>'
            row += ''.join('<td class="count-number">'+num(profile[key])+'</td>' for key in ['source_texts','sentence_rows','paragraph_rows'])
            body.append(row+'</tr>')
        profile_groups.append('<tbody class="scope-group">'+''.join(body)+'</tbody>')
    profile_rows = ''.join(profile_groups)
    year_groups = []
    for split in split_records:
        body = []
        for index, period in enumerate(split['periods']):
            start, end = period.split('-')
            row = '<tr>'
            if index == 0: row += f'<th scope="rowgroup" rowspan="2">{split["year"]}</th>'
            row += f'<th scope="row">20{start}–20{end}</th>'
            for key in ['raw','sentences','paragraphs']:
                row += '<td class="count-number">'+num(split[key][index])+'</td>'
                if index == 0: row += '<td class="total-number" rowspan="2">'+num(sum(split[key]))+'</td>'
            body.append(row+'</tr>')
        year_groups.append('<tbody class="year-group">'+''.join(body)+'</tbody>')
    year_rows = ''.join(year_groups)
    page = '''---
title: 數據
description: 廠商累計與銷售量互動圖表、研究文本資料量與年份切分核對。
---

# 數據

<section class="data-section" aria-labelledby="industry-title">
  <header class="data-section-heading"><h2 id="industry-title">廠商累計與銷售量</h2><span>1991–2024</span></header>
  <div class="chart-controls">
    <div class="chart-range"><div class="chart-range-field"><label for="chart-start">起始年份</label><select id="chart-start"></select></div><div class="chart-range-field"><label for="chart-end">結束年份</label><select id="chart-end"></select></div><button type="button" id="chart-reset">重設</button></div>
    <label class="chart-stage-toggle"><input id="show-stages" type="checkbox" checked>階段標記</label>
  </div>
  <div class="chart-series-groups">
    <fieldset class="chart-series"><legend>廠商數（左軸）</legend><label><input id="show-manufacturers" type="checkbox" checked><span class="series-dot manufacturers" aria-hidden="true"></span>廠商累計</label></fieldset>
    <fieldset class="chart-series chart-sales-series"><legend>銷售量（右軸：千）</legend><label><input id="show-hev" type="checkbox" checked><span class="series-dot hev" aria-hidden="true"></span>混合（HEV）</label><label><input id="show-phev" type="checkbox" checked><span class="series-dot phev" aria-hidden="true"></span>插電混合（PHEV）</label><label><input id="show-ev" type="checkbox" checked><span class="series-dot ev" aria-hidden="true"></span>純電（EV）</label><label><input id="show-hybrid" type="checkbox"><span class="series-dot hybrid" aria-hidden="true"></span>Hybrid（HEV＋PHEV）</label><label><input id="show-sales" type="checkbox"><span class="series-dot sales" aria-hidden="true"></span>總銷售量</label></fieldset>
  </div>
  <div id="industry-chart" class="industry-chart" role="img" aria-label="1991 至 2024 年廠商累計與銷售量雙軸折線圖；左軸為廠商累計，右軸為銷售量千單位"><p class="loading-text">載入圖表中…</p></div>
  <div class="chart-stages"><span><b>1991–1998</b>孵化階段</span><span><b>1999–2007</b>企業數量起飛前階段</span><span><b>2008–2019</b>銷售量起飛前階段</span><span><b>2020–2024</b>成長期</span></div>
  <div class="chart-actions"><a href="{{ '/assets/data/manufacturers-sales.csv' | relative_url }}" download>下載圖表數據 CSV</a><button id="chart-svg" type="button">下載 SVG</button><button id="chart-png" type="button">下載 PNG</button><span id="chart-status" role="status"></span></div>
</section>

<section class="data-section" aria-labelledby="text-counts">
<h2 id="text-counts">資料量統計</h2>
<div class="run-summary data-summary"><div class="run-stat"><strong>454</strong><span>原始逐字稿／份</span></div><div class="run-stat"><strong>434</strong><span>主要分析原文／份</span></div><div class="run-stat"><strong>31,883</strong><span>全年 orig 單句／筆</span></div><div class="run-stat"><strong>11,136</strong><span>全年 orig 寬鬆<a class="note-ref" href="#segmentation-note" aria-label="查看寬鬆與嚴格分段說明">*</a>段落/筆</span></div></div>
<p class="data-source">下表直接計數 Arrow 資料。不同版本可能包含同一份原文；單句與段落分開統計。「tok」為單句，含「para」為段落；部分舊實驗頁標為句數，本頁依實際欄位區分。</p>
<div class="table-scroll"><table class="data-counts-table"><thead><tr><th scope="col">資料範圍</th><th scope="col">前處理</th><th scope="col">原文/份</th><th scope="col">單句/筆(tok)</th><th scope="col">寬鬆<a class="note-ref" href="#segmentation-note" aria-label="查看寬鬆與嚴格分段說明">*</a>段落/筆(tok_para12-80)</th></tr></thead>PROFILE_ROWS</table></div>
<details class="data-details"><summary>資料版本差異</summary><ul>
<li>原始 454 份文本移除 20 份無人聲或不適用文本後，主要分析版本為 434 份；這是文本樣本的篩選。</li>
<li>全年 orig／del／repl 均為 434 份原文。品牌與車款文字刪除、替換後，切句與合段結果不同：del 比 orig 少 409 筆單句、191 段；repl 少 380 筆單句、158 段，原文份數並未減少。</li>
<li>時長篩選保留 103 份、廠商篩選保留 237 份；表格分別列出各樣本與前處理版本。</li>
</ul></details>
</section>

<section class="data-section" aria-labelledby="year-audit">
<h2 id="year-audit">年份切分核對</h2>
<div class="table-scroll"><table class="year-audit-table"><thead><tr><th scope="col" rowspan="2">切分點</th><th scope="col" rowspan="2">前段/後段</th><th scope="colgroup" colspan="2">原文/份</th><th scope="colgroup" colspan="2">單句/筆(tok)</th><th scope="colgroup" colspan="2">嚴格<a class="note-ref" href="#segmentation-note" aria-label="查看寬鬆與嚴格分段說明">*</a>段落/筆(tok_para12-80)</th></tr><tr><th scope="col">數量</th><th scope="col" class="total-heading">總和</th><th scope="col">數量</th><th scope="col" class="total-heading">總和</th><th scope="col">數量</th><th scope="col" class="total-heading">總和</th></tr></thead>YEAR_ROWS</table></div>
<div class="audit-findings">
  <aside id="segmentation-note" class="segmentation-note" tabindex="-1" aria-labelledby="segmentation-title">
    <h3 id="segmentation-title">* 寬鬆與嚴格分段</h3>
    <dl><div><dt>寬鬆</dt><dd>以最多 3 句合併、12–80 字詞為目標；較短的尾段與原本超過 80 字詞的單句仍可能保留。</dd></div><div><dt>嚴格</dt><dd>先拆分過長單句，再組成最多 3 句的段落，只保留 12–80 字詞的有效段落；無法組成有效段落的片段會被排除。</dd></div></dl>
  </aside>
  <section><h3>嚴格分段會篩除不合範圍的片段</h3><p>全年寬鬆段落有 <strong>490</strong> 筆不在 12–80 字詞內（391 筆過短、99 筆過長）；嚴格版為 0 筆。</p><p>嚴格版拆分長句並捨棄無法組成有效段落的片段，<code>word_count</code> 合計減少 <strong>960</strong>，並有 <strong>2 份原文</strong> 沒有留下有效段落，因此模型可用原文為 432 份。</p></section>
</div>
<details class="data-details"><summary>分段規則與未留下有效段落的原文</summary><p>重現程式：<code>TOKENIZER_SOURCE</code>；兩種規則皆使用 <code>min_words=12</code>、<code>max_words=80</code>、<code>max_sentences=3</code>，差別為 <code>build_paragraphs</code> 與 <code>build_paragraphs_strict</code>。</p><ul>OMITTED_TITLES</ul></details>
</section>

<noscript><p class="table-note">互動圖表需要 JavaScript；資料量統計仍可由本頁表格閱讀。</p></noscript>
<script defer src="{{ '/assets/js/vendor/plotly-3.5.0.min.js' | relative_url }}"></script>
<script defer src="{{ '/assets/js/statistics.js?v=20261113' | relative_url }}"></script>
'''
    for key,value in {'PROFILE_ROWS':profile_rows,'YEAR_ROWS':year_rows,'OMITTED_TITLES':''.join('<li>'+esc(t)+'</li>' for t in omitted),'TOKENIZER_SOURCE':esc(TOKENIZER)}.items():page=page.replace(key,value)
    (site/'docs/statistics.md').write_text(page)
    print(json.dumps({'chart_rows':len(series),'sales_years':len(sales_records),'sales_totals_match':True,'hybrid_verified':True,'missing_years':[x['year'] for x in missing],'profiles':len(profiles),'year_splits':len(split_records),'rules_reproduced':True,'paragraph_delta':paragraph_audit['delta']},ensure_ascii=False))

if __name__ == '__main__': main()
