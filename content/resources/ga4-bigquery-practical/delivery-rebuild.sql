-- BigQuery Console: execute this whole script in one session. Fixture only; no permanent writes.
-- Independently isolated from u04: that daily source/device mart includes transactions/refunds;
-- this session-day-only case tests replay and arrival boundaries.
DECLARE start_day DATE DEFAULT DATE '2026-03-01';
DECLARE end_exclusive DATE DEFAULT DATE '2026-03-04';
DECLARE observed_through DATE DEFAULT DATE '2026-03-03';
CREATE TEMP TABLE raw_events AS
SELECT * FROM UNNEST([
 STRUCT('s1' AS event_id, DATE '2026-03-01' AS event_day, DATE '2026-03-01' AS arrival_day, 'u1' AS user_id, 1 AS sid, 'search' AS curated_session_source, 'mobile' AS device, FALSE AS purchase),
 ('p1', DATE '2026-03-01', DATE '2026-03-01', 'u1', 1, 'search', 'mobile', TRUE),
 ('s2', DATE '2026-03-02', DATE '2026-03-02', 'u2', 2, CAST(NULL AS STRING), 'desktop', FALSE),
 ('s3', DATE '2026-03-03', DATE '2026-03-03', 'u3', 3, 'email', 'mobile', FALSE),
 ('p2', DATE '2026-03-01', DATE '2026-03-03', 'u1', 1, 'search', 'mobile', TRUE),
 ('p2', DATE '2026-03-01', DATE '2026-03-03', 'u1', 1, 'search', 'mobile', TRUE),
 ('p3', DATE '2026-03-02', DATE '2026-03-03', 'u2', 2, CAST(NULL AS STRING), 'desktop', TRUE)
]);
-- WRONG diagnostic: only scanning today's event partition loses p2/p3 (dated earlier).
SELECT COUNTIF(purchase) AS wrong_today_purchases FROM raw_events
WHERE event_day = observed_through;
-- Correct: replace the WHOLE affected event-date partition, not append a delta.
-- Replay twice to verify stable output. A production scheduler must determine affected dates
-- from ingestion metadata, including corrections beyond its normal lookback, before this step.
CREATE TEMP TABLE rebuilt AS
WITH dedup AS (
 SELECT * EXCEPT(rn) FROM (
  SELECT r.*, ROW_NUMBER() OVER (PARTITION BY event_id ORDER BY arrival_day DESC, event_day, user_id, sid) rn
  FROM raw_events r
  WHERE event_day >= start_day AND event_day < end_exclusive
    AND arrival_day <= observed_through
 ) WHERE rn = 1
), sessions AS (
 SELECT event_day, user_id, sid,
   COALESCE(ARRAY_AGG(curated_session_source IGNORE NULLS ORDER BY event_id LIMIT 1)[SAFE_OFFSET(0)], '(unknown)') AS session_source,
   ARRAY_AGG(device ORDER BY event_id LIMIT 1)[OFFSET(0)] AS device,
   LOGICAL_OR(purchase) AS purchasing
 FROM dedup WHERE user_id IS NOT NULL AND sid IS NOT NULL
 GROUP BY event_day, user_id, sid
)
SELECT event_day, session_source, device, COUNT(*) AS sessions,
 COUNTIF(purchasing) AS purchasing_sessions,
 SAFE_DIVIDE(COUNTIF(purchasing), COUNT(*)) AS purchase_session_rate
FROM sessions GROUP BY event_day, session_source, device;
SELECT * FROM rebuilt ORDER BY event_day, session_source, device;
-- Source contract: curated_session_source is an approved, versioned mapping; never GA4 traffic_source.
-- If conflicting non-null mappings exist within a session, quarantine instead of arbitrary attribution.
-- Production TEMPLATE ONLY, after dry run, QA and explicit operator authorization:
-- BEGIN TRANSACTION;
-- DELETE FROM `PROJECT.DATASET.daily_session_mart` WHERE event_day >= start_day AND event_day < end_exclusive;
-- INSERT INTO `PROJECT.DATASET.daily_session_mart` SELECT * FROM rebuilt;
-- COMMIT TRANSACTION;
-- The target must be partitioned on event_day; enforce uniqueness and compare facts BEFORE commit.
-- Failed QA: ROLLBACK TRANSACTION; keep old partitions, alert owner, widen replay range if needed.
-- For real GA4 exports, inspect table availability and schema first. Example bounded wildcard:
-- SELECT event_date FROM `PROJECT.DATASET.events_*`
-- WHERE _TABLE_SUFFIX BETWEEN FORMAT_DATE('%Y%m%d', start_day)
--                         AND FORMAT_DATE('%Y%m%d', DATE_SUB(end_exclusive, INTERVAL 1 DAY));
-- Exclude intraday_* unless separately governed; suffix predicate must be constant/parameter-resolvable
-- for pruning. Event date is GA4 property timezone, not necessarily UTC event_timestamp date.
-- BigQuery Console: dry-run the bounded production SELECT separately (TEMP-table script dry-run unsupported);
-- inspect estimated bytes, set Maximum bytes billed, then authorize execution. Parser != dry run.
