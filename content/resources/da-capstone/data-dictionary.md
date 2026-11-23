# 資料字典與預先分析契約

每個CSV第一列是欄名；ID為整數，金額為虛構同一幣別。UTC day是距實驗零日的整數，不是當地日期或小時。沒有真實個資。空字串視為未知，不自動刪整個人。

| 表 / 原始粒度 | 欄位 / 語意 | 清理契約 |
|---|---|---|
| users / 每人一列 | user_id主鍵；eligible=1為實驗前已定義新訪客；device為實驗前mobile/desktop/未知；channel為實驗前來源 | 缺device歸unknown，不當mobile，也不剔分母 |
| assignments / 分派紀錄 | assignment_id邏輯鍵；user_id；variant A/B；assigned_day首派日 | 同ID重傳先核對內容；每人以assigned_day、assignment_id排序首派；若不同版本保留首派但另報完整性失敗 |
| exposures / 頁面載入事件 | exposure_id鍵；user_id；day | 重傳可去重；未曝光仍在ITT分母 |
| events / 行為事件 | event_id鍵；user_id；day；name click/form_error | 同ID完全重複可去；不同ID的重複click不是不同人；首派前不算結果 |
| inquiries / 聯絡提交 | inquiry_id鍵；user_id；submitted_day；reviewed_day；status qualified/duplicate/空 | 成功需submitted在窗口，reviewed<=freeze；duplicate為業務不合格狀態不是同ID重傳；空狀態或未審完為未知 |
| orders / 訂單 | order_id鍵；user_id；day；amount；status paid/refunded | 金額先按order_id去重，再按人彙總；只paid，14日窗口；未滿14+2日者收入為NULL，不當0 |

## 固定主分析

分派計畫eligible新訪客50:50，以user隨機且首派後sticky；這是設計意圖，不保證每包實際logging符合。freeze=35，詢價窗口7日，審核延遲容許2日；成熟為assigned_day+7+2<=35；首派日含、結束日不含（[assigned,assigned+7)），審核截止含freeze。query人群不因結果、click、曝光而變。先驗機制假設：無跨人干擾、資格與隨機化在處置前、共同觀察規則與審核標準；用資料找反證，而非宣稱CSV已證實全部假設。

主要estimand是eligible成熟首派人群7日合格詢價機率差B−A。缺失另做界線；不能說missing=0就是完全資料效果。次要exposed、clicked、error為窗口內至少一次的人數。funnel指標可重疊，不可當互斥和。14日paid收入有自己的成熟分母，不能與7日分母混算，也不是last-click因果歸因。

## 指標規則

SRM用所有eligible canonical assignments（不剔晚cohort），Pearson chi-square對50:50；p<.01先調查，不刪樣本修平、不直接改稱觀察資料就證明因果。主要95% Wald CI與雙尾pooled z；商業最低+2pp，error觀察差>+1pp暫停。檢定門檻、商業門檻、安全門檻是三種不同東西。

預先切片device（含unknown）與floor(assigned_day/7) cohort week；描述人數、成功、率。cohort成熟後才比；未指定獨立樣本大小，不宣稱異質效果確證。敏感度window=5改變estimand，exclude_before=7改變人群；freeze=30改變成熟cohort。逐項和主分析並列，不選漂亮結果。未知結果界線：B已知率−A(已知+未知)率，B(已知+未知)率−A已知率；不是CI。
