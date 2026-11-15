#!/usr/bin/env python3
"""Read the supplied charging workbooks without altering the research source.

python3 scripts/build_charging_statistics.py --source-root /workspaces/Dev-BT
The two charging sources retain separate coverage and measurement histories.
"""
from __future__ import annotations

import argparse
import csv
import hashlib
import json
from pathlib import Path
import re
import xml.etree.ElementTree as ET
from zipfile import ZipFile

NS = {'s': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
FIELDS = ['stations', 'ports', 'level1', 'level2', 'dc_fast']


def workbook(path):
    with ZipFile(path) as archive:
        strings = [''.join(si.itertext()) for si in ET.fromstring(archive.read('xl/sharedStrings.xml')).findall('s:si', NS)] if 'xl/sharedStrings.xml' in archive.namelist() else []
        rels = {item.attrib['Id']: item.attrib['Target'] for item in ET.fromstring(archive.read('xl/_rels/workbook.xml.rels'))}
        sheets = {}
        for sheet in ET.fromstring(archive.read('xl/workbook.xml')).find('s:sheets', NS):
            target = rels[sheet.attrib['{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id']]
            target = target.lstrip('/') if target.startswith('/') else 'xl/' + target
            cells = {}
            for cell in ET.fromstring(archive.read(target)).findall('s:sheetData/s:row/s:c', NS):
                value = cell.find('s:v', NS)
                if value is not None:
                    value = strings[int(value.text)] if cell.attrib.get('t') == 's' else value.text
                elif cell.find('s:is', NS) is not None:
                    value = ''.join(cell.find('s:is', NS).itertext())
                else:
                    continue
                cells[cell.attrib['r']] = value
            sheets[sheet.attrib['name']] = cells
        return sheets


def number(value):
    if value is None or not str(value).strip():
        return None
    result = float(str(value).replace(',', '').strip())
    assert result >= 0 and result.is_integer(), value
    return int(result)


def electric(cells, row, year):
    result = dict.fromkeys(FIELDS)
    value = cells.get(f'E{row}')
    if year < 2014:
        result['stations' if year <= 2010 else 'ports'] = number(value)
    else:
        counts = [number(part) for part in str(value).split('|')]
        levels = [number(part) for part in str(cells[f'E{row + 1}']).split('|')]
        assert len(counts) == 2 and len(levels) == 3, (year, row)
        result.update(dict(zip(['stations', 'ports'], counts)))
        result.update(dict(zip(['level1', 'level2', 'dc_fast'], levels)))
    result['dc_share'] = round(result['dc_fast'] / result['ports'] * 100, 6) if result['ports'] and result['dc_fast'] is not None else None
    return result


def write_csv(path, fields, rows):
    with path.open('w', encoding='utf-8-sig', newline='') as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader(); writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-root', required=True, type=Path)
    parser.add_argument('--audit-output', type=Path)
    args = parser.parse_args()
    site = Path(__file__).resolve().parents[1]
    root = args.source_root.resolve()
    output = site / 'docs/assets/data'
    public_path = root / '1113_DATA/10972_public_ev_charging_infrastructure_4-4-24.xlsx'
    historical_path = root / '1113_DATA/historical-station-counts.xlsx'
    public_sheets = workbook(public_path)
    historical_sheets = workbook(historical_path)
    codes = {row['name']: row['code'] for row in json.loads((output / 'geo/state-codes.json').read_text())['states']}
    public_cells = public_sheets['EV Charging Infrastructure']
    assert public_cells['C3'] == 'EV Charging Ports' and public_cells['D3'] == 'Station Locations'
    public = {}
    for ref, value in public_cells.items():
        if re.fullmatch(r'B\d+', ref) and str(value).isdigit() and 2000 <= int(value) <= 2100:
            row = int(ref[1:]); year = int(value)
            public[year] = {'ports': number(public_cells[f'C{row}']), 'stations': number(public_cells[f'D{row}']), 'stations_estimated': year <= 2013}
    industry = json.loads((output / 'statistics.json').read_text())
    sales = {row['year']: {key: row[key] for key in ['sales', 'hev', 'phev', 'ev', 'hybrid']} for row in industry['workbook']['rows']}
    for row in sales.values():
        if row['ev'] is not None:
            row['plugin'] = row['ev'] + row['phev']
            assert row['sales'] == row['hev'] + row['phev'] + row['ev']
    years = sorted(int(year) for year in historical_sheets if year.isdigit())
    assert years == sorted(public) == list(range(2007, 2024))
    national, states, mismatches, level_differences = [], [], [], []
    version_differences = []
    for year in years:
        cells = historical_sheets[str(year)]
        total_row = next(int(ref[1:]) for ref, value in cells.items() if ref.startswith('A') and value == 'Total')
        total = electric(cells, total_row, year)
        year_states = []
        for ref, name in cells.items():
            if not re.fullmatch(r'A\d+', ref) or name not in codes:
                continue
            row = {'year': year, 'name': name, 'code': codes[name], **electric(cells, int(ref[1:]), year), 'data_note': ''}
            year_states.append(row)
            if year >= 2014:
                delta = row['ports'] - sum(row[key] for key in ['level1', 'level2', 'dc_fast'])
                if delta:
                    level_differences.append({'year': year, 'code': row['code'], 'ports_minus_levels': delta})
                if delta < 0:
                    row['dc_share'] = None
                    row['data_note'] = '原表分級合計高於充電埠總數；原值保留，DC 占比不計算。'
        assert len(year_states) == 51 and len({r['code'] for r in year_states}) == 51, year
        for key in FIELDS:
            if total[key] is None:
                assert all(row[key] is None for row in year_states)
            else:
                assert all(row[key] is not None for row in year_states), (year, key)
                summed = sum(row[key] for row in year_states)
                if summed != total[key]:
                    mismatches.append({'year': year, 'metric': key, 'reported_total': total[key], 'state_sum': summed})
        states.extend(year_states)
        national.append({'year': year, 'public': public[year], 'historical': total, 'sales': sales[year]})
        version_differences.append({'year': year, 'public_stations': public[year]['stations'], 'historical_stations': total['stations'], 'public_ports': public[year]['ports'], 'historical_ports': total['ports']})
    assert len(national) == 17 and len(states) == 867
    assert national[-1]['public']['stations'] == 64641
    assert national[-1]['historical']['stations'] == 64315
    assert national[-1]['historical']['ports'] == 176032
    metadata = {
        'public': {'path': str(public_path.relative_to(root)), 'sheet': 'EV Charging Infrastructure', 'coverage': 'public', 'sha256': hashlib.sha256(public_path.read_bytes()).hexdigest()},
        'historical': {'path': str(historical_path.relative_to(root)), 'sheets': [str(y) for y in years], 'coverage': 'public and private non-residential', 'sha256': hashlib.sha256(historical_path.read_bytes()).hexdigest()},
        'sales': {'path': '1113_DATA/銷售量_1999-2024.xlsx', 'sheet': '1-19', 'derived_from': 'statistics.json workbook.rows'},
        'map': {'geometry': 'https://cdn.plot.ly/un/usa_110m.json', 'state_codes': 'https://raw.githubusercontent.com/plotly/datasets/master/2014_usa_states.csv'},
    }
    audit = {'status': 'passed', 'years': years, 'state_year_rows': len(states), 'states_per_year': 51, 'totals_vs_states': mismatches, 'ports_vs_level_sum_differences': level_differences, 'source_version_comparison': version_differences,
             'null_rules': {'historical_ports': 'not provided for 2007–2010', 'historical_stations': 'not provided for 2011–2013', 'historical_levels': 'not provided before 2014'}, 'sources': metadata}
    data = {'schema_version': 1, 'years': years, 'national': national, 'states': states, 'sources': metadata, 'audit': {'totals_vs_states': mismatches, 'ports_vs_level_sum_difference_rows': len(level_differences), 'level_sum_exceeds_ports': [row for row in level_differences if row['ports_minus_levels'] < 0]}}
    (output / 'charging-statistics.json').write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')) + '\n')
    national_csv = []
    for row in national:
        item = {'year': row['year'], 'public_stations': row['public']['stations'], 'public_ports': row['public']['ports'], 'public_stations_estimated': row['public']['stations_estimated']}
        item.update({'historical_' + key: row['historical'][key] for key in FIELDS})
        item.update({'annual_sales_' + key: value for key, value in row['sales'].items()})
        national_csv.append(item)
    write_csv(output / 'charging-national.csv', list(national_csv[0]), national_csv)
    write_csv(output / 'charging-states.csv', ['year', 'name', 'code', *FIELDS, 'dc_share', 'data_note'], states)
    if args.audit_output:
        args.audit_output.parent.mkdir(parents=True, exist_ok=True)
        args.audit_output.write_text(json.dumps(audit, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'national_years': len(national), 'state_year_rows': len(states), 'totals_vs_states': mismatches, 'level_difference_rows': len(level_differences), 'negative_level_differences': sum(row['ports_minus_levels'] < 0 for row in level_differences)}, ensure_ascii=False))


if __name__ == '__main__':
    main()
