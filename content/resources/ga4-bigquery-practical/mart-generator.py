"""Deterministically emit the isolated stage-4 fixture and BigQuery TEMP setup."""
import json
from datetime import date, timedelta
from pathlib import Path

out = Path(__file__).parent
rows = []
for n in range(30):
    day = (date(2026, 2, 1) + timedelta(days=n)).strftime('%Y%m%d')
    for kind, user, sid, source, device in [('a', f'a{n}', n*10+1, 'search', 'mobile'), ('b', f'b{n}', n*10+2, None if n == 4 else 'email', 'desktop')]:
        rows.append(dict(day=day, event_id=f'{kind}{n}-start', user=user, sid=sid, source=source, first_user_source='legacy', device=device, name='session_start', transaction=None, amount=0))
        if kind == 'a' and n % 3 == 0:
            rows.append(dict(day=day, event_id=f'{kind}{n}-buy', user=user, sid=sid, source=source, first_user_source='legacy', device=device, name='purchase', transaction=f'T{n}', amount=30))
            if n == 0:
                rows.append(dict(rows[-1], event_id='a0-retry'))
        if kind == 'b' and n == 1:
            rows.append(dict(day=day, event_id='b1-buy', user=user, sid=sid, source=source, first_user_source='legacy', device=device, name='purchase', transaction='TB', amount=20))
    if n == 0:
        rows.extend([dict(day=day, event_id='special-start', user='special', sid=999, source='social', first_user_source='legacy', device='tablet', name='session_start', transaction=None, amount=0), dict(day=day, event_id='special-buy', user='special', sid=999, source='social', first_user_source='legacy', device='tablet', name='purchase', transaction='SPECIAL', amount=12)])
    if n == 2:
        rows.append(dict(day=day, event_id='refund-special', user='special', sid=999, source='social', first_user_source='legacy', device='tablet', name='refund', transaction='SPECIAL', amount=4))
        rows.append(dict(day=day, event_id='refund-T0', user='a0', sid=1, source='search', first_user_source='legacy', device='mobile', name='refund', transaction='T0', amount=5))
    if n == 5:
        rows.append(dict(day=day, event_id='orphan', user=None, sid=None, source=None, first_user_source='legacy', device='tablet', name='purchase', transaction='ORPHAN', amount=99))
    if n == 6:
        rows.append(dict(day=day, event_id='unknown-refund', user=None, sid=None, source=None, first_user_source='legacy', device='tablet', name='refund', transaction='UNKNOWN', amount=7))
(out/'mart-fixture.json').write_text(json.dumps({'events':rows},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def q(x):
    return 'NULL' if x is None else "'"+str(x).replace("'","''")+"'"
literals = []
for r in rows:
    literals.append('STRUCT('+', '.join([f"{q(r['day'])} AS event_date",f"{q(r['event_id'])} AS event_id",f"{q(r['user'])} AS user_pseudo_id",f"{r['sid'] if r['sid'] is not None else 'NULL'} AS ga_session_id",f"{q(r['source'])} AS curated_session_source",f"{q(r['first_user_source'])} AS first_user_source",f"{q(r['device'])} AS device_category",f"{q(r['name'])} AS event_name",f"{q(r['transaction'])} AS transaction_id",f"{r['amount']} AS amount"])+')')
setup = """-- Isolated stage-4 fixture; UTC event dates 20260201..20260302 inclusive.
-- Run this setup and one exercise in the SAME BigQuery Console script/session.
-- TEMP only: no production tables accessed. Confirm costs before substituting real data.
DECLARE start_date STRING DEFAULT '20260201';
DECLARE end_date STRING DEFAULT '20260302';
CREATE TEMP TABLE mart_raw_events AS
SELECT * FROM UNNEST([\n"""+',\n'.join('  '+x for x in literals)+"\n]);\nCREATE TEMP TABLE mart_events AS SELECT * FROM mart_raw_events WHERE event_date BETWEEN start_date AND end_date;\n"
(out/'mart-setup.sql').write_text(setup,encoding='utf8')
body = (out/'mart-fact-body.sql').read_text(encoding='utf8')
(out/'mart-fact.sql').write_text(setup+'\n'+body,encoding='utf8')
(out/'mart-qa.sql').write_text(setup+'\n'+body+'\n'+(out/'mart-qa-body.sql').read_text(encoding='utf8'),encoding='utf8')
print(len(rows),len(literals))
