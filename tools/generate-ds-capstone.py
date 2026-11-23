"""Generate deterministic DS capstone datasets and reproducible ZIPs."""
import csv, json, math, random, zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / "content/resources/ds-capstone"
MODES = [("worked",18417),("guided",62951),("challenge",87309)]
FIELDS = ["inquiry_id","customer_id","submitted_day","region","channel","device","prior_orders_90d","prior_spend_90d","sessions_30d","historical_response_median_minutes","historical_response_asof_day","routing_team_at_submit","routing_team_asof_day","qualified_day","outcome_recorded_day","final_stage","closed_won","revenue_30d"]
REQUIRED = ["analysis.py","README.md","data-dictionary.md","tasks.md","memo-template.md","submission-template.json"]
def sigmoid(x): return 1/(1+math.exp(-x))
def generate(mode,seed):
    rng=random.Random(seed); rows=[]; inquiry=customer=0
    # Evaluation targets new-customer generalization; cross-boundary entities are rejected.
    for lo,hi,count in [(0,69,1500),(70,89,650),(90,103,650),(104,119,220)]:
        for _ in range(count):
            customer+=1; n=2 if customer%9==0 else 1; base=rng.randint(lo,max(lo,hi-n+1)); region=rng.choice(["north","central","south"])
            for j in range(n):
                inquiry+=1; day=min(hi,base+j); channel=rng.choice(["search","direct","partner","social"]); device=rng.choice(["mobile","mobile","desktop",""])
                orders=min(8,int(rng.expovariate(.7))); spend=round(max(0,rng.gauss(orders*115,75)),2); sessions=min(25,int(rng.expovariate(.16))); hist=max(1,int(rng.lognormvariate(3.5,.75))); team=rng.choice(["alpha","beta","gamma"])
                logit=-3.1+.30*orders+.006*spend+.055*sessions-.004*hist+(.42 if channel=="partner" else 0)+(.25 if region=="north" else 0)+(-.35 if day>=90 else 0)+(.12 if mode=="guided" else 0)
                qualified=rng.random()<sigmoid(logit); qday=day+rng.randint(1,14) if qualified else ""; recorded=(qday+rng.randint(0,3)) if qualified else day+17
                stage="qualified" if qualified else rng.choice(["new","closed_lost"]); won=int(qualified and rng.random()<.45)
                if inquiry%31==0: spend=""
                if inquiry%43==0: sessions=""
                rows.append([inquiry,customer,day,region,channel,device,orders,spend,sessions,hist,day if inquiry%37 else day-1,team,day,qday,recorded,stage,won,round(won*rng.uniform(600,5000),2)])
    out=ROOT/mode; out.mkdir(parents=True,exist_ok=True)
    with (out/"inquiries.csv").open("w",encoding="utf-8",newline="") as f:
        w=csv.writer(f); w.writerow(FIELDS); w.writerows(rows)
    manifest={"synthetic":True,"contract_version":2,"mode":mode,"seed":seed,"freeze_day":120,"label_horizon_days":14,"reporting_lag_days":3,"raw_rows":len(rows),"customers":customer}
    (out/"manifest.json").write_text(json.dumps(manifest,indent=2)+"\n",encoding="utf-8"); return out
def write_zip(mode,directory):
    extras=["worked-results.json","worked-walkthrough.md"] if mode=="worked" else []
    data_files=[directory/"inquiries.csv",directory/"manifest.json"]
    missing=[n for n in REQUIRED+extras if not (ROOT/n).is_file()]+[str(p) for p in data_files if not p.is_file()]
    if missing: raise FileNotFoundError(f"package inputs missing: {missing}")
    with zipfile.ZipFile(ROOT/f"{mode}.zip","w",zipfile.ZIP_DEFLATED) as z:
        for f in sorted(data_files+[ROOT/n for n in REQUIRED+extras]):
            info=zipfile.ZipInfo(f.name,(2026,1,1,0,0,0)); info.compress_type=zipfile.ZIP_DEFLATED; z.writestr(info,f.read_bytes())
if __name__=="__main__":
    for mode,seed in MODES:
        d=generate(mode,seed); write_zip(mode,d); print(mode,(d/"manifest.json").read_text())
