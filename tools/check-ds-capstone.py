# /// script
# requires-python = ">=3.13"
# dependencies = ["scikit-learn==1.9.1", "pandas==3.0.1", "numpy==2.4.2"]
# ///
"""Independent DS artifact reconstruction and adversarial package checks."""
import json
import math
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, roc_auc_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "content/resources/ds-capstone"
FEATURES = ["region", "channel", "device", "prior_orders_90d", "prior_spend_90d", "sessions_30d", "historical_response_median_minutes", "routing_team_at_submit"]
NUM = FEATURES[3:7]; CAT = FEATURES[:3] + FEATURES[7:]
TRAPS = {"qualified_day", "outcome_recorded_day", "final_stage", "closed_won", "revenue_30d"}


def run(directory, *extra, ok=True):
    p = subprocess.run([sys.executable, str(directory / "analysis.py"), "--data", str(directory), *extra],
                       text=True, capture_output=True, timeout=45)
    if ok and p.returncode: raise AssertionError(p.stderr or p.stdout)
    if not ok and p.returncode == 0: raise AssertionError("mutation/template unexpectedly accepted")
    return p


summary = {}
for mode in ["worked", "guided", "challenge"]:
    with tempfile.TemporaryDirectory(dir=ROOT / "test-results") as td:
        d = Path(td)
        with zipfile.ZipFile(RES / f"{mode}.zip") as z: z.extractall(d)
        result = json.loads(run(d, "--reference").stdout)
        raw = pd.read_csv(d / "inquiries.csv")
        assert TRAPS.isdisjoint(result["contract"]["feature_allowlist"])
        assert set(result["contract"]["leakage_excluded"]) == TRAPS
        # Independently reconstruct maturity, labels, boundaries and entity disjointness.
        mature = (raw.submitted_day + 14 + 3) <= 120
        valid_positive = (raw.qualified_day.notna() & (raw.qualified_day >= raw.submitted_day + 1) &
                          (raw.qualified_day <= raw.submitted_day + 14) & (raw.outcome_recorded_day >= raw.qualified_day) &
                          (raw.outcome_recorded_day <= raw.qualified_day + 3) & (raw.outcome_recorded_day <= 120))
        assert not (mature & raw.qualified_day.notna() & ~valid_positive).any(), "invalid positive label horizon/recording lag"
        df = raw[mature].copy(); label = valid_positive[mature].astype(int)
        split = np.where(df.submitted_day < 70, "train", np.where(df.submitted_day < 90, "validation", "test"))
        rebuilt = {}
        for name in ["train", "validation", "test"]:
            p = df[split == name]; y = label[split == name]
            rebuilt[name] = {"rows": len(p), "customers": p.customer_id.nunique(), "positives": int(y.sum()),
                             "min_day": int(p.submitted_day.min()), "max_day": int(p.submitted_day.max())}
        assert rebuilt == result["splits"]
        assert pd.DataFrame({"customer": df.customer_id, "split": split}).groupby("customer").split.nunique().max() == 1
        # Independent reconstruction of locked worked/final logistic probabilities and arithmetic.
        if result["locked"]["model"] == "logistic":
            tr = df[split == "train"]; te = df[split == "test"]
            pre = ColumnTransformer([("num", Pipeline([("i", SimpleImputer(strategy="median")), ("s", StandardScaler())]), NUM),
                                     ("cat", Pipeline([("i", SimpleImputer(strategy="most_frequent")), ("o", OneHotEncoder(handle_unknown="ignore"))]), CAT)])
            model = Pipeline([("pre", pre), ("model", LogisticRegression(C=1.0, max_iter=1000, solver="lbfgs"))])
            model.fit(tr[FEATURES], label[split == "train"]); prob = model.predict_proba(te[FEATURES])[:, 1]
            threshold = result["locked"]["threshold"]; pred = prob >= threshold; y = label[split == "test"].to_numpy()
            tn = int(np.sum((y == 0) & ~pred)); fp = int(np.sum((y == 0) & pred)); fn = int(np.sum((y == 1) & ~pred)); tp = int(np.sum((y == 1) & pred))
            final = result["final_test"]
            assert final["confusion"] == {"tn": tn, "fp": fp, "fn": fn, "tp": tp}
            assert math.isclose(final["brier"], float(np.mean((prob - y) ** 2)), rel_tol=1e-12)
            assert math.isclose(final["average_precision"], average_precision_score(y, prob), rel_tol=1e-12)
            assert math.isclose(final["roc_auc"], roc_auc_score(y, prob), rel_tol=1e-12)
            assert final["cost"] == fp + 8 * fn
        submission = d / "submission.json"; submission.write_text(json.dumps(result), encoding="utf-8")
        assert "human review" in run(d, "--check", str(submission)).stdout
        run(d, "--check", str(d / "submission-template.json"), ok=False)
        bad = json.loads(submission.read_text()); bad["final_test"]["cost"] += 1
        submission.write_text(json.dumps(bad), encoding="utf-8"); run(d, "--check", str(submission), ok=False)
        # Boundary mutation: a mature positive's recording lag is corrupted and must be rejected.
        bad_idx = raw.index[mature & raw.qualified_day.notna()][0]
        changed = raw.copy(); changed.loc[bad_idx, "outcome_recorded_day"] = changed.loc[bad_idx, "qualified_day"] - 1
        changed.to_csv(d / "inquiries.csv", index=False)
        run(d, "--reference", ok=False)
        # Split/entity mutation: force a mature customer to appear in both train and test.
        train_idx = raw.index[mature & (raw.submitted_day < 70)][0]
        test_idx = raw.index[mature & (raw.submitted_day >= 90)][0]
        raw2 = raw.copy(); raw2.loc[test_idx, "customer_id"] = raw2.loc[train_idx, "customer_id"]
        raw2.to_csv(d / "inquiries.csv", index=False)
        run(d, "--reference", ok=False)
        summary[mode] = {"rows": len(raw), "customers": raw.customer_id.nunique(), "splits": rebuilt,
                         "locked": result["locked"], "final": {k: result["final_test"][k] for k in ["n", "positives", "average_precision", "roc_auc", "brier", "cost"]}}

worked = json.loads((RES / "worked-results.json").read_text(encoding="utf-8"))
with tempfile.TemporaryDirectory(dir=ROOT / "test-results") as td:
    d = Path(td)
    with zipfile.ZipFile(RES / "worked.zip") as z: z.extractall(d)
    assert json.loads(run(d, "--reference").stdout) == worked, "immutable worked fixture drift"

# Independent tiny-sigmoid reconstruction from the actual lesson fence.
z = -2.0 + .4 * 2 + .08 * 5; probability = 1 / (1 + math.exp(-z))
assert math.isclose(z, -.8) and math.isclose(probability, .31002551887238755, rel_tol=1e-12)
print("PASS sigmoid reconstruction, leakage denylist, maturity boundary and entity-split mutations")
print(json.dumps(summary, indent=2))
print("PASS all ZIPs extracted/executed with bounded subprocess; positive and negative checker paths")
