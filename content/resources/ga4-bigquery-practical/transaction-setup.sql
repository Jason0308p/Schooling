-- Supplemental controlled GA4-like fixture; UTC dates; amounts in whole units.
-- Run setup and the chosen exercise below together as ONE BigQuery Console script.
-- TEMP tables are session-scoped; no project is charged for wildcard source tables here.
DECLARE start_date STRING DEFAULT '20260102';
DECLARE end_date STRING DEFAULT '20260103';
CREATE TEMP TABLE transaction_events AS SELECT * FROM UNNEST([
  STRUCT('e1' AS event_id, '20260102' AS event_date, 1767312100000000 AS event_timestamp, 'u1' AS user_pseudo_id, 101 AS ga_session_id, 'purchase' AS event_name, 'T1' AS transaction_id, 30 AS amount, [STRUCT('a' AS item_id, 1 AS quantity),STRUCT('b' AS item_id, 2 AS quantity)] AS items),
  STRUCT('e2' AS event_id, '20260102' AS event_date, 1767312110000000 AS event_timestamp, 'u1' AS user_pseudo_id, 101 AS ga_session_id, 'purchase' AS event_name, 'T1' AS transaction_id, 30 AS amount, [STRUCT('a' AS item_id, 1 AS quantity),STRUCT('b' AS item_id, 2 AS quantity)] AS items),
  STRUCT('e3' AS event_id, '20260102' AS event_date, 1767312120000000 AS event_timestamp, 'u1' AS user_pseudo_id, 101 AS ga_session_id, 'purchase' AS event_name, 'T2' AS transaction_id, 30 AS amount, [STRUCT('c' AS item_id, 1 AS quantity)] AS items),
  STRUCT('e4' AS event_id, '20260102' AS event_date, 1767312130000000 AS event_timestamp, 'u2' AS user_pseudo_id, 202 AS ga_session_id, 'purchase' AS event_name, 'T3' AS transaction_id, 15 AS amount, [STRUCT('d' AS item_id, 1 AS quantity)] AS items),
  STRUCT('e5' AS event_id, '20260103' AS event_date, 1767398540000000 AS event_timestamp, 'u1' AS user_pseudo_id, 101 AS ga_session_id, 'refund' AS event_name, 'T1' AS transaction_id, 10 AS amount, [STRUCT('a' AS item_id, 1 AS quantity)] AS items),
  STRUCT('e6' AS event_id, '20260103' AS event_date, 1767398550000000 AS event_timestamp, 'u1' AS user_pseudo_id, 101 AS ga_session_id, 'refund' AS event_name, 'T1' AS transaction_id, 5 AS amount, [STRUCT('b' AS item_id, 1 AS quantity)] AS items),
  STRUCT('e7' AS event_id, '20260103' AS event_date, 1767398560000000 AS event_timestamp, 'u3' AS user_pseudo_id, 303 AS ga_session_id, 'page_view' AS event_name, NULL AS transaction_id, NULL AS amount, [] AS items)
]) WHERE event_date BETWEEN start_date AND end_date;
