"""Match measured video files to DB metadata without duplicating physical files."""
import collections
import csv
from decimal import Decimal
import hashlib
import html
import re
import shutil
import unicodedata


def filename_title(value):
    return re.sub(r'\s*\(\d{3,4}p[^)]*\)\.mp4$', '', value, flags=re.I)


def title_key(value):
    return re.sub(r'[\W_]+', '', html.unescape(unicodedata.normalize('NFKC', value)).casefold())


def load_video_files(root, source, site, videos, file_report):
    with source.open(encoding='utf-8-sig', newline='') as handle:
        reader = csv.DictReader(handle)
        required = {'編號','影片檔名','檔案大小(Bytes)','檔案大小(MB)','影片長度(秒)','影片長度(HH:MM:SS.mmm)','相對路徑'}
        assert required <= set(reader.fieldnames or [])
        rows = list(reader)
    by_title = collections.defaultdict(list)
    for video in videos:
        by_title[title_key(video['title'])].append(video)
    reviews = {title_key(r['title']):r for r in file_report['match_review']}
    files = []
    matched_ids = set()
    used_titles, used_paths, used_numbers = set(), set(), set()
    duration_differences = []
    for row in rows:
        number = int(row['編號'])
        title = filename_title(row['影片檔名'])
        key = title_key(title)
        assert key and key not in used_titles and number not in used_numbers and row['相對路徑'] not in used_paths, ('Duplicate physical file identity',number)
        used_titles.add(key); used_numbers.add(number); used_paths.add(row['相對路徑'])
        size = int(row['檔案大小(Bytes)'])
        duration = Decimal(row['影片長度(秒)'])
        micros = duration * 1000000
        assert size >= 0 and duration.is_finite() and duration >= 0 and micros == micros.to_integral_value()
        assert Decimal(size) / 1000000 == Decimal(row['檔案大小(MB)'])
        h, m, s = row['影片長度(HH:MM:SS.mmm)'].split(':')
        shown_duration = int(h) * 3600 + int(m) * 60 + Decimal(s)
        assert abs(shown_duration-duration) <= Decimal('0.000501')
        candidates = by_title.get(key, [])
        video_id = None
        if candidates:
            # Multiple DB rows can describe one physical file. Only unanimous
            # metadata may be reused; the DB identity remains unresolved.
            fields = ['manufacturer_id','group_id','year','exclusion']
            assert all(all(v[field] == candidates[0][field] for v in candidates) for field in fields), ('Conflicting metadata',number)
            metadata = {field:candidates[0][field] for field in fields}
            status = 'title_unique' if len(candidates) == 1 else 'db_ambiguous'
            if len(candidates) == 1:
                video = candidates[0]
                video_id = video['id']
                assert video_id not in matched_ids
                matched_ids.add(video_id)
                assert video['size_bytes'] in [None,size], ('Conflicting supplied bytes',video_id)
                video.update(size_bytes=size, file_duration_sec=float(duration), file_duration_us=int(micros), file_index=number, filename=row['影片檔名'])
                if video['duration_sec'] is not None and abs(duration-Decimal(str(video['duration_sec']))) >= 2:
                    duration_differences.append({'video_id':video_id,'file_index':number,'title':video['title'],'db_duration_seconds':video['duration_sec'],'file_duration_seconds':float(duration),'difference_seconds':float(duration-Decimal(str(video['duration_sec'])))})
        else:
            assert key in reviews, ('File has no DB or author-reviewed metadata',number,row['影片檔名'])
            review = reviews[key]
            metadata = {field:review[field] for field in ['manufacturer_id','group_id','year']}
            metadata['exclusion'] = None
            status = 'manual_model_only'
        files.append({'kind':'file','id':f'file-{number}','file_index':number,'filename':row['影片檔名'],'relative_path':row['相對路徑'],'title':title,'video_id':video_id,'candidate_video_ids':[v['id'] for v in candidates],'match_status':status,**metadata,'duration_sec':float(duration),'duration_us':int(micros),'size_bytes':size})
    files.sort(key=lambda r:r['file_index'])
    retained = [f for f in files if not f['exclusion']]
    assert len(files) == 454 and len(retained) == 434
    assert len([f for f in files if f['exclusion']]) == 20
    # Check cohort counts against every independently supplied aggregate row.
    for report_key, field in [('manufacturers','manufacturer_id'),('models','group_id'),('years','year')]:
        assert {f[field] for f in retained} == {r[field] for r in file_report[report_key]}
        for row in file_report[report_key]:
            assert sum(f[field] == row[field] for f in retained) == row['videos'], (report_key,row)
    for row in file_report['year_manufacturers']:
        for year, count in row['counts'].items():
            assert sum(f['manufacturer_id'] == row['manufacturer_id'] and f['year'] == int(year) for f in retained) == count
    def summary(items):
        return {'files':len(items),'manufacturers':len({f['manufacturer_id'] for f in items}),'groups':len({f['group_id'] for f in items}),'duration_us':sum(f['duration_us'] for f in items),'size_bytes':sum(f['size_bytes'] for f in items)}
    asset = 'assets/data/video-file-report/files-all454.csv'
    shutil.copy2(source,site/'docs'/asset)
    source_record = {'path':str(source.relative_to(root)),'sha256':hashlib.sha256(source.read_bytes()).hexdigest(),'asset':asset}
    return {'source':source_record,'files':files,'scopes':{'all':summary(files),'retained':summary(retained)},'audit':{'unique_db_matches':len(matched_ids),'manual_model_only':[f['file_index'] for f in files if f['match_status']=='manual_model_only'],'ambiguous_db_files':[{'file_index':f['file_index'],'candidate_video_ids':f['candidate_video_ids']} for f in files if f['match_status']=='db_ambiguous'],'db_rows_without_unique_file':[v['id'] for v in videos if v['id'] not in matched_ids],'duration_differences_at_least_2_seconds':duration_differences,'all_report_cohort_counts_and_matrix_cells_match':True,'physical_files_never_duplicated_for_db_candidates':True}}
