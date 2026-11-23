# 離線 DS 建模專案包

三包都是 deterministic synthetic data，彼此 seed 與結果不同。預測時點是 `submitted_day`；目標是詢價後 14 日內成為 qualified opportunity，另有最多 3 日回報延遲。`final_stage`、`closed_won`、`revenue_30d` 與 outcome 欄位是刻意保留的洩漏陷阱，不得進入特徵。

需要 uv；首次安裝 pinned `scikit-learn==1.9.1`、`pandas==3.0.1`、`numpy==2.4.2` 需網路。網站不執行 Python，也沒有後端評分器。

```bash
uv run --python 3.13 analysis.py --data . --reference > my-results.json
uv run --python 3.13 analysis.py --data . --check my-results.json
```

先完成自己的 contract、audit、pipeline、selection ledger 與 memo，再使用公開 reference。checker 只驗數字與artifact contract；公開來源不是安全考試，也不評估推理品質。

固定規則：train day 0–69、validation 70–89、final test 90–103；同 customer 不得跨 split。只用 train fit imputation、one-hot 與 scaling。validation 以 FP=1、FN=8 且 review flag rate ≤20% 選 model/threshold，鎖定後 final test 只看一次。ROC AUC 只在兩類皆有時解讀；Brier 同時受校準與區辨影響，需連同 calibration bins 看。

官方文件：[LogisticRegression](https://scikit-learn.org/stable/modules/generated/sklearn.linear_model.LogisticRegression.html)、[DecisionTreeClassifier](https://scikit-learn.org/stable/modules/generated/sklearn.tree.DecisionTreeClassifier.html)、[average_precision_score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html)、[Brier score](https://scikit-learn.org/stable/modules/generated/sklearn.metrics.brier_score_loss.html)、[calibration_curve](https://scikit-learn.org/stable/modules/generated/sklearn.calibration.calibration_curve.html)、[permutation importance](https://scikit-learn.org/stable/modules/permutation_importance.html)。
