# Worked：從資料時間到一次性 final test

1. freeze=120，只有 `submitted+14+3<=120` 才有完整觀察窗；未知不能寫成0。
2. 先依 day 切 train/validation/test，再確認每個customer只出現在一段。所有imputer/encoder/scaler都在train內fit。
3. dummy、L2 logistic與受限tree只在validation比較；同時搜尋threshold，必須滿足flag≤20%，以FP=1、FN=8的cost選擇。把model+threshold寫進lock後才評final。
4. final報confusion、precision/recall、AP、ROC AUC、Brier、5-bin calibration與region/device counts。這些是預測表現，不是某特徵的因果效果。

## 可手算的sigmoid（與完整模型分開）

教學用的獨立小例：截距 `-2.0`、orders係數 `0.4`、sessions係數 `0.08`。若 orders=2、sessions=5，

```python
import math
z = -2.0 + 0.4 * 2 + 0.08 * 5
p = 1 / (1 + math.exp(-z))
assert math.isclose(z, -0.8)
assert math.isclose(p, 0.31002551887238755, rel_tol=1e-12)
```

這只是數值重建，不是下載資料的fit結果，也不代表把orders增加2筆會因果地提升機率。係數是條件關聯，還受正則化、特徵尺度與資料生成機制影響。
