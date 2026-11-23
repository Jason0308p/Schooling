# Worked seed8417：實際執行的敏感度

由analysis.py相同的CSV、不同明確設定重算。主分析freeze35/window7/exclude_before0；下表diff、CI、harm單位都是pp。這不是把變動窗口當可任意挑的主分析。

| 設定 | A n | B n | B−A pp | 95% CI pp | error差 pp | 決策 |
|---|---:|---:|---:|---|---:|---|
| 主分析 |910|916|4.729354|[1.584946,7.873762]|4.682806|pause_guardrail|
| window5 |991|994|4.492749|[1.479014,7.506483]|4.521681|pause_guardrail|
| exclude_before7 |663|674|5.307455|[1.621571,8.993339]|5.012509|pause_guardrail|
| freeze30 |757|752|4.198755|[0.746256,7.651254]|4.931631|pause_guardrail|

主分析missing情境差值界線[4.070013,5.493546]pp（非CI），分母910/916不變。所有設定error差都超過+1pp暫停線，結論未翻轉；這不保證其他未觀測logging機制不改結論。window5同時改變estimand與成熟人群，exclude_before7是更晚人群，freeze30是更早封存；不能歸因每個數字差純粹來自novelty。

重現：`uv run analysis.py --reference`，另加`--window 5`、`--exclude-before 7`、`--freeze 30`分別執行。原始計數、device/week、14日收入見worked-results.json。主分析CI與p由statsmodels核對，獨立CSV/set reconstruction不使用reference SQL，詳見tools/check-da-capstone.py。
