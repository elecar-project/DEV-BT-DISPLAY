#!/usr/bin/env python3
"""Export research video metadata and exact transcript matches for the display site.

The SQLite source is read only. Media files, private paths and credentials are not
exported. Same-title videos stay ambiguous rather than linking the wrong recording.
"""
from __future__ import annotations
import argparse, collections, hashlib, json, re, sqlite3, unicodedata
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import parse_qs, urlparse


def canonical_name(value):
    value = re.sub(r'\.(txt|mp4|m4a|wav|mp3|webm)$', '', value or '', flags=re.I)
    if '__' in value:
        value = value.split('__', 1)[1]
    # ASR channel variants name the same recording; strip a channel only when
    # it follows an explicit media-format suffix, never from a video title.
    value = re.sub(r'(\([^)]*(?:fps|H264|AV1|AAC|kbit)[^)]*\))[\s_-]+(?:left|right|mid|side)$', r'\1', value, flags=re.I)
    value = re.sub(r'\([^)]*(?:fps|H264|AV1|AAC|kbit)[^)]*\)', ' ', value, flags=re.I)
    value = unicodedata.normalize('NFKD', value).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', ' ', value.lower()).strip()


def youtube_id(value):
    url = urlparse(value or '')
    if url.hostname in {'youtube.com', 'www.youtube.com', 'm.youtube.com'}:
        candidate = parse_qs(url.query).get('v', [''])[0]
    elif url.hostname == 'youtu.be':
        candidate = url.path.strip('/')
    else:
        return None
    return candidate if re.fullmatch(r'[A-Za-z0-9_-]{11}', candidate) else None


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source-root', type=Path, required=True)
    parser.add_argument('--database', default='#運行BERTopic整理/ver.5.7_EVcar-URL.db')
    parser.add_argument('--audit-output', type=Path)
    args = parser.parse_args()
    root = args.source_root.resolve()
    source = root / args.database
    site = Path(__file__).resolve().parents[1]
    manifest = json.loads((site / 'docs/assets/datasets/manifest.json').read_text())
    db = sqlite3.connect(source.resolve().as_uri() + '?mode=ro', uri=True)
    db.row_factory = sqlite3.Row
    videos = []
    for row in db.execute('''SELECT v.video_id, v.title, v.video_url, v.upload_year,
        v.upload_date, v.duration_sec, v.video_type, v.uploader, v.notes,
        n.needvd_name AS model, m.name AS manufacturer
        FROM video v LEFT JOIN need_vd n ON n.needvd_id = v.needvd_id
        LEFT JOIN manufacturer m ON m.man_id = n.man_id ORDER BY v.video_id'''):
        videos.append({'id': row['video_id'], 'title': row['title'] or f'未命名影片 #{row["video_id"]}',
            'manufacturer': row['manufacturer'], 'model': row['model'],
            'year': row['upload_year'], 'upload_date': row['upload_date'],
            'duration_sec': row['duration_sec'], 'type': row['video_type'],
            'uploader': row['uploader'], 'url': row['video_url'],
            'youtube_id': youtube_id(row['video_url']),
            'exclusion': {'phase': 1, 'reason': row['notes'], 'source': 'DB video.notes'}
                if row['notes'] and '私人影片' in row['notes'] else None})
    assert len(videos) == db.execute('SELECT COUNT(*) FROM video').fetchone()[0]
    assert len({v['id'] for v in videos}) == len(videos)
    db.close()

    # Dataset keys include manufacturer aliases and are not stable across
    # versions. Compare actual TXT filenames using the same title normalizer.
    original_dir = root / '#運行BERTopic整理/#1. 原始文本/01-初始 txt/2. 文字稿－txt'
    retained_dir = root / '#運行BERTopic整理/#2.1 清理後輸入資料集（dataset）/02.0-刪除 20 份無人聲 dataset/05.24_txt-test_deleted(434)'
    def title_key(name):
        return canonical_name(name.replace('⁄', '/').replace('¦', '|'))
    original_files = list(original_dir.glob('*.txt'))
    retained_files = list(retained_dir.glob('*.txt'))
    original = {title_key(path.name) for path in original_files}
    retained = {title_key(path.name) for path in retained_files}
    assert len(original_files) == len(original) == 454
    assert len(retained_files) == len(retained) == 434
    assert retained <= original
    removed = original - retained
    review_path = site / 'docs/assets/data/video-exclusion-reviews.json'
    review_source = json.loads(review_path.read_text())
    reviews = review_source['reviews']
    assert len(reviews) == len(removed) == 20
    assert {review['key'] for review in reviews} == removed
    assert len({review['video_id'] for review in reviews}) == len(reviews)
    for review in reviews:
        matches = [video for video in videos if title_key(video['title']) == review['key']]
        assert len(matches) == 1 and matches[0]['id'] == review['video_id'], review['key']
        video = matches[0]
        assert video['exclusion'] is None, 'Exclusion phases must be disjoint'
        video['exclusion'] = {'phase': 2, 'reason': review['reason'],
            'source': review_source['source']['title'], 'source_url': review['source_url'],
            'review': review['fields']}
    excluded = {phase: sorted(video['id'] for video in videos if video['exclusion'] and video['exclusion']['phase'] == phase) for phase in [1, 2]}
    assert excluded[1] == [19, 86, 87]
    assert len(excluded[2]) == 20
    summary = {'phase1': len(excluded[1]), 'phase2': len(excluded[2]),
        'retained': len(videos) - len(excluded[1]) - len(excluded[2]),
        'initial_texts': len(original_files), 'retained_texts': len(retained_files)}
    assert len(videos) - summary['phase1'] == summary['initial_texts']
    assert summary['retained'] == summary['retained_texts']
    prefixes = {canonical_name(v['manufacturer']) for v in videos if v['manufacturer']}
    prefixes.update({'byd motors', 'mercedes benz', 'karma automotive', 'general motors'})

    def aliases(name):
        canonical = canonical_name(name)
        output = {canonical}
        for prefix in sorted(prefixes, key=len, reverse=True):
            if canonical.startswith(prefix + ' '):
                output.add(canonical[len(prefix) + 1:])
        return output - {''}

    index = collections.defaultdict(set)
    for video in videos:
        for name in aliases(video['title']):
            index[name].add(video['id'])
    links = collections.defaultdict(set)
    audit = []
    for dataset in manifest['datasets']:
        matched = 0; unresolved = []; ambiguous = []
        for file in dataset['files']:
            # Preserve separator boundaries before ASCII normalization.
            name = file['name'].replace('⁄', '/').replace('¦', '|')
            candidates = index.get(canonical_name(name), set())
            if not candidates:
                candidates = set().union(*(index.get(alias, set()) for alias in aliases(name)))
            if len(candidates) == 1:
                matched += 1
            elif len(candidates) > 1:
                ambiguous.append({'key': file['key'], 'video_ids': sorted(candidates)})
            else:
                unresolved.append(file['key'])
            links[file['key']].update(candidates)
        audit.append({'dataset': dataset['id'], 'files': len(dataset['files']),
            'matched': matched, 'unresolved': unresolved, 'ambiguous': ambiguous})
    catalog = {'schema_version': 2, 'generated_at': datetime.now(timezone.utc).isoformat(),
        'source': {'path': str(source.relative_to(root)), 'sha256': hashlib.sha256(source.read_bytes()).hexdigest()},
        'count': len(videos), 'videos': videos, 'exclusion_summary': summary,
        'exclusion_sources': {'initial_txt': str(original_dir.relative_to(root)),
            'retained_txt': str(retained_dir.relative_to(root)),
            'review_snapshot': 'video-exclusion-reviews.json',
            'review_snapshot_sha256': hashlib.sha256(review_path.read_bytes()).hexdigest(),
            'author_review': review_source['source']},
        'text_links': {key: sorted(ids) for key, ids in sorted(links.items())},
        'matching': 'Exact normalized titles; only unique matches auto-link. No fuzzy matches.',
        'dataset_audit': audit}
    output = site / 'docs/assets/data/media-catalog.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + '\n')
    if args.audit_output:
        args.audit_output.parent.mkdir(parents=True, exist_ok=True)
        args.audit_output.write_text(json.dumps({'status': 'passed', 'summary': summary,
            'excluded_video_ids': excluded, 'all_phase2_reviews_unique': True,
            'membership': 'Exact normalized original TXT minus retained TXT, confirmed against DB and author review rows.',
            'source': catalog['source'], 'exclusion_sources': catalog['exclusion_sources']}, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'videos': len(videos), 'playable_youtube_ids': sum(bool(v['youtube_id']) for v in videos),
        'datasets': [{k: (len(v) if isinstance(v, list) else v) for k, v in item.items()} for item in audit]}, ensure_ascii=False))


if __name__ == '__main__':
    main()
