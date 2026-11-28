"""Import aggregate video-file reports without assigning their MB to videos."""
import csv
from decimal import Decimal
import hashlib
import re
import shutil


def seconds(value):
    match = re.fullmatch(r'(\d+)h(\d+)m(\d+)s', value)
    if not match:
        raise ValueError(f'Invalid report duration: {value}')
    h, m, s = map(int, match.groups())
    assert m < 60 and s < 60
    return h * 3600 + m * 60 + s


def name_key(value):
    return re.sub(r'[\W_]', '', value.casefold())


def load_file_report(root, directory, site, manufacturers, groups, videos):
    assets = site / 'docs/assets/data/video-file-report'
    assets.mkdir(parents=True, exist_ok=True)
    sources = []

    def read(filename):
        path = directory / filename
        with path.open(encoding='utf-8-sig', newline='') as handle:
            rows = list(csv.DictReader(handle))
        assert rows and all(None not in row for row in rows), filename
        shutil.copy2(path, assets / filename)
        sources.append({'path':str(path.relative_to(root)), 'sha256':hashlib.sha256(path.read_bytes()).hexdigest(), 'asset':f'assets/data/video-file-report/{filename}'})
        return rows

    def values(row):
        size = Decimal(row['總大小(MB)'])
        assert size >= 0 and size.as_tuple().exponent >= -2
        return {'videos':int(row['數量']), 'duration_seconds':seconds(row['總長度']), 'size_mb':format(size, '.2f')}

    totals = {}
    row_sums = {}
    def summary_rows(filename):
        rows = read(filename)
        label = next(iter(rows[-1].values()))
        assert label.startswith('總計['), filename
        footer = values(rows.pop())
        row_sum = {'videos':sum(int(r['數量']) for r in rows), 'duration_seconds':sum(seconds(r['總長度']) for r in rows), 'size_mb':format(sum(Decimal(r['總大小(MB)']) for r in rows), '.2f')}
        assert row_sum['videos'] == footer['videos'] == 434
        assert row_sum['duration_seconds'] == footer['duration_seconds'] == 232554
        totals[filename] = footer
        row_sums[filename] = {**row_sum, 'footer_minus_rows_mb':format(Decimal(footer['size_mb']) - Decimal(row_sum['size_mb']), '.2f')}
        return rows

    canonical = {name_key(m['name']):m for m in manufacturers}
    assert len(canonical) == len(manufacturers)
    aliases = []
    def manufacturer(value):
        result = canonical[name_key(value)]
        if result['name'] != value and not any(a['source'] == value for a in aliases):
            aliases.append({'source':value, 'database':result['name'], 'manufacturer_id':result['id']})
        return result

    brand_rows = []
    for row in summary_rows('01_by_manufacturer.csv'):
        owner = manufacturer(row['廠商'])
        brand_rows.append({'manufacturer_id':owner['id'], 'manufacturer':owner['name'], **values(row)})
    assert len(brand_rows) == len({r['manufacturer_id'] for r in brand_rows}) == 45

    model_rows = []
    for row in summary_rows('02_by_model.csv'):
        group_id = int(row['needvd_id'])
        group = groups[group_id]
        assert group['manufacturer_id'] in {m['id'] for m in manufacturers}
        model_rows.append({'group_id':group_id, 'name':row['型號'], 'manufacturer_id':group['manufacturer_id'], **values(row)})
    assert len(model_rows) == len({r['group_id'] for r in model_rows}) == 131
    for brand in brand_rows:
        models = [r for r in model_rows if r['manufacturer_id'] == brand['manufacturer_id']]
        assert sum(r['videos'] for r in models) == brand['videos']
        assert sum(r['duration_seconds'] for r in models) == brand['duration_seconds']

    year_rows = [{'year':int(row['年分(上傳)']), **values(row)} for row in summary_rows('03_by_upload_year.csv')]
    assert len(year_rows) == len({r['year'] for r in year_rows}) == 20
    matrix = []
    for row in read('04_upload_year_by_manufacturer_matrix.csv'):
        owner = manufacturer(row['廠商'])
        counts = {int(y):int(n) if n != '-' else 0 for y, n in row.items() if y != '廠商'}
        assert all(n >= 0 for n in counts.values())
        matrix.append({'manufacturer_id':owner['id'], 'counts':counts})
    assert len(matrix) == len({r['manufacturer_id'] for r in matrix}) == 45
    for brand in brand_rows:
        entry = next(r for r in matrix if r['manufacturer_id'] == brand['manufacturer_id'])
        assert sum(entry['counts'].values()) == brand['videos']
    for row in year_rows:
        assert sum(r['counts'][row['year']] for r in matrix) == row['videos']
        row['manufacturers'] = sum(r['counts'][row['year']] > 0 for r in matrix)

    reviews = []
    for row in read('00_match_review.csv'):
        group_id = int(re.search(r'\((\d+)\)$', row['型號']).group(1))
        owner = manufacturer(row['廠商'])
        assert group_id in groups and groups[group_id]['manufacturer_id'] == owner['id']
        reviews.append({'manufacturer_id':owner['id'], 'group_id':group_id, 'title':row['影片標題'], 'match_status':row['比對狀態'], 'year':int(row['upload_year']), 'first_year':int(row['first_year'])})

    retained = [v for v in videos if not v['exclusion']]
    differences = []
    for kind, rows, key, field in [('manufacturer',brand_rows,'manufacturer_id','manufacturer_id'), ('model',model_rows,'group_id','group_id'), ('year',year_rows,'year','year')]:
        for row in rows:
            candidates = [v for v in retained if v[field] == row[key]]
            current = {'videos':len(candidates), 'duration_seconds':sum(v['duration_sec'] or 0 for v in candidates)}
            row['db_retained'] = current
            if current['videos'] != row['videos'] or current['duration_seconds'] != row['duration_seconds']:
                differences.append({'kind':kind, 'key':row[key], 'report_videos':row['videos'], 'db_videos':current['videos'], 'report_duration_seconds':row['duration_seconds'], 'db_duration_seconds':current['duration_seconds']})
    return {'sources':sources, 'manufacturers':brand_rows, 'models':model_rows, 'years':year_rows, 'year_manufacturers':matrix, 'totals':totals, 'row_sums':row_sums, 'match_review':reviews, 'manufacturer_name_aliases':aliases, 'db_retained_differences':differences, 'per_video_sizes_available':False, 'membership':'Aggregate report only. DB retained video lists are comparison candidates; no exact membership is inferred.'}
