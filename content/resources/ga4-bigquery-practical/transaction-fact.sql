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
-- FIRST run the wrong query: purchase events are not distinct transactions.
SELECT COUNT(*) AS purchase_events, COUNT(DISTINCT transaction_id) AS transactions,
       SUM(amount) AS wrong_gross, SUM(DISTINCT amount) AS wrong_distinct_amount
FROM purchase_candidates;
-- Expected: 4 | 3 | 105 | 45. Neither 105 nor 45 is gross transaction revenue.
SELECT COUNT(*) AS transactions, SUM(amount) AS gross_revenue,
       COUNT(DISTINCT IF(user_pseudo_id IS NOT NULL AND ga_session_id IS NOT NULL,
                          CONCAT(user_pseudo_id, '#', CAST(ga_session_id AS STRING)), NULL)) AS purchasing_sessions
FROM transaction_fact;
-- Expected: 3 | 75 | 2. If transaction IDs conflict in amount/user, quarantine and investigate,
-- do not silently reinterpret earliest selection as truth. This fixture has no conflicting IDs.
SELECT transaction_id, event_id, amount FROM transaction_fact ORDER BY transaction_id;
-- T1 e1 30; T2 e3 30; T3 e4 15.
