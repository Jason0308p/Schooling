-- BigQuery Console: paste fixture-setup.sql, then staging-event.sql, then this script
-- into ONE script. Run staging-event.sql first (it creates TEMP staging_event).
-- Production: use bounded `YOUR_PROJECT.YOUR_DATASET.events_*` in staging,
-- _TABLE_SUFFIX BETWEEN '20260101' AND '20260103'; include prior-day lookback.
-- Wrong grain: counts the crossing session twice.
SELECT event_date, COUNT(DISTINCT CONCAT(user_pseudo_id, ':', CAST(ga_session_id AS STRING))) AS wrong_sessions
FROM staging_event WHERE user_pseudo_id IS NOT NULL AND ga_session_id IS NOT NULL
GROUP BY event_date ORDER BY event_date;

CREATE TEMP TABLE session_fact AS
SELECT user_pseudo_id, ga_session_id,
  ARRAY_AGG(STRUCT(event_date, event_timestamp, device_category)
    ORDER BY event_timestamp, event_date, device_category LIMIT 1)[OFFSET(0)].event_date AS first_observed_date,
  MIN(event_timestamp) AS first_observed_timestamp,
  MAX(event_timestamp) AS last_observed_timestamp,
  COUNT(*) AS event_count,
  COUNT(DISTINCT event_date) AS observed_days,
  COUNTIF(event_name = 'purchase') > 0 AS has_purchase,
  ARRAY_AGG(device_category IGNORE NULLS ORDER BY event_timestamp, event_date LIMIT 1)[SAFE_OFFSET(0)] AS first_device
FROM staging_event
WHERE user_pseudo_id IS NOT NULL AND ga_session_id IS NOT NULL
GROUP BY user_pseudo_id, ga_session_id;

SELECT user_pseudo_id, ga_session_id, first_observed_date, event_count,
  observed_days, has_purchase, first_device
FROM session_fact ORDER BY user_pseudo_id, ga_session_id;
-- Expected: u1/101 20260101 4 2 TRUE mobile;
-- u2/202 20260102 2 1 TRUE desktop; u3/303 20260103 1 1 FALSE mobile.
SELECT (SELECT COUNT(*) FROM staging_event) AS staged_events,
  (SELECT COUNT(*) FROM staging_event WHERE user_pseudo_id IS NULL OR ga_session_id IS NULL) AS excluded_events,
  (SELECT SUM(event_count) FROM session_fact) AS fact_events,
  (SELECT COUNT(*) FROM session_fact) AS sessions,
  (SELECT COUNTIF(observed_days > 1) FROM session_fact) AS cross_day_sessions;
-- Expected: 8, 1, 7, 3, 1. Check staged_events = excluded_events + fact_events.
-- First observed date is NOT necessarily actual session_start; bounded windows may
-- truncate the first day. Session IDs may be reused across users or over time;
-- assess collisions/GA4 timeout policy before treating this composite as permanent.
-- A missing user or session ID is excluded from fact, not an anonymous shared session.
-- This fact intentionally carries no session attribution: first_user_source is NOT it.
