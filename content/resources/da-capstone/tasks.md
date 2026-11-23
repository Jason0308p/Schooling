# 工作交付清單：到達頁改版是否值得上線

角色：DA。PM想今天全面上線B，工程師說曝光logging可能重傳，營運說審核有延遲。先凍結自己的分析契約，不先看答案。三包使用同一任務，但不得借用上一包的數值或決策。預估worked 90分鐘，guided 2小時，challenge 3小時及10分鐘答辯。

1. **contract.md**：寫單位、eligibility、首派sticky、estimand、freeze、半開窗口、成熟/審核、missing policy、primary/guardrail、商業門檻及停止/品質規則。解釋為何不是clicked或exposed使用者做分母。
2. **audit.csv + audit.sql**：每表raw rows、distinct key、重傳、同ID內容衝突、孤兒user、missing device/status、首派前與窗口外事件、換組使用者、未成熟人數，按組比較。數據品質發現分為可修重傳、需調查與不可識別；不能把所有異常一律刪除。
3. **analysis.sql**：建每人一列cohort，先聚合子表/EXISTS再JOIN。輸出variant,n,qualified,errors,clicked,exposed,unknown依A/B排序；missing成功界線與明確分母。寫一條naive events×inquiries×orders JOIN，展示它膨脹了幾列及收入，再用去重order/按人彙總修正。不要用SUM(DISTINCT amount)，同價不同訂單會少算。
4. **analysis.py 或 notebook**：自己從SQL結果算pA、pB、diff、SE、95%CI、pooled z與雙尾p；SRM用全部eligible首派。以官方SciPy/statsmodels交叉核對；若成功/失敗太少，說明近似失效及Fisher的限制。主分析估計不能跨品質關卡直接解讀因果。
5. **segments.csv + cohorts.csv + orders.csv**：device（含unknown）及首派week分組；給人數、成功/率。14日收入另列成熟人數、總收入及每人收入，說明refund政策。對novelty/異質效果只能提出待驗證機制，不用事後最高組代表整體。
6. **sensitivity.csv**：主設定、window5、exclude_before7、freeze30、未知全失敗/全成功的差值界線；全部報，解釋變了人群還是estimand，決策是否翻轉。額外提出一項未觀察機制（例如logging漏失與組別相關），說明現資料不能識別，不編造答案。
7. **submission.json**：從template填客觀值；checker只評這一部分，不等於通過專案。保留自己的SQL/Python、環境版本與執行命令，確保他人能重跑。不要把reference-results.json改名當作作業。
8. **memo.md**：使用report-template，一頁給PM的決策、數值與限制，修復owner/下一步、重新試驗/監控條件；附10分鐘口述錄音或逐字稿。

## 面試答辯（用你的實際數字）

- 如果改成click後合格率，回答的是什麼？為何不識別原問題？
- 多表JOIN為何膨脹？DISTINCT user能修所有收入嗎？給反例。
- p<.05但CI沒有越過+2pp，該怎麼說？SRM失敗但效果很大呢？
- 晚入組人群刪除是否偏誤？preplanned maturity與刪除壞結果有何不同？
- missing不是隨機時，complete-case估計可有何方向偏差？目前界線能說多少？
- B在mobile較好可直接全面上線mobile嗎？怎麼設新的驗證？
- primary通過但form_error惡化，你的暫停線是不是不劣性檢定？

## Rubric（人工100分）

| 項目 | 分數 | 合格證據 | 不合格反例 |
|---|---|---|---|
| 契約/假設 |15|清楚單位、窗口、成熟及estimand|用event作分母或事後選窗|
| audit/cleaning |20|列數、鍵與衝突/缺失/時間清理可追溯|無差別刪異常，SRM刪平|
| SQL與重現 |20|每人一列、收入不膨脹、有腳本環境|只截圖/硬寫答案|
| 推論/敏感度 |20|公式、獨立核對、所有設定與missing界線|只報p或挑顯著切片|
| memo |15|數字、品質關卡、限制、owner與可執行下一步|顯著即上線|
| 答辯 |10|能用本包數字回答改條件與反例|只背名詞|

60分需基本契約與可重現；80分需敏感度與可信限制；90分需清楚識別邊界與決策權衡。若分母/成熟窗口錯、已知完整性失敗仍宣稱因果上線，須修正後再評，不能靠文筆補過。這是教學rubric，不是雇主資格認證。
