# /// script
# requires-python = ">=3.11"
# dependencies = ["scipy>=1.14,<2", "statsmodels>=0.14,<1"]
# ///
"""Offline reference/checker. uv run analysis.py --reference --data .
No arbitrary code service. Downloaded dependencies require network on first uv run.
"""

import argparse
import csv
import json
import math
import sqlite3
from pathlib import Path

from scipy.stats import chi2, fisher_exact, norm
from statsmodels.stats.proportion import confint_proportions_2indep, proportions_ztest

TABLES = {
    "users": "user_id INTEGER, eligible INTEGER, device TEXT, channel TEXT",
    "assignments": "assignment_id INTEGER, user_id INTEGER, variant TEXT, assigned_day INTEGER",
    "exposures": "exposure_id INTEGER, user_id INTEGER, day INTEGER",
    "events": "event_id INTEGER, user_id INTEGER, day INTEGER, name TEXT",
    "inquiries": "inquiry_id INTEGER, user_id INTEGER, submitted_day INTEGER, reviewed_day INTEGER, status TEXT",
    "orders": "order_id INTEGER, user_id INTEGER, day INTEGER, amount REAL, status TEXT",
}


def load(data):
    db = sqlite3.connect(":memory:")
    db.row_factory = sqlite3.Row
    for table, fields in TABLES.items():
        db.execute(f"CREATE TABLE {table} ({fields})")
        with (data / f"{table}.csv").open(encoding="utf-8", newline="") as f:
            reader = csv.reader(f)
            header = next(reader)
            expected = [v.strip().split()[0] for v in fields.split(",")]
            if header != expected:
                raise ValueError(f"{table}: incorrect header")
            db.executemany(
                f"INSERT INTO {table} VALUES ({','.join('?' for _ in header)})",
                ([None if x == "" else x for x in r] for r in reader),
            )
    for table in TABLES:
        db.execute(f"CREATE INDEX idx_{table}_user ON {table}(user_id)")
    db.commit()
    return db


def analyze(data, freeze=35, window=7, exclude_before=0):
    if not 1 <= window <= 14 or freeze < 0 or exclude_before < 0:
        raise ValueError("invalid settings")
    db = load(data)
    audit = {}
    for t, definition in TABLES.items():
        key = definition.split()[0]
        audit[t] = {
            "rows": db.execute(f"SELECT COUNT(*) FROM {t}").fetchone()[0],
            "duplicate_ids": db.execute(
                f"SELECT COUNT(*)-COUNT(DISTINCT {key}) FROM {t}"
            ).fetchone()[0],
        }
        columns = [c.strip().split()[0] for c in definition.split(",")]
        distinct_rows = ",".join(columns)
        audit[t]["conflicting_ids"] = db.execute(
            f"SELECT COUNT(*) FROM (SELECT {key} FROM (SELECT DISTINCT {distinct_rows} FROM {t}) GROUP BY {key} HAVING COUNT(*)>1)"
        ).fetchone()[0]
        if t != "users":
            audit[t]["orphan_rows"] = db.execute(
                f"SELECT COUNT(*) FROM {t} x LEFT JOIN users u ON x.user_id=u.user_id WHERE u.user_id IS NULL"
            ).fetchone()[0]
    audit["conflicting_users"] = db.execute(
        "SELECT COUNT(*) FROM (SELECT user_id FROM assignments GROUP BY user_id HAVING COUNT(DISTINCT variant)>1)"
    ).fetchone()[0]
    audit["missing_device"] = db.execute(
        "SELECT COUNT(*) FROM users WHERE device IS NULL OR device='' "
    ).fetchone()[0]
    audit["pre_assignment_events"] = db.execute(
        "SELECT COUNT(*) FROM events e WHERE e.day<(SELECT MIN(assigned_day) FROM assignments a WHERE a.user_id=e.user_id)"
    ).fetchone()[0]
    audit["naive_join_rows"] = db.execute(
        "SELECT COUNT(*) FROM users JOIN events USING(user_id) JOIN inquiries USING(user_id) JOIN orders USING(user_id)"
    ).fetchone()[0]
    audit["late_inquiries"] = db.execute(
        "SELECT COUNT(*) FROM inquiries i WHERE i.submitted_day>=(SELECT MIN(assigned_day) FROM assignments a WHERE a.user_id=i.user_id)+?",
        (window,),
    ).fetchone()[0]
    audit["missing_status"] = db.execute(
        "SELECT COUNT(*) FROM inquiries WHERE status IS NULL OR status='' "
    ).fetchone()[0]
    audit["eligible_first"] = [
        dict(r)
        for r in db.execute(
            "WITH a AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY user_id ORDER BY assigned_day,assignment_id) rn FROM assignments) SELECT variant,COUNT(*) eligible,SUM(assigned_day+?+2>?) immature FROM a JOIN users USING(user_id) WHERE rn=1 AND eligible=1 AND assigned_day<=? GROUP BY variant ORDER BY variant",
            (window, freeze, freeze),
        )
    ]
    sql = (Path(__file__).parent / "reference.sql").read_text(encoding="utf-8")
    for k, v in {
        "freeze": freeze,
        "window": window,
        "exclude_before": exclude_before,
    }.items():
        sql = sql.replace(":" + k, str(int(v)))
    db.executescript(sql)
    groups = [
        dict(r)
        for r in db.execute(
            "SELECT variant,COUNT(*) n,SUM(qualified) qualified,SUM(error) errors,SUM(clicked) clicked,SUM(exposed) exposed,SUM(missing AND NOT qualified) unknown FROM person GROUP BY variant ORDER BY variant"
        )
    ]
    if [r["variant"] for r in groups] != ["A", "B"]:
        raise ValueError("need nonempty A and B cohorts")
    a, b = groups
    nA, nB = a["n"], b["n"]
    if a["qualified"] + b["qualified"] in (0, nA + nB):
        raise ValueError(
            "degenerate observed outcomes: normal z/CI unavailable; inspect counts and choose a valid sparse-data method"
        )
    pA, pB = a["qualified"] / nA, b["qualified"] / nB
    diff = pB - pA
    se = math.sqrt(pA * (1 - pA) / nA + pB * (1 - pB) / nB)
    ci = [diff - norm.ppf(0.975) * se, diff + norm.ppf(0.975) * se]
    independent = confint_proportions_2indep(
        b["qualified"], nB, a["qualified"], nA, method="wald"
    )
    assert all(math.isclose(x, y, abs_tol=1e-12) for x, y in zip(ci, independent))
    z, p = proportions_ztest([b["qualified"], a["qualified"]], [nB, nA])
    # SRM uses ALL eligible first assignments, not only mature/exposed people.
    counts = [
        r[0]
        for r in db.execute(
            "WITH a AS (SELECT *,ROW_NUMBER() OVER(PARTITION BY user_id ORDER BY assigned_day,assignment_id) rn FROM assignments) SELECT COUNT(*) FROM a JOIN users USING(user_id) WHERE rn=1 AND eligible=1 AND assigned_day<=? GROUP BY variant ORDER BY variant",
            (freeze,),
        )
    ]
    srm = float(
        chi2.sf(sum((n - sum(counts) / 2) ** 2 / (sum(counts) / 2) for n in counts), 1)
    )
    harm = b["errors"] / nB - a["errors"] / nA
    bounds = [
        pB - (a["qualified"] + a["unknown"]) / nA,
        (b["qualified"] + b["unknown"]) / nB - pA,
    ]
    sparse = (
        min(a["qualified"], b["qualified"], nA - a["qualified"], nB - b["qualified"])
        < 10
    )
    result = {
        "settings": {
            "freeze": freeze,
            "window": window,
            "exclude_before": exclude_before,
        },
        "audit": audit,
        "groups": groups,
        "difference": diff,
        "ci95": ci,
        "z": float(z),
        "p": float(p),
        "srm_p": srm,
        "guardrail_difference": harm,
        "missing_bounds": bounds,
        "sparse_warning": sparse,
        "fisher_p": float(
            fisher_exact(
                [
                    [b["qualified"], nB - b["qualified"]],
                    [a["qualified"], nA - a["qualified"]],
                ]
            ).pvalue
        ),
        "decision": "investigate"
        if srm < 0.01
        or audit["conflicting_users"]
        or any(
            audit[t]["conflicting_ids"] or audit[t].get("orphan_rows", 0)
            for t in TABLES
        )
        else "pause_guardrail"
        if harm > 0.01
        else "insufficient_sparse"
        if sparse
        else "candidate"
        if ci[0] > 0.02 and bounds[0] > 0.02
        else "insufficient",
        "segments": [
            dict(r)
            for r in db.execute(
                "SELECT device,variant,COUNT(*) n,SUM(qualified) qualified FROM person GROUP BY device,variant ORDER BY device,variant"
            )
        ],
        "cohorts": [
            dict(r)
            for r in db.execute(
                "SELECT week,variant,COUNT(*) n,SUM(qualified) qualified FROM person GROUP BY week,variant ORDER BY week,variant"
            )
        ],
        "orders14": [
            dict(r)
            for r in db.execute(
                "SELECT variant,COUNT(revenue14) n,SUM(revenue14) revenue FROM person GROUP BY variant ORDER BY variant"
            )
        ],
    }
    db.close()
    return result


def check(actual, expected):
    # Only objective subset. Deliberately no natural-language reasoning grade.
    for key in [
        "groups",
        "difference",
        "ci95",
        "srm_p",
        "guardrail_difference",
        "missing_bounds",
    ]:
        if key not in actual:
            raise ValueError("missing " + key)

        def equal(a, b):
            if isinstance(b, (int, float)):
                return (
                    isinstance(a, (int, float))
                    and math.isfinite(a)
                    and math.isclose(a, b, rel_tol=1e-6, abs_tol=1e-8)
                )
            if isinstance(b, list):
                return (
                    isinstance(a, list)
                    and len(a) == len(b)
                    and all(equal(x, y) for x, y in zip(a, b))
                )
            if isinstance(b, dict):
                return isinstance(a, dict) and all(
                    k in a and equal(a[k], v) for k, v in b.items()
                )
            return a == b

        if not equal(actual[key], expected[key]):
            raise ValueError("objective mismatch: " + key)
    return "Objective fields match; method, assumptions, memo and defense require human review."


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--data", type=Path, default=Path("."))
    p.add_argument("--reference", action="store_true")
    p.add_argument("--check", type=Path)
    p.add_argument("--freeze", type=int, default=35)
    p.add_argument("--window", type=int, default=7)
    p.add_argument("--exclude-before", type=int, default=0)
    p.add_argument("--import-db", type=Path)
    args = p.parse_args()
    if args.import_db:
        if args.import_db.exists():
            p.error("refusing to overwrite database")
        db = load(args.data)
        out = sqlite3.connect(args.import_db)
        db.backup(out)
        out.close()
        db.close()
        print("Imported six CSVs into", args.import_db)
    elif args.check:
        print(
            check(
                json.loads(args.check.read_text(encoding="utf-8")),
                analyze(args.data, args.freeze, args.window, args.exclude_before),
            )
        )
    elif args.reference:
        print(
            json.dumps(
                analyze(args.data, args.freeze, args.window, args.exclude_before),
                ensure_ascii=False,
                indent=2,
            )
        )
    else:
        p.error(
            "choose --import-db, --check or --reference (reference reveals results)"
        )
