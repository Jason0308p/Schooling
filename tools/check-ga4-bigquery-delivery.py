#!/usr/bin/env python3
"""Independent stage-5 fixture arithmetic and SQL-asset contract checks; no cloud calls."""
import json
import re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / 'content/resources/ga4-bigquery-practical'
fixture = json.loads((BASE / 'delivery-fixture.json').read_text(encoding='utf-8'))['snapshots']
sql = (BASE / 'delivery-rebuild.sql').read_text(encoding='utf-8')
qa = (BASE / 'delivery-qa.sql').read_text(encoding='utf-8')


def result(rows, start='20260301', end='20260304'):
    selected = {}
    for row in rows:
        if start <= row['event_date'] < end and row['arrival'] <= '20260303':
            old = selected.get(row['event_id'])
            if old is not None:
                assert old == row, 'conflicting replay requires explicit version precedence'
            selected[row['event_id']] = row
    sessions = defaultdict(bool)
    for r in selected.values():
        if r['user'] is None or r['sid'] is None:
            continue
        key = (r['event_date'], r['source'] or '(unknown)', r['device'], r['user'], r['sid'])
        sessions[key] |= r['purchase']
    groups = defaultdict(lambda: [0, 0])
    for key, purchasing in sessions.items():
        bucket = groups[key[:3]]
        bucket[0] += 1
        bucket[1] += purchasing
    return dict(groups), selected

initial, _ = result(fixture['initial'])
replay, unique = result(fixture['replay'])
changed, _ = result(fixture['changed'])
expanded, _ = result(fixture['changed'], start='20260228')
assert initial == {('20260301', 'search', 'mobile'): [1, 1], ('20260302', '(unknown)', 'desktop'): [1, 0], ('20260303', 'email', 'mobile'): [1, 0]}
assert replay == {('20260301', 'search', 'mobile'): [1, 1], ('20260302', '(unknown)', 'desktop'): [1, 1], ('20260303', 'email', 'mobile'): [1, 0]}
assert changed == replay and expanded[('20260228', 'social', 'tablet')] == [1, 0]
assert sum(v[0] for v in expanded.values()) == 4
assert sum(v[1] for v in expanded.values()) == 2
assert sum(r['purchase'] for r in unique.values()) == 3
assert sum(r['purchase'] for r in fixture['replay'] if r['event_date'] == '20260303') == 0
assert result(fixture['replay'] + fixture['replay'])[0] == replay
# Compare literal fixture rows against SQL STRUCT entries (including duplicate replay).
block = sql.split('UNNEST([', 1)[1].split(']);', 1)[0]
pattern = re.compile(r"\('([^']+)', DATE '(\d{4}-\d\d-\d\d)', DATE '(\d{4}-\d\d-\d\d)', '([^']+)', (\d+), (?:'([^']+)'|CAST\(NULL AS STRING\)), '([^']+)', (TRUE|FALSE)\)")
parsed = [(i, d.replace('-', ''), a.replace('-', ''), u, int(s), src or None, dev, p == 'TRUE') for i,d,a,u,s,src,dev,p in pattern.findall(block)]
# First STRUCT uses aliases; normalize that opening separately.
first = ('s1', '20260301', '20260301', 'u1', 1, 'search', 'mobile', False)
expected = [(r['event_id'], r['event_date'], r['arrival'], r['user'], r['sid'], r['source'], r['device'], r['purchase']) for r in fixture['replay']]
assert [first] + parsed == expected, 'SQL fixture drift'
assert sql.index('DECLARE start_day') < sql.index('CREATE TEMP TABLE raw_events'), 'BigQuery DECLARE must precede statements'
assert '-- BEGIN TRANSACTION;' in sql and not re.search(r'(?m)^BEGIN TRANSACTION;', sql), 'production transaction must remain commented'
for token in ('CREATE TEMP TABLE rebuilt', 'ROW_NUMBER()', 'PARTITION BY event_id', 'end_exclusive', 'arrival_day <= observed_through', 'SAFE_DIVIDE', '_TABLE_SUFFIX BETWEEN', 'dry-run', '-- DELETE FROM', '-- INSERT INTO'):
    assert token in sql, token
for token in ('FULL OUTER JOIN', 'COUNT(DISTINCT', 'IS DISTINCT FROM', 'source_values > 1', 'missing_key_rows', 'duplicate_event_ids', 'late_arrivals', 'duplicated_mart_keys'):
    assert token in qa, token
for name in ('l01.md', 'l02.md'):
    body = (ROOT / 'content/courses/ga4-bigquery-practical/units/u05' / name).read_text(encoding='utf-8')
    assert 'rubric' in body and '改條件' in body and 'delivery-' in body
print('stage5 fixture/replay/window/SQL-asset checks passed; native BigQuery execution not verified')
