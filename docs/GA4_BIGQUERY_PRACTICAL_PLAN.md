# GA4 BigQuery 資料工程實戰 — 課程契約

## 目標與先備

目標：拿到跨日 GA4 原生事件資料與一份含糊的需求後，獨立定義指標／報表粒度，寫出可執行的 GoogleSQL，建立 event、session、transaction／item 層，對帳多維度 mart，解釋差異與成本。先備：JOIN、CTE、GROUP BY、視窗函數；不重教 SELECT。先操作、觀察錯誤，再講原因。每課先給任務／輸入／交付／可執行 SQL／檢查，解析放後面，不用空泛開場或人物故事。

現有 `bigquery-ga4` 是瀏覽器 SQLite 上的攤平模擬資料課，不替換其既有 ID。新增獨立 `ga4-bigquery-practical`，課程 `dataset: null`，不假稱站內可執行 BigQuery 或自動批改 GoogleSQL。正式 GoogleSQL 腳本在使用者自己的 BigQuery 專案執行；本站提供可下載／複製的練習資料、SQL、觀察與人工評分規準。沒有已登入的 GCP 專案時，不聲稱雲端執行成功。小型可控資料集用於必然觸發的錯誤案例，公開 GA4 範例用於延伸的原始 schema／跨日練習，不能把其模糊化結果當真實企業帳。

## 架構、粒度與指標契約

raw `events_YYYYMMDD` / `events_intraday_YYYYMMDD` → staging_event（一列一事件，抽常用 `event_params`，不爆開 `items`）→ `session_fact`（一列一 user_pseudo_id × ga_session_id，具定義的歸屬日與來源）、`transaction_fact`（一列一 transaction_id，去重與退款獨立處理）、`item_fact`（一列一 transaction_id × item occurrence）→ `daily_source_device_mart`（一列一日期 × 工作階段來源 × 裝置）。附 `qa_checks` 核對 raw 與 staging 列數、唯一鍵／NULL、跨日、JOIN fan-out、事件／訂單／session 指標、每天與分維度總額、延遲更正。

`traffic_source` 是 first-user 來源，不等於 session 來源；不能把 `event_params.source` 第一個值默認成官方 session attribution。先在任務寫清來源口徑與欄位可用時間；來源未知單列，不硬補。`purchases` 須分清 purchase events、distinct transaction_id、purchasing sessions。`purchase_session_rate` = purchasing sessions / eligible sessions，並定義日期、時區、缺 session key、窗口邊界、退款與 late arrivals。獨立事件觸及比不是順序漏斗；要做嚴格漏斗，需同 session 事件時間序與窗口。金額不能在展開 item 或 raw JOIN 後直接 SUM。

## 完整路線與每段交付

1. **接需求與 raw 探查（2 課）**：拿到 30 天的含糊需求，交一份輸出契約（日期、粒度、分母、欄位、NULL、時區）與 raw 稽核 SQL；限 `_TABLE_SUFFIX`、檢查 `event_params` 與來源可用性。先看錯誤 SQL 的結果，再修；腳本可在小型可控 fixture 執行。
2. **事件整理與 session 粒度（2 課）**：取 ga_session_id、page_location 等，避免 UNNEST 乘法；比較 VIEW 和排程實體表；處理缺識別碼、跨日與第一／最後事件口徑。交 staging SQL、session fact、QA。
3. **訂單／商品與歸因（2 課）**：purchase event vs distinct transaction、items fan-out、重複送出與退款；first-user/source/session source 不混稱。交 transaction、item、source contract 與營收對帳。
4. **多維指標 mart（2 課）**：依日／source／device 產出 sessions、purchase sessions、transactions、revenue、rate；修 JOIN 爆量、零分母、維度缺值與重算窗口。交 schema、SQL、metric dictionary、至少三項不變量。
5. **維運與交接（2 課）**：隔離案例練日表的晚到／重播、半開日期裁切、成本、安全重建和分析師交接；模板不執行正式表 DML。交 QA 與回滾說明。
6. **獨立交付（2 課）**：全新 35 日 nested fixture、跨日 session、同額訂單、重送、item、部分退款和窗口變更；第一課只給任務與 starter，第二課才給對帳答案與人工 rubric。公開答案僅供事後核對，非安全考試。

目前共 12 課、六單元，均已在本機建立；單元的 `published` 是課程目錄狀態，不表示正式站已部署。每段含示範 → 改條件練習 → 不看答案交付。避免把既有 SQLite 題換皮重用。

## 執行與驗收

- 固定、可控的原生 GA4-like nested fixture，含跨日 session、重複 purchase transaction、無 session key、兩 item 的 purchase、NULL source、晚到事件；每個陷阱由至少一個查詢與檢查值確實觸發。不得含真實客戶資料或私人專案紀錄。
- GoogleSQL 檔案應有專案／資料集佔位符與日期限制、明確 BigQuery Console 執行步驟及成本提醒；若無 GCP 驗證權限，標示『未在 BigQuery 執行』，先用獨立本機資料核對邏輯與 GoogleSQL parser／dry-run（若可用），不得冒稱通過 GoogleSQL 執行。
- 每課交任務、SQL 稿、執行後預期觀察、提示、可揭露解答、反例、對帳及人工評分 rubric。站內 MCQ 僅是方法檢查，不代替 SQL 實作批改；需要 SQL 執行時應指向 BigQuery Console，而非 SQLite 編輯器。
- 新課進 catalog 與行銷數據學習路徑；維持舊課 ID 與 SQL sandbox。內容驗證、完整 npm tests、課程頁 desktop/mobile、下載可用性與獨立 fixture checker 必須通過。以本機 review 交付；push／deploy 需另行授權。

## 交付界線

課程範例不需要使用者提供 GCP 專案；受控 fixture 數值、解析及網站互動有本機驗證，GoogleSQL 原生執行與 dry-run 沒有。若日後有人自願在測試專案實跑，應另行確認權限與費用；不把這當成本課程發布前提。
