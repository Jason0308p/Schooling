# DS capstone architecture — 新詢價在預測當下是否會成為合格商機

Architecture precedes implementation. This is observational prediction, NOT randomized CTA causal inference and not the DA capstone data. Prerequisites: statistics probability/logistic basics, Python/pandas, train/validation/test, SQL joins and DA data-quality audit.

## Scope and flow
Three substantial stages with independent deterministic synthetic seeds: complete worked demonstration → guided alternative → unseen challenge. Each package contains CSV, as-of data dictionary, reproducible pinned Python dependencies/scripts, submission schema/checker, tasks, memo template and manual rubric. Challenge brief contains no findings; all static reference source remains publicly accessible, not secure examination.

Prediction timestamp is inquiry submission. Only information available then is usable. Label is qualified opportunity within a fixed 14-day horizon with explicit reporting lag; immature recent records are right-censored, never coded negative. Use chronological train/validation/final-heldout partitions with disjoint customer entities and explicit cross-boundary policy. No random row split. Deliberate post-label leakage traps remain in raw data but are excluded by an allowlist. Fit imputation/encoding/scaling only on training data.

## Implemented target
Dummy baseline, logistic regression, and one justified tree/boosting candidate, not a model-name catalogue. Predeclare feature engineering and tuning candidates. Use validation cost and review-budget constraints to choose model/threshold. Lock selection before one final heldout evaluation. Metrics: confusion matrix, precision/recall, PR average precision, ROC AUC only with both classes, Brier/calibration and cost. Subgroup errors include counts and no small-sample fairness claims.

Sensitivity is a matrix of distinct experiments: plausible input perturbation without retraining; feature-drop retraining; heldout permutation importance after lock, diagnostic only; seed/repeated development splits for model stability; time-window drift; threshold/cost assumptions. Use development data for iteration, never repeatedly optimize final test. Explain associations are not causal interventions. Tiny sigmoid/coefficient derivation is independently checked.

## Assessment and acceptance
Deliver contract, audit/split manifest, executable model/predictions, validation selection ledger, frozen final metrics, sensitivity matrix and analyst memo/interview defense. Objective local checker checks numeric/artifact contracts, not prose quality. Manual rubric evaluates rationale/limitations/decision. MCQ progress is only a reasoning checkpoint, not project completion.

New ds-capstone course, unique dsc IDs, dataset:null, existing styling/catalog/path and dedicated DS filter; no backend, no GA/GTM, no existing-ID changes. Verify all ZIPs extracted and executed, independent numerical reconstruction, positive/negative checker, boundary/mutation rejection, immutable worked fixtures, content validator, full npm tests and 1440/390 browser downloads/wrong-right answers plus SQL/nonSQL/statistics/DA regressions. Record actual counts and local URLs. Scoped coherent local commit only after checks; no push/deploy, branch/history operations or protected AGENTS/CLAUDE edits.

Deferred explicitly: SHAP, causal feature effects, production model serving, real-company datasets, automated prose grading, secure exams, AutoML/full hyperparameter search, every named estimator, backend code runner. Initial uv dependency installation requires network. Supported numerical and UI acceptance must be recorded from actual execution in DS_CAPSTONE_VERIFICATION.md; a green structure validator alone is not pedagogical proof.
