"""Read-only operational projection for D27 Universe/ambient (pilot).
Animations should be derived from this data, not fabricated work.
No user authentication; owner must be resolved by trusted host in production.
"""
from collections import Counter
import math,time
STATES=("queued","retry_wait","running","stalled","reviewing","awaiting_approval","completed","failed")
def project_universe(queue,owner,*,mode="interactive",as_of=None,limit=200):
    if mode not in {"interactive","ambient"}:raise ValueError("Unknown mode")
    if not isinstance(owner,str) or not owner.strip():raise ValueError("Owner required")
    if type(limit) is not int or not 1<=limit<=1000:raise ValueError("Invalid limit")
    as_of=time.time() if as_of is None else as_of
    if isinstance(as_of,bool) or not isinstance(as_of,(int,float)) or not math.isfinite(as_of):raise ValueError("Invalid as_of")
    jobs=queue.list_jobs(owner)
    if any(j["updated_at"]>as_of for j in jobs):raise ValueError("Projection is current-state only; as_of precedes recorded updates")
    states=Counter()
    records=[]
    for j in jobs:
        if j["owner"]!=owner:raise PermissionError("Owner mismatch")
        raw=j["status"]
        state=raw
        if raw=="running" and (j["lease_until"] is None or j["lease_until"]<=as_of):state="stalled"
        if raw=="queued" and j["available_at"]>as_of:state="retry_wait"
        if state not in STATES:raise ValueError("Unsupported job state")
        states[state]+=1
        if mode=="interactive":
            # Deliberately excludes request payload, result content, document text, errors, credentials.
            records.append({"id":j["id"],"state":state,"recorded_state":raw,"attempts":j["attempts"],"updated_at":j["updated_at"],
                            "executor":j["executor"],"last_reviewer":j["reviewer"],"lease_until":j["lease_until"]})
    out={"schema":"d27-universe-projection-v1","source":"local_pilot","mode":mode,"as_of":as_of,
         "counts":{s:states[s] for s in STATES},"total":len(jobs),
         "notice":"completed = internally reviewed; not evidence of external publication"}
    if mode=="interactive":
        # Latest updates first, stable ordering; active claims only count as working.
        ordered=sorted(records,key=lambda r:(-r["updated_at"],r["id"]))[:limit]
        out["jobs"]=ordered;out["truncated"]=len(records)>limit
        out["executors_active"]=sorted({r["executor"] for r in records if r["state"]=="running" and r["executor"]})
    # Ambient output never includes actor or job identifiers, request/result or source text.
    return out
