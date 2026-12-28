"""Source-bound data -> reproducible metrics -> DRAFT knowledge. No API/LLM/network."""
from dataclasses import dataclass
from datetime import datetime, timezone
from fractions import Fraction
import hashlib, json, re

COUNTS={"views","reach","impressions","likes","comments","saves","shares","followers_gained"}
ACTIONS={"likes","comments","saves","shares"}
def ident(v):
    if not isinstance(v,str) or not re.fullmatch(r"[A-Za-z0-9_.:-]{1,120}",v):raise ValueError("Invalid identifier")
    return v
def timestamp(v):
    if not isinstance(v,str) or len(v)>40:raise ValueError("Timestamp required")
    d=datetime.fromisoformat(v.replace("Z","+00:00"))
    if d.tzinfo is None or d.utcoffset() is None:raise ValueError("Timestamp must have offset")
    return d.astimezone(timezone.utc)
def iso(v):return timestamp(v).isoformat().replace("+00:00","Z")
def canon(v):return json.dumps(v,sort_keys=True,ensure_ascii=False,allow_nan=False,separators=(",",":"))
def sha(v):return hashlib.sha256(canon(v).encode()).hexdigest()
@dataclass(frozen=True)
class Snapshot:
    body:str
    sha256:str
    def data(self):
        d=json.loads(self.body)
        if sha(d)!=self.sha256 or canon(d)!=self.body:raise ValueError("Hash mismatch")
        return d
def make_snapshot(*,owner,snapshot_id,source_id,source_uri,platform,metric_window,observed_at,fetched_at,records):
    """Single trusted data source/platform/window. Missing metrics remain unknown."""
    for v in (owner,snapshot_id,source_id,platform):ident(v)
    if not isinstance(source_uri,str) or not source_uri.strip() or len(source_uri)>1000 or re.search(r"[\x00-\x1f\x7f]",source_uri):raise ValueError("Source locator required")
    if metric_window not in {"lifetime","day","week","month","custom"}:raise ValueError("Unknown window")
    obs,fetch=iso(observed_at),iso(fetched_at)
    if timestamp(obs)>timestamp(fetch):raise ValueError("Observation after retrieval")
    if not isinstance(records,list) or len(records)>20000:raise ValueError("Invalid rows")
    seen=set();rows=[]
    for r in records:
        if not isinstance(r,dict) or set(r)!={"content_id","metrics"}:raise ValueError("Invalid schema")
        cid=ident(r["content_id"]);m=r["metrics"]
        if cid in seen:raise ValueError("Duplicate content ID")
        seen.add(cid)
        if not isinstance(m,dict) or not m or not set(m)<=COUNTS:raise ValueError("Invalid metric")
        if any(type(v) is not int or not 0<=v<=10**12 for v in m.values()):raise ValueError("Invalid count")
        rows.append({"content_id":cid,"metrics":dict(m)})
    d=dict(schema="d27-observation-v1",owner=owner,snapshot_id=snapshot_id,source_id=source_id,source_uri=source_uri.strip(),
           platform=platform,metric_window=metric_window,observed_at=obs,fetched_at=fetch,records=sorted(rows,key=lambda r:r["content_id"]))
    return Snapshot(canon(d),sha(d))
def verified(s,owner):
    d=s.data()
    if d["owner"]!=owner:raise PermissionError("Wrong owner")
    inputs=dict(d);inputs.pop("schema",None)
    if make_snapshot(**inputs)!=s:raise ValueError("Snapshot schema mismatch")
    return d
def analyze(s,*,owner,as_of,max_age_hours=48):
    d=verified(s,owner);now=timestamp(as_of)
    if type(max_age_hours) is not int or not 1<=max_age_hours<=8760:raise ValueError("Invalid max age")
    if timestamp(d["fetched_at"])>now:raise ValueError("As-of precedes retrieval")
    stale=(now-timestamp(d["observed_at"])).total_seconds()>max_age_hours*3600
    rows=d["records"];summary={}
    for k in sorted(COUNTS):
        values=[(r["content_id"],r["metrics"][k]) for r in rows if k in r["metrics"]]
        if values:summary[k]={"sum_across_content":sum(v for _,v in values),"coverage":len(values),
                              "missing":len(rows)-len(values),"content_ids":[c for c,_ in values]}
    eligible=[r for r in rows if ({"views"}|ACTIONS)<=r["metrics"].keys() and r["metrics"]["views"]>0]
    denominator=sum(r["metrics"]["views"] for r in eligible)
    numerator=sum(sum(r["metrics"][a] for a in ACTIONS) for r in eligible)
    signal=None
    if denominator:
        f=Fraction(numerator*1000,denominator)
        signal={"actions":numerator,"views":denominator,"per_1000_ratio":[f.numerator,f.denominator],
                "content_ids":[r["content_id"] for r in eligible],"eligible":len(eligible),"excluded":len(rows)-len(eligible)}
    return dict(schema="d27-analysis-v1",snapshot_sha256=s.sha256,source_id=d["source_id"],snapshot_id=d["snapshot_id"],
                observed_at=d["observed_at"],fetched_at=d["fetched_at"],as_of=iso(as_of),
                max_age_hours=max_age_hours,freshness="stale" if stale else "within_threshold",
                content_count=len(rows),platform=d["platform"],scope=d["metric_window"],summaries=summary,actions_per_1000_views=signal)
def compare_lifetime(a,b,*,owner,metric):
    """Only compare same source/platform/lifetime measure and matching content IDs."""
    old,new=verified(a,owner),verified(b,owner)
    if metric not in COUNTS or any(old[k]!=new[k] for k in ("source_id","platform","metric_window")) or old["metric_window"]!="lifetime":raise ValueError("Incomparable")
    if timestamp(old["observed_at"])>=timestamp(new["observed_at"]):raise ValueError("Invalid chronology")
    x={r["content_id"]:r["metrics"][metric] for r in old["records"] if metric in r["metrics"]}
    y={r["content_id"]:r["metrics"][metric] for r in new["records"] if metric in r["metrics"]}
    return {"metric":metric,"before_sha256":a.sha256,"after_sha256":b.sha256,
            "paired":[{"content_id":c,"before":x[c],"after":y[c],"difference":y[c]-x[c],
                       "status":"possible_correction" if y[c]<x[c] else "arithmetic_change"} for c in sorted(x.keys()&y.keys())],
            "unpaired_before":sorted(x.keys()-y.keys()),"unpaired_after":sorted(y.keys()-x.keys())}
def draft_note(s,result,*,owner):
    d=verified(s,owner)
    recomputed=analyze(s,owner=owner,as_of=result["as_of"],max_age_hours=result["max_age_hours"])
    if canon(result)!=canon(recomputed):raise ValueError("Analysis mismatch")
    result=recomputed
    lines=[f"# Observações editoriais — {d['platform']}","Estado: rascunho (não decisão aprovada).",
           f"Fonte: {d['source_id']}; medição: {d['observed_at']}; consulta: {d['fetched_at']}.",
           f"Hash SHA-256: {s.sha256}",f"Janela: {d['metric_window']}; atualização: {result['freshness']}.",
           "## Contagens por conteúdo (somadas; alcance não é único no total)"]
    for k,v in result["summaries"].items():lines.append(f"- {k}: {v['sum_across_content']} ({v['coverage']} informados; {v['missing']} ausentes).")
    if not result["summaries"]:lines.append("- Nenhuma métrica fornecida; não equivale a zero.")
    f=result["actions_per_1000_views"]
    if f:
        n,den=f["per_1000_ratio"];lines.append(f"Ações por mil visualizações: {float(Fraction(n,den)):.2f}; {f['eligible']} elegíveis, {f['excluded']} excluídos. Não é taxa de pessoas únicas.")
    else:lines.append("Ações por mil visualizações: dados insuficientes.")
    lines.append("Sem inferência causal, opinião de Daniel ou evidência de publicação. Métricas ausentes não são zero.")
    key="analysis-"+hashlib.sha256((d["source_id"]+"\0"+d["snapshot_id"]).encode()).hexdigest()
    return {"source_id":key,"title":"Análise editorial (rascunho) — "+d["platform"],"body":"\n".join(lines),
            "source_uri":d["source_uri"],"authority":"draft"}
