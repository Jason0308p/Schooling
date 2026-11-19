# 統計第一版：驗證與本機 review

## 發布範圍

- 3 門新增課、3 個已發布單元、12 課、24 道四選一推理題；全部 `dataset: null`。
- 全站實際 validator：**125 課、320 題、204 個可執行 SQL 課文範例，全部通過**；catalog 與首頁測試確認 **16 門**。另有12個統計課文 Python snippet，不混算成 SQL run 範例。
- 先建立 `STATISTICS_LEARNING_PLAN.md` 再建立內容與程式。第一版只是有界實務複習，未聲稱涵蓋完整統計學；CUPED、cluster／ratio、bootstrap、正式序貫、不劣／等效及clustering等仍未發布。

## 本機檢查入口

在 Schooling 根目錄雙擊 `start.bat`，或執行 `python tools/serve.py 8090`。驗證用的臨時server不構成新後端；正式使用仍是原本純靜態SPA。

- 首頁：`http://localhost:8090/#/` → 「統計實務」分類／「統計實務與面試路徑」。
- 互動 lab：`http://localhost:8090/#/statistics-lab`。
- 課程總覽：`#/course/statistics-foundations`、`#/course/statistics-methods`、`#/course/statistics-practice`。

| 課程 | 精確 lesson 路由（加在 http://localhost:8090/ 後） | 本課數值檢查 |
|---|---|---|
| 基礎 | `#/learn/statistics-foundations/stf-u01-l01` | mean6、sample variance10、SE1.414214 |
| 基礎 | `#/learn/statistics-foundations/stf-u01-l02` | df4 t95CI [2.073514,9.926486]；known sigma3 CI [3.370432,8.629568] |
| 基礎 | `#/learn/statistics-foundations/stf-u01-l03` | z2雙尾p .04550026；20個獨立真H0至少一個假陽性 .641514 |
| 基礎 | `#/learn/statistics-foundations/stf-u01-l04` | h .06398210、近似3834.595740/組向上取3835；1000/組power .298654 |
| 方法 | `#/learn/statistics-methods/stm-u01-l01` | Welch t1.897367、df5.882353、p .107531；配對差t4.472136、p .01105649 |
| 方法 | `#/learn/statistics-methods/stm-u01-l02` | 5pp，z3.380617、p .000723233；Fisher p .005477495 |
| 方法 | `#/learn/statistics-methods/stm-u01-l03` | ANOVA SSbetween24、SSwithin24、F3、p .125 |
| 方法 | `#/learn/statistics-methods/stm-u01-l04` | OLS intercept2.2、slope.6、R².6、斜率p .1240271 |
| 實務 | `#/learn/statistics-practice/stp-u01-l01` | 去重轉換20%、D7 60%、缺失界線18.1818%–27.2727%（非CI） |
| 實務 | `#/learn/statistics-practice/stp-u01-l02` | SRM chi2=10、p .001565402；獨立品質通過案例primary +5pp及guardrail +2pp |
| 實務 | `#/learn/statistics-practice/stp-u01-l03` | 總體84%對51%；50:50標準化60%對67.5%，非因果保證 |
| 實務 | `#/learn/statistics-practice/stp-u01-l04` | raw差-16、cap差0；成本threshold .1，p預測=.2時成本 .8對1.8 |

Exercise ID為 `stf.u01.l01.e01`／`e02`，課數遞增至l04；另外兩門同結構使用 `stm`／`stp`。不變更任何既有發布ID。每課均有資料、推導、假設與限制、改條件任務、面試提示及合格／完整／不合格規準；MCQ只測推理，不自動評分自由分析或口述。

## 實際執行證據

1. `uv run --python 3.13 content/resources/statistics/examples.py --write-fixtures`：成功執行 Python 3.13、SciPy **1.18.1**、statsmodels **0.15.0**；結果存於 `content/resources/statistics/verified-results.json`。該檔包括12課數值與12個獨立二比例fixture，沒有從瀏覽器實作反算答案。
2. 逐一擷取並在同一套SciPy/statsmodels環境執行12個課文 `python` fenced snippets：**12個全數執行，assertions passed**。包含 t／Welch／Fisher／ANOVA／OLS、樣本規劃、SRM、缺失／區隔與成本計算。執行是本機作者驗證，不是新建任意程式執行服務。
3. `npx playwright test tests/statistics.spec.js -g 'fixture|敘述統計使用|已知母體' --reporter=list`：**3 passed**；另含12個二比例fixture的z/p檢查（p相對誤差測試容許1e-6）、互換A/B、零差、負數／非整數／稀疏／無窮大、空／壞字串、樣本變異數與已知sigma檢查。
4. 可逆mutation：只把Welford樣本變異數分母從 `(n-1)` 暫改成 `n`，跑敘述統計測試：**1 failed**，精確指出expected variance10、received8及SD/SE差。隨即只還原該行，不還原其他修改；重跑乾淨測試通過。
5. `node tools/validate-content.mjs`：`檢查完成：125 課、320 題、204 個課文範例 / 全部通過 ✓`。
6. `npm test` 最終完整執行：**30 passed (33.2s)**。包含每一個新增lesson的新鮮題目答錯e01／答對e02、lab改數據及不合法輸入、資源下載、新分類不混SQL、1440／390桌機與手機寬度、既有SQL送答案／練習場／資料表、舊非SQL與Dashboard。
7. 額外真實瀏覽器目視：1440桌面與390手機lab可用、原始資料改成10/20/30後 mean20、variance100、SE5.773503；手機長公式不再溢出。UI沿用既有token／card／button，只增固定運算欄位與統計課文換行。
8. `git diff --check`：通過；只有既有Git autocrlf的LF→CRLF提示，無空白錯誤。

日後可用 `uv run --python 3.13 content/resources/statistics/examples.py --check-fixtures` 重算並核對鎖定結果；只有有意改課文數據才使用 `--write-fixtures`，不得為了讓錯誤實作過測試而重生fixture。

## 已解決問題與邊界

- 首輪手機lesson測試發現公式長字串溢出；追到 `.lesson-article` 列表內的乘除公式，新增只針對統計課的 `overflow-wrap:anywhere`，同一390px測試由失敗轉成功。
- 首輪完整suite有一次舊Prompt非SQL課5秒內尚未渲染；未改題／放寬斷言。單獨重跑5次皆通過，最終完整30項皆通過。記錄此單次暫態，不宣稱已找到未重現的底層原因。
- `AGENTS.md` 是受保護檔案，更新舊根路徑／13門課摘要的寫入被政策拒絕；**未繞過或重試**。目前正確根目錄為 `C:/Users/syf/Desktop/code/vs_code/n8n_project/Schooling`，正確規模以README／本文件／validator為準。`CLAUDE.md` 完全未動。
- lab僅支援敘述統計、**已知母體sigma**固定95%常態平均CI，以及每組成功／失敗各至少10的二比例近似。未知sigma t／Welch／Fisher／ANOVA／回歸／power均由課文及本機Python重現，不是瀏覽器已實作方法。p尾端採近似；極端值可下溢為0，Wald在邊界涵蓋率差，均在UI揭露。
- 固定資料是虛構教學數據，不是公司真實資料。沒有任意JS／Python後端、沒有n8n整合、沒有push／deploy、沒有歷史改寫或force push。公開的來源頁透過真實瀏覽器核對NIST／SciPy／statsmodels／Microsoft／scikit-learn；URL extraction後端不支援正文時改用瀏覽器，未假造來源內容。
