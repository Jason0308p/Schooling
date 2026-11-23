# 交付清單與人工評分

1. `contract.md`：預測時點、entity、label horizon、lag/censoring、split、成本與20% review budget。
2. `audit.md`：鍵、缺失、時間、成熟、同customer跨split、洩漏欄位與 allowlist。
3. `pipeline.py`：dummy、logistic、受限tree；所有 preprocessing 僅 fit train。
4. `selection-ledger.json`：validation 的 model/threshold/cost/budget；鎖定理由。
5. `predictions.csv` 與 `model`：inquiry、split、probability、locked threshold/prediction、版本與重跑命令。
6. `metrics.md`：PR/AP、ROC、Brier、calibration、confusion/cost、subgroup n；小樣本不得做公平結論。
7. `sensitivity.md`：分開執行 input perturbation（不重訓）、feature-drop retrain、heldout permutation（lock後診斷）、development seed stability、temporal drift、threshold/cost。
8. `memo.md` 與10分鐘答辯：建議、限制、監控、owner、下一次驗證。

## Rubric /100

| 項目 | 分數 | 合格證據 |
|---|---:|---|
| 契約與as-of資料 | 20 | horizon/lag/censoring/allowlist清楚，無post-label feature |
| split與pipeline | 20 | entity-disjoint時間切分，preprocessing只fit train |
| selection lock | 20 | validation成本+budget選擇，final只評一次 |
| metrics與診斷 | 20 | 指標、校準、六種互不冒充的敏感度、subgroup n與限制 |
| memo | 10 | 可執行決策、風險、監控與owner |
| interview | 10 | 能用本包數字解釋改條件、非因果與不能轉移的結論 |

洩漏、random row split、反覆用final調參任一項需修正後重評。checker通過不等於人工rubric通過或職能認證。

## 面試題

- 為何 `closed_won` 很準仍不能用？mature negative 和未知結果差在哪？
- review budget 與分類閾值如何互動？成本改變時為何要回validation而不是final？
- perturbation、drop-retrain與permutation各自回答什麼，哪一個都不能證明因果？
- subgroup只有少量正例時，哪些結論必須保留？
