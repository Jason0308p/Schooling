-- WORKED SOLUTION: open only after attempting challenge-starter.sql.
-- Concatenate challenge-setup.sql then this file in ONE BigQuery Console script.
CREATE TEMP TABLE challenge_stage AS
SELECT event_date, event_timestamp, arrival_date, event_id, event_name, user_pseudo_id,
  (SELECT value.int_value FROM UNNEST(event_params) WHERE key='ga_session_id' LIMIT 1) AS ga_session_id,
  curated_session_source, device.category AS device_category, transaction_id, amount, items
FROM challenge_raw; -- retain full history to anchor cross-window sessions
CREATE TEMP TABLE challenge_sessions AS
SELECT user_pseudo_id, ga_session_id,
  MIN(event_date) AS session_date,
  ARRAY_AGG(COALESCE(curated_session_source, '(unknown)') ORDER BY event_timestamp, event_id LIMIT 1)[OFFSET(0)] AS session_source,
  ARRAY_AGG(COALESCE(device_category, '(unknown)') ORDER BY event_timestamp, event_id LIMIT 1)[OFFSET(0)] AS device_category,
  COUNTIF(event_name='purchase')>0 AS purchased
FROM challenge_stage WHERE user_pseudo_id IS NOT NULL AND ga_session_id IS NOT NULL
GROUP BY 1,2
HAVING MIN(event_date) BETWEEN start_date AND end_date;
-- One purchase per transaction; deterministic earliest event wins. Missing session keys are quarantined.
CREATE TEMP TABLE challenge_transactions AS
SELECT p.transaction_id, p.user_pseudo_id, p.ga_session_id, p.event_id, p.amount, p.items
FROM challenge_stage p JOIN challenge_sessions s
 ON p.user_pseudo_id=s.user_pseudo_id AND p.ga_session_id=s.ga_session_id
WHERE p.event_name='purchase' AND p.transaction_id IS NOT NULL
 AND p.event_date BETWEEN start_date AND end_date
QUALIFY ROW_NUMBER() OVER (PARTITION BY p.transaction_id ORDER BY p.event_timestamp, p.event_id)=1;
CREATE TEMP TABLE challenge_items AS
SELECT t.transaction_id, offset AS item_occurrence, item.item_id, item.quantity, item.price
FROM challenge_transactions t CROSS JOIN UNNEST(t.items) item WITH OFFSET AS offset;
CREATE TEMP TABLE challenge_refunds AS
SELECT r.event_id, r.event_date AS refund_date, r.transaction_id, r.amount,
 s.session_source, s.device_category
FROM challenge_stage r JOIN challenge_transactions t USING(transaction_id)
JOIN challenge_sessions s ON t.user_pseudo_id=s.user_pseudo_id AND t.ga_session_id=s.ga_session_id
WHERE r.event_name='refund' AND r.amount IS NOT NULL
 AND r.event_date BETWEEN start_date AND end_date;
CREATE TEMP TABLE challenge_mart AS
WITH sessions AS (
 SELECT session_date AS report_date, session_source, device_category,
 COUNT(*) sessions, COUNTIF(purchased) purchasing_sessions
 FROM challenge_sessions GROUP BY 1,2,3
), orders AS (
 SELECT s.session_date AS report_date, s.session_source, s.device_category,
 COUNT(*) transactions, SUM(t.amount) gross_revenue
 FROM challenge_transactions t JOIN challenge_sessions s
 ON t.user_pseudo_id=s.user_pseudo_id AND t.ga_session_id=s.ga_session_id
 GROUP BY 1,2,3
), refunds AS (
 SELECT refund_date AS report_date, session_source, device_category,
 COUNT(*) refund_events, SUM(amount) refund_amount
 FROM challenge_refunds GROUP BY 1,2,3
), keys AS (
 SELECT report_date,session_source,device_category FROM sessions UNION DISTINCT
 SELECT report_date,session_source,device_category FROM refunds
)
SELECT k.report_date,k.session_source,k.device_category,
 COALESCE(s.sessions,0) sessions,COALESCE(s.purchasing_sessions,0) purchasing_sessions,
 SAFE_DIVIDE(s.purchasing_sessions,s.sessions) purchase_session_rate,
 COALESCE(o.transactions,0) transactions,COALESCE(o.gross_revenue,0) gross_revenue,
 COALESCE(r.refund_events,0) refund_events,COALESCE(r.refund_amount,0) refund_amount,
 COALESCE(o.gross_revenue,0)-COALESCE(r.refund_amount,0) net_revenue
FROM keys k LEFT JOIN sessions s USING(report_date,session_source,device_category)
LEFT JOIN orders o USING(report_date,session_source,device_category)
LEFT JOIN refunds r USING(report_date,session_source,device_category);
SELECT * FROM challenge_mart ORDER BY report_date,session_source,device_category;
-- Independently reconcile: raw event counts, eligible session keys, unique transaction IDs,
-- and refund event IDs; do not validate a mart by summing the same flawed JOIN.
SELECT (SELECT COUNT(*) FROM challenge_raw) raw_events,
 (SELECT COUNT(*) FROM challenge_stage) staged_events,
 (SELECT COUNT(*) FROM (
   SELECT user_pseudo_id, ga_session_id FROM challenge_stage
   WHERE user_pseudo_id IS NOT NULL AND ga_session_id IS NOT NULL
   GROUP BY 1,2 HAVING MIN(event_date) BETWEEN start_date AND end_date
 )) eligible_sessions,
 (SELECT COUNT(*) FROM challenge_transactions) unique_transactions,
 (SELECT SUM(amount) FROM challenge_transactions) gross_revenue,
 (SELECT COUNT(*) FROM challenge_refunds) refund_events,
 (SELECT SUM(amount) FROM challenge_refunds) refund_amount,
 (SELECT COUNT(*) FROM challenge_items) item_occurrences,
 (SELECT COUNT(*) FROM challenge_stage WHERE user_pseudo_id IS NULL OR ga_session_id IS NULL) missing_key_events;
-- Fixed-grain facts versus the delivered mart, not a mart self-sum.
SELECT 'sessions' AS metric, (SELECT COUNT(*) FROM challenge_sessions) AS fact_value,
 (SELECT SUM(sessions) FROM challenge_mart) AS mart_value UNION ALL
SELECT 'purchasing_sessions', (SELECT COUNTIF(purchased) FROM challenge_sessions),
 (SELECT SUM(purchasing_sessions) FROM challenge_mart) UNION ALL
SELECT 'transactions', (SELECT COUNT(*) FROM challenge_transactions),
 (SELECT SUM(transactions) FROM challenge_mart) UNION ALL
SELECT 'gross_revenue', (SELECT SUM(amount) FROM challenge_transactions),
 (SELECT SUM(gross_revenue) FROM challenge_mart) UNION ALL
SELECT 'refund_events', (SELECT COUNT(*) FROM challenge_refunds),
 (SELECT SUM(refund_events) FROM challenge_mart) UNION ALL
SELECT 'refund_amount', (SELECT SUM(amount) FROM challenge_refunds),
 (SELECT SUM(refund_amount) FROM challenge_mart);
-- Any unequal fact_value / mart_value requires investigation before delivery.
