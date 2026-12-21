"""Independent offline challenge reconciliation and negative probes (not BigQuery execution)."""
import json
import re
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'content/resources/ga4-bigquery-practical'
rows = json.loads((ROOT/'challenge-fixture.json').read_text(encoding='utf8'))['events']
setup = (ROOT/'challenge-setup.sql').read_text(encoding='utf8')
solution = (ROOT/'challenge-solution.sql').read_text(encoding='utf8')
starter = (ROOT/'challenge-starter.sql').read_text(encoding='utf8')

def lit(v):
    if v is None: return 'NULL'
    if isinstance(v, str): return "'"+v.replace("'", "''")+"'"
    if isinstance(v, list): return '['+', '.join(lit(x) for x in v)+']'
    if isinstance(v, dict): return 'STRUCT('+', '.join(f'{lit(x)} AS {k}' for k,x in v.items())+')'
    return str(v)

# Compare every SQL STRUCT literal with an independent JSON serialization, not just counts.
assert re.findall(r'^  STRUCT\(.*\)(?:,)?$', setup, re.M) == [
    '  '+lit(r)+(',' if i<len(rows)-1 else '') for i,r in enumerate(rows)]
assert setup.index('DECLARE') < setup.index('CREATE TEMP TABLE')
assert not re.search(r'^\s*(?:BEGIN TRANSACTION|DELETE FROM|INSERT INTO)\b', setup+solution+starter, re.I|re.M)
assert 'SUM(DISTINCT AMOUNT)' not in solution.upper()
assert 'traffic_source.source' not in solution
assert 'TODO' in starter and 'challenge_transactions' not in starter
assert len({r['event_id'] for r in rows}) == len(rows)
for r in rows:
    assert datetime.fromtimestamp(r['event_timestamp']/1_000_000,timezone.utc).strftime('%Y%m%d') == r['event_date']
    assert len([p for p in r['event_params'] if p['key']=='ga_session_id']) <= 1

def reconcile(events, start='20260401'):
    sessions = defaultdict(list)
    for r in events:
        sid = next((p['value']['int_value'] for p in r['event_params'] if p['key']=='ga_session_id'),None)
        if r['user_pseudo_id'] is not None and sid is not None:
            sessions[(r['user_pseudo_id'],sid)].append(r)
    session_meta = {}
    mart = defaultdict(lambda: dict(sessions=0,purchasing_sessions=0,transactions=0,gross_revenue=0,refund_events=0,refund_amount=0))
    for key, group in sessions.items():
        first = min(group,key=lambda r:(r['event_timestamp'],r['event_id']))
        if first['event_date'] < start:
            continue
        dims = (first['event_date'],first['curated_session_source'] or '(unknown)',first['device']['category'] or '(unknown)')
        session_meta[key] = dims
        mart[dims]['sessions'] += 1
        mart[dims]['purchasing_sessions'] += any(r['event_name']=='purchase' for r in group)
    purchases = defaultdict(list)
    for key,group in sessions.items():
        for r in group:
            if key in session_meta and r['event_date'] >= start and r['event_name']=='purchase' and r['transaction_id'] is not None:
                purchases[r['transaction_id']].append((key,r))
    transactions = {tx:min(group,key=lambda pair:(pair[1]['event_timestamp'],pair[1]['event_id'])) for tx,group in purchases.items()}
    for key,r in transactions.values():
        d=mart[session_meta[key]]; d['transactions']+=1;d['gross_revenue']+=r['amount']
    for r in events:
        if r['event_date'] >= start and r['event_name']=='refund' and r['transaction_id'] in transactions:
            key,_=transactions[r['transaction_id']]
            dims=(r['event_date'],*session_meta[key][1:])
            d=mart[dims];d['refund_events']+=1;d['refund_amount']+=r['amount']
    result=[]
    for (day,source,device),d in sorted(mart.items()):
        result.append(dict(report_date=day,session_source=source,device_category=device,**d,
            purchase_session_rate=d['purchasing_sessions']/d['sessions'] if d['sessions'] else None,
            net_revenue=d['gross_revenue']-d['refund_amount']))
    summary=dict(raw_events=len(events),eligible_sessions=len(session_meta),purchase_events=sum(r['event_name']=='purchase' and r['event_date'] >= start for r in events),transactions=len(transactions),item_occurrences=sum(len(r['items']) for _,r in transactions.values()),refund_events=sum(x['refund_events'] for x in result),gross=sum(x['gross_revenue'] for x in result),refund=sum(x['refund_amount'] for x in result),missing_key_events=sum(r['user_pseudo_id'] is None or not any(p['key']=='ga_session_id' and p['value']['int_value'] is not None for p in r['event_params']) for r in events))
    return dict(summary=summary, mart=result)

expected = reconcile(rows)
assert len({r['event_date'] for r in rows}) >= 30
assert any(r['arrival_date']>r['event_date'] for r in rows)
assert any(r['curated_session_source'] is None for r in rows)
assert expected['summary']['purchase_events']>expected['summary']['transactions']
assert expected['summary']['item_occurrences']>expected['summary']['transactions']
assert len([r for r in rows if r['event_name']=='refund' and r['transaction_id']=='C0']) >= 3
assert len({r['transaction_id'] for r in rows if r['event_name']=='purchase' and r['amount']==40})>1
assert any(len({r['event_date'] for r in rows if r['user_pseudo_id']==user})>1 for user in ['night'])
# Probes fail on the specific invariant, not just a lexical token.
s=expected['summary']
assert sum(set(r['amount'] for r in rows if r['event_name']=='purchase' and r['amount'] is not None)) != s['gross']  # SUM(DISTINCT amount)
assert sum(r['amount'] for r in rows if r['event_name']=='purchase' and r['user_pseudo_id'] is not None) != s['gross']  # repeated purchase
assert sum(r['amount']*len(r['items']) for r in rows if r['event_name']=='purchase' and r['user_pseudo_id'] is not None) != s['gross'] # item fan-out
assert sum(max([r['amount'] for r in rows if r['event_name']=='refund' and r['transaction_id']==tx],default=0) for tx in {r['transaction_id'] for r in rows if r['event_name']=='refund'}) != s['refund'] # only latest refund
changed = reconcile(rows, '20260402')
assert changed['summary']['eligible_sessions'] == s['eligible_sessions']-3
assert changed['summary']['transactions'] == s['transactions']-2
assert changed['summary']['refund'] == 0
assert all(r['session_source']!='social' for r in changed['mart'])
assert changed['summary'] != s # changed-window boundary probe
assert reconcile([r for r in rows if r['event_id']!='c0-retry'])['summary']['purchase_events'] != s['purchase_events'] # duplicate probe
# Separate immutable expected output; changing fixture alone must not silently rewrite the target.
locked = ROOT/'challenge-expected.json'
assert locked.exists(), 'locked reconciliation missing; never regenerate implicitly'
assert json.loads(locked.read_text(encoding='utf8')) == expected, 'locked reconciliation drift'
print('challenge fixture parity, UTC dates, locked reconciliation and 5 negative probes PASS:',s, 'mart rows',len(expected['mart']))
