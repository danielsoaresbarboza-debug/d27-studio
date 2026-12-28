import tempfile, unittest
from pathlib import Path
from d27_workflow import WorkflowQueue
from d27_universe import project_universe
class UniverseTests(unittest.TestCase):
    def setUp(self):
        self.t=tempfile.TemporaryDirectory();self.now=100
        self.q=WorkflowQueue(Path(self.t.name)/"q.db",clock=lambda:self.now)
    def tearDown(self):self.t.cleanup()
    def test_empty_no_fabricated_activities(self):
        p=project_universe(self.q,"a",as_of=100)
        self.assertEqual(p["total"],0);self.assertEqual(p["executors_active"],[])
        self.assertEqual(p["source"],"local_pilot")
    def test_expired_not_running(self):
        self.q.enqueue("a","x",{"title":"private"})
        self.q.claim("a","agent",lease_seconds=5)
        self.assertEqual(project_universe(self.q,"a",as_of=104)["counts"]["running"],1)
        p=project_universe(self.q,"a",as_of=106)
        self.assertEqual(p["counts"]["stalled"],1);self.assertEqual(p["executors_active"],[])
        self.assertEqual(self.q.list_jobs("a")[0]["status"],"running") # projection never changes DB
    def test_ambient_no_identifying_data_and_isolation(self):
        self.q.enqueue("a","key24",{"title":"private-title"});self.q.claim("a","private-agent")
        self.q.enqueue("b","key25",{"private":"secret-b"})
        p=project_universe(self.q,"a",mode="ambient",as_of=100)
        self.assertEqual(p["total"],1);self.assertNotIn("jobs",p)
        self.assertNotIn("private",str(p));self.assertNotIn("secret",str(p))
        self.assertEqual(project_universe(self.q,"b",as_of=100)["counts"]["queued"],1)
    def test_review_not_active_and_no_raw_body(self):
        j=self.q.enqueue("a","x",{"title":"hidden-brief"})
        run=self.q.claim("a","model");self.q.submit("a",j["id"],"model",run["fence"],result={"secret":"hidden-result"},tests_passed=True,test_evidence="synthetic test")
        p=project_universe(self.q,"a",as_of=100)
        self.assertEqual(p["counts"]["reviewing"],1);self.assertEqual(p["executors_active"],[])
        self.assertNotIn("hidden",str(p))
    def test_no_fake_historical_projection(self):
        self.q.enqueue("a","x",{});
        with self.assertRaises(ValueError):project_universe(self.q,"a",as_of=0)
    def test_limit_does_not_change_counts(self):
        for i in range(4):self.q.enqueue("a",str(i),{})
        p=project_universe(self.q,"a",limit=1,as_of=100)
        self.assertEqual(p["total"],4);self.assertEqual(len(p["jobs"]),1);self.assertTrue(p["truncated"])
if __name__=="__main__":unittest.main()
