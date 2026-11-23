-- Reference implementation: opt in AFTER completing your own queries.
-- :freeze, :window, :exclude_before are bound integer UTC-day settings.
DROP TABLE IF EXISTS person;
DROP TABLE IF EXISTS settings;
CREATE TEMP TABLE settings AS SELECT :freeze freeze, :window win, :exclude_before exclude_before;
CREATE TEMP TABLE person AS
WITH a AS (
 SELECT *, ROW_NUMBER() OVER(PARTITION BY user_id ORDER BY assigned_day,assignment_id) rn FROM assignments
), cohort AS (
 SELECT a.user_id,a.variant,a.assigned_day,COALESCE(NULLIF(u.device,''),'unknown') device,
        CAST(a.assigned_day/7 AS INT) week
 FROM a JOIN users u USING(user_id),settings s
 WHERE a.rn=1 AND u.eligible=1 AND a.assigned_day>=s.exclude_before
 AND a.assigned_day+s.win+2<=s.freeze
), e AS (
 SELECT DISTINCT event_id,user_id,day,name FROM events
), i AS (
 SELECT DISTINCT inquiry_id,user_id,submitted_day,reviewed_day,status FROM inquiries
), o AS (
 SELECT DISTINCT order_id,user_id,day,amount,status FROM orders
)
SELECT c.*,
 EXISTS(SELECT 1 FROM exposures x,settings s WHERE x.user_id=c.user_id AND x.day>=c.assigned_day AND x.day<c.assigned_day+s.win) exposed,
 EXISTS(SELECT 1 FROM e,settings s WHERE e.user_id=c.user_id AND e.name='click' AND e.day>=c.assigned_day AND e.day<c.assigned_day+s.win) clicked,
 EXISTS(SELECT 1 FROM e,settings s WHERE e.user_id=c.user_id AND e.name='form_error' AND e.day>=c.assigned_day AND e.day<c.assigned_day+s.win) error,
 EXISTS(SELECT 1 FROM i,settings s WHERE i.user_id=c.user_id AND i.submitted_day>=c.assigned_day AND i.submitted_day<c.assigned_day+s.win AND i.reviewed_day<=s.freeze AND i.status='qualified') qualified,
 EXISTS(SELECT 1 FROM i,settings s WHERE i.user_id=c.user_id AND i.submitted_day>=c.assigned_day AND i.submitted_day<c.assigned_day+s.win AND (i.status IS NULL OR i.status='' OR i.reviewed_day>s.freeze)) missing,
 CASE WHEN c.assigned_day+14+2<=(SELECT freeze FROM settings) THEN
  (SELECT COALESCE(SUM(amount),0) FROM o WHERE o.user_id=c.user_id AND o.day>=c.assigned_day AND o.day<c.assigned_day+14 AND o.status='paid') ELSE NULL END revenue14
FROM cohort c;
-- One row per user BEFORE any aggregation. Never sum revenue across a raw multi-child JOIN.
SELECT variant,COUNT(*) n,SUM(qualified) qualified,SUM(error) errors,SUM(clicked) clicked,SUM(exposed) exposed,SUM(missing AND NOT qualified) unknown FROM person GROUP BY variant ORDER BY variant;
