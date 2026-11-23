# 離線 DA 專案包

所有資料皆 deterministic synthetic，不是真實公司成果，也不是統計12課 MAIN 的逐人還原。manifest.json 標示模式、seed與原始列數。每包內容相同 schema、不同資料。解壓縮後在該目錄操作。先讀 tasks.md，完成自己的分析才選擇 reference。

## 執行環境

Python >=3.11；建議安裝 uv。analysis.py 的 PEP723 宣告 scipy>=1.14,<2 與 statsmodels>=0.14,<1。首次 uv run 需下載依賴；已快取後可離線。網站只是靜態下載，不會在瀏覽器或伺服器執行 Python。若不用 uv，可在自己的虛擬環境安裝這兩項依賴再用 python 執行。

```bash
uv run analysis.py --import-db project.sqlite --data .
# 用 SQLite CLI 或自己的 SQLite GUI 開啟 project.sqlite，寫你自己的 SQL
# 完成 submission-template.json 的客觀欄位後：
uv run analysis.py --data . --check submission.json
# 以下會揭露本包完整客觀參考結果，獨立作業完成後才執行：
uv run analysis.py --data . --reference > reference-results.json
uv run analysis.py --data . --reference --window 5 > sensitivity-window5.json
uv run analysis.py --data . --reference --exclude-before 7 > sensitivity-week1-excluded.json
uv run analysis.py --data . --reference --freeze 30 > sensitivity-freeze30.json
```

schema.sql 另供純 SQLite 使用；用 CLI 的 `.mode csv` 與 `.import --skip 1 users.csv users`（其餘五表同理）。CSV 內空字串需轉 NULL；Python importer已統一處理。reference.sql 是可讀 SQL，不要當作自己完成。其 :freeze/:window/:exclude_before 由 analysis.py 驗證整數後替換；GUI 執行需自己綁定參數。每次分析使用新的記憶體資料庫；import-db拒絕覆寫既有檔。

## 誠實評分

--check只比對groups、difference、ci95、srm_p、guardrail_difference、missing_bounds（數值容許1e-6相對或1e-8絕對誤差），不評自由文字、SQL方法或推薦。手動rubric見tasks.md。所有程式和答案皆是公開靜態檔，不宣稱考試防作弊。challenge brief不預先呈現結論，但閱讀reference source能推知規則，這是自我練習不是安全測驗。

## 方法界線

主要單位是隨機分派的eligible使用者，不是曝光或事件。缺失合格狀態的下界計為0但保留分母，另報最壞/最好差值界線，不能稱為完整觀察的無偏點估計。合格詢價不要求click事件存在（logging可失敗）。診斷全部eligible首派者SRM，另分析成熟樣本；不要只用成熟、曝光者修成50:50。首派canonicalization不會修復換組，遇到衝突須調查。funnel切片只描述機制；click後條件化不是隨機因果比較。

雙尾pooled z、unpooled Wald CI是「已確認合格」觀察指標（未知暫記0）的近似推論，不是已處理缺失的真實合格率CI。missing界線與該CI並列不是具有95%涵蓋率的聯合區間；candidate只是按本案操作規則進入人工審查，仍須處理缺失/量測假設。小樣本/邊界不能盲用近似；兩組皆無成功或皆成功會明確拒絕z/CI，不輸出NaN JSON，稀疏但非退化會警告並阻止candidate推薦。另提供Fisher雙尾p供核查，不解決缺失或分派故障。商業candidate規則需95%CI下界與missing差值下界皆>+2pp，且error觀察差不>+1pp、無SRM/衝突；這只是本案預設決策規則，不是正式安全不劣性檢定，不是未來效益保證。

官方方法文件：SciPy scipy.stats.chi2、norm、fisher_exact；statsmodels proportions_ztest、confint_proportions_2indep。區隔不另逐一檢定顯著；若探索須標明多重比較與新試驗需求。
