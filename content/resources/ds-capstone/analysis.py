# /// script
# requires-python = ">=3.13"
# dependencies = ["scikit-learn==1.9.1", "pandas==3.0.1", "numpy==2.4.2"]
# ///
"""Deterministic reference pipeline. Final test is evaluated once after validation lock."""
import argparse,json,math
from pathlib import Path
import numpy as np, pandas as pd, sklearn
from sklearn.calibration import calibration_curve
from sklearn.compose import ColumnTransformer
from sklearn.dummy import DummyClassifier
from sklearn.impute import SimpleImputer
from sklearn.inspection import permutation_importance
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score,brier_score_loss,confusion_matrix,precision_score,recall_score,roc_auc_score
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder,StandardScaler
from sklearn.tree import DecisionTreeClassifier

FEATURES=["region","channel","device","prior_orders_90d","prior_spend_90d","sessions_30d","historical_response_median_minutes","routing_team_at_submit"]
ASOF={"historical_response_median_minutes":"historical_response_asof_day","routing_team_at_submit":"routing_team_asof_day"}
TRAPS=["qualified_day","outcome_recorded_day","final_stage","closed_won","revenue_30d"]
NUM=["prior_orders_90d","prior_spend_90d","sessions_30d","historical_response_median_minutes"]; CAT=[x for x in FEATURES if x not in NUM]
FREEZE,HORIZON,LAG,BUDGET=120,14,3,.20; FP_COST,FN_COST=1,8
def load_data(path):
    raw=pd.read_csv(Path(path)/"inquiries.csv"); required={"inquiry_id","customer_id","submitted_day",*FEATURES,*ASOF.values(),*TRAPS}
    if not required<=set(raw): raise ValueError("missing required columns")
    if raw.inquiry_id.duplicated().any(): raise ValueError("duplicate inquiry_id")
    for feature,stamp in ASOF.items():
        if raw[stamp].isna().any() or (raw[stamp]>raw.submitted_day).any(): raise ValueError(f"as-of violation: {feature}")
    mature=raw.submitted_day+HORIZON+LAG<=FREEZE
    valid_positive=raw.qualified_day.notna()&(raw.qualified_day>=raw.submitted_day+1)&(raw.qualified_day<=raw.submitted_day+HORIZON)&(raw.outcome_recorded_day>=raw.qualified_day)&(raw.outcome_recorded_day<=raw.qualified_day+LAG)&(raw.outcome_recorded_day<=FREEZE)
    invalid_positive=mature&raw.qualified_day.notna()&~valid_positive
    if invalid_positive.any(): raise ValueError("invalid positive label horizon/recording lag")
    df=raw[mature].copy(); df["label"]=valid_positive[mature].astype(int)
    df["split"]=np.select([df.submitted_day<70,df.submitted_day<90],["train","validation"],default="test")
    if (df.groupby("customer_id").split.nunique()>1).any(): raise ValueError("entity leakage: this v2 estimates new-customer generalization")
    audit={"raw_rows":len(raw),"eligible_rows":len(df),"excluded_immature_rows":int((~mature).sum()),"missing_numeric":{c:int(df[c].isna().sum()) for c in NUM}}
    return df,audit
def pipeline(kind,seed=41,drop=None):
    fs=[f for f in FEATURES if f!=drop]; num=[f for f in NUM if f in fs]; cat=[f for f in CAT if f in fs]
    pre=ColumnTransformer([("num",Pipeline([("impute",SimpleImputer(strategy="median")),("scale",StandardScaler())]),num),("cat",Pipeline([("impute",SimpleImputer(strategy="most_frequent")),("onehot",OneHotEncoder(handle_unknown="ignore"))]),cat)])
    est={"dummy":DummyClassifier(strategy="prior"),"logistic":LogisticRegression(C=1,max_iter=1000,solver="lbfgs"),"tree":DecisionTreeClassifier(max_depth=4,min_samples_leaf=40,random_state=seed)}[kind]
    return Pipeline([("pre",pre),("model",est)]),fs
def metric(y,p,t,fp_cost=FP_COST,fn_cost=FN_COST):
    y=np.asarray(y); p=np.asarray(p)
    if not len(y) or not np.isfinite(p).all(): raise ValueError("empty or non-finite metric input")
    pred=p>=t; tn,fp,fn,tp=confusion_matrix(y,pred,labels=[0,1]).ravel(); both=len(np.unique(y))==2
    cal=[]
    if both:
        observed,mean=calibration_curve(y,p,n_bins=min(5,len(y)),strategy="quantile")
        # Counts make sparse-bin interpretation explicit.
        edges=np.quantile(p,np.linspace(0,1,len(mean)+1)); bins=np.minimum(np.searchsorted(edges[1:-1],p,side="right"),len(mean)-1)
        cal=[{"mean_predicted":float(a),"observed":float(b),"n":int(np.sum(bins==i))} for i,(a,b) in enumerate(zip(mean,observed))]
    return {"n":int(len(y)),"positives":int(y.sum()),"threshold":float(t),"flag_rate":float(pred.mean()),"confusion":{"tn":int(tn),"fp":int(fp),"fn":int(fn),"tp":int(tp)},"precision":float(precision_score(y,pred,zero_division=0)),"recall":float(recall_score(y,pred,zero_division=0)),"average_precision":float(average_precision_score(y,p)) if both else None,"roc_auc":float(roc_auc_score(y,p)) if both else None,"brier":float(brier_score_loss(y,p)),"cost":int(fp*fp_cost+fn*fn_cost),"calibration":cal}
def choose(y,p,budget=BUDGET,fp=FP_COST,fn=FN_COST):
    candidates=sorted(set([.05,.1,.15,.2,.25,.3,.4,.5]+p.tolist())); feasible=[metric(y,p,t,fp,fn) for t in candidates if np.mean(p>=t)<=budget]
    if not feasible: raise ValueError("no threshold satisfies review budget")
    return min(feasible,key=lambda m:(m["cost"],-m["recall"],m["threshold"]))
def analyze(path):
    df,audit=load_data(path); train=df[df.split=="train"]; val=df[df.split=="validation"]; test=df[df.split=="test"]
    if min(train.label.nunique(),val.label.nunique(),test.label.nunique())<2: raise ValueError("each split needs both classes")
    ledger=[]; fitted={}
    for kind in ["dummy","logistic","tree"]:
        m,fs=pipeline(kind); m.fit(train[fs],train.label); pv=m.predict_proba(val[fs])[:,1]; chosen=choose(val.label,pv); ledger.append({"model":kind,"threshold":chosen["threshold"],"validation":chosen}); fitted[kind]=(m,fs,pv)
    locked=min(ledger,key=lambda x:(x["validation"]["cost"],{"logistic":0,"tree":1,"dummy":2}[x["model"]]))
    model,fs,pv=fitted[locked["model"]]; threshold=locked["threshold"]; pt=model.predict_proba(test[fs])[:,1]; final=metric(test.label,pt,threshold)
    # Iterative feature-drop is validation-only.
    dm,dfs=pipeline(locked["model"],drop="prior_spend_90d"); dm.fit(train[dfs],train.label); drop_val=metric(val.label,dm.predict_proba(val[dfs])[:,1],threshold)
    # Entity-disjoint chronological rolling development folds.
    stability=[]
    for seed,cut,lo,hi in [(11,45,45,57),(29,55,55,69),(47,70,70,89)]:
        hold=df[(df.submitted_day>=lo)&(df.submitted_day<=hi)&(df.split!="test")]
        fit=df[(df.submitted_day<cut)&(df.split!="test")&~df.customer_id.isin(hold.customer_id)]
        if set(fit.customer_id)&set(hold.customer_id): raise AssertionError("rolling fold entity overlap")
        sm,sf=pipeline(locked["model"],seed); sm.fit(fit[sf],fit.label); stability.append({"seed":seed,"fit_max_day":cut-1,"hold_days":[lo,hi],"entity_overlap":0,**metric(hold.label,sm.predict_proba(hold[sf])[:,1],threshold)})
    # Frozen model performance by chronological windows, not prevalence alone.
    drift=[]
    for lo,hi in [(90,96),(97,103)]:
        w=test[(test.submitted_day>=lo)&(test.submitted_day<=hi)]; drift.append({"days":[lo,hi],**metric(w.label,model.predict_proba(w[fs])[:,1],threshold)})
    scenarios=[]
    for fp,fn,budget in [(1,8,.20),(2,5,.20),(1,12,.20),(1,8,.10),(1,8,.30)]:
        chosen=choose(val.label,pv,budget,fp,fn); scenarios.append({"fp_cost":fp,"fn_cost":fn,"budget":budget,**chosen})
    pert=test[fs].copy(); before=pert["prior_spend_90d"].copy(); pert["prior_spend_90d"]=pert["prior_spend_90d"]*1.10; delta=model.predict_proba(pert)[:,1]-pt
    if not ((pert["prior_spend_90d"].fillna(0)-before.fillna(0)).abs()>0).any() or not np.isfinite(delta).all(): raise AssertionError("perturbation ineffective")
    perm=permutation_importance(model,test[fs],test.label,scoring="average_precision",n_repeats=5,random_state=73)
    splits={s:{"rows":len(p),"customers":p.customer_id.nunique(),"positives":int(p.label.sum()),"min_day":int(p.submitted_day.min()),"max_day":int(p.submitted_day.max())} for s,p in df.groupby("split")}
    sub=[]
    for col in ["region","device"]:
        for value,part in test.assign(_p=pt).groupby(col,dropna=False): sub.append({"feature":col,"value":"unknown" if pd.isna(value) else str(value),**metric(part.label,part._p,threshold)})
    predictions=pd.DataFrame({"inquiry_id":test.inquiry_id,"customer_id":test.customer_id,"split":"test","probability":pt,"threshold":threshold,"prediction":(pt>=threshold).astype(int),"label":test.label})
    result={"contract":{"version":2,"estimand":"new-customer generalization","freeze_day":FREEZE,"horizon_days":HORIZON,"reporting_lag_days":LAG,"feature_allowlist":FEATURES,"feature_asof_columns":ASOF,"leakage_excluded":TRAPS,"review_budget":BUDGET,"fp_cost":FP_COST,"fn_cost":FN_COST},"environment":{"sklearn":sklearn.__version__},"audit":audit,"splits":splits,"selection_ledger":ledger,"locked":{"model":locked["model"],"threshold":threshold},"final_test":final,"subgroups":sub,"diagnostics":{"input_perturbation":{"changed_cells":int((pert["prior_spend_90d"].fillna(0)!=before.fillna(0)).sum()),"min_delta":float(delta.min()),"mean_delta":float(delta.mean()),"max_delta":float(delta.max())},"drop_retrain_validation":drop_val,"heldout_permutation_ap_decrease":dict(zip(fs,map(float,perm.importances_mean))),"development_rolling_stability":stability,"frozen_temporal_performance":drift,"validation_cost_budget_scenarios":scenarios},"_predictions":predictions}
    return result
def public(r): return {k:v for k,v in r.items() if not k.startswith("_")}
def export(r,out):
    out.mkdir(parents=True,exist_ok=True); r["_predictions"].to_csv(out/"predictions.csv",index=False)
    pd.DataFrame([{"split":k,**v} for k,v in r["splits"].items()]).to_csv(out/"split-manifest.csv",index=False)
    pd.json_normalize(r["selection_ledger"]).to_csv(out/"selection-ledger.csv",index=False)
    pd.json_normalize(r["diagnostics"]["validation_cost_budget_scenarios"]).to_csv(out/"sensitivity.csv",index=False)
def close(a,b):
    if isinstance(a,dict) and isinstance(b,dict): return set(a)==set(b) and all(close(a[k],b[k]) for k in a)
    if isinstance(a,list) and isinstance(b,list): return len(a)==len(b) and all(close(x,y) for x,y in zip(a,b))
    if isinstance(a,(int,float)) and isinstance(b,(int,float)): return math.isclose(float(a),float(b),rel_tol=1e-6,abs_tol=1e-8)
    return a==b
def main():
    ap=argparse.ArgumentParser(); ap.add_argument("--data",default="."); ap.add_argument("--reference",action="store_true"); ap.add_argument("--check"); ap.add_argument("--output"); ap.add_argument("--artifacts-dir"); a=ap.parse_args(); r=analyze(a.data)
    if a.artifacts_dir: export(r,Path(a.artifacts_dir))
    if a.reference:
        rendered=json.dumps(public(r),ensure_ascii=False,indent=2); Path(a.output).write_text(rendered+"\n",encoding="utf-8") if a.output else print(rendered); return
    if a.check:
        submitted=json.loads(Path(a.check).read_text()); expected=public(r); required={"audit","splits","selection_ledger","locked","final_test","diagnostics"}
        if not required<=set(submitted) or not close({k:submitted[k] for k in required},{k:expected[k] for k in required}): raise SystemExit("REJECT: objective artifacts differ")
        print("PASS objective artifacts; prose and judgment require human review"); return
    ap.error("choose --reference or --check")
if __name__=="__main__": main()
