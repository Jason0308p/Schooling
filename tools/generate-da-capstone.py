"""Regenerate versioned synthetic fixtures and deterministic ZIPs; stdlib only."""

import csv
import json
import random
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "content/resources/da-capstone"
SCHEMA = {
    "users": ["user_id", "eligible", "device", "channel"],
    "assignments": ["assignment_id", "user_id", "variant", "assigned_day"],
    "exposures": ["exposure_id", "user_id", "day"],
    "events": ["event_id", "user_id", "day", "name"],
    "inquiries": ["inquiry_id", "user_id", "submitted_day", "reviewed_day", "status"],
    "orders": ["order_id", "user_id", "day", "amount", "status"],
}


def generate(mode, seed):
    rng = random.Random(seed)
    tables = {t: [] for t in SCHEMA}
    allocation = ["A"] * 1200 + ["B"] * 1200
    rng.shuffle(allocation)
    # Different outcomes and integrity failure, not the same answer renamed.
    for uid in range(1, 2401):
        variant = (
            ("A" if rng.random() < 0.62 else "B")
            if mode == "challenge"
            else allocation[uid - 1]
        )
        day = rng.randrange(0, 34)
        device = rng.choice(["mobile", "desktop", "mobile", ""])
        eligible = int(uid % 31 != 0)
        tables["users"].append(
            [uid, eligible, device, rng.choice(["search", "direct", "partner"])]
        )
        tables["assignments"].append([uid, uid, variant, day])
        if rng.random() < 0.94:
            tables["exposures"].append([uid, uid, day])
        click = rng.random() < (0.37 if variant == "A" else 0.53)
        if click:
            tables["events"].append([uid * 10, uid, day + 1, "click"])
            tables["events"].append([uid * 10 + 1, uid, day + 2, "click"])
        if rng.random() < (
            0.02 if variant == "A" else (0.065 if mode == "worked" else 0.022)
        ):
            tables["events"].append([uid * 10 + 2, uid, day + 2, "form_error"])
        prob = 0.10 if variant == "A" else (0.22 if mode == "guided" else 0.17)
        if click and rng.random() < prob / (0.37 if variant == "A" else 0.53):
            status = "" if uid % 19 == 0 else "qualified"
            tables["inquiries"].append([uid * 10, uid, day + 3, day + 5, status])
            # Distinct nonqualified contact, forcing multi-child join inflation.
            tables["inquiries"].append(
                [uid * 10 + 1, uid, day + 4, day + 6, "duplicate"]
            )
            if rng.random() < 0.45:
                tables["orders"].append(
                    [uid * 10, uid, day + 8, 100 + rng.randrange(400), "paid"]
                )
                tables["orders"].append([uid * 10 + 1, uid, day + 10, 50, "refunded"])
        if uid % 47 == 0:
            tables["events"].append([uid * 10 + 3, uid, day - 1, "click"])
        if uid % 53 == 0:
            tables["inquiries"].append(
                [uid * 10 + 2, uid, day + 9, day + 11, "qualified"]
            )
    if mode == "challenge":
        tables["assignments"].append(
            [
                9999,
                5,
                "B" if tables["assignments"][4][2] == "A" else "A",
                tables["assignments"][4][3] + 1,
            ]
        )
    for t in ["assignments", "exposures", "events", "inquiries", "orders"]:
        tables[t] += tables[t][:7]
    d = ROOT / mode
    d.mkdir(parents=True, exist_ok=True)
    for t, rows in tables.items():
        with (d / f"{t}.csv").open("w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(SCHEMA[t])
            w.writerows(rows)
    (d / "manifest.json").write_text(
        json.dumps(
            {
                "synthetic": True,
                "generator": "tools/generate-da-capstone.py",
                "version": 1,
                "seed": seed,
                "mode": mode,
                "rows": {t: len(r) for t, r in tables.items()},
            },
            indent=2,
        ),
        encoding="utf-8",
    )
    return d


if __name__ == "__main__":
    for mode, seed in [("worked", 8417), ("guided", 2951), ("challenge", 7309)]:
        d = generate(mode, seed)
        with zipfile.ZipFile(ROOT / f"{mode}.zip", "w", zipfile.ZIP_DEFLATED) as z:
            if mode == "worked":
                walkthrough = ROOT.parents[1] / "courses/da-capstone/units/u01/l01.md"
                for name, f in [
                    ("worked-walkthrough.md", walkthrough),
                    ("worked-results.json", ROOT / "worked-results.json"),
                    ("worked-sensitivity.md", ROOT / "worked-sensitivity.md"),
                ]:
                    info = zipfile.ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
                    info.compress_type = zipfile.ZIP_DEFLATED
                    z.writestr(info, f.read_bytes())
            for f in sorted(
                list(d.glob("*"))
                + [
                    ROOT / n
                    for n in [
                        "analysis.py",
                        "reference.sql",
                        "schema.sql",
                        "README.md",
                        "data-dictionary.md",
                        "tasks.md",
                        "report-template.md",
                        "submission-template.json",
                    ]
                ]
            ):
                info = zipfile.ZipInfo(f.name, date_time=(2026, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                z.writestr(info, f.read_bytes())
        print(mode, (d / "manifest.json").read_text())
