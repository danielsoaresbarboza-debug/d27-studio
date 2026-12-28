import tempfile, unittest
from pathlib import Path
from d27_insights import make_snapshot,analyze,compare_lifetime,draft_note,Snapshot
from d27_memory import MemoryStore
def snap(**kw):
    base={"owner":"demo","snapshot_id":"snap-1","source_id":"fixture","source_uri":"local:fixture",
          "platform":"instagram","metric_window":"lifetime","observed_at":"2026-12-28T10:00:00-03:00",
          "fetched_at":"2026-12-28T13:10:00Z","records":[
              {"content_id":"p1","metrics":{"views":1000,"likes":70,"comments":10,"saves":12,"shares":8}},
              {"content_id":"p2","metrics":{"views":100,"likes":0}},
              {"content_id":"p3","metrics":{"views":0,"likes":0,"comments":0,"saves":0,"shares":0}}]}
    base.update(kw);return make_snapshot(**base)
NOW="2026-12-28T14:00:00Z"
class InsightTests(unittest.TestCase):
    def test_canonical(self):
        a=snap();self.assertEqual(a,snap(records=list(reversed(a.data()["records"]))))
        self.assertEqual(a.data()["observed_at"],"2026-12-28T13:00:00Z")
    def test_missing_and_weighted(self):
        r=analyze(snap(),owner="demo",as_of=NOW)
        self.assertEqual(r["summaries"]["views"]["sum_across_content"],1100)
        self.assertEqual(r["summaries"]["shares"]["missing"],1)
        self.assertNotIn("reach",r["summaries"])
        self.assertEqual(r["actions_per_1000_views"]["per_1000_ratio"],[100,1])
        self.assertEqual(r["actions_per_1000_views"]["excluded"],2)
    def test_empty_is_unknown(self):
        r=analyze(snap(records=[]),owner="demo",as_of=NOW)
        self.assertEqual(r["summaries"],{});self.assertIsNone(r["actions_per_1000_views"])
    def test_freshness(self):
        self.assertEqual(analyze(snap(),owner="demo",as_of="2026-12-31T15:00:00Z",max_age_hours=24)["freshness"],"stale")
        with self.assertRaises(ValueError):analyze(snap(),owner="demo",as_of="2026-12-28T12:00:00Z")
    def test_invalid(self):
        rows=snap().data()["records"]
        for kwargs in ({"records":rows+[rows[0]]},{"records":[{"content_id":"a","metrics":{"views":True}}]},{"observed_at":"2026-12-28T12:00:00"},{"records":[{"content_id":"a","metrics":{"bogus":1}}]}):
            with self.assertRaises(ValueError):snap(**kwargs)
    def test_tamper_and_owner(self):
        s=snap()
        with self.assertRaises(ValueError):analyze(Snapshot(s.body.replace("1000","1001"),s.sha256),owner="demo",as_of=NOW)
        with self.assertRaises(PermissionError):analyze(s,owner="wrong",as_of=NOW)
    def test_compare(self):
        a=snap();b=snap(snapshot_id="snap-2",observed_at="2026-12-29T13:00:00Z",fetched_at="2026-12-29T13:10:00Z",
                        records=[{"content_id":"p1","metrics":{"views":900}},{"content_id":"p4","metrics":{"views":123}}])
        r=compare_lifetime(a,b,owner="demo",metric="views")
        self.assertEqual(r["paired"][0]["status"],"possible_correction")
        self.assertEqual(r["unpaired_after"],["p4"])
        with self.assertRaises(ValueError):compare_lifetime(a,snap(metric_window="day"),owner="demo",metric="views")
        with self.assertRaises(ValueError):compare_lifetime(a,snap(source_id="other"),owner="demo",metric="views")
    def test_type_tamper_not_equal(self):
        s=snap(records=[{"content_id":"p1","metrics":{"likes":1}}]);a=analyze(s,owner="demo",as_of=NOW)
        a["summaries"]["likes"]["coverage"]=True
        with self.assertRaises(ValueError):draft_note(s,a,owner="demo")
    def test_draft_not_approved(self):
        s=snap();a=analyze(s,owner="demo",as_of=NOW);note=draft_note(s,a,owner="demo")
        self.assertEqual(note["authority"],"draft");self.assertIn(s.sha256,note["body"])
        with tempfile.TemporaryDirectory() as tmp:
            with MemoryStore(Path(tmp)/"m.db") as m:
                doc=m.put_document("demo",**note)
                self.assertEqual(m.put_document("demo",**note).revision,doc.revision)
                self.assertEqual(m.search("demo","visualizações",authority="approved"),[])
                self.assertTrue(m.search("demo","visualizações",authority="draft"))
        a["content_count"]=999
        with self.assertRaises(ValueError):draft_note(s,a,owner="demo")
if __name__=="__main__":unittest.main()
