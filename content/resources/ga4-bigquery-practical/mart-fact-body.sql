-- Source is an explicitly curated session mapping in this fixture, NOT native GA4 attribution.
-- In production supply a governed session-source mapping keyed by (user_pseudo_id, ga_session_id);
-- traffic_source is first-user source, and must not be substituted. Validate mapping uniqueness.
-- Production wildcard scan example (NOT run):
-- FROM `YOUR_PROJECT.YOUR_DATASET.events_*` WHERE _TABLE_SUFFIX BETWEEN start_date AND end_date
-- Restrict to UTC date window here; production must define timezone, late arrival and boundary sessions.
CREATE TEMP TABLE eligible_events AS
SELECT * FROM mart_events
WHERE event_date BETWEEN start_date AND end_date
  AND user_pseudo_id IS NOT NULL AND ga_session_id IS NOT NULL;
CREATE TEMP TABLE session_fact AS
SELECT user_pseudo_id, ga_session_id,
  ARRAY_AGG(event_date ORDER BY event_date, event_id LIMIT 1)[OFFSET(0)] AS session_date,
  ARRAY_AGG(COALESCE(curated_session_source, '(unknown)') ORDER BY event_date, event_id LIMIT 1)[OFFSET(0)] AS session_source,
  ARRAY_AGG(COALESCE(device_category, '(unknown)') ORDER BY event_date, event_id LIMIT 1)[OFFSET(0)] AS device_category
FROM eligible_events GROUP BY user_pseudo_id, ga_session_id;
CREATE TEMP TABLE purchase_fact AS
SELECT event_date, event_id, user_pseudo_id, ga_session_id, transaction_id, amount
FROM eligible_events
WHERE event_name = 'purchase' AND transaction_id IS NOT NULL
QUALIFY ROW_NUMBER() OVER (PARTITION BY transaction_id ORDER BY event_date, event_id) = 1;
-- Refunds are separate event IDs; match to original transaction for curated dimensions.
-- Unknown transaction refunds are quarantined, not assigned a guessed source.
CREATE TEMP TABLE matched_refunds AS
SELECT r.event_date, r.event_id, r.transaction_id, r.amount,
  s.session_source, s.device_category
FROM mart_events r JOIN purchase_fact p USING (transaction_id)
JOIN session_fact s ON p.user_pseudo_id = s.user_pseudo_id AND p.ga_session_id = s.ga_session_id
WHERE r.event_name = 'refund' AND r.event_date BETWEEN start_date AND end_date;
CREATE TEMP TABLE session_daily AS
SELECT s.session_date AS event_date, s.session_source, s.device_category,
  COUNT(*) AS sessions, COUNTIF(p.user_pseudo_id IS NOT NULL) AS purchasing_sessions
FROM session_fact s LEFT JOIN (
  SELECT DISTINCT user_pseudo_id, ga_session_id FROM purchase_fact
) p USING (user_pseudo_id, ga_session_id)
GROUP BY 1,2,3;
CREATE TEMP TABLE purchase_daily AS
SELECT p.event_date, s.session_source, s.device_category,
  COUNT(*) AS transactions, SUM(p.amount) AS gross_revenue
FROM purchase_fact p JOIN session_fact s
ON p.user_pseudo_id = s.user_pseudo_id AND p.ga_session_id = s.ga_session_id
GROUP BY 1,2,3;
CREATE TEMP TABLE refund_daily AS
SELECT event_date, session_source, device_category, SUM(amount) AS refunds
FROM matched_refunds GROUP BY 1,2,3;
CREATE TEMP TABLE daily_source_device_mart AS
SELECT d.event_date, d.session_source, d.device_category,
  COALESCE(s.sessions,0) AS sessions, COALESCE(s.purchasing_sessions,0) AS purchasing_sessions,
  COALESCE(p.transactions,0) AS transactions, COALESCE(p.gross_revenue,0) AS gross_revenue,
  COALESCE(r.refunds,0) AS refunds,
  COALESCE(p.gross_revenue,0)-COALESCE(r.refunds,0) AS net_revenue,
  SAFE_DIVIDE(COALESCE(s.purchasing_sessions,0), s.sessions) AS purchase_session_rate
FROM (SELECT event_date, session_source, device_category FROM session_daily
      UNION DISTINCT SELECT event_date, session_source, device_category FROM purchase_daily
      UNION DISTINCT SELECT event_date, session_source, device_category FROM refund_daily) d
LEFT JOIN session_daily s USING(event_date,session_source,device_category)
LEFT JOIN purchase_daily p USING(event_date,session_source,device_category)
LEFT JOIN refund_daily r USING(event_date,session_source,device_category);
-- Deliberately wrong: joining event rows to sessions before aggregation doubles purchase on retry;
-- refund day differs from purchase day and an item-level join would further multiply money.
SELECT COUNT(*) AS wrong_purchase_events, SUM(amount) AS wrong_gross
FROM eligible_events WHERE event_name = 'purchase' AND transaction_id IS NOT NULL;
SELECT * FROM daily_source_device_mart ORDER BY event_date,session_source,device_category;
