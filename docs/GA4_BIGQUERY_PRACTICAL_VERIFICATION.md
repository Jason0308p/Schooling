# GA4 BigQuery 實作課 — 本機驗證邊界

## 目前完成

- 本機六單元（12 課）／GoogleSQL 檔及按情境分離的受控 fixture；課程單元標示 `published` 只表示本機教材可用，不代表已部署。
- `python tools/check-ga4-bigquery-practical.py`：獨立從 JSON 重建 raw／staging／session／transaction／item／refund 預期值、反例及資料突變；同時比對 SQL fixture literals。它不執行 GoogleSQL，也不會偵測所有 SQL 語意錯誤。
- `python tools/check-ga4-bigquery-delivery.py`：核對晚到資料／重播／半開窗口及另一份隔離案例的期望值；不執行 SQL。
- `python tools/check-ga4-bigquery-challenge.py`：獨立新 35 日 nested 案例、鎖定預期值、SQL–JSON fixture parity、錯誤解反例；不執行 SQL。
- `uv run --with sqlglot python -c '...'`：解析 BigQuery 方言腳本語法；這不是 Google BigQuery dry-run。
- `node tools/validate-content.mjs`：目前全站 151 課、360 題、204 範例。`npx playwright test tests/ga4-bigquery-practical.spec.js`：課程頁、資源可讀、MCQ 錯答／答對、390px 無水平溢出。`npm test` 作整合回歸。

## BigQuery 執行未驗證

本機 Cloud SDK 有 `bq`、`gcloud`，但沒有 active account 或預設 project，故尚未 native dry-run／執行。不得把 parser、Python fixture checker 或站內 MCQ 說成 GoogleSQL 已執行成功。要正式驗收，先由使用者登入並指定可測試專案，再對每份 GoogleSQL 用小日期窗口 dry-run、確認 scanned bytes，於測試資料集執行，逐段核對結果／資產與限制；正式 GA4 export 的欄位與來源口徑另依實際 property schema 確認。未經授權不使用真實 GA4 資料或產生付費查詢。

## 待驗證關卡

- 受控資料要覆蓋同額不同交易、重送 purchase、雙商品、兩筆部分退款、跨日 session、重複參數、缺 ID、不同 source/device。
- 同一 session 只歸一個日期；purchase event、transaction、purchasing session 為不同指標；item 不乘 gross，refund 不按 transaction 去重；unknown session source 不以 first-user 偷補。
- 完成後，站內仍屬靜態教材，沒有 BigQuery SQL 自動批改。成果需人工 rubric 評估 SQL、對帳、指標字典與解讀。
- 這些新課和先前待提交修正均只在本機；沒有推送或部署授權。
