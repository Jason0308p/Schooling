# /// script
# requires-python = ">=3.11"
# dependencies = ["scipy>=1.14,<2", "statsmodels>=0.14,<1"]
# ///
"""Independent CSV/set reconstruction; tests do NOT reuse reference SQL."""

import csv
import importlib.util
import json
import math
import subprocess
import sys
import tempfile
import zipfile
from pathlib import Path

from scipy.stats import chisquare, norm

sys.dont_write_bytecode = (
    True  # Keep verification artifacts out of downloadable content.
)
ROOT = Path(__file__).resolve().parents[1]
R = ROOT / "content/resources/da-capstone"
spec = importlib.util.spec_from_file_location("capstone", R / "analysis.py")
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)
summary = {}
for mode in ["worked", "guided", "challenge"]:
    d = R / mode

    def rows(t, d=d):
        with (d / f"{t}.csv").open(encoding="utf-8", newline="") as f:
            return list(csv.DictReader(f))

    users = {int(r["user_id"]): r for r in rows("users")}
    assignments = sorted(
        rows("assignments"),
        key=lambda r: (int(r["assigned_day"]), int(r["assignment_id"])),
    )
    first = {}
    for a in assignments:
        first.setdefault(int(a["user_id"]), a)
    eligible = {u: a for u, a in first.items() if users[u]["eligible"] == "1"}
    counts = [sum(a["variant"] == v for a in eligible.values()) for v in ["A", "B"]]
    primary = None
    for freeze, window, start in [(35, 7, 0), (35, 5, 0), (35, 7, 7), (30, 7, 0)]:
        actual = m.analyze(d, freeze, window, start)
        expected = []
        for v in ["A", "B"]:
            cohort = {
                u: a
                for u, a in eligible.items()
                if a["variant"] == v
                and int(a["assigned_day"]) >= start
                and int(a["assigned_day"]) + window + 2 <= freeze
            }
            sets = {
                k: set()
                for k in ["qualified", "errors", "clicked", "exposed", "unknown"]
            }
            for t, kind in [
                ("events", "event"),
                ("exposures", "exposure"),
                ("inquiries", "inquiry"),
            ]:
                for row in rows(t):
                    u = int(row["user_id"])
                    if u not in cohort:
                        continue
                    begin = int(cohort[u]["assigned_day"])
                    day = int(row.get("submitted_day", row.get("day")))
                    if not begin <= day < begin + window:
                        continue
                    if kind == "event" and row["name"] in ["click", "form_error"]:
                        sets["clicked" if row["name"] == "click" else "errors"].add(u)
                    if kind == "exposure":
                        sets["exposed"].add(u)
                    if kind == "inquiry":
                        if (
                            row["status"] == "qualified"
                            and int(row["reviewed_day"]) <= freeze
                        ):
                            sets["qualified"].add(u)
                        if row["status"] == "" or int(row["reviewed_day"]) > freeze:
                            sets["unknown"].add(u)
            sets["unknown"] -= sets["qualified"]
            expected.append(
                {"variant": v, "n": len(cohort), **{k: len(x) for k, x in sets.items()}}
            )
        assert actual["groups"] == expected, (mode, actual["groups"], expected)
        counts_at_freeze = [
            sum(
                a["variant"] == v and int(a["assigned_day"]) <= freeze
                for a in eligible.values()
            )
            for v in ["A", "B"]
        ]
        assert math.isclose(
            actual["srm_p"], chisquare(counts_at_freeze).pvalue, abs_tol=1e-12
        )
        a, b = expected
        assert math.isclose(
            actual["difference"],
            b["qualified"] / b["n"] - a["qualified"] / a["n"],
            abs_tol=1e-12,
        )
        assert math.isclose(
            actual["guardrail_difference"],
            b["errors"] / b["n"] - a["errors"] / a["n"],
            abs_tol=1e-12,
        )
        assert actual["missing_bounds"] == [
            b["qualified"] / b["n"] - (a["qualified"] + a["unknown"]) / a["n"],
            (b["qualified"] + b["unknown"]) / b["n"] - a["qualified"] / a["n"],
        ]
        for income in actual["orders14"]:
            mature14 = {
                u: a
                for u, a in eligible.items()
                if a["variant"] == income["variant"]
                and int(a["assigned_day"]) >= start
                and int(a["assigned_day"]) + window + 2 <= freeze
                and int(a["assigned_day"]) + 14 + 2 <= freeze
            }
            unique_orders = {r["order_id"]: r for r in rows("orders")}
            revenue = sum(
                float(o["amount"])
                for o in unique_orders.values()
                if int(o["user_id"]) in mature14
                and o["status"] == "paid"
                and int(mature14[int(o["user_id"])]["assigned_day"])
                <= int(o["day"])
                < int(mature14[int(o["user_id"])]["assigned_day"]) + 14
            )
            assert income["n"] == len(mature14) and income["revenue"] == revenue
        pa = a["qualified"] / a["n"]
        pb = b["qualified"] / b["n"]
        pooled = (a["qualified"] + b["qualified"]) / (a["n"] + b["n"])
        z = (pb - pa) / math.sqrt(pooled * (1 - pooled) * (1 / a["n"] + 1 / b["n"]))
        assert math.isclose(actual["p"], 2 * norm.sf(abs(z)), rel_tol=1e-12)
        assert "human review" in m.check(actual, actual)
        bad = dict(actual, difference=actual["difference"] + 0.01)
        try:
            m.check(bad, actual)
            raise AssertionError("checker accepted wrong numeric answer")
        except ValueError:
            pass
        if (freeze, window, start) == (35, 7, 0):
            primary = actual
    assert all(
        primary["audit"][t]["duplicate_ids"] == 7
        for t in ["assignments", "events", "exposures", "inquiries", "orders"]
    )
    assert primary["audit"]["pre_assignment_events"] > 0
    assert len(primary["segments"]) == 6
    # Exercise the actual downloadable script from a separately extracted ZIP.
    with tempfile.TemporaryDirectory(dir=ROOT / "test-results") as tmp:
        target = Path(tmp)
        with zipfile.ZipFile(R / f"{mode}.zip") as z:
            z.extractall(target)
        proc = subprocess.run(
            [
                sys.executable,
                str(target / "analysis.py"),
                "--data",
                str(target),
                "--reference",
            ],
            capture_output=True,
            text=True,
            check=True,
            timeout=30,
        )
        assert json.loads(proc.stdout) == primary
        (target / "submission.json").write_text(proc.stdout, encoding="utf-8")
        checked = subprocess.run(
            [
                sys.executable,
                str(target / "analysis.py"),
                "--data",
                str(target),
                "--check",
                str(target / "submission.json"),
            ],
            capture_output=True,
            check=False,
            text=True,
            timeout=30,
        )
        assert checked.returncode == 0 and "human review" in checked.stdout
        rejected = subprocess.run(
            [
                sys.executable,
                str(target / "analysis.py"),
                "--data",
                str(target),
                "--check",
                str(target / "submission-template.json"),
            ],
            capture_output=True,
            check=False,
            text=True,
            timeout=30,
        )
        assert rejected.returncode != 0
        imported = subprocess.run(
            [
                sys.executable,
                str(target / "analysis.py"),
                "--data",
                str(target),
                "--import-db",
                str(target / "project.sqlite"),
            ],
            capture_output=True,
            text=True,
            check=True,
            timeout=30,
        )
        import sqlite3

        db = sqlite3.connect(target / "project.sqlite")
        assert db.execute("SELECT COUNT(*) FROM users").fetchone()[0] == 2400
        db.close()
    for args in [(35, 0, 0), (35, 15, 0), (-1, 7, 0), (35, 7, -1), (35, 1, 0)]:
        try:
            m.analyze(d, *args)
            raise AssertionError("invalid settings accepted")
        except ValueError:
            pass
    summary[mode] = {
        "rows": {t: len(rows(t)) for t in m.TABLES},
        "groups": primary["groups"],
        "difference": primary["difference"],
        "ci95": primary["ci95"],
        "srm_p": primary["srm_p"],
        "guardrail_difference": primary["guardrail_difference"],
        "decision": primary["decision"],
    }
    if mode == "worked":
        assert (
            json.loads((R / "worked-results.json").read_text(encoding="utf-8"))
            == primary
        ), "worked fixture drift; investigate before deliberate regeneration"
assert summary["worked"]["decision"] == "pause_guardrail"
assert summary["guided"]["decision"] == "candidate"
assert summary["challenge"]["decision"] == "investigate"
# Boundary fixture: half-open day7/day14, inclusive review cutoff, mature day26/day27.
with tempfile.TemporaryDirectory(dir=ROOT / "test-results") as tmp:
    d = Path(tmp)
    tables = {t: [] for t in m.TABLES}
    for u in range(1, 43):
        day = 26 if u == 41 else 27 if u == 42 else 0
        tables["users"].append([u, 1, "mobile", "direct"])
        tables["assignments"].append([u, u, "A" if u <= 20 or u == 41 else "B", day])
        if u <= 10 or 21 <= u <= 30 or u >= 41:
            tables["inquiries"].append(
                [u, u, day + 1, 35 if u == 41 else day + 2, "qualified"]
            )
    tables["inquiries"] += [
        [100, 11, 1, 36, "qualified"],
        [101, 12, 7, 9, "qualified"],
        [102, 13, 0, 2, "qualified"],
    ]
    tables["events"] = [
        [1, 1, -1, "click"],
        [2, 2, 0, "click"],
        [3, 3, 7, "form_error"],
    ]
    tables["orders"] = [
        [1, 1, 13, 55, "paid"],
        [1, 1, 13, 55, "paid"],
        [2, 1, 14, 999, "paid"],
    ]
    for t, records in tables.items():
        with (d / f"{t}.csv").open("w", encoding="utf-8", newline="") as f:
            w = csv.writer(f)
            w.writerow([c.strip().split()[0] for c in m.TABLES[t].split(",")])
            w.writerows(records)
    result = m.analyze(d)
    a, b = result["groups"]
    assert (a["n"], a["qualified"], a["clicked"], a["errors"], a["unknown"]) == (
        21,
        12,
        1,
        0,
        1,
    )
    assert (b["n"], b["qualified"]) == (20, 10)
    assert result["sparse_warning"] and result["decision"] == "insufficient_sparse"
    assert result["orders14"][0] == {"variant": "A", "n": 20, "revenue": 55.0}
print(
    "PASS explicit half-open window, maturity, review lag and order dedup boundary fixtures"
)
import re

lesson = (ROOT / "content/courses/da-capstone/units/u01/l01.md").read_text(
    encoding="utf-8"
)
snippets = re.findall(r"```python\n(.*?)```", lesson, re.DOTALL)
assert len(snippets) == 1
for code in snippets:
    # Trusted checked-in lesson code only; no learner input or network code.
    exec(compile(code, "actual DA lesson snippet", "exec"), {})  # noqa: S102
print("PASS actual lesson Python fence")
print(json.dumps(summary, indent=2))
print(
    "PASS: independent CSV reconstruction, 12 setting runs, inference, checker rejection, downloaded ZIP scripts and SQLite import"
)
