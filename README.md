# Schooling

Schooling 是一個以工作情境為核心的互動學習平台。一般 SQL 課用瀏覽器內的 SQLite 練習；GA4 BigQuery 實作課提供 GoogleSQL 與資料包，需在學員自己的 BigQuery 專案執行，站內選擇題不代替 SQL 批改。平台本身不需要後端或 Docker。

- 線上網站：`https://schooling.jason0308p.workers.dev`
- 本機規模：20 門課、151 課、360 題、204 個可執行 SQL 課文範例（另有 12 課統計數值案例）；新 BigQuery 實作課六單元已在本機完成，尚未部署
- 課程領域：獨立統計實務與面試、SQL、GA4、Looker Studio、產品數據、PRD、AI 工作術、資料結構與演算法面試
- 學習功能：SQL 即時批改、MCQ 即時回饋、錯題複習、學習進度與完課證書

---

## 怎麼開啟

**雙擊 `start.bat`。**瀏覽器會自動打開 `http://localhost:8090/`。要關掉網站，就關掉那個黑色視窗。

> 為什麼不能直接雙擊 `index.html`？
> 瀏覽器的安全規則不允許從本機檔案（`file://`）載入資料庫引擎（WebAssembly）和程式模組，所以需要一個本機小伺服器。`start.bat` 只是用 Python 開一個本機伺服器，不會連到外部網路。

需要：Python 3（你的電腦已經有）。

## 檔案在哪

```text
Schooling/
├─ AGENTS.md             跨 Agent 共用規範
├─ CLAUDE.md             Claude 專用的既有專案資料
├─ index.html            網站入口與 SEO / OG 標籤
├─ og-image.png          社群分享預覽圖
├─ package.json          npm 指令：npm run validate / npm run serve
├─ docs/                 詳細文件（見下表）
├─ src/                  網站程式
│  ├─ main.js            進入點
│  ├─ config.js          品牌名稱、功能開關
│  ├─ core/              引擎：資料庫、批改、進度、路由、Markdown
│  ├─ ui/                畫面：外框、各頁面、元件
│  ├─ styles/            樣式（tokens → base → components → views）
│  └─ vendor/            第三方套件（sql.js、CodeMirror，已下載到本地）
├─ content/              課程內容（跟程式完全分開）
│  ├─ catalog.js         課程目錄
│  ├─ courses/           20 門課程的設定、單元、課文與題目
│  ├─ resources/statistics/ 固定教學 CSV、可下載 Python 及獨立驗算結果
│  └─ datasets/          電商與 App 產品模擬資料集
└─ tools/
   ├─ validate-content.mjs   內容驗證（新增/修改課程後必跑）
   └─ serve.py               本機伺服器（不快取）
```

## 文件

| 文件 | 給誰看 | 內容 |
|---|---|---|
| [AGENTS.md](AGENTS.md) | AI Agent | 跨模型共同規範、驗證要求與安全限制 |
| [docs/AGENT_CHANGELOG.md](docs/AGENT_CHANGELOG.md) | 開發者 / AI Agent | 長期架構與流程決策紀錄 |
| [docs/CURRICULUM.md](docs/CURRICULUM.md) | 學員 / 課程規劃 | 完整課程版圖與建議學習路徑 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 開發者 | 系統架構、資料流、各模組職責、設計決策 |
| [docs/CONTENT_GUIDE.md](docs/CONTENT_GUIDE.md) | 寫課程的人 | 怎麼新增課、題目、單元、課程，欄位規格 |
| [docs/ALGORITHM_TEACHING_GUIDE.md](docs/ALGORITHM_TEACHING_GUIDE.md) | 演算法課作者 | 以學習者推理為中心的課文動線與評量限制 |
| [docs/DATASET.md](docs/DATASET.md) | 寫課程的人 | 練習資料表說明、資料特性、刻意埋的髒資料 |
| [docs/DEPLOY.md](docs/DEPLOY.md) | 要上線的人 | 部署到 Cloudflare Workers、Git 自動部署、疑難排解 |
| [docs/CI.md](docs/CI.md) | 開發者 / AI Agent | GitHub Actions 自動驗證、觸發方式與結果判讀 |
| [docs/ROADMAP.md](docs/ROADMAP.md) | 決策者 | 商業化與擴充路線 |

## 常用指令

```bash
# 啟動本機網站（等同雙擊 start.bat）
python tools/serve.py 8090

# 驗證所有課程內容：每題標準答案能跑、批改器判對、常見錯誤寫法判錯、課文範例都能執行
node tools/validate-content.mjs
```

## 統計實務與面試路徑

首頁「統計實務」分類：基礎與推論 → 方法選擇 → 實務與面試，共 3 門、12 課、24 題。每課包含數據推導、假設限制、改條件任務與面試評分規準；進階項目尚未發布，見 `docs/STATISTICS_LEARNING_PLAN.md`。

12課以同一模擬「原頁A vs新增CTA的B，是否提升合格詢價且值得上線」專案串連，同課可走**觀念查閱／複習**或**案例完整推導**。起點 `#/learn/statistics-foundations/stf-u01-l01`，終點 `#/learn/statistics-practice/stp-u01-l04` 有完整決策備忘錄。工時／配對／三版本／回歸是明確獨立旁支，不假裝同一份實驗；角色分支僅列後續交付，不把模型名稱清單當已發布課。

開啟 `http://localhost:8090/#/statistics-lab` 可編輯數據，執行敘述統計、已知母體 sigma 的常態 95% 平均 CI，以及二比例近似推論。未知 sigma 的 t／Welch／Fisher／ANOVA／回歸由下載的 Python 重現，不假裝瀏覽器已支援。沒有新增後端或任意程式執行／自由分析評分。

```bash
uv run --python 3.13 content/resources/statistics/examples.py
```

需安裝 uv；依賴首次執行由 uv 安裝，不影響網站啟動。數值與瀏覽器驗證、精確 review 路由見 `docs/STATISTICS_VERIFICATION.md`。

## DA 工作實戰（已實作，本機 review）

首頁「DA 專案」→ `#/course/da-capstone`：到達頁改版是否值得上線，示範→引導→獨立挑戰，三份不同seed、每份六張CSV（2400 users）。下載ZIP含SQLite schema/import、reference SQL、PEP723 Python、資料字典、八項交付、報告/JSON模板及人工rubric；不是MCQ代替獨立分析。主案例與統計MAIN是不同模擬資料，不能合併。網站仍dataset:null／純靜態；Python本機執行，首次uv依賴需網路。客觀checker不評自由推理，公開reference不是安全考試。

```bash
uv run --python 3.13 tools/check-da-capstone.py
```

架構見`docs/DA_CAPSTONE_PLAN.md`，驗證、下載包列數與精確review路由見`docs/DA_CAPSTONE_VERIFICATION.md`。歸因與RFM仍未發布。

## DS 工作實戰（已實作，本機 review）

首頁「DS 專案」→ `#/course/ds-capstone`：預測新詢價14日內是否成為合格商機。三份獨立seed CSV ZIP走完整示範→引導→獨立挑戰；固定as-of allowlist、14日成熟+3日lag、customer-disjoint時間切分、train-only preprocessing，validation依成本與20%人工review budget鎖定dummy/logistic/tree及threshold，final test只評一次。輸出PR/AP、ROC、Brier/calibration、confusion/cost、subgroup counts與六種不可混稱的敏感度。公開checker只評客觀artifact，memo與面試採人工rubric。

```bash
uv run --python 3.13 tools/check-ds-capstone.py
```

架構見`docs/DS_CAPSTONE_PLAN.md`；實際列數、鎖定結果、驗證輸出與精確review路由見`docs/DS_CAPSTONE_VERIFICATION.md`。網站仍為`dataset:null`純靜態；沒有模型服務、SHAP、AutoML、任意程式執行後端或安全考試宣稱。

## 學習進度存在哪

存在**這台電腦這個瀏覽器**的 localStorage。換瀏覽器、換電腦、清除瀏覽器資料都會看不到。到「我的進度」頁可以匯出備份、匯入還原。

## 授權

- sql.js：MIT（`src/vendor/sqljs/LICENSE`）
- CodeMirror 5：MIT（`src/vendor/codemirror/LICENSE`）
- 練習資料為程式產生的虛構資料，與任何真實公司、個人無關。
