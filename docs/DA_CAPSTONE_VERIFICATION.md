# DA capstone：本機交付與驗證（2026-11-23）

基於乾淨工作樹HEAD `31f9273`。先讀保護AGENTS.md、獨立CLAUDE.md與現行內容/架構/統計計畫，再寫DA_CAPSTONE_PLAN.md，之後實作。只交付本機可審查版本；未push/deploy、未改GA/GTM、未改AGENTS.md或CLAUDE.md、無force push或歷史改寫。AGENTS的舊路徑/13門摘要仍是受保護的歷史資料，本輪未重試編輯；以README與validator現況為準。

## 已交付範圍

- 一門新課 `da-capstone`，dac-u01，三個階段lesson與6道方法checkpoint；原12課統計及全部已發布ID不變。全站實際catalog **17門**；validator **128課、326題、204個SQL課文run範例，全過**。DA離線SQL例子不冒充既有電商dataset的瀏覽器run範例。
- 六表 users/assignments/exposures/events/inquiries/orders；三個deterministic seed，資料與實驗品質不同，不只是換名字。下表為含header以外的實際CSV列數。所有資料均synthetic，非統計MAIN還原、非真實公司資料。

| package / seed | users | assignments | exposures | events | inquiries | orders | 合計 |
|---|---:|---:|---:|---:|---:|---:|---:|
| worked / 8417 |2400|2407|2269|2429|738|287|10530|
| guided / 2951 |2400|2407|2254|2335|766|345|10507|
| challenge / 7309 |2400|2408|2283|2102|616|257|10066|

- 三個可原生瀏覽器下載的ZIP：六張CSV與manifest、資料字典、SQLite schema、PEP723 Python匯入/分析/checker、reference.sql、八項交付/tasks、JSON與一頁memo模板。worked另附完整walkthrough、鎖定數值與敏感度；guided給分段提示、不列結論；challenge brief不列品質發現、數字或推薦。所有reference都是公開靜態資料，不宣稱安全考試。
- 八項交付包括事前契約、audit、SQL與JOIN膨脹反例、Python推論、device/cohort/14日收入、所有預定敏感度、客觀JSON、memo/面試防守。人工rubric涵蓋方法、假設、可重現性、數值與推理；MCQ/local checker不評自由分析，lesson completion也明示只是checkpoint。
- 主分析eligible首派ITT、7日半開窗口+2日審核、freeze35；14日收入另成熟。SRM含截至freeze所有eligible首派，不只成熟或曝光者。missing outcome不剔分母，已確認合格指標CI與missing情境界線分開，並不當成已處理缺失的95%聯合區間。品質故障不因p小而獲得因果解讀。

## 實際驗證命令與結果

```bash
python tools/generate-da-capstone.py
uv run --python 3.13 tools/check-da-capstone.py
uvx ruff check content/resources/da-capstone/analysis.py tools/check-da-capstone.py tools/generate-da-capstone.py
node tools/validate-content.mjs
npm test
uv run --python 3.13 content/resources/statistics/examples.py --check-fixtures
uv run --python 3.13 tools/check-statistics-snippets.py
git diff --check
```

- Python **3.13.2**、SciPy **1.18.1**、statsmodels **0.15.0**實跑。新checker不使用reference SQL重建分母：以CSV/sets獨立核對三包×主分析/window5/exclude_before7/freeze30；核對每組n/成功/click/error/exposure/unknown、missing界線、SRM、z/p及去重14日收入。CI手算對照statsmodels；SRM的chi2.sf對照SciPy chisquare。worked-results.json鎖定，驗證不自動改fixture。
- 三ZIP各自解壓到臨時目錄，實際執行內附reference、SQLite importer、正確JSON checker、錯誤/空模板拒絕；subprocess有30秒上限。匯入後讀回SQLite確認users2400列。再次生成ZIP的SHA256逐包相同，驗證deterministic packaging。
- 額外42人邊界fixture核對day7/day14不含、首派day26成熟/day27不成熟、review恰freeze35包含/36不包含、首派前event排除及同order ID重傳不重算；稀疏資料不輸出candidate推薦；額外window1全零結果測試先證明原版產生NaN，再加入明確退化結果拒絕，重跑通過且不再發出normal-z警告。新課真正的Python fence已擷取執行、assertions通過，不只跑類似公式。
- **可逆mutation**：把reference.sql inquiry窗口`<assigned+window`兩處改成`<=`，新邊界測試實際AssertionError；只還原這兩處後checker全過。最初下載測試在無ZIP時實際fail，並非事後寫一個永遠綠的測試。
- **npm test：36 passed (31.8s)**。包含三lesson在1440/390各答錯第一題、答對第二題、所有task/resource連結、原生ZIP download事件、DA filter與SQL filter隔離、course與進度說明、不載入sql-wasm；原SQL送答案/練習場/資料表、dataset:null、12課統計與lab回歸均過。
- **舊統計fixtures全過**，12課**24個實際Python fences**全部執行並通過，原fixtures未改。Ruff新Python檔全過，114個src/content/tools非vendor JS/MJS通過node --check；只對受信任的checked-in lesson snippet使用exec作作者驗證，不執行學員輸入或遠端程式。
- 真實瀏覽器額外目視1440 worked與390 challenge，文字、標題、下載與任務可讀；390 scrollWidth=390，桌面沒有水平溢出。本機靜態頁僅供驗證，不是新增後端；本輪背景server啟動嘗試以`stdin is not a tty`結束，實際目視使用另一個已存在的8090 server，沒有擅自終止其他工作階段的server。

## Worked數值回溯

A910人/103確認合格、B916人/147確認合格；B−A **+4.729354pp**，95% Wald CI **[+1.584946,+7.873762]pp**，pooled z **2.93949345**，p **.0032874922**。SRM p **.917375843**；error差 **+4.682806pp**超過+1pp暫停線，所以不是顯著即上線，且主CI下界也未越過+2pp商業線。unknown差值情境界線[+4.070013,+5.493546]pp不是CI。三個時間/cohort敏感度均暫停，完整數字在worked-sensitivity.md。

其他兩包實際結果由獨立checker assertions驗證不同；此文件不作challenge數字解答頁。已完成才可自願使用下載包`--reference`核對。

## 精確本機review路由

使用既有start.bat或臨時靜態server，base `http://localhost:8090/`：

- `#/` → DA 專案 filter／DA 工作交付路徑。
- `#/course/da-capstone`
- `#/learn/da-capstone/dac-u01-l01` 完整示範、推導與memo。
- `#/learn/da-capstone/dac-u01-l02` 不同資料的引導實作。
- `#/learn/da-capstone/dac-u01-l03` 獨立工作單、交付及答辯。
- `content/resources/da-capstone/worked.zip`、`guided.zip`、`challenge.zip`。
- SQL回歸 `#/learn/sql-foundations/u00-l01`；統計回歸 `#/learn/statistics-foundations/stf-u01-l01`；固定運算 `#/statistics-lab`。

## 已解決問題與邊界

- 初次SQLite backup因source transaction尚未commit而等待；已找到根因，importer先commit，下載包匯入實測成功，測試加timeout避免掛住。不是用假輸出取代匯入。
- 初次390px worked公式/長identifier溢出；沿用既有statistics-prose換行規則，未做視覺重設計，mobile測試由fail轉pass。
- 官方URL extraction backend只支援search，改用真實瀏覽器核對statsmodels比例CI/z與SciPy chisquare官方文件；課文已連到對應方法，未捏造來源。
- 依賴第一次uv執行需網路，之後快取才可離線；Python/SQL不是本站任意執行服務，沒有上傳或自由分析自動評分。raw表保留重複以便練習，SQLite schema不設會阻止raw匯入的唯一約束。
- Wald近似、Fisher與SRM都不能修復缺失或logging/分派故障；guardrail是觀察暫停線而非不劣性檢定；device/cohort與paid收入不自動識別機制或因果歸因。DS建模、RFM、歸因與DE進階未新增。
- 本輪local scoped commit SHA由完成回報與`git log -1`提供；未push/deploy，production狀態未改。沒有force push、branch切換或歷史重寫。
