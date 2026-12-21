"""Generate the independent, deterministic GA4-like nested challenge fixture."""
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

ROOT = Path(__file__).parent
rows = []
base = datetime(2026, 4, 1, tzinfo=timezone.utc)

def add(day, hour, event_id, name, user, sid, source, device, tx=None, amount=None, items=None, arrival=0):
    stamp = base + timedelta(days=day, hours=hour)
    params = [{'key': 'ga_session_id', 'value': {'int_value': sid, 'string_value': None}}] if sid is not None else []
    rows.append(dict(event_date=stamp.strftime('%Y%m%d'), event_timestamp=int(stamp.timestamp()*1_000_000), arrival_date=(stamp+timedelta(days=arrival)).strftime('%Y%m%d'), event_id=event_id, event_name=name, user_pseudo_id=user, device={'category': device}, traffic_source={'source': 'first_user_only'}, curated_session_source=source, event_params=params, transaction_id=tx, amount=amount, items=items or []))

for n in range(35):
    add(n, 10, f'c{n}-start', 'session_start', f'c{n}', 1000+n, 'search', 'mobile')
    add(n, 11, f'd{n}-start', 'session_start', f'd{n}', 2000+n, None if n == 5 else 'email', 'desktop')
    if n % 4 == 0:
        add(n, 12, f'c{n}-buy', 'purchase', f'c{n}', 1000+n, 'search', 'mobile', f'C{n}', 40, [{'item_id': 'A', 'quantity': 1, 'price': 15}, {'item_id': 'B', 'quantity': 1, 'price': 25}] if n == 0 else [{'item_id': 'A', 'quantity': 1, 'price': 40}], 3 if n == 0 else 0)
add(0, 12, 'c0-retry', 'purchase', 'c0', 1000, 'search', 'mobile', 'C0', 40, [{'item_id': 'A', 'quantity': 1, 'price': 15}, {'item_id': 'B', 'quantity': 1, 'price': 25}])
add(1, 13, 'd1-buy', 'purchase', 'd1', 2001, 'email', 'desktop', 'D1', 40, [{'item_id': 'X', 'quantity': 1, 'price': 40}])
add(2, 8, 'c0-ref1', 'refund', 'c0', 1000, 'search', 'mobile', 'C0', 5)
add(3, 8, 'c0-ref2', 'refund', 'c0', 1000, 'search', 'mobile', 'C0', 7)
add(34, 8, 'c0-ref3', 'refund', 'c0', 1000, 'search', 'mobile', 'C0', 3)
add(0, 23, 'night-start', 'session_start', 'night', 9999, 'social', 'tablet')
add(1, 0, 'night-buy', 'purchase', 'night', 9999, 'social', 'tablet', 'NIGHT', 18, [{'item_id': 'N', 'quantity': 1, 'price': 18}])
add(4, 9, 'missing-user', 'purchase', None, 3000, None, 'tablet', 'ORPHAN', 99)
add(6, 9, 'missing-sid', 'session_start', 'missing', None, None, 'mobile')
rows.sort(key=lambda r: (r['event_timestamp'], r['event_id']))
(ROOT/'challenge-fixture.json').write_text(json.dumps({'events': rows}, indent=2, ensure_ascii=False)+'\n', encoding='utf8')

def literal(v):
    if v is None: return 'NULL'
    if isinstance(v, str): return "'"+v.replace("'", "''")+"'"
    if isinstance(v, list): return '['+', '.join(literal(x) for x in v)+']'
    if isinstance(v, dict): return 'STRUCT('+', '.join(f'{literal(x)} AS {k}' for k,x in v.items())+')'
    return str(v)

sql = """-- Synthetic GA4-like fixture; curated_session_source is NOT a native GA4 export field.
-- Run setup + starter or solution as ONE BigQuery Console script; TEMP tables expire.
-- No cloud query has been executed or authorized. Inspect query cost before adapting to real tables.
DECLARE start_date STRING DEFAULT '20260401';
DECLARE end_date STRING DEFAULT '20260505';
CREATE TEMP TABLE challenge_raw AS SELECT * FROM UNNEST([\n""" + ',\n'.join('  '+literal(r) for r in rows) + "\n]);\nCREATE TEMP TABLE challenge_events AS SELECT * FROM challenge_raw WHERE event_date BETWEEN start_date AND end_date;\n"
(ROOT/'challenge-setup.sql').write_text(sql, encoding='utf8')
print(f'generated {len(rows)} nested events across 35 UTC days')
