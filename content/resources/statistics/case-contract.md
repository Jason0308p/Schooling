# CTA 單一專案資料契約（模擬教學資料）

## 唯一主問題與MAIN

原到達頁A vs新增CTA按鈕到達頁B，是否提升合格詢價且值得上線？不是公司真實資料，沒有可識別個資。

目標為符合投放資格的新使用者。共同頁面殼層載入成功、展示版本前依穩定user_id首次50:50隨機分派；之後固定版本。每人assigned_at起7×24小時，等最後一人滿窗與共同審核延遲後封存。不因未點擊、未回訪而剔除。審核依事前有效聯絡、服務需求吻合、非重複／機器人的共同標準，審核者不看組別。假設沒有跨組干擾，分派、去重與結果記錄可靠。

| 欄位／聚合 | A | B | 語意 |
|---|---|---|---|
| assigned users | 1000 | 1000 | 各組完整分母，不是事件數 |
| cta_clicked | 300 | 450 | 窗口內至少一次點擊的人 |
| qualified_inquiry | 100 | 150 | 窗口提交、共同審核通過的人 |
| form_error | 20 | 40 | 窗口至少一次表單錯誤的人 |

合格是點擊的子集；錯誤可與合格重疊。不提供逐人聯合分布、日別／區隔資料、成交或毛利，不從聚合表偽造它們。使用者層級欄位另需user_id、assigned_at、variant、window_mature、結果完整標記；現有CSV是教學聚合及小型旁支，不是完整事件倉庫。

Primary estimand為資格入組者7日合格詢價機率差B−A，點擊為secondary。固定終點每組1000人、雙尾alpha=.05；這是資源受限規劃，對基準10%→12%僅約29.87% power，沒有80%保證。若以arcsine常態近似規劃80%，需3835/組。最低商業增益預設+2pp；觀察錯誤率惡化>+1pp暫停。安全規則不是已完成不劣性推論；SRM品質警報.01是教材設定，不是通用標準。

## 同專案、不同研究，禁止合併

| 課文標籤 | CSV case鍵 | 觀測／數據 | 設計與目的 |
|---|---|---|---|
| MAIN | proportion、main_click、guardrail | 100/150合格，300/450點擊，20/40錯誤，各1000 | 兩獨立隨機組、二元；主試驗 |
| RUN-IN | sample | 2,4,6,8,10分鐘 | 不同審核員先導；SD/SE與未知sigma t |
| WELCH | welch | A8,9,10,11,12；B9,11,13,15,17分鐘 | 不同審核員流程先導；獨立連續均值 |
| PAIRED | paired_difference | 後−前1,2,1,3,3分鐘 | 同五人前後可用性研究；只提供差值，非MAIN配對 |
| SPARSE | fisher | A1/10，B8/10 | 不同企業使用者稀疏詢價先導 |
| THREE | anova | A2,4,6；B4,6,8；C6,8,10分鐘 | 獨立三版本模擬完成時間；不是線上二元三組 |
| OLS | regression | x1..5，y2,4,5,4,5 | 五歷史市場觀察：投放單位與詢價量縮放單位；非介入 |
| FUNNEL | funnel、retention | 100→80→40→20人、30事件；D7 12/20 | 獨立詢價先導／成熟cohort；不是MAIN十分之一 |
| SRM-FAIL | srm | A550/B450 | 計畫50:50但品質警報；非有效MAIN |
| SEGMENT | simpson | A容易81/90、困難3/10；B19/20、32/80 | 歷史投放策略觀察資料；不是MAIN子群 |
| VALUE | revenue | A10,10,10,10,100；B12,12,12,12,12 | 每人後續價值先導；非MAIN營收 |

保留既有CSV鍵及verified-results.json欄位名，以免破壞程式與已發布對照；舊鍵buyers／cart等在此版對應合格詢價／開始表單，不再引入另一個電商專案。課文的改條件任務是明確的假設情境，不是偷偷修改MAIN。MAIN-B20人缺失、修版錯誤25人、80:20目標權重、放大ANOVA噪音等皆不能當真實追加資料。

## 重現與讀法

每課「基本概念與符號」供觀念查閱／複習；「案例完整推導」供依序深讀；後有數值作業、解答、面試規準與前後課連結。程式同一份，不另建故事版／名詞版分支。

- `uv run --python 3.13 content/resources/statistics/examples.py --check-fixtures`：核對既有fixtures與新增case-results.json。
- `uv run --python 3.13 tools/check-statistics-snippets.py`：執行12課真正Python fences。
- `#/statistics-lab`：敘述統計、已知母體sigma的95%常態平均CI、二比例pooled z與unpooled Wald CI；其餘為本機Python，無任意程式後端。

原有verified-results.json鎖定算例保持不變；新數值另存case-results.json，以免為新教法重寫舊fixture遮住回歸。
