"""Independent fixture arithmetic; no BigQuery execution or SQL-result self-comparison."""
import json
from collections import defaultdict
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESOURCE = ROOT / 'content/resources/ga4-bigquery-practical'

def evaluate(rows):
    days = defaultdict(list)
    sessions = defaultdict(list)
    source_duplicates = 0
    exploded = 0
    for row in rows:
        days[row['event_date']].append(row)
        params = row['event_params']
        source_duplicates += sum(p['key'] == 'source' for p in params) > 1
        exploded += len(params) * max(1, len(row['items']))
        sid = next((p['value'].get('int_value') for p in params if p['key'] == 'ga_session_id'), None)
        if row['user_pseudo_id'] is not None and sid is not None:
            sessions[(row['user_pseudo_id'], sid)].append(row)
    daily = {}
    for day, group in sorted(days.items()):
        purchases = [r for r in group if r['event_name'] == 'purchase']
        daily[day] = dict(raw_events=len(group), null_users=sum(r['user_pseudo_id'] is None for r in group),
            null_session_ids=sum(not any(p['key'] == 'ga_session_id' for p in r['event_params']) for r in group),
            purchase_events=len(purchases), distinct_transactions=len({r['ecommerce']['transaction_id'] for r in purchases}),
            purchase_item_occurrences=sum(len(r['items']) for r in purchases))
    return dict(daily=daily, duplicate_source_keys=source_duplicates, exploded_rows=exploded,
        cross_day_sessions={f'{user}:{sid}':len({r['event_date'] for r in group}) for (user,sid),group in sessions.items() if len({r['event_date'] for r in group}) > 1},
        session_count=len(sessions))

def stage_and_sessions(rows):
    """Independent nested-data model, not a SQL engine or SQL result comparison."""
    staged = []
    for row in rows:
        params = row['event_params']
        sid_values = [p['value'].get('int_value') for p in params if p['key'] == 'ga_session_id']
        staged.append(dict(day=row['event_date'], timestamp=row['event_timestamp'],
            user=row['user_pseudo_id'], sid=sid_values[0] if len(sid_values) == 1 else None,
            sid_count=len(sid_values), source_count=sum(p['key'] == 'source' for p in params),
            name=row['event_name'], device=(row.get('device') or {}).get('category')))
    groups = defaultdict(list)
    for event in staged:
        if event['user'] is not None and event['sid'] is not None:
            groups[(event['user'], event['sid'])].append(event)
    facts = {}
    for key, events in groups.items():
        first = min(events, key=lambda e: (e['timestamp'], e['day'], e['device'] or ''))
        facts[key] = (first['day'], len(events), len({e['day'] for e in events}),
                      any(e['name'] == 'purchase' for e in events), first['device'])
    excluded = sum(e['user'] is None or e['sid'] is None for e in staged)
    return staged, facts, excluded

def transaction_metrics(rows):
    """Reconstruct independently from JSON; no SQL engine or reference output used."""
    purchases = [r for r in rows if r['name'] == 'purchase' and r['transaction'] is not None]
    selected = {}
    for row in purchases:
        key = row['transaction']
        if key not in selected or (row['ts'], row['event_id']) < (selected[key]['ts'], selected[key]['event_id']):
            selected[key] = row
    items = [(t, offset, item, qty) for t, row in sorted(selected.items())
             for offset, (item, qty) in enumerate(row['items'])]
    gross = sum(r['amount'] for r in selected.values())
    refund = sum(r['amount'] for r in rows if r['name'] == 'refund')
    return dict(events=len(purchases), transactions=len(selected),
                purchasing_sessions=len({(r['user'], r['sid']) for r in selected.values()
                                         if r['user'] is not None and r['sid'] is not None}),
                gross=gross, refund=refund, net=gross-refund, items=items,
                units=sum(qty for _, _, _, qty in items),
                wrong_raw=sum(r['amount'] for r in purchases),
                wrong_distinct=sum({r['amount'] for r in purchases}),
                wrong_join_rows=sum(len(selected[r['transaction']]['items']) for r in purchases),
                wrong_join_amount=sum(r['amount'] * len(selected[r['transaction']]['items']) for r in purchases))

def check_transactions():
    rows = json.loads((RESOURCE/'transaction-fixture.json').read_text(encoding='utf-8'))['events']
    setup = (RESOURCE/'transaction-setup.sql').read_text(encoding='utf-8')
    q = lambda v: 'NULL' if v is None else "'" + str(v).replace("'", "''") + "'"
    for row in rows:
        assert datetime.fromtimestamp(row['ts'] / 1_000_000, timezone.utc).strftime('%Y%m%d') == row['day'], row['event_id']
        items = '[' + ','.join(f'STRUCT({q(i)} AS item_id, {qty} AS quantity)' for i,qty in row['items']) + ']'
        literal = (f"STRUCT({q(row['event_id'])} AS event_id, {q(row['day'])} AS event_date, "
                   f"{row['ts']} AS event_timestamp, {q(row['user'])} AS user_pseudo_id, "
                   f"{row['sid']} AS ga_session_id, {q(row['name'])} AS event_name, "
                   f"{q(row['transaction'])} AS transaction_id, "
                   f"{row['amount'] if row['amount'] is not None else 'NULL'} AS amount, {items} AS items)")
        assert setup.count(literal) == 1, row['event_id']
    assert setup.count(' AS event_id') == len(rows)
    assert "DECLARE start_date STRING DEFAULT '20260102'" in setup
    assert "DECLARE end_date STRING DEFAULT '20260103'" in setup
    assert 'WHERE event_date BETWEEN start_date AND end_date' in setup
    metrics = transaction_metrics(rows)
    assert {k:metrics[k] for k in ('events','transactions','purchasing_sessions','gross','refund','net','units',
                                   'wrong_raw','wrong_distinct','wrong_join_rows','wrong_join_amount')} == {
        'events':4,'transactions':3,'purchasing_sessions':2,'gross':75,'refund':15,'net':60,
        'units':5,'wrong_raw':105,'wrong_distinct':45,'wrong_join_rows':6,'wrong_join_amount':165}
    assert metrics['items'] == [('T1',0,'a',1),('T1',1,'b',2),('T2',0,'c',1),('T3',0,'d',1)]
    assert metrics['wrong_distinct'] != metrics['gross']
    assert metrics['wrong_raw'] != metrics['gross']
    assert metrics['wrong_join_amount'] != metrics['gross']
    for name, extra in {'transaction-fact.sql':('SUM(DISTINCT amount)', 'ROW_NUMBER()', 'purchasing_sessions'),
                        'item-refund.sql':('WITH OFFSET', 'JOIN item_fact', "event_name = 'refund'")}.items():
        script=(RESOURCE/name).read_text(encoding='utf-8')
        assert script.startswith(setup), name
        assert all(token in script for token in extra), name
        assert 'ORDER BY event_timestamp, event_id' in script
        assert '_TABLE_SUFFIX BETWEEN start_date AND end_date' in script
    changed=deepcopy(rows)
    next(r for r in changed if r['event_id']=='e3')['amount']=31
    assert transaction_metrics(changed)['gross']==76
    assert transaction_metrics(changed)['wrong_distinct']==76  # accidental equality after changing T2
    changed=deepcopy(rows)
    next(r for r in changed if r['event_id']=='e6')['amount']=7
    assert (transaction_metrics(changed)['refund'], transaction_metrics(changed)['net']) == (17,58)
    changed=deepcopy(rows)
    next(r for r in changed if r['event_id']=='e1')['items'][1][0]='a'
    assert transaction_metrics(changed)['items'] == [('T1',0,'a',1),('T1',1,'a',2),('T2',0,'c',1),('T3',0,'d',1)]
    print('PASS: supplemental fixture rows match SQL, independent transaction/item/refund invariants and mutation probes')

def check():
    rows = json.loads((RESOURCE/'fixture.json').read_text(encoding='utf-8'))['events']
    got = evaluate(rows)
    expected = {'20260101': (1,0,0,0,0,0), '20260102': (6,1,1,3,2,5), '20260103': (1,0,0,0,0,0)}
    for day, values in expected.items():
        assert tuple(got['daily'][day].values()) == values, (day, got['daily'][day])
    assert got['duplicate_source_keys'] == 1
    assert got['exploded_rows'] > len(rows)
    assert got['cross_day_sessions'] == {'u1:101':2}
    assert got['session_count'] == 3
    assert sum(d['purchase_events'] for d in got['daily'].values()) > sum(d['distinct_transactions'] for d in got['daily'].values())
    setup = (RESOURCE/'fixture-setup.sql').read_text(encoding='utf-8')
    assert setup.count(' AS event_date') == len(rows)
    for row in rows:
        assert datetime.fromtimestamp(row['event_timestamp']/1_000_000, timezone.utc).strftime('%Y%m%d') == row['event_date']
        assert f"{row['event_timestamp']} AS event_timestamp" in setup
    sql = (RESOURCE/'audit.sql').read_text(encoding='utf-8')
    for token in ('CREATE TEMP TABLE staging_event', 'UNNEST(event_params)', 'COUNT(DISTINCT', 'YOUR_PROJECT.YOUR_DATASET.events_*', '_TABLE_SUFFIX'):
        assert token in sql, token
    # Negative probes must be rejected by independently computed invariants.
    assert got['daily']['20260102']['purchase_events'] != got['daily']['20260102']['distinct_transactions']
    assert got['daily']['20260102']['purchase_item_occurrences'] != got['daily']['20260102']['distinct_transactions']
    assert got['exploded_rows'] != len(rows)
    daily_session_keys = {(r['event_date'], r['user_pseudo_id'], p['value']['int_value']) for r in rows for p in r['event_params'] if p['key'] == 'ga_session_id' and r['user_pseudo_id'] is not None}
    assert got['session_count'] != len(daily_session_keys)
    corrupted = deepcopy(rows)
    corrupted[2]['items'].pop()
    assert evaluate(corrupted)['daily']['20260102']['purchase_item_occurrences'] != expected['20260102'][-1]
    corrupted = deepcopy(rows)
    corrupted[0]['event_params'].pop()
    assert evaluate(corrupted)['duplicate_source_keys'] != 1
    staged, facts, excluded = stage_and_sessions(rows)
    assert len(staged) == 8 and excluded == 1
    assert sum(e['source_count'] > 1 for e in staged) == 1
    assert sum(e['sid_count'] > 1 for e in staged) == 0
    assert sum(e['sid_count'] for e in staged) + sum(
        sum(p['key'] != 'ga_session_id' for p in r['event_params']) for r in rows) == 11
    assert facts == {('u1', 101): ('20260101', 4, 2, True, 'mobile'),
                     ('u2', 202): ('20260102', 2, 1, True, 'desktop'),
                     ('u3', 303): ('20260103', 1, 1, False, 'mobile')}
    assert len(staged) == excluded + sum(f[1] for f in facts.values())
    assert len({(e['day'], e['user'], e['sid']) for e in staged
                if e['user'] is not None and e['sid'] is not None}) == 4 != len(facts)
    clipped, clipped_facts, clipped_excluded = stage_and_sessions(
        [r for r in rows if r['event_date'] == '20260102'])
    assert clipped_facts[('u1', 101)] == ('20260102', 3, 1, True, 'mobile')
    assert len(clipped) == clipped_excluded + sum(f[1] for f in clipped_facts.values())
    duplicate_sid = deepcopy(rows)
    duplicate_sid[0]['event_params'].append({'key': 'ga_session_id', 'value': {'int_value': 999}})
    mutated_stage, mutated_facts, mutated_excluded = stage_and_sessions(duplicate_sid)
    assert mutated_stage[0]['sid_count'] == 2 and mutated_stage[0]['sid'] is None
    assert mutated_excluded == 2 and mutated_facts[('u1', 101)][1] == 3
    same_sid_other_user = deepcopy(rows)
    same_sid_other_user[7]['event_params'][0]['value']['int_value'] = 101
    assert len(stage_and_sessions(same_sid_other_user)[1]) == 3
    assert ('u3', 101) in stage_and_sessions(same_sid_other_user)[1]
    for filename, tokens in {
        'staging-event.sql': ('CREATE TEMP TABLE staging_event', 'UNNEST(e.event_params)',
                              'sid_key_count = 1', 'source_key_count > 1', '_TABLE_SUFFIX'),
        'session-fact.sql': ('CREATE TEMP TABLE session_fact', 'GROUP BY user_pseudo_id, ga_session_id',
                             'excluded_events', 'observed_days > 1', '_TABLE_SUFFIX'),
    }.items():
        script = (RESOURCE / filename).read_text(encoding='utf-8')
        for token in tokens:
            assert token in script, (filename, token)
    print('PASS: stage/session fixed assertions, clipped-window and duplicate-key negative probes')
    print(json.dumps(got, ensure_ascii=False, sort_keys=True, indent=2))
    print('PASS: fixture arithmetic, row multiplication, duplicate purchases, cross-day sessions, SQL contract tokens')

def check_mart():
    from datetime import date, timedelta
    rows = json.loads((RESOURCE/'mart-fixture.json').read_text(encoding='utf8'))['events']
    setup = (RESOURCE/'mart-setup.sql').read_text(encoding='utf8')
    fact_sql = (RESOURCE/'mart-fact.sql').read_text(encoding='utf8')
    qa_sql = (RESOURCE/'mart-qa.sql').read_text(encoding='utf8')
    assert fact_sql.startswith(setup) and qa_sql.startswith(fact_sql)
    assert len(rows) == setup.count(' AS event_id') == 78
    assert "DECLARE start_date STRING DEFAULT '20260201'" in setup
    assert "DECLARE end_date STRING DEFAULT '20260302'" in setup
    def q(x):
        return 'NULL' if x is None else "'"+str(x).replace("'","''")+"'"
    for row in rows:
        literal = 'STRUCT('+', '.join([f"{q(row['day'])} AS event_date",f"{q(row['event_id'])} AS event_id",f"{q(row['user'])} AS user_pseudo_id",f"{row['sid'] if row['sid'] is not None else 'NULL'} AS ga_session_id",f"{q(row['source'])} AS curated_session_source",f"{q(row['first_user_source'])} AS first_user_source",f"{q(row['device'])} AS device_category",f"{q(row['name'])} AS event_name",f"{q(row['transaction'])} AS transaction_id",f"{row['amount']} AS amount"])+')'
        assert setup.count(literal) == 1, row['event_id']
    days = [(date(2026,2,1)+timedelta(days=i)).strftime('%Y%m%d') for i in range(30)]
    assert sorted({r['day'] for r in rows}) == days
    assert all(days[0] <= r['day'] <= days[-1] for r in rows)
    sessions = {}
    for r in rows:
        if r['user'] is not None and r['sid'] is not None:
            sessions.setdefault((r['user'],r['sid']),[]).append(r)
    selected = {}
    for r in rows:
        if r['name']=='purchase' and r['transaction'] and r['user'] is not None and r['sid'] is not None:
            k=r['transaction']
            if k not in selected or (r['day'],r['event_id']) < (selected[k]['day'],selected[k]['event_id']): selected[k]=r
    dims = {}
    mart = defaultdict(lambda: dict(sessions=0,purchasing_sessions=0,transactions=0,gross=0,refunds=0))
    purchased_keys = {(r['user'],r['sid']) for r in selected.values()}
    for key, events in sessions.items():
        first=min(events,key=lambda r:(r['day'],r['event_id']))
        dims[key]=(first['source'] or '(unknown)', first['device'] or '(unknown)')
        cell=mart[(first['day'],*dims[key])]
        cell['sessions']+=1
        cell['purchasing_sessions']+=key in purchased_keys
    for r in selected.values():
        mart[(r['day'],*dims[(r['user'],r['sid'])])]['transactions']+=1
        mart[(r['day'],*dims[(r['user'],r['sid'])])]['gross']+=r['amount']
    unmatched=[]
    for r in rows:
        if r['name']=='refund':
            if r['transaction'] in selected:
                p=selected[r['transaction']]
                mart[(r['day'],*dims[(p['user'],p['sid'])])]['refunds']+=r['amount']
            else: unmatched.append(r)
    totals={k:sum(v[k] for v in mart.values()) for k in ('sessions','purchasing_sessions','transactions','gross','refunds')}
    assert totals == dict(sessions=61,purchasing_sessions=12,transactions=12,gross=332,refunds=9),totals
    assert totals['sessions']==len(sessions)
    assert totals['purchasing_sessions']==len(purchased_keys)
    assert totals['transactions']==len(selected)
    assert totals['gross']==sum(r['amount'] for r in selected.values())
    assert totals['refunds']==sum(r['amount'] for r in rows if r['name']=='refund' and r['transaction'] in selected)
    assert sum(v['gross']-v['refunds'] for v in mart.values())==323
    assert sum(r['amount'] for r in rows if r['name']=='purchase' and r['transaction'] and r['user'] is not None)!=totals['gross']
    assert mart[('20260205','(unknown)','desktop')]['sessions']==1
    assert mart[('20260203','social','tablet')]==dict(sessions=0,purchasing_sessions=0,transactions=0,gross=0,refunds=4)
    assert len(unmatched)==1 and unmatched[0]['event_id']=='unknown-refund'
    assert len([r for r in rows if r['name']=='purchase' and r['user'] is None])==1
    assert selected['SPECIAL']['day']=='20260201' and mart[('20260203','social','tablet')]['refunds']==4
    assert len({k[0] for k in mart})==30
    shortened=[d for d in days if d <= '20260228']
    assert len(shortened)==28 and len([k for k in sessions if min(r['day'] for r in sessions[k]) not in shortened])==4
    moved=deepcopy(rows)
    next(r for r in moved if r['event_id']=='refund-special')['day']='20260204'
    assert sum(r['amount'] for r in moved if r['name']=='refund' and r['transaction'] in selected)==totals['refunds']
    assert next(r for r in moved if r['event_id']=='refund-special')['day']!='20260203'
    changed=deepcopy(rows)
    next(r for r in changed if r['event_id']=='a0-buy')['amount']=37
    changed_selected={r['transaction']:r for r in changed if r['name']=='purchase' and r['transaction'] and r['event_id']!='a0-retry' and r['user'] is not None}
    assert sum(r['amount'] for r in changed_selected.values())==totals['gross']+7
    assert sum(r['amount'] for r in changed if r['name']=='purchase' and r['transaction'] and r['user'] is not None)==sum(r['amount'] for r in rows if r['name']=='purchase' and r['transaction'] and r['user'] is not None)+7
    for token in ('ROW_NUMBER()', 'SAFE_DIVIDE', 'UNION DISTINCT', 'matched_refunds', 'session_fact', 'purchase_fact', 'curated_session_source', '_TABLE_SUFFIX BETWEEN start_date AND end_date'):
        assert token in fact_sql,token
    for token in ('window_days', 'zero_denominator_rows', 'unmatched_refunds','excluded_purchase_events','SUM(gross_revenue)'):
        assert token in qa_sql,token
    print('PASS: mart 30 days, exact fixture/SQL row parity, independent totals, dimensions, fan-out, unknown source, zero denominator, delayed refund, changed condition')
    print('mart totals:',totals,'net:',totals['gross']-totals['refunds'],'rows:',len(mart))

if __name__ == '__main__':
    check()
    check_transactions()
    check_mart()
