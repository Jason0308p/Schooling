-- GoogleSQL; replace YOUR_PROJECT.YOUR_DATASET only in the optional production block.
-- Run fixture-setup.sql first in the SAME BigQuery Console script/session.
-- Cost: fixture TEMP queries small; production wildcard scans billable bytes. Check dry run first.
DECLARE start_day STRING DEFAULT '20260101';
DECLARE end_day STRING DEFAULT '20260103';

-- One row per event: scalar subqueries avoid event_params x items multiplication.
CREATE TEMP TABLE staging_event AS
SELECT event_date, event_timestamp, event_name, user_pseudo_id,
  (SELECT p.value.int_value FROM UNNEST(event_params) p WHERE p.key='ga_session_id' LIMIT 1) AS ga_session_id,
  (SELECT p.value.string_value FROM UNNEST(event_params) p WHERE p.key='page_location' LIMIT 1) AS page_location,
  traffic_source.source AS first_user_source,
  device.category AS device_category,
  ecommerce.transaction_id AS transaction_id,
  ecommerce.purchase_revenue AS purchase_revenue,
  ARRAY_LENGTH(items) AS item_count
FROM fixture_events
WHERE event_date BETWEEN start_day AND end_day;

SELECT event_date, COUNT(*) AS raw_events,
 COUNTIF(user_pseudo_id IS NULL) AS null_users,
 COUNTIF((SELECT p.value.int_value FROM UNNEST(event_params) p WHERE p.key='ga_session_id' LIMIT 1) IS NULL) AS null_session_ids,
 COUNTIF((SELECT COUNT(*) FROM UNNEST(event_params) p WHERE p.key='source') > 1) AS duplicate_source_keys
FROM fixture_events WHERE event_date BETWEEN start_day AND end_day GROUP BY event_date ORDER BY event_date;

SELECT event_date, COUNT(*) AS staged_events, COUNTIF(event_name='purchase') AS purchase_events,
 COUNT(DISTINCT IF(event_name='purchase', transaction_id, NULL)) AS distinct_transactions,
 SUM(IF(event_name='purchase', item_count, 0)) AS purchase_item_occurrences
FROM staging_event GROUP BY event_date ORDER BY event_date;

SELECT user_pseudo_id, ga_session_id, COUNT(DISTINCT event_date) AS observed_days,
 MIN(event_date) AS first_observed_day,
 COUNT(*) AS event_rows
FROM staging_event WHERE user_pseudo_id IS NOT NULL AND ga_session_id IS NOT NULL
GROUP BY 1,2 HAVING COUNT(DISTINCT event_date)>1;

-- Deliberately WRONG: multiplying event rows by both repeated arrays; diagnose only, never use as a mart.
SELECT COUNT(*) AS exploded_rows FROM fixture_events e
CROSS JOIN UNNEST(e.event_params) p LEFT JOIN UNNEST(e.items) i
WHERE e.event_date BETWEEN start_day AND end_day;

-- Production substitution (do not uncomment without reviewing your own export and dry-run bytes):
-- FROM `YOUR_PROJECT.YOUR_DATASET.events_*`
-- WHERE _TABLE_SUFFIX BETWEEN '20260101' AND '20260103'
-- Intraday tables, late arrivals, export timezone, field availability, and session attribution
-- require separate explicit decisions. traffic_source.source is FIRST-USER, not session source.
