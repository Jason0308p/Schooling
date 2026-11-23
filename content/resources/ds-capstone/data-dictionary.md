# As-of data dictionary

每列一筆 inquiry；`customer_id` 可重複。預測時間為 `submitted_day`。

| 欄位 | as-of 可用 | 說明 |
|---|---|---|
| inquiry_id/customer_id/submitted_day | audit/split | 識別與時間；不當模型特徵 |
| region/channel/device/agent_team | 是 | 類別特徵；device 可缺失 |
| prior_orders_90d/prior_spend_90d/sessions_30d/response_minutes | 是 | 送出當下已知數值 |
| qualified_day/outcome_recorded_day | 否 | 建 label、成熟與lag audit |
| final_stage/closed_won/revenue_30d | 否 | 事後資訊，刻意洩漏陷阱 |

`qualified_day` 在 `[submitted_day+1, submitted_day+14]` 表示正例；無正例也要等 `submitted+14+3 <= freeze120` 才能視為已成熟負例。空字串不是預測當下已知的「永不合格」。
