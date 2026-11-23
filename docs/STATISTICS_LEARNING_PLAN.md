# 獨立統計實務與面試路徑：架構先行

## 後續實作狀態（2026-11-23）

DA獨立實戰已新增 `da-capstone`（三階段、不同seed六表下載包、SQL/Python、八項交付與人工rubric），不是擴張既有12課或改MAIN數據。詳見DA_CAPSTONE_PLAN.md／DA_CAPSTONE_VERIFICATION.md。下文DA分支仍有RFM、K-means、歸因未發布；DS建模與DE進階也未實作。原三門統計課12課24題ID、dataset:null與固定lab範圍均保留。

本文件先於課程與程式建立。範圍為獨立於 SQL 的統計複習路徑，先備僅四則運算、平均數、閱讀表格；Python 是延伸重現工具，不是必備。第一版以 3 門課、12 課為有界目標，先完成數值推導與資料品質，再談方法與決策，不宣稱完整統計學。

## 教學修正：雙入口、同一案例、分層深讀

本輪先更新此架構再實作。不是以故事取代基本教學：每課同一份課文提供「觀念查閱／複習」（名詞、符號、最小例）及「案例完整推導」（問題→模型→數值→限制→決策）兩條讀法，最後附改條件任務與面試評分規準。不另建重複內容分支，也不新增後端。

唯一主問題：**原到達頁 A vs 新增 CTA 按鈕到達頁 B，是否提升合格詢價且值得上線？** 全部是模擬教學資料，非實際公司成效。主試驗 MAIN 隨機單位為不同新使用者，50:50 固定分派，所有符合資格且成功載入共同頁面殼層的使用者均入分母；首派後固定版本、不因未點擊而剔除。曝光不等於點擊。每人首派後 7×24 小時結果窗口，入組截止後等待最後一人滿窗與相同審核延遲再封存。

MAIN 字典：user_id 去重鍵、assigned_at 起算、variant 隨機組別、cta_clicked 期間至少點擊一次、qualified_inquiry 期間提交且依預先共同標準（有效聯絡、需求吻合、非重複／機器人）審核通過一次、form_error 期間至少一次表單錯誤。MAIN A/B 各1000人；clicked A300/B450；qualified A100/B150；form_error A20/B40。合格者是點擊者子集，錯誤可與合格重疊，不把漏斗步驟當互斥加總。主要 estimand 為符合資格入組人群的7日合格詢價機率差 B−A；次要點擊只解釋機制、不取代主要指標。商業最低增益 +2pp；安全暫停規則為觀察錯誤率惡化 >+1pp；後者不是已完成不劣性檢定。

資料邊界：RUN-IN（2/4/6/8/10 分鐘審核時間）、WELCH、PAIRED、SPARSE、THREE、OLS、FUNNEL、SRM-FAIL、SEGMENT、VALUE 都是同一產品專案的獨立先導／替代設計／觀察資料，**不是 MAIN 的切片、延長樣本或可合併資料**。保留原有數值 fixtures，明確說設計改變才換方法。SRM-FAIL 550/450 僅示範故障，不拿來支持 MAIN 因果結論。每一新增數值由 SciPy/statsmodels 驗算並執行實際課文 fence，不以瀏覽器函式自證。

12課進程：定義問題與二元單位→SD/SE與抽樣分布→比例估計CI及小樣本t旁支→H0/pooled z/p與錯誤→MDE/power及流量取捨→依設計選Welch/配對→MAIN完整二比例與稀疏Fisher→三版本連續結果ANOVA旁支→觀察投放OLS旁支→漏斗/缺失資料→SRM/停止/guardrail→區隔/混淆→敏感度、threshold與完整決策備忘錄。每課清楚標示目前已知與尚不能下的結論，維持前後課連結；第一課提供全程地圖、末課可返回總覽。

驗收除既有結構／UI外，增加案例一致性、每課雙讀法及數值作業解答、MAIN分母與事件語意、不相容設計不混用的檢查。限制：MCQ不等於自由分析合格；lab仍只有既定固定運算，未知sigma t／Fisher／ANOVA／OLS／power需本機Python。

## 學習成果與分層

1. statistics-foundations：抽樣／個體變異、SE、CI、H0／p 值／錯誤、effect size／power（檢定力）／MDE。
2. statistics-methods：獨立與配對／Welch、二比例／chi-square／Fisher、ANOVA、回歸／混淆／診斷。
3. statistics-practice：指標分母與 cohort／funnel；A/B 品質與決策；區隔與 Simpson；敏感度與 threshold 面試案例。

每課必有同一資料的實際數字、推導、假設、解讀限制、改條件任務及口述評分規準，兩題四選一推理題。MCQ 只評辨識推理，不自動評估自由分析／口述。Python 可下載在本機執行，本站不執行任意 Python／JS。

## 執行架構與資料流

- content/catalog.js → 3 個 course.js → unit.js + Markdown；dataset:null，新增唯一 stf/stm/stp ID，不變更既有進度鍵。
- src/core/statistics.js：純數值函式，不依賴 DOM；限定敘述統計、母體 sigma 已知的 95% 常態平均 CI、二比例 pooled z 與 unpooled Wald CI。小樣本未知 sigma 不假裝用 z；稀疏二比例拒絕近似並引導 Fisher。
- src/ui/views/statisticsLab.js：固定運算、可編輯資料／成功人數，結果含假設、限制與錯誤；透過 #/statistics-lab 路由、首頁路徑與課文連結可找到。沒有新後端，沒有 SQLite 初始化。
- Python + scipy/statsmodels：獨立驗算 fixtures 與每課例題，可下載 CSV；呈現的程式碼和瀏覽器計算明確區分。
- 首頁「統計實務」獨立分類與 learningPaths；不使用會誤入 SQL 的泛用標籤。

## 共同核心與角色實務分支（補充，不擴張本輪發布）

同一CTA專案先完成共同核心：指標／抽樣／分布→估計與檢定→實驗完整性→混淆／敏感度→利害關係人決策。保留獨立名詞查閱，不把所有模型塞入12課。下列是**後續交付地圖，非已發布課或lab功能**：

| 角色分支 | 前置／實務工作 | 後續可驗收產物 |
|---|---|---|
| DA | 已發布漏斗、成熟cohort定義、A/B、SRM、Simpson；補留存曲線、RFM、K-means、novelty、歸因 | 同CTA專案的cohort／漏斗報告、預註冊實驗設計、歸因信用與因果增量對照備忘錄；以分母／倖存者偏差反例評分 |
| DS | 已發布OLS入門／診斷；後續依二元預測、連續預測、時間預測任務比較適當baseline，再考慮logistic、GBDT／XGBoost／LightGBM、ARIMA／Prophet | 清理與feature engineering紀錄、按部署單位／時序切分的驗證、洩漏測試、校準／誤差分析及SHAP解釋限制；不宣稱某模型必跑或通用生產主力 |
| DE | 已發布分派／logging品質與抽樣單位；後續分布監測、PSI／KL、Z／IQR異常 | 資料契約、抽樣稽核、漂移警報與根因調查runbook；指標不識別漂移原因，閾值需按情境校準，不自動刪異常列 |

K-means需交代特徵縮放、距離與群數穩定性，不自動產生有意義客群；RFM不是因果效果。Attribution（last-click、linear理論、DDA）分配信用，不等於因果增量；若未來教GA4介面，先查官方當期可選模型，不把linear理論說成目前介面可選。模型解釋與SHAP也不是因果識別。

面試分層：junior能定義A/B分母並解讀SQL／CI；mid能用cohort／漏斗拆解品質與選擇偏差；senior能設計因果識別、交代假設與權衡，向stakeholder提出可執行決策。本輪在既有課加入novelty時間變化、survivorship與備忘錄，其他分支只列後續具體產物、不假裝已實作。

## 實務版圖與學習節奏

| 階段 | 建議投入 | 交付／檢查 | 發布界線 |
|---|---|---|---|
| 第一週 | 基礎推論 4 課，各約 35 分鐘＋隔日重算 | 區分 SD/SE、CI/p、power，說出抽樣單位 | 第一版 |
| 第二週 | 方法 4 課，各約 40 分鐘 | 能依配對／獨立、連續／二元選方法並解讀數字 | 第一版 |
| 第三週 | 實務面試 4 課，各約 45 分鐘 | 資料定義→品質→估計→限制→行動，錄音 2 分鐘解說 | 第一版 |
| 第四週 | 重做改條件題，整理一頁分析報告 | 不看解答重算並說明為何換方法；MCQ 不等於獨立分析合格 | 自主作業 |
| 後續 A | 實驗深化 | CUPED、cluster randomization、ratio metrics、bootstrap、序貫設計 | 未發布，不代表 lab 支援 |
| 後續 B | 建模深化 | logistic、交叉驗證、校準、缺失機制、多重插補、因果推論 | 未發布 |
| 後續 C | 其他決策 | noninferiority/equivalence、Bayesian、clustering 實作 | 未發布 |

第一版案例需含：分母／去重與重複事件、cohort retention／漏斗、Simpson／selection／missing／outliers、A/A 和 SRM（不平衡需查原因，不是直接刪人修平）、primary／guardrail、MDE／樣本規劃、固定停止／peeking／multiplicity、模型診斷及預測不等於因果。

Threshold 分開教：alpha 是檢定門檻；classifier threshold 需依誤判成本及獨立驗證選；business launch threshold 是實務效益下限；數值 segmentation cutoff 是分群規則。區隔分開教：預先指定子群／heterogeneous effects、探索多重比較、無監督 clustering 不是同一件事。使用者的「robotness check」可能指 robustness check（穩健性／敏感度檢查），尚未確認，不建立錯誤正式術語；先教明確命名的敏感度分析，不能挑出顯著結果才報。

## 來源（以官方原始文件為準）

- NIST confidence limits: https://www.itl.nist.gov/div898/handbook/eda/section3/eda352.htm
- SciPy Welch: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_ind.html
- SciPy paired: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.ttest_rel.html
- SciPy Fisher: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.fisher_exact.html
- SciPy ANOVA: https://docs.scipy.org/doc/scipy/reference/generated/scipy.stats.f_oneway.html
- statsmodels proportions: https://www.statsmodels.org/stable/generated/statsmodels.stats.proportion.proportions_ztest.html
- statsmodels power: https://www.statsmodels.org/stable/generated/statsmodels.stats.power.NormalIndPower.html
- statsmodels OLS: https://www.statsmodels.org/stable/generated/statsmodels.regression.linear_model.OLS.html
- statsmodels diagnostics: https://www.statsmodels.org/stable/diagnostic.html
- Microsoft trustworthy A/B data quality: https://www.microsoft.com/en-us/research/articles/data-quality-fundamental-building-blocks-for-trustworthy-a-b-testing-analysis/
- scikit-learn threshold / validation leakage: https://scikit-learn.org/stable/modules/classification_threshold.html

## 完成驗收

必須實跑 Python 獨立驗算所有 worked examples；JS fixtures 與不合法輸入測試；新題答錯與答對分開；lab 改資料與錯誤；桌面 1440／手機 390 無水平溢出；新分類不混 SQL；既有 SQL／非 SQL smoke；可逆 mutation 證明測試抓到錯誤；內容 validator、npm test、git diff --check 全過。從 validator 實際結果更新課／題數。最後記錄 review 精確 URL／ID、限制、測試輸出。只允許本機 scoped commit，不 push/deploy、不改 CLAUDE.md。
