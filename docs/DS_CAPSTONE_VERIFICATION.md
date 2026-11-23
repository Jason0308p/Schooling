# DS capstone：本機交付與驗證（2026-11-23，重新核實）

前一輪由 subagent 產出後遭限速中斷，留下未提交的半成品：封裝腳本引用兩份互相矛盾的中間結果檔（`worked-results-v1.json`／`v2.json`，欄位定義不同於最終版），且 `worked.zip`／`guided.zip`／`challenge.zip` 實際上**沒有把 `inquiries.csv` 打包進去**——用 Python 直接開 zip 核對過，當時只有 6 個文件檔。獨立檢查腳本 `check-ds-capstone.py` 的特徵欄位名稱（`response_minutes`、`agent_team`）也是舊版，跟資料與 `analysis.py` 實際用的欄位（`historical_response_median_minutes`、`routing_team_at_submit`）對不上，一執行就報錯。之前那份宣稱「40 項測試全過」的驗證紀錄是失真的，**當時沒有提交、沒有部署**。

本輪實際修復：
1. `tools/generate-ds-capstone.py`：`write_zip()` 原本用 `directory.glob("*")` 但沒跟最終版同步執行，導致 CSV 沒進 zip；改為明確列出 `inquiries.csv`＋`manifest.json` 並在缺檔時拋錯。`extras` 移除無用的 `worked-results-v1/v2.json`，只保留 `worked-results.json`＋`worked-walkthrough.md`。
2. `tools/check-ds-capstone.py`：欄位名稱改成與 `analysis.py` 一致；原本「全部 raw 列都必須成熟」的斷言與架構設計矛盾（immature 列本來就該留在 raw、由 `analyze()` 排除），改成先算 `mature` 再用成熟子集重建 split／label；成熟邊界 mutation 測試原本改 `submitted_day` 讓列變成 immature 後被跳過、不會真的觸發錯誤，改成破壞一筆成熟正例的 `outcome_recorded_day` 使其違反 valid_positive；entity-split mutation 原本選到的是一筆落在 immature 區間（因此不在任何 split 裡）的列，改成明確各挑一筆成熟 train／test 列再撞customer_id；移除與架構不符的 `flag_rate<=.20` 最終測試斷言（budget 只約束 validation 選門檻，不保證最終測試集flag率）。
3. 刪除 `worked-results-v1.json`、`worked-results-v2.json`；重新執行 `generate-ds-capstone.py` 產生三包資料與 zip；以修正後的 `analysis.py --reference` 重新產生 `worked-results.json` 作為新的不可變基準（前一份是中斷前的殘留，欄位與目前管線不一致）。

## 實際交付與資料（重新產生後）

- 新增`ds-capstone`、`dsc-u01`、3課6題，網站總數由validator實測為 **18門、131課、332題、204個SQL run範例**；`dataset:null`。
- worked/guided/challenge使用獨立seed 18417/62951/87309；每包 **3,355 raw rows、3,020 customers**。三包成熟後split列數固定為train 1,666／validation 722／test 723，customer數1,500／650／650且交集為空。
- 每包含`inquiries.csv`、manifest、pinned executable`analysis.py`、資料字典、tasks、memo與submission模板；worked另含重新產生的`worked-results.json`（不可變基準）與`worked-walkthrough.md`。challenge brief沒有最佳模型、threshold、結果或建議；reference公開揭露，不宣稱安全考試。
- PEP723實跑Python **3.13.2**、scikit-learn **1.9.1**、pandas **3.0.1**、NumPy **2.4.2**。首次uv依賴安裝需網路；使用task-local cache不改網站啟動方式。

## Worked鎖定結果（重新執行後的真實輸出）

train 357/1666、validation 146/722、final 123/723正例。鎖定L2 logistic，threshold **0.3061781052350123**。final只評一次：flag_rate 22.4066%，confusion TN519/FP81/FN42/TP81，precision 0.5、recall 0.6585365854、AP **0.6081137360**、ROC AUC **0.8380081301**、Brier **0.0997443767**、cost **417**。

Guided鎖定logistic threshold 0.3995548982，final AP 0.6543680363、ROC 0.8510701777、Brier 0.1039596453、cost449。Challenge鎖定logistic threshold 0.3251419893，final AP 0.5548457561、ROC 0.8016326531、Brier 0.0905371653、cost355；本段僅記驗證輸出，課文/brief不提前揭露。

## 實際命令與結果

```bash
uv run --python 3.13 python tools/generate-ds-capstone.py
uv run --python 3.13 tools/check-ds-capstone.py
node tools/validate-content.mjs
npm.cmd test
uv run --python 3.13 content/resources/statistics/examples.py --check-fixtures
uv run --python 3.13 tools/check-statistics-snippets.py
uv run --python 3.13 tools/check-da-capstone.py
git diff --check
```

- DS checker：三ZIP各自解壓並以45秒bounded subprocess執行reference、正確submission與兩個negative checker；從CSV獨立重建maturity/label/split/entity與locked logistic final confusion/Brier/AP/ROC/cost，worked fixture逐欄不可變比對。兩個邊界mutation（破壞一筆成熟正例的recording-lag使其違反valid_positive、強迫一筆成熟train列與一筆成熟test列撞customer_id）與壞submission／空白template均被正確拒絕；denylist五個post-label traps未進allowlist。獨立重建小sigmoid z=-0.8、p=0.31002551887238755。
- Browser／npm：**40 passed**（桌面1440及手機390）。兩尺寸皆實際觸發三個原生ZIP download、檢查所有content links、每課答錯第一題／答對第二題、無水平溢出、DS/DA/SQL filter隔離且無sql-wasm。SQL、非SQL、12課統計、statistics lab與DA路由回歸全過。
- Content validator：**131課、332題、204個課文範例，全過**。既有statistics fixtures與24個實際lesson Python fences、DA三ZIP獨立checker另行重跑全過；JS/MJS syntax、ruff、diff/secrets檢查輸出見本次commit前review。

## 精確本機review URLs

base：`http://localhost:8090/`

- `http://localhost:8090/#/` → 「DS 專案」filter與「DS 模型交付路徑」
- `http://localhost:8090/#/course/ds-capstone`
- `http://localhost:8090/#/learn/ds-capstone/dsc-u01-l01`
- `http://localhost:8090/#/learn/ds-capstone/dsc-u01-l02`
- `http://localhost:8090/#/learn/ds-capstone/dsc-u01-l03`
- `http://localhost:8090/content/resources/ds-capstone/worked.zip`
- `http://localhost:8090/content/resources/ds-capstone/guided.zip`
- `http://localhost:8090/content/resources/ds-capstone/challenge.zip`

Regression：`/#/learn/sql-foundations/u00-l01`、`/#/learn/data-structures/ds-u01-l01`、`/#/learn/statistics-foundations/stf-u01-l01`、`/#/statistics-lab`、`/#/learn/da-capstone/dac-u01-l01`。

## 邊界

這是synthetic教學資料；模型關聯、input perturbation、drop-retrain與permutation都不是介入效果。Brier不能單獨證明校準；subgroup小樣本不做公平認證。final heldout不能重複最佳化。沒有SHAP、production serving、real-company data、AutoML、任意後端code runner、自動文字評分或安全考試。官方方法連結指向scikit-learn LogisticRegression、DecisionTreeClassifier、average_precision_score、brier_score_loss、calibration_curve與permutation importance文件。
