# Agent Decision Changelog

This file records durable decisions that future human and AI contributors need to understand. It is not a task log. Add an entry only when a decision changes architecture, content conventions, validation, deployment, or agent workflow.

## 2026-12-18 — 原生 GA4 BigQuery 實作與站內批改分離

- Decision: 新課 `ga4-bigquery-practical` 不複製既有 SQLite 模擬題；以可控 nested fixture、可下載 GoogleSQL、逐層資料契約與獨立核對為核心。課程 `dataset: null`，站內 MCQ 只測方法，不冒稱可執行或批改 BigQuery SQL。
- Decision: 先發布每個已完成且驗證的實作單元；其餘標為 coming_soon。沒有登入的 BigQuery 測試專案時，只能說本機 fixture/語法解析通過，不能宣稱 GoogleSQL 已在 BigQuery 實跑；任何付費查詢須另行確認範圍。
- Affected areas: `docs/GA4_BIGQUERY_PRACTICAL_PLAN.md`、新課與資源檔、目錄／行銷路徑、獨立 checker。既有課程 ID、先前待提交修正、Git push 與部署授權不受影響。

## 2026-11-23 — Offline DS model delivery with locked final evaluation

- Decision: Publish independent `ds-capstone` with three seeded CSV ZIPs (worked/guided/challenge), unique `dsc` IDs, `dataset: null`, a dedicated DS filter and a statistics-to-DS path. The package is observational prediction and remains separate from statistics MAIN and DA randomized analysis.
- Decision: Prediction-time feature selection is an allowlist; label maturation is 14 days plus 3-day reporting lag. Chronological splits must also be customer-disjoint; preprocessing fits train only. Model and threshold are chosen on validation under explicit cost and review budget, then frozen before one final-heldout evaluation.
- Decision: Distinguish input perturbation, feature-drop retraining, locked heldout permutation, development seed stability, temporal drift and threshold/cost sensitivity. None is presented as a causal intervention. Objective checker grades artifacts only; memo and interview remain human-reviewed. No browser/backend model execution or secure-exam claim was added. Details are in DS_CAPSTONE_PLAN.md and DS_CAPSTONE_VERIFICATION.md.

## Entry format

```markdown
## YYYY-MM-DD — Decision title

- Decision: What is now required or prohibited.
- Reason: Why the rule exists.
- Affected areas: Files or workflows that must follow it.
```

## 2026-11-23 — Offline DA work samples rather than MCQ-only practical claims

- Decision: Add independent `da-capstone` with three seeded six-table packages (worked/guided/challenge), separate from statistics MAIN. Write architecture and acceptance before content. Preserve all existing IDs and fixed statistics lab operations.
- Decision: Keep course `dataset: null`; SQL/Python execute locally through downloadable CSV/schema/import/reference artifacts, never an arbitrary execution backend. Add a DA home filter/path while preserving SQL engine lazy loading. MCQ completion is explicitly method-checkpoint progress, not capstone mastery; objective JSON checker cannot grade assumptions, memo or defense.
- Decision: Reference analysis enforces eligible first assignment, mature half-open windows, per-user results and deduplicated paid-order aggregation. Check SRM on all eligible assignments observed by freeze; do not filter to exposed/clicked people. Missing-outcome bounds and time/cohort sensitivities accompany approximate CI and descriptive guardrails; integrity failures block causal launch claims.
- Decision: Rebuild deterministic ZIPs after source changes; verify extracted scripts/import/checker, reconstruct independently from CSV sets and SciPy/statsmodels, execute actual lesson fences, test window/review/maturity boundaries, and exercise native downloads on desktop/mobile. Lock worked fixtures instead of regenerating them to hide regression. Commit SQLite input transactions before backup and bound test subprocesses.
- Scope: This is one DA work sample with eight deliverables and human rubric, not DS modeling, RFM, attribution or DE infrastructure. Static reference logic is public and not secure examination material. No protected instruction edits, GA/GTM changes, push or deploy; verification details live in DA_CAPSTONE_VERIFICATION.md.

## 2026-11-20 — Layered statistics pedagogy with one running project

- Decision: Keep standalone definitions and symbols plus sequential deep derivations in the same lesson source. Use one synthetic CTA qualified-inquiry decision case across the 12 published lessons, not an unrelated example per term.
- Decision: MAIN has fixed user-level measurement and windows; paired/time/ANOVA/OLS/sparse/failed-SRM studies are explicitly separate project branches and cannot be merged or used to support MAIN causal claims. End with an uncertainty, commercial-threshold and guardrail decision memo.
- Decision: Preserve original numerical fixtures; add case-results.json and execute actual lesson fences with tools/check-statistics-snippets.py. Tests verify dual headings, internal routes, data semantics and all 12 lessons at 1440/390 widths, but do not claim these checks prove learner mastery.
- Scope: DA/DS/DE practical branches and junior/mid/senior deliverables are a plan, not newly implemented models, execution features or backend infrastructure. Existing IDs and protected instruction files remain unchanged; no push/deploy is implied.

## 2026-11-19 — Independent statistics path and fixed-operation lab

- Decision: Statistics uses three `dataset: null` courses with unique stf/stm/stp progress IDs. Each lesson includes fixed numerical data, derivation, assumptions, changed-condition reasoning and an interview rubric. Published v1 is 12 lessons / 24 MCQs; the later roadmap is explicitly unpublished.
- Decision: `src/core/statistics.js` is DOM-independent and only implements descriptive sample statistics, normal 95% mean CI for externally known population sigma, and large-sample two-proportion pooled z / unpooled Wald CI. `#/statistics-lab` is a fixed-operation browser UI, not an arbitrary execution or free-form analysis grader. Non-SQL courses and this lab must not initialize SQLite.
- Decision: Reproduce numerical examples with pinned SciPy/statsmodels in `content/resources/statistics/examples.py`, store independently generated fixtures, test invalid inputs and changed conditions, and distinguish shown/downloaded Python from browser execution. Preserve raw and sensitivity estimands instead of selecting significant results.
- Reason: Numerical accuracy and analysis-unit assumptions matter more than claiming unsupported statistical coverage. Keep alpha, business decision boundaries, classification cost thresholds and segment cutoffs distinct; segment exploration is not confirmatory subgroup inference or clustering.
- Affected areas: Statistics plan, content guide, curriculum, core math, home category/path, fixed-operation lab and tests. Current validator scope is 16 courses / 125 lessons / 320 exercises / 204 executable SQL examples. The root AGENTS.md scope/path summary could not be updated because protected-file policy denied that edit; this entry and README record the current state without bypassing the protection.

## 2026-10-28 — CI-only GitHub Actions

- Decision: GitHub Actions runs validation only (syntax check, content validator, untracked `dist/`) on push/PR to `main`. It must not deploy. Any future auto-deploy requires GitHub Actions Secrets and explicit user approval.
- Reason: Cloudflare Workers hosts the site; Actions only guards quality before release and avoids unreviewed code going live.
- Affected areas: `.github/workflows/quality-checks.yml`, `docs/CI.md`, `docs/DEPLOY.md`.

## 2026-10-28 — Lazy-load the SQL engine

- Decision: The home page, Dashboard, and non-SQL courses must not load sql.js or initialize SQLite. Load `sql-wasm.js`, its WASM file, and the dataset snapshot only when a SQL course or SQL-specific feature is opened.
- Reason: Most visitors should not pay the SQL engine startup cost before choosing a course, and non-SQL courses do not require SQLite.
- Affected areas: `index.html`, `src/main.js`, `src/core/sqlEngine.js`, SQL course routes, playground, and data views.

## 2026-10-22 — Cross-agent project instructions

- Decision: `AGENTS.md` is the canonical shared project rules entry point for agents that support it. Existing `CLAUDE.md` data remains independently maintained and must not be modified unless the user explicitly requests it.
- Reason: Schooling is maintained through multiple models, agents, Telegram sessions, and local coding tools. A repository-backed source of truth prevents model memory and session history from becoming the only place where rules exist.
- Affected areas: All AI-assisted work in this repository.

## 2026-10-22 — Full `dist/` rebuild before deployment

- Decision: Delete and completely recreate `dist/` before every deployment; never use incremental copying.
- Reason: Incremental copying previously left stale files in the deployment directory and caused production to show a mixture of old and new versions.
- Affected areas: `docs/DEPLOY.md`, deployment commands, Cloudflare Worker releases.

## 2026-10-22 — Globally unique course ID prefixes

- Decision: Every new course must use a unique prefix for unit, lesson, and exercise IDs. Published IDs must never be renamed or reused.
- Reason: Progress is stored by ID, and duplicate or renamed IDs can collide with other courses or erase apparent user progress.
- Affected areas: `content/courses/**`, `content/catalog.js`, `docs/CONTENT_GUIDE.md`.

## 2026-10-22 — Non-SQL course representation

- Decision: Non-SQL courses use `dataset: null` and four-option MCQ exercises with zero-based answers.
- Reason: The platform supports both executable SQL exercises and conceptual learning without creating fake datasets or SQL editors for non-SQL material.
- Affected areas: PRD, Looker Studio, AI workflow, Prompt Engineering, and future non-SQL courses.

## 2026-10-22 — No n8n dependency

- Decision: Schooling does not use n8n unless the user explicitly reverses this decision.
- Reason: The current product is a self-contained static learning platform, and the user requested that the AI courses and content architecture not depend on n8n.
- Affected areas: Architecture proposals, content automation, deployment design.
