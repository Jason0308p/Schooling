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

-- Production replacement (NOT executed here): replace transaction_events with
-- `YOUR_PROJECT.YOUR_DATASET.events_*`, filter _TABLE_SUFFIX BETWEEN start_date AND end_date,
-- extract ga_session_id via scalar event_params subquery, and select ecommerce.transaction_id,
-- ecommerce.purchase_revenue as amount. Validate schema and timezone before doing so.
CREATE TEMP TABLE purchase_candidates AS
SELECT * FROM transaction_events WHERE event_name = 'purchase' AND transaction_id IS NOT NULL;
CREATE TEMP TABLE transaction_fact AS
SELECT event_id, event_date, event_timestamp, user_pseudo_id, ga_session_id,
       transaction_id, amount, items
FROM purchase_candidates
QUALIFY ROW_NUMBER() OVER (PARTITION BY transaction_id ORDER BY event_timestamp, event_id) = 1;
CREATE TEMP TABLE item_fact AS
SELECT t.transaction_id, item_offset, item.item_id, item.quantity
FROM transaction_fact AS t CROSS JOIN UNNEST(t.items) AS item WITH OFFSET AS item_offset;
-- WRONG: raw join to repeated purchase events duplicates rows and sums transaction amount per item.
SELECT COUNT(*) AS wrong_rows, SUM(e.amount) AS wrong_join_revenue
FROM purchase_candidates AS e JOIN item_fact AS i USING(transaction_id);
-- Expected 6 | 165 (T1 repeated twice x two items, T2 and T3 once).
SELECT COUNT(*) AS item_occurrences, SUM(quantity) AS units FROM item_fact;
-- Expected: 4 | 5; T1 has two item occurrences, not two transactions.
SELECT (SELECT SUM(amount) FROM transaction_fact) AS gross_revenue,
       (SELECT SUM(amount) FROM transaction_events WHERE event_name = 'refund') AS refund_amount,
       (SELECT SUM(amount) FROM transaction_fact) -
       (SELECT SUM(amount) FROM transaction_events WHERE event_name = 'refund') AS net_revenue;
-- Expected: 75 | 15 | 60. Refunds are separate events, not deduped by transaction ID;
-- count both partial refunds and do not treat their item array as an additional purchase.
SELECT transaction_id, item_offset, item_id, quantity FROM item_fact
ORDER BY transaction_id, item_offset;
-- T1 0 a 1; T1 1 b 2; T2 0 c 1; T3 0 d 1.
