-- BigQuery Console: paste fixture-setup.sql immediately before this entire script.
-- For production, replace fixture_events with `YOUR_PROJECT.YOUR_DATASET.events_*`
-- and add WHERE _TABLE_SUFFIX BETWEEN '20260101' AND '20260103' to raw.
-- Inspect schema and estimated bytes before running a production query.
-- Deliberately wrong: CROSS JOIN drops empty params; repeated keys multiply rows.
SELECT COUNT(*) AS wrong_rows
FROM fixture_events AS e CROSS JOIN UNNEST(e.event_params) AS p
WHERE e.event_date BETWEEN '20260101' AND '20260103';

CREATE TEMP TABLE staging_event AS
WITH raw AS (
  SELECT * FROM fixture_events
  WHERE event_date BETWEEN '20260101' AND '20260103'
), inspected AS (
  SELECT e.*,
    (SELECT COUNTIF(p.key = 'ga_session_id') FROM UNNEST(e.event_params) p) AS sid_key_count,
    (SELECT COUNTIF(p.key = 'source') FROM UNNEST(e.event_params) p) AS source_key_count,
    (SELECT COUNTIF(p.key = 'page_location') FROM UNNEST(e.event_params) p) AS page_key_count,
    (SELECT ANY_VALUE(p.value.int_value) FROM UNNEST(e.event_params) p WHERE p.key = 'ga_session_id') AS sid_candidate,
    (SELECT ANY_VALUE(p.value.string_value) FROM UNNEST(e.event_params) p WHERE p.key = 'page_location') AS page_candidate
  FROM raw e
)
SELECT event_date, event_timestamp, event_name, user_pseudo_id,
  IF(sid_key_count = 1, sid_candidate, NULL) AS ga_session_id,
  IF(page_key_count = 1, page_candidate, NULL) AS page_location,
  sid_key_count, source_key_count, page_key_count,
  traffic_source.source AS first_user_source, device.category AS device_category,
  ecommerce.transaction_id AS transaction_id, ecommerce.purchase_revenue AS purchase_revenue,
  ARRAY_LENGTH(items) AS item_occurrences
FROM inspected;

-- Expected: 8 raw, 8 staged, 0 row difference; one duplicate source key event.
SELECT (SELECT COUNT(*) FROM fixture_events WHERE event_date BETWEEN '20260101' AND '20260103') AS raw_rows,
  COUNT(*) AS staged_rows,
  COUNTIF(source_key_count > 1) AS duplicate_source_events,
  COUNTIF(sid_key_count > 1) AS duplicate_sid_events,
  COUNTIF(user_pseudo_id IS NULL OR ga_session_id IS NULL) AS excluded_from_session
FROM staging_event;
SELECT event_date, COUNT(*) AS staged_rows, COUNTIF(ga_session_id IS NULL) AS null_sid_rows
FROM staging_event GROUP BY event_date ORDER BY event_date;
-- Production: ambiguous duplicate session IDs must be quarantined, not silently ANY_VALUE'd.
-- A view re-evaluates UNNEST on each query; materialize/schedule to reuse computed staging.
