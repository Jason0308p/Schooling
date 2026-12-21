-- Isolated stage-4 fixture; UTC event dates 20260201..20260302 inclusive.
-- Run this setup and one exercise in the SAME BigQuery Console script/session.
-- TEMP only: no production tables accessed. Confirm costs before substituting real data.
DECLARE start_date STRING DEFAULT '20260201';
DECLARE end_date STRING DEFAULT '20260302';
CREATE TEMP TABLE mart_raw_events AS
SELECT * FROM UNNEST([
  STRUCT('20260201' AS event_date, 'a0-start' AS event_id, 'a0' AS user_pseudo_id, 1 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260201' AS event_date, 'a0-buy' AS event_id, 'a0' AS user_pseudo_id, 1 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T0' AS transaction_id, 30 AS amount),
  STRUCT('20260201' AS event_date, 'a0-retry' AS event_id, 'a0' AS user_pseudo_id, 1 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T0' AS transaction_id, 30 AS amount),
  STRUCT('20260201' AS event_date, 'b0-start' AS event_id, 'b0' AS user_pseudo_id, 2 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260201' AS event_date, 'special-start' AS event_id, 'special' AS user_pseudo_id, 999 AS ga_session_id, 'social' AS curated_session_source, 'legacy' AS first_user_source, 'tablet' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260201' AS event_date, 'special-buy' AS event_id, 'special' AS user_pseudo_id, 999 AS ga_session_id, 'social' AS curated_session_source, 'legacy' AS first_user_source, 'tablet' AS device_category, 'purchase' AS event_name, 'SPECIAL' AS transaction_id, 12 AS amount),
  STRUCT('20260202' AS event_date, 'a1-start' AS event_id, 'a1' AS user_pseudo_id, 11 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260202' AS event_date, 'b1-start' AS event_id, 'b1' AS user_pseudo_id, 12 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260202' AS event_date, 'b1-buy' AS event_id, 'b1' AS user_pseudo_id, 12 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'purchase' AS event_name, 'TB' AS transaction_id, 20 AS amount),
  STRUCT('20260203' AS event_date, 'a2-start' AS event_id, 'a2' AS user_pseudo_id, 21 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260203' AS event_date, 'b2-start' AS event_id, 'b2' AS user_pseudo_id, 22 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260203' AS event_date, 'refund-special' AS event_id, 'special' AS user_pseudo_id, 999 AS ga_session_id, 'social' AS curated_session_source, 'legacy' AS first_user_source, 'tablet' AS device_category, 'refund' AS event_name, 'SPECIAL' AS transaction_id, 4 AS amount),
  STRUCT('20260203' AS event_date, 'refund-T0' AS event_id, 'a0' AS user_pseudo_id, 1 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'refund' AS event_name, 'T0' AS transaction_id, 5 AS amount),
  STRUCT('20260204' AS event_date, 'a3-start' AS event_id, 'a3' AS user_pseudo_id, 31 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260204' AS event_date, 'a3-buy' AS event_id, 'a3' AS user_pseudo_id, 31 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T3' AS transaction_id, 30 AS amount),
  STRUCT('20260204' AS event_date, 'b3-start' AS event_id, 'b3' AS user_pseudo_id, 32 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260205' AS event_date, 'a4-start' AS event_id, 'a4' AS user_pseudo_id, 41 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260205' AS event_date, 'b4-start' AS event_id, 'b4' AS user_pseudo_id, 42 AS ga_session_id, NULL AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260206' AS event_date, 'a5-start' AS event_id, 'a5' AS user_pseudo_id, 51 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260206' AS event_date, 'b5-start' AS event_id, 'b5' AS user_pseudo_id, 52 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260206' AS event_date, 'orphan' AS event_id, NULL AS user_pseudo_id, NULL AS ga_session_id, NULL AS curated_session_source, 'legacy' AS first_user_source, 'tablet' AS device_category, 'purchase' AS event_name, 'ORPHAN' AS transaction_id, 99 AS amount),
  STRUCT('20260207' AS event_date, 'a6-start' AS event_id, 'a6' AS user_pseudo_id, 61 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260207' AS event_date, 'a6-buy' AS event_id, 'a6' AS user_pseudo_id, 61 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T6' AS transaction_id, 30 AS amount),
  STRUCT('20260207' AS event_date, 'b6-start' AS event_id, 'b6' AS user_pseudo_id, 62 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260207' AS event_date, 'unknown-refund' AS event_id, NULL AS user_pseudo_id, NULL AS ga_session_id, NULL AS curated_session_source, 'legacy' AS first_user_source, 'tablet' AS device_category, 'refund' AS event_name, 'UNKNOWN' AS transaction_id, 7 AS amount),
  STRUCT('20260208' AS event_date, 'a7-start' AS event_id, 'a7' AS user_pseudo_id, 71 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260208' AS event_date, 'b7-start' AS event_id, 'b7' AS user_pseudo_id, 72 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260209' AS event_date, 'a8-start' AS event_id, 'a8' AS user_pseudo_id, 81 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260209' AS event_date, 'b8-start' AS event_id, 'b8' AS user_pseudo_id, 82 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260210' AS event_date, 'a9-start' AS event_id, 'a9' AS user_pseudo_id, 91 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260210' AS event_date, 'a9-buy' AS event_id, 'a9' AS user_pseudo_id, 91 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T9' AS transaction_id, 30 AS amount),
  STRUCT('20260210' AS event_date, 'b9-start' AS event_id, 'b9' AS user_pseudo_id, 92 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260211' AS event_date, 'a10-start' AS event_id, 'a10' AS user_pseudo_id, 101 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260211' AS event_date, 'b10-start' AS event_id, 'b10' AS user_pseudo_id, 102 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260212' AS event_date, 'a11-start' AS event_id, 'a11' AS user_pseudo_id, 111 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260212' AS event_date, 'b11-start' AS event_id, 'b11' AS user_pseudo_id, 112 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260213' AS event_date, 'a12-start' AS event_id, 'a12' AS user_pseudo_id, 121 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260213' AS event_date, 'a12-buy' AS event_id, 'a12' AS user_pseudo_id, 121 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T12' AS transaction_id, 30 AS amount),
  STRUCT('20260213' AS event_date, 'b12-start' AS event_id, 'b12' AS user_pseudo_id, 122 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260214' AS event_date, 'a13-start' AS event_id, 'a13' AS user_pseudo_id, 131 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260214' AS event_date, 'b13-start' AS event_id, 'b13' AS user_pseudo_id, 132 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260215' AS event_date, 'a14-start' AS event_id, 'a14' AS user_pseudo_id, 141 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260215' AS event_date, 'b14-start' AS event_id, 'b14' AS user_pseudo_id, 142 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260216' AS event_date, 'a15-start' AS event_id, 'a15' AS user_pseudo_id, 151 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260216' AS event_date, 'a15-buy' AS event_id, 'a15' AS user_pseudo_id, 151 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T15' AS transaction_id, 30 AS amount),
  STRUCT('20260216' AS event_date, 'b15-start' AS event_id, 'b15' AS user_pseudo_id, 152 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260217' AS event_date, 'a16-start' AS event_id, 'a16' AS user_pseudo_id, 161 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260217' AS event_date, 'b16-start' AS event_id, 'b16' AS user_pseudo_id, 162 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260218' AS event_date, 'a17-start' AS event_id, 'a17' AS user_pseudo_id, 171 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260218' AS event_date, 'b17-start' AS event_id, 'b17' AS user_pseudo_id, 172 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260219' AS event_date, 'a18-start' AS event_id, 'a18' AS user_pseudo_id, 181 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260219' AS event_date, 'a18-buy' AS event_id, 'a18' AS user_pseudo_id, 181 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T18' AS transaction_id, 30 AS amount),
  STRUCT('20260219' AS event_date, 'b18-start' AS event_id, 'b18' AS user_pseudo_id, 182 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260220' AS event_date, 'a19-start' AS event_id, 'a19' AS user_pseudo_id, 191 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260220' AS event_date, 'b19-start' AS event_id, 'b19' AS user_pseudo_id, 192 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260221' AS event_date, 'a20-start' AS event_id, 'a20' AS user_pseudo_id, 201 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260221' AS event_date, 'b20-start' AS event_id, 'b20' AS user_pseudo_id, 202 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260222' AS event_date, 'a21-start' AS event_id, 'a21' AS user_pseudo_id, 211 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260222' AS event_date, 'a21-buy' AS event_id, 'a21' AS user_pseudo_id, 211 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T21' AS transaction_id, 30 AS amount),
  STRUCT('20260222' AS event_date, 'b21-start' AS event_id, 'b21' AS user_pseudo_id, 212 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260223' AS event_date, 'a22-start' AS event_id, 'a22' AS user_pseudo_id, 221 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260223' AS event_date, 'b22-start' AS event_id, 'b22' AS user_pseudo_id, 222 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260224' AS event_date, 'a23-start' AS event_id, 'a23' AS user_pseudo_id, 231 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260224' AS event_date, 'b23-start' AS event_id, 'b23' AS user_pseudo_id, 232 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260225' AS event_date, 'a24-start' AS event_id, 'a24' AS user_pseudo_id, 241 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260225' AS event_date, 'a24-buy' AS event_id, 'a24' AS user_pseudo_id, 241 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T24' AS transaction_id, 30 AS amount),
  STRUCT('20260225' AS event_date, 'b24-start' AS event_id, 'b24' AS user_pseudo_id, 242 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260226' AS event_date, 'a25-start' AS event_id, 'a25' AS user_pseudo_id, 251 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260226' AS event_date, 'b25-start' AS event_id, 'b25' AS user_pseudo_id, 252 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260227' AS event_date, 'a26-start' AS event_id, 'a26' AS user_pseudo_id, 261 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260227' AS event_date, 'b26-start' AS event_id, 'b26' AS user_pseudo_id, 262 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260228' AS event_date, 'a27-start' AS event_id, 'a27' AS user_pseudo_id, 271 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260228' AS event_date, 'a27-buy' AS event_id, 'a27' AS user_pseudo_id, 271 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'purchase' AS event_name, 'T27' AS transaction_id, 30 AS amount),
  STRUCT('20260228' AS event_date, 'b27-start' AS event_id, 'b27' AS user_pseudo_id, 272 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260301' AS event_date, 'a28-start' AS event_id, 'a28' AS user_pseudo_id, 281 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260301' AS event_date, 'b28-start' AS event_id, 'b28' AS user_pseudo_id, 282 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260302' AS event_date, 'a29-start' AS event_id, 'a29' AS user_pseudo_id, 291 AS ga_session_id, 'search' AS curated_session_source, 'legacy' AS first_user_source, 'mobile' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount),
  STRUCT('20260302' AS event_date, 'b29-start' AS event_id, 'b29' AS user_pseudo_id, 292 AS ga_session_id, 'email' AS curated_session_source, 'legacy' AS first_user_source, 'desktop' AS device_category, 'session_start' AS event_name, NULL AS transaction_id, 0 AS amount)
]);
CREATE TEMP TABLE mart_events AS SELECT * FROM mart_raw_events WHERE event_date BETWEEN start_date AND end_date;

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
