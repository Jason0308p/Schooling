-- Independent QA query: run after delivery-rebuild.sql IN THE SAME BigQuery script/session.
WITH dedup AS (
 SELECT * EXCEPT(rn) FROM (
  SELECT *, ROW_NUMBER() OVER(PARTITION BY event_id ORDER BY arrival_day DESC, event_day, user_id, sid) rn
  FROM raw_events WHERE event_day >= start_day AND event_day < end_exclusive AND arrival_day <= observed_through
 ) WHERE rn = 1
), independent_sessions AS (
 SELECT event_day, user_id, sid,
   COALESCE(MAX(curated_session_source), '(unknown)') AS session_source,
   MAX(device) AS device, LOGICAL_OR(purchase) AS purchasing
 FROM dedup WHERE user_id IS NOT NULL AND sid IS NOT NULL
 GROUP BY event_day, user_id, sid
 HAVING COUNT(DISTINCT curated_session_source) <= 1 AND COUNT(DISTINCT device) <= 1
), independent AS (
 SELECT event_day, session_source, device, COUNT(*) AS sessions,
   COUNTIF(purchasing) AS purchasing_sessions
 FROM independent_sessions GROUP BY 1,2,3
)
SELECT COALESCE(i.event_day, m.event_day) AS event_day,
 COALESCE(i.session_source, m.session_source) AS session_source,
 COALESCE(i.device, m.device) AS device,
 i.sessions AS independent_sessions, m.sessions AS mart_sessions,
 i.purchasing_sessions AS independent_purchasing, m.purchasing_sessions AS mart_purchasing
FROM independent i FULL OUTER JOIN rebuilt m USING(event_day, session_source, device)
WHERE i.sessions IS DISTINCT FROM m.sessions
   OR i.purchasing_sessions IS DISTINCT FROM m.purchasing_sessions;
-- Independent exception checks. Nonzero source conflict or duplicate mart key blocks publication;
-- raw duplicate event IDs (expected: one replay of p2) require deterministic dedup.
SELECT event_day, user_id, sid,
  COUNT(DISTINCT curated_session_source) AS source_values,
  COUNT(DISTINCT device) AS device_values
FROM raw_events WHERE event_day >= start_day AND event_day < end_exclusive
  AND arrival_day <= observed_through AND user_id IS NOT NULL AND sid IS NOT NULL
GROUP BY 1,2,3
HAVING source_values > 1 OR device_values > 1;
SELECT COUNT(*) AS missing_key_rows FROM raw_events
WHERE event_day >= start_day AND event_day < end_exclusive
  AND arrival_day <= observed_through AND (user_id IS NULL OR sid IS NULL);
SELECT COUNT(*) - COUNT(DISTINCT event_id) AS duplicate_event_ids FROM raw_events
WHERE event_day >= start_day AND event_day < end_exclusive AND arrival_day <= observed_through;
SELECT event_day, COUNT(*) AS late_arrivals FROM raw_events
WHERE event_day >= start_day AND event_day < end_exclusive
  AND arrival_day <= observed_through AND arrival_day > event_day
GROUP BY event_day ORDER BY event_day;
SELECT COUNT(*) AS duplicated_mart_keys FROM (
 SELECT event_day, session_source, device, COUNT(*) AS n FROM rebuilt
 GROUP BY 1,2,3 HAVING n > 1
);
