"""End-to-end *local* contract proof: synthetic file, evidence, draft, task, reservation, inbox and universe."""
import hashlib,json,os,tempfile,unittest
from pathlib import Path
from d27_catalog import CatalogStore
from d27_insights import make_snapshot,analyze,draft_note
from d27_memory import MemoryStore
from d27_workflow import WorkflowQueue
from d27_model_router import ModelSpec,RouteRequest,ModelRouter
from d27_inbox import InboxStore
from d27_universe import project_universe

@unittest.skipUnless(os.name=="posix" and hasattr(os,"O_NOFOLLOW"),"catalog pilot POSIX only")
class AgencyPipelineTest(unittest.TestCase):
    def test_catalog_insights_inbox_and_budget_no_charge(self):
        with tempfile.TemporaryDirectory() as tmp:
            p=Path(tmp);root=p/"authorized";root.mkdir()
            file=root/"metrics.json";owner="synthetic-owner"
            original=json.dumps([{"content_id":"sample","metrics":{"views":200,"likes":12,"comments":1,"saves":2,"shares":5}}]).encode()
            file.write_bytes(original)
            with CatalogStore(p/"catalog.db") as catalog, MemoryStore(p/"memory.db") as memory:
                catalog.register_root(owner,"metrics",root,authorized=True)
                report=catalog.scan(owner,"metrics");self.assertTrue(report.complete)
                asset=catalog.search(owner,name="metrics.json")[0]
                self.assertEqual(asset.sha256,hashlib.sha256(original).hexdigest())
                # Trusted test harness supplies parsed bytes, not arbitrary path from a message.
                source=make_snapshot(owner=owner,snapshot_id="sample1",source_id="metrics-local",
                    source_uri="catalog:metrics/metrics.json#"+asset.sha256,platform="demo",
                    metric_window="lifetime",observed_at="2026-12-28T13:00:00Z",fetched_at="2026-12-28T13:05:00Z",
                    records=json.loads(original))
                analysis=analyze(source,owner=owner,as_of="2026-12-28T14:00:00Z")
                self.assertEqual(analysis["actions_per_1000_views"]["per_1000_ratio"],[100,1])
                note=memory.put_document(owner,**draft_note(source,analysis,owner=owner))
                self.assertEqual(note.authority,"draft")
                q=WorkflowQueue(p/"jobs.db")
                job=q.enqueue(owner,"review-sample",{"source_hash":asset.sha256,"snapshot_hash":source.sha256,"note_revision":note.revision},requires_approval=True)
                router=ModelRouter(p/"router.db",[ModelSpec("local-test","fixture","local","http://127.0.0.1:9999/v1",("review",),("chat",),configured=True,local_egress_isolated=True)])
                router.set_budget(owner,0)
                request=RouteRequest("review",("chat",),"private",("local-test",),500,50,0)
                reservation=router.reserve(owner,job["id"],"local-reservation",request)
                self.assertEqual(reservation["reserved_micros"],0)
                # No real LLM is configured/running; release reservation before dispatch.
                self.assertEqual(router.cancel(owner,reservation["id"],"synthetic test; no model call")["state"],"cancelled")
                inbox=InboxStore(p/"messages.db")
                message=inbox.import_message(owner,source="local-proof",channel="mission/research",external_id="msg1",author="test-harness",
                    kind="decision_proposal",content_id="sample",job_id=job["id"],payload={"note":note.source_id,"snapshot_sha256":source.sha256})
                self.assertEqual(message["decision_state"],"proposal_pending")
                self.assertFalse(message["external_sync_verified"])
                self.assertEqual(inbox.import_message(owner,source="local-proof",channel="mission/research",external_id="msg1",author="test-harness",
                    kind="decision_proposal",content_id="sample",job_id=job["id"],payload={"note":note.source_id,"snapshot_sha256":source.sha256})["message_id"],message["message_id"])
                draft=inbox.stage_outbox(owner,"not-send",destination="editorial-drafts",kind="export_manifest",
                    payload={"note":note.source_id},source_message_id=message["message_id"],source_revision=message["revision"])
                self.assertFalse(draft["sent"])
                view=project_universe(q,owner,mode="ambient")
                self.assertEqual(view["counts"]["queued"],1);self.assertNotIn("jobs",view)
                self.assertEqual(project_universe(q,"other")["total"],0)
                self.assertEqual(memory.search("other","visualizações"),[])
                self.assertEqual(catalog.search("other"),[])
                self.assertEqual(file.read_bytes(),original)
if __name__=="__main__":unittest.main()
