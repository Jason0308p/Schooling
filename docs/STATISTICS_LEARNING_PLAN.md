# 獨立統計實務與面試路徑：架構先行

本文件先於課程與程式建立。範圍為獨立於 SQL 的統計複習路徑，先備僅四則運算、平均數、閱讀表格；Python 是延伸重現工具，不是必備。第一版以 3 門課、12 課為有界目標，先完成數值推導與資料品質，再談方法與決策，不宣稱完整統計學。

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
