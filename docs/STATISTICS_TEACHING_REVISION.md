# 統計教學修正：基本查閱與完整案例並存

## 修正的問題

首版有數字、公式、假設與MCQ，但各課的小例分散，讀者不易把名詞、數學、模型與真正決策連起來。這次不是增加模型名詞數量，也不是把基本定義換成純故事；先修架構，再修改全部12課與24題。

## 已實作的教學層次

1. **觀念查閱／複習**：每課保留基本概念、符號、最小例，方便回查CI、p、alpha、power、estimand與模型假設。
2. **案例完整推導**：同一CTA合格詢價專案，固定MAIN資料契約，由0／1→Bernoulli／Binomial→比例估計→變異數／SE→常態近似→CI／z／p→規劃→資料品質→決策。每課說目前可知與不可知。
3. **轉移與口述**：每課有實際數值改條件作業、理由與答案、可重現程式、原創面試問法與規準；末課有產品／工程／營運的完整上線備忘錄。

MAIN A/B各1000人，合格詢價100/150、點擊300/450、錯誤20/40。主結論不是「顯著就上線」：primary +5pp及95%大樣本Wald CI[+2.1095,+7.8905]pp略過商業+2pp線，但錯誤率觀察+2pp超過預設>+1pp暫停線，所以先修錯誤、另設新試驗。安全規則不是已完成不劣性檢定，未來人群外推也不是保證。

RUN-IN、WELCH、PAIRED、SPARSE、THREE、OLS、FUNNEL、SRM-FAIL、SEGMENT、VALUE是同一專案的獨立先導／替代設計／觀察旁支；資料不相容時明說不能合併。沒有假造MAIN的日別、子群、成交或逐人資料，novelty與異質效果缺資料便標未評估。漏斗處理後篩選、cohort成熟窗口、缺失界線、倖存者偏差與stakeholder行動均納入。

## 邊界與後續產物

- 沿用三門課、12課、24題及所有進度ID；不新增課程分叉、後端或任意程式執行。
- Lab只改案例說明、資料語意與入口，固定運算範圍不變；未知sigma t、Welch、Fisher、ANOVA、OLS與power仍用本機Python。
- DA／DS／DE的cohort／RFM／歸因、預測建模／洩漏／SHAP、漂移／異常調查等列為後續具體交付，不把它們宣稱為12課已完整教會或lab已支援。模型選擇依任務、資料與baseline比較，不寫通用「必跑」或使用比例。
- 原verified-results.json未改；新增case-results.json鎖住新案例數值。CSV加入次要點擊，保留舊鍵及其明確語意對照。單獨下載Python時可用嵌入的模擬計數，若有同目錄CSV則必須核對，不以空CSV靜默掩蓋錯誤。

## 實際驗證

- `examples.py --check-fixtures`核對原fixtures及新增31個case輸出欄位，使用獨立SciPy／statsmodels。
- `tools/check-statistics-snippets.py`實際擷取並執行12課共24個Python fences，全部assertions通過；不是僅重算一份近似程式。
- 全站內容validator：125課、320題、204個SQL課文run範例全部通過。
- `npm test`：33 passed；包含每課不同新題答錯／答對、MAIN與guardrail fixtures、lab改值／壞值／稀疏／清除舊結果、資源下載、全部12課1440／390無水平溢出、前後入口，以及既有SQL／非SQL回歸。
- 121個src／content／tools的JS／MJS語法檢查通過；三個unit的發布ID與修改前逐一相同。
- 可逆mutation將首課基本定義標題移除，新教材契約測試確實失敗；只還原該標題後完整33項通過。這測的是內容契約，不宣稱自動證明教學深度或學員掌握。
- 真實瀏覽器目視1440首課及390最終備忘錄；手機scrollWidth=390，文字、數值與連結可讀。純靜態臨時server只為本機驗證。
- 第一輪契約檢查抓到一題未標MAIN情境，已補明而不是放寬測試；原有數值未改。來源extract工具不支援正文，改用瀏覽器讀官方頁面，未編造引用。

## 來源查核範圍

課末刪除不相關的統一模板參考，改為方法對應標籤。實際核對NIST平均CI、SciPy SEM／Welch／配對／Fisher／ANOVA、statsmodels比例z／power／effect size／OLS，以及scikit-learn資料洩漏與分類閾值官方文件。Fisher雙尾依SciPy固定邊際機率定義；pooled z與無連續校正2×2 Pearson的關係依statsmodels說明。SRM與缺失使用者依Microsoft原始實驗平台文章：

https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/

該來源的實務警報門檻不是本教材.01；教材明確標為自訂示範，不當通用標準。來源支持方法與限制，不表示替本模擬公司背書。GA4、DDA等後續介面教學未在這輪實作，也沒有把linear歸因理論當現行GA4可選項。

## 本機檢查入口

起點：`http://localhost:8090/#/learn/statistics-foundations/stf-u01-l01`。
終點：`http://localhost:8090/#/learn/statistics-practice/stp-u01-l04`。
固定運算：`http://localhost:8090/#/statistics-lab`。
其他精確路由沿用`STATISTICS_VERIFICATION.md`表。

受保護AGENTS.md與獨立CLAUDE.md未修改；沒有push、deploy、force push或歷史改寫。測試通過是本機可檢查版本，不是已對外發布。
