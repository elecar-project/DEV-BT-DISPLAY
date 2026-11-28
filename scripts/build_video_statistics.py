#!/usr/bin/env python3
"""Export read-only DB records and measured video files as separate inventories.

python3 scripts/build_video_statistics.py --source-root /workspaces/Dev-BT
The ALL454 CSV supplies file bytes and microsecond duration. DB size overrides
may use video_id,size_bytes. No audio sizes or aggregate allocations are used.
"""
from __future__ import annotations
import argparse
import collections
import csv
import hashlib
import json
from pathlib import Path
import sqlite3
from decimal import Decimal
from video_file_report import load_file_report
from video_file_inventory import load_video_files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-root', type=Path, required=True)
    parser.add_argument('--video-size-csv', type=Path)
    parser.add_argument('--file-report-dir', type=Path)
    parser.add_argument('--video-files-csv', type=Path)
    parser.add_argument('--audit-output', type=Path)
    args = parser.parse_args()
    root = args.source_root.resolve()
    site = Path(__file__).resolve().parents[1]
    database = root / '#運行BERTopic整理/ver.5.7_EVcar-URL.db'
    catalog = json.loads((site / 'docs/assets/data/media-catalog.json').read_text())
    db_hash = hashlib.sha256(database.read_bytes()).hexdigest()
    assert db_hash == catalog['source']['sha256'], 'Rebuild media-catalog.json from this database first.'
    db = sqlite3.connect(database.as_uri() + '?mode=ro', uri=True)
    db.row_factory = sqlite3.Row
    manufacturers = [dict(r) for r in db.execute('SELECT man_id AS id,name FROM manufacturer ORDER BY name')]
    groups = {r['needvd_id']: {'id': r['needvd_id'], 'manufacturer_id': r['man_id'], 'name': r['needvd_name'], 'energy_codes': set(), 'variants': {}} for r in db.execute('SELECT needvd_id,man_id,needvd_name FROM need_vd ORDER BY needvd_id')}
    ownership_differences = []
    for r in db.execute('''SELECT m.model_id,m.man_id,m.model_name,m.model_year,m.needvd_id,e.etype_code
        FROM model m LEFT JOIN model_energy me ON me.model_id=m.model_id
        LEFT JOIN energy_type e ON e.etype_id=me.etype_id ORDER BY m.model_id,e.etype_id'''):
        group = groups[r['needvd_id']]
        if r['etype_code']:
            group['energy_codes'].add(r['etype_code'])
        # Variant names are contextual; a video's DB relationship identifies
        # its need_vd group, not one specific year/trim/energy variant.
        name = ' '.join((r['model_name'] or '').split())
        variant = group['variants'].setdefault(name, {'name': name, 'years': set(), 'energy_codes': set()})
        if r['model_year'] is not None: variant['years'].add(r['model_year'])
        if r['etype_code']: variant['energy_codes'].add(r['etype_code'])
        if r['man_id'] != group['manufacturer_id']:
            mismatch = {'model_id': r['model_id'], 'model_name': r['model_name'], 'variant_manufacturer_id': r['man_id'], 'group_manufacturer_id': group['manufacturer_id'], 'group_id': group['id']}
            if mismatch not in ownership_differences: ownership_differences.append(mismatch)
    catalog_videos = {v['id']: v for v in catalog['videos']}
    videos = []
    for r in db.execute('SELECT video_id,needvd_id,title,upload_year,duration_sec FROM video ORDER BY video_id'):
        existing = catalog_videos[r['video_id']]
        assert existing['duration_sec'] == r['duration_sec'] and existing['year'] == r['upload_year']
        group = groups[r['needvd_id']]
        videos.append({'id': r['video_id'], 'manufacturer_id': group['manufacturer_id'], 'group_id': group['id'], 'title': existing['title'], 'year': r['upload_year'], 'duration_sec': r['duration_sec'], 'size_bytes': None, 'exclusion': existing['exclusion']})
    db.close()
    sizes_source = None
    if args.video_size_csv:
        source = args.video_size_csv.resolve()
        with source.open(encoding='utf-8-sig', newline='') as handle:
            reader = csv.DictReader(handle)
            assert {'video_id', 'size_bytes'} <= set(reader.fieldnames or []), 'Expected video_id,size_bytes columns with video bytes, not audio sizes.'
            sizes = {}
            for row in reader:
                video_id = int(row['video_id'])
                assert video_id in catalog_videos and video_id not in sizes, ('Unknown or duplicate video ID', video_id)
                if not row['size_bytes'].strip(): continue
                value = int(row['size_bytes'])
                assert value >= 0
                sizes[video_id] = value
        for video in videos: video['size_bytes'] = sizes.get(video['id'])
        sizes_source = {'filename': source.name, 'sha256': hashlib.sha256(source.read_bytes()).hexdigest()}
    rows = []
    for group in groups.values():
        group['energy_codes'] = sorted(group['energy_codes'])
        group['variants'] = [{**v, 'years': sorted(v['years']), 'energy_codes': sorted(v['energy_codes'])} for v in group['variants'].values()]
        group['variants'].sort(key=lambda v: v['name'].casefold())
        rows.append(group)
    report_directory = args.file_report_dir or root / '1113_DATA/.影片資料比對與統計表格'
    file_report = load_file_report(root, report_directory, site, manufacturers, groups, videos)
    inventory_source = args.video_files_csv or root / '1113_DATA/影片大小與長度統計_ALL454.csv'
    inventory = load_video_files(root, inventory_source, site, videos, file_report)
    def summary(subset):
        return {'videos': len(subset), 'manufacturers': len({v['manufacturer_id'] for v in subset}), 'groups': len({v['group_id'] for v in subset}), 'duration_known': sum(v['duration_sec'] is not None for v in subset), 'duration_seconds': sum(v['duration_sec'] or 0 for v in subset), 'size_known': sum(v['size_bytes'] is not None for v in subset), 'size_bytes': sum(v['size_bytes'] or 0 for v in subset)}
    scopes = {
        'all': summary(videos),
        'phase1-removed': summary([v for v in videos if not v['exclusion'] or v['exclusion']['phase'] != 1]),
        'retained': summary([v for v in videos if not v['exclusion']]),
    }
    assert len(videos) == 457 and scopes['phase1-removed']['videos'] == 454 and scopes['retained']['videos'] == 434
    assert scopes['all']['duration_known'] == 454 and scopes['all']['duration_seconds'] == 234610
    assert len(rows) == 173 and len(manufacturers) == 45
    assert all(groups[v['group_id']]['energy_codes'] for v in videos)
    years = []
    for year in sorted({v['year'] for v in videos if v['year'] is not None}):
        years.append({'year': year, **summary([v for v in videos if v['year'] == year])})
    years.append({'year': None, **summary([v for v in videos if v['year'] is None])})
    assert sum(row['videos'] for row in years) == len(videos)
    assert sum(row['duration_seconds'] for row in years) == scopes['all']['duration_seconds']
    reference = json.loads((site / 'docs/assets/data/video-report-reference.json').read_text())
    by_name = {m['name']: m['id'] for m in manufacturers}
    report_differences = []
    for row in reference['rows']:
        row['manufacturer_id'] = by_name[row['manufacturer']]
        current = summary([v for v in videos if v['manufacturer_id'] == row['manufacturer_id'] and not v['exclusion']])
        row['db_retained'] = current
        if current['videos'] != row['videos'] or current['duration_seconds'] != row['duration_seconds']:
            report_differences.append({'manufacturer': row['manufacturer'], 'report_videos': row['videos'], 'db_videos': current['videos'], 'report_duration_seconds': row['duration_seconds'], 'db_duration_seconds': current['duration_seconds']})
    assert len(reference['rows']) == 45 and len({r['manufacturer_id'] for r in reference['rows']}) == 45
    assert sum(r['videos'] for r in reference['rows']) == reference['footer']['videos'] == 434
    assert sum(r['duration_seconds'] for r in reference['rows']) == reference['footer']['duration_seconds'] == 232554
    reference['row_size_sum_mb'] = str(sum(Decimal(r['size_mb']) for r in reference['rows']))
    reference['footer_minus_row_sum_mb'] = str(Decimal(reference['footer']['size_mb']) - Decimal(reference['row_size_sum_mb']))
    reference['db_retained_differences'] = report_differences
    assert {r['manufacturer'] for r in report_differences} == {'Hyundai', 'Toyota'}
    data = {'schema_version': 1, 'sources': {'database': {'path': str(database.relative_to(root)), 'sha256': db_hash}, 'media_catalog_sha256': hashlib.sha256((site / 'docs/assets/data/media-catalog.json').read_bytes()).hexdigest(), 'video_sizes': sizes_source}, 'definitions': {'model_unit': 'need_vd group; do not multiply video counts across model years or trim variants', 'hybrid': ['HYBR', 'PHEV'], 'electric': ['ELEC'], 'classification_overlap': 'A group can occur in both classes; total groups and videos always deduplicate IDs.', 'manufacturer_owner': 'Video -> need_vd.man_id; preserve source ownership differences as audit notes.', 'size_unit': 'MB = 1,000,000 bytes', 'missing_values': 'Keep unknown year, duration and size as null; show coverage for partial sums.'}, 'manufacturers': manufacturers, 'groups': rows, 'videos': videos, 'scopes': scopes, 'year_audit': years, 'report_reference': reference, 'audit': {'model_ownership_differences': ownership_differences, 'model_year_rows': 1217, 'video_groups': len({v['group_id'] for v in videos}), 'unclassified_groups': sum(not g['energy_codes'] for g in rows)}}
    output = site / 'docs/assets/data/video-statistics.json'
    data['schema_version'] = 3
    data['file_report'] = file_report
    data['file_inventory'] = inventory
    data['sources']['video_size_overrides'] = sizes_source
    data['sources']['video_sizes'] = inventory['source']
    data['definitions']['file_duration'] = 'CSV file seconds; aggregate integer microseconds before formatting. DB duration remains unchanged.'
    output.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    audit = {'status': 'passed', 'manufacturers': len(manufacturers), 'db_groups': len(rows), 'scopes': scopes, 'video_size_source': sizes_source, 'missing_size_not_inferred_from_audio': True, 'year_totals_reconcile': True, 'model_ownership_differences': ownership_differences, 'report_reference': {'row_size_sum_mb': reference['row_size_sum_mb'], 'footer_size_mb': reference['footer']['size_mb'], 'footer_minus_row_sum_mb': reference['footer_minus_row_sum_mb'], 'db_retained_differences': report_differences, 'per_video_sizes_inferred': False}}
    audit['file_report'] = {'manufacturers':len(file_report['manufacturers']), 'models':len(file_report['models']), 'upload_years':len(file_report['years']), 'sources':file_report['sources'], 'totals':file_report['totals'], 'row_sums':file_report['row_sums'], 'db_retained_differences':file_report['db_retained_differences'], 'manufacturer_name_aliases':file_report['manufacturer_name_aliases'], 'per_video_sizes_available':False, 'matrix_counts_reconcile':True}
    audit['file_inventory'] = {'source':inventory['source'],'scopes':inventory['scopes'],**inventory['audit']}
    audit['video_size_source'] = inventory['source']
    if args.audit_output: args.audit_output.write_text(json.dumps(audit, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(audit, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
