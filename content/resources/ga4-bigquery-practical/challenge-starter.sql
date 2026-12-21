-- Paste challenge-setup.sql ABOVE this file in ONE BigQuery Console script.
-- Run only in your own authorized test project; TEMP fixture, no production DML.
-- This is a scaffold, not a filled-in solution. GoogleSQL native execution is unverified.
-- Declare all window variables in setup before any CREATE TEMP TABLE.
CREATE TEMP TABLE challenge_stage AS
SELECT event_date,event_timestamp,arrival_date,event_id,event_name,user_pseudo_id,
 (SELECT value.int_value FROM UNNEST(event_params) WHERE key='ga_session_id' LIMIT 1) AS ga_session_id,
 curated_session_source,device.category AS device_category,transaction_id,amount,items
FROM challenge_raw; -- retain pre-window events to identify sessions anchored before cutoff
-- TODO: one session per (user_pseudo_id, ga_session_id), earliest UTC event owns date/source/device.
-- TODO: deterministic one purchase per non-null transaction_id; isolate missing session keys.
-- TODO: item occurrence by transaction_id + offset; refund events by refund_date.
-- TODO: aggregate separately BEFORE joining date/source/device keys.
-- Required output: report_date, session_source, device_category, sessions,
-- purchasing_sessions, purchase_session_rate, transactions, gross_revenue,
-- refund_events, refund_amount, net_revenue. Sort by all three dimensions.
-- TODO: print independent raw-to-fact reconciliation and anomalies.
SELECT event_date,COUNT(*) AS staged_events FROM challenge_stage GROUP BY 1 ORDER BY 1;
