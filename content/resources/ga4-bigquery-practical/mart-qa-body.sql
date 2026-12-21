-- Independent fixed-grain checks (source counts are NOT recomputed from mart).
SELECT 'session_count' AS check_name, (SELECT COUNT(*) FROM session_fact) AS fact_value,
  (SELECT SUM(sessions) FROM daily_source_device_mart) AS mart_value;
SELECT 'purchase_session_count' AS check_name,
  (SELECT COUNT(*) FROM session_fact s WHERE EXISTS
   (SELECT 1 FROM purchase_fact p WHERE p.user_pseudo_id=s.user_pseudo_id AND p.ga_session_id=s.ga_session_id)) AS fact_value,
  (SELECT SUM(purchasing_sessions) FROM daily_source_device_mart) AS mart_value;
SELECT 'transactions' AS check_name, (SELECT COUNT(*) FROM purchase_fact) AS fact_value,
  (SELECT SUM(transactions) FROM daily_source_device_mart) AS mart_value;
SELECT 'gross' AS check_name, (SELECT SUM(amount) FROM purchase_fact) AS fact_value,
  (SELECT SUM(gross_revenue) FROM daily_source_device_mart) AS mart_value;
SELECT 'refunds' AS check_name, (SELECT SUM(amount) FROM matched_refunds) AS fact_value,
  (SELECT SUM(refunds) FROM daily_source_device_mart) AS mart_value;
SELECT event_date, SUM(sessions) AS sessions, SUM(transactions) AS transactions,
 SUM(gross_revenue) AS gross, SUM(refunds) AS refunds, SUM(net_revenue) AS net
FROM daily_source_device_mart GROUP BY event_date ORDER BY event_date;
SELECT COUNT(*) AS missing_source_rows FROM daily_source_device_mart WHERE session_source='(unknown)';
SELECT COUNT(*) AS zero_denominator_rows FROM daily_source_device_mart
 WHERE sessions=0 AND purchase_session_rate IS NULL;
SELECT COUNT(*) AS unmatched_refunds FROM mart_events r LEFT JOIN purchase_fact p USING(transaction_id)
 WHERE r.event_name='refund' AND r.event_date BETWEEN start_date AND end_date AND p.transaction_id IS NULL;
SELECT COUNT(*) AS excluded_purchase_events FROM mart_events
 WHERE event_name='purchase' AND (user_pseudo_id IS NULL OR ga_session_id IS NULL);
SELECT COUNT(*) AS outside_window_rows FROM mart_raw_events WHERE event_date NOT BETWEEN start_date AND end_date;
SELECT COUNT(DISTINCT event_date) AS window_days FROM daily_source_device_mart;
