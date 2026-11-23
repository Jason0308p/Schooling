# DA capstone architecture — 到達頁改版是否值得上線

Architecture written before implementation. This is a new independent synthetic project, NOT reconstructed individual records for the statistics MAIN aggregate case.

## Learning contract
Prerequisites: SQL GROUP BY/JOIN/CTE, binary proportion CI, experiment assignment and cohort windows. Review statistics-foundations/methods/practice first. Published scope: one substantial project, three progressive packages: worked demonstration → guided new data → unseen independent challenge. Each shares a relational schema but has a different deterministic seed and distinct experiment outcomes/quality failures. Challenge results are not in its brief; static assets and reference implementation are public, not secure examination infrastructure.

Tasks: write analysis contract before querying; raw inventory/key/null/time audits; canonical user-level assignment; mature cohort and eligibility; event deduplication and pre-aggregation; inquiry/order validation; funnel and device/cohort slices; SRM; primary risk difference/CI and guardrail; missing-outcome bounds and alternate windows; one-page decision and interview defense. Deliver queries, numeric JSON, audit CSV, memo and reproducibility commands. MCQs are only checkpoints, not the capstone grade.

## Data and execution
Six relational CSV tables: users, assignments, exposures, events, inquiries, orders. Dates represented as integer UTC days relative to synthetic experiment day zero, eliminating timezone ambiguity. Explicit assignment start, eligibility and fixed 50:50 allocation; no exclusion based on post-assignment click or exposure. Include late cohorts, duplicate IDs, missing device/outcome, pre-assignment events, repeated children, late results and conflicting assignment. Keep randomization integrity failures separate from observational segment/funnel evidence.

Download self-contained ZIP per mode with CSVs, SQLite schema/import, SQL reference and Python analysis/checker/template. Python stdlib builds SQLite; declared scipy/statsmodels dependencies provide independent inference. No backend, no arbitrary browser execution. Course dataset:null deliberately preserves existing stats/SQL loading. Use existing Markdown links/styles/catalog/path; no redesign, no GA/GTM modifications.

## Decision and assessment
Primary: seven-day qualified inquiry per eligible randomized mature user (B−A), status missing remains denominator and bounds sensitivity; orders secondary with separate 14-day maturity. SRM alpha .01 diagnostic, not automatic deletion/reweighting. Business minimum +2pp, observed form-error harm >+1pp pause; lower CI exceeding benefit threshold does not override logging/randomization failure. Wald interval explicitly approximate with sparse-data warning. Preplanned device and assignment-week slices are descriptive, not independent causal discoveries. Default freeze day 35 and 2-day review lag; window changes are sensitivity, not cherry-picking.

Rubric /100: contract/assumptions 15, audit/cleaning 20, SQL reproducibility/joins 20, effect/uncertainty/robustness 20, memo 15, interview defense 10. Local checker only verifies objective JSON output, never reasoning. No automatic certification of free reasoning. Worked example provides executable derivation and memo; guided package gives steps/hints without numeric conclusions; unseen package gives requirements only. Separate opt-in reference command and public-source disclosure.

## Acceptance and boundaries
Preserve all existing IDs and 12 statistics lessons. Validate content and full npm tests; independently execute SQL/Python on all three packages; verify row counts, duplicate/timing fixtures, CI via scipy and statsmodels, sensitivity settings and rejection of incorrect submissions; download actual ZIP and browser visit three task lessons at 1440/390; SQL/non-SQL regressions. Record precise routes, limitations, test output, scoped commit. No push/deploy, no history changes, no protected AGENTS/CLAUDE edits. Deferred: DS modeling, real-company data, automated prose grading, accounts/backend, arbitrary code runners.
