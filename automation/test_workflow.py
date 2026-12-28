"""Deterministic local tests; no live credentials, models or network."""
import concurrent.futures
import tempfile
import unittest
from pathlib import Path
from threading import Barrier

from d27_workflow import Conflict, NotFound, ValidationError, WorkflowQueue


class Clock:
    def __init__(self):
        self.time = 1000.0
    def __call__(self):
        return self.time
    def advance(self, seconds):
        self.time += seconds


class QueueTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / "queue.sqlite3"
        self.clock = Clock()
        self.q = WorkflowQueue(self.path, clock=self.clock)

    def tearDown(self):
        self.tmp.cleanup()

    def enqueue(self, **kwargs):
        return self.q.enqueue("daniel", "job-key", {"video": 1}, **kwargs)

    def run_to_review(self, *, requires_approval=False):
        job = self.enqueue(requires_approval=requires_approval)
        claim = self.q.claim("daniel", "executor")
        self.assertEqual(job["id"], claim["id"])
        return self.q.submit(
            "daniel", job["id"], "executor", claim["fence"],
            result={"artifacts": ["local.mp4"]},
            tests_passed=True, test_evidence="test_render passed; measured 9.0 s"
        )

    def test_duplicate_key_returns_same_job_but_different_content_conflicts(self):
        a = self.q.enqueue("daniel", "a", {"b": 2, "a": 1})
        b = self.q.enqueue("daniel", "a", {"a": 1, "b": 2})
        self.assertEqual(a["id"], b["id"])
        self.assertEqual(len(self.q.audit("daniel", a["id"])), 1)
        with self.assertRaises(Conflict):
            self.q.enqueue("daniel", "a", {"a": 2, "b": 2})
        with self.assertRaises(Conflict):
            self.q.enqueue("daniel", "a", {"a": 1, "b": 2}, requires_approval=True)
        with self.assertRaises(Conflict):
            self.q.enqueue("daniel", "a", {"a": 1, "b": 2}, max_attempts=5)
        other = self.q.enqueue("outro", "a", {"a": 1, "b": 2})
        self.assertNotEqual(a["id"], other["id"])

    def test_two_concurrent_enqueues_same_key_produce_one_job(self):
        barrier = Barrier(2)
        def create():
            barrier.wait()
            return self.q.enqueue("daniel", "shared", {"id": 7})
        with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
            futures = [pool.submit(create) for _ in range(2)]
            results = [f.result(timeout=10) for f in futures]
        self.assertEqual(results[0]["id"], results[1]["id"])
        self.assertEqual(len(self.q.list_jobs("daniel")), 1)
        self.assertEqual(len(self.q.audit("daniel", results[0]["id"])), 1)

    def test_claim_is_atomic_with_competing_threads(self):
        job = self.enqueue()
        barrier = Barrier(6)
        def claim(worker):
            barrier.wait()
            return self.q.claim("daniel", worker)
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            futures = [pool.submit(claim, f"worker-{i}") for i in range(6)]
            results = [f.result(timeout=10) for f in futures]
        winners = [x for x in results if x is not None]
        self.assertEqual(len(winners), 1)
        self.assertEqual(winners[0]["id"], job["id"])
        self.assertEqual(winners[0]["fence"], 1)
        self.assertEqual(winners[0]["attempts"], 1)
        self.assertEqual([e["kind"] for e in self.q.audit("daniel", job["id"])],
                         ["enqueued", "claimed"])

    def test_owner_scope_on_every_job_operation(self):
        job = self.enqueue()
        jid = job["id"]
        claim = self.q.claim("daniel", "executor")
        f = claim["fence"]
        self.assertEqual(self.q.list_jobs("other"), [])
        self.assertIsNone(self.q.claim("other", "executor"))
        for bad_call in (
            lambda: self.q.get("other", jid),
            lambda: self.q.audit("other", jid),
            lambda: self.q.heartbeat("other", jid, "executor", f),
            lambda: self.q.fail("other", jid, "executor", f, "error"),
            lambda: self.q.submit("other", jid, "executor", f, result={}, tests_passed=True,
                                  test_evidence="x"),
            lambda: self.q.review("other", jid, "reviewer", f, approved=True, evidence="x"),
            lambda: self.q.manual_approval("other", jid, "human", f, approved=True, evidence="x"),
        ):
            with self.assertRaises(NotFound):
                bad_call()
        self.clock.advance(100)
        self.assertEqual(self.q.recover("other"), 0)
        self.assertEqual(self.q.get("daniel", jid)["status"], "running")

    def test_expired_lease_recovery_and_fencing_after_crash(self):
        job = self.enqueue()
        jid = job["id"]
        first = self.q.claim("daniel", "old-worker", lease_seconds=10)
        token = first["fence"]
        self.clock.advance(10)
        with self.assertRaises(Conflict):
            self.q.submit("daniel", jid, "old-worker", token, result={}, tests_passed=True,
                          test_evidence="late")
        with self.assertRaises(Conflict):
            self.q.heartbeat("daniel", jid, "old-worker", token)
        # Simulate process re-start by reopening the persisted queue.
        restarted = WorkflowQueue(self.path, clock=self.clock)
        self.assertEqual(restarted.recover("daniel"), 1)
        self.assertEqual(restarted.get("daniel", jid)["status"], "queued")
        self.assertIsNone(restarted.claim("daniel", "new-worker"))
        self.clock.advance(1)
        second = restarted.claim("daniel", "new-worker", lease_seconds=30)
        self.assertGreater(second["fence"], token)
        self.assertEqual(second["attempts"], 2)
        with self.assertRaises(Conflict):
            restarted.submit("daniel", jid, "old-worker", token, result={}, tests_passed=True,
                             test_evidence="stale generation")
        # Even a repeated worker label cannot use an old fence.
        with self.assertRaises(Conflict):
            restarted.fail("daniel", jid, "new-worker", token, "stale")
        valid = restarted.submit("daniel", jid, "new-worker", second["fence"],
                                 result="new", tests_passed=True, test_evidence="verified")
        self.assertEqual(valid["status"], "reviewing")
        self.assertEqual([e["kind"] for e in restarted.audit("daniel", jid)],
                         ["enqueued", "claimed", "lease_expired", "claimed", "result_submitted"])

    def test_heartbeat_extends_lease_and_wrong_worker_cannot_extend(self):
        job = self.enqueue()
        claim = self.q.claim("daniel", "executor", lease_seconds=10)
        jid, fence = job["id"], claim["fence"]
        self.clock.advance(8)
        with self.assertRaises(Conflict):
            self.q.heartbeat("daniel", jid, "other-executor", fence, lease_seconds=10)
        extended = self.q.heartbeat("daniel", jid, "executor", fence, lease_seconds=10)
        self.assertEqual(extended["lease_until"], 1018)
        self.clock.advance(8)
        self.assertEqual(self.q.recover("daniel"), 0)
        self.q.submit("daniel", jid, "executor", fence, result={}, tests_passed=True,
                      test_evidence="test passed after heartbeat")

    def test_execution_retries_backoff_and_terminal_failure(self):
        job = self.enqueue(max_attempts=2)
        first = self.q.claim("daniel", "executor")
        row = self.q.fail("daniel", job["id"], "executor", first["fence"], "network unavailable")
        self.assertEqual(row["status"], "queued")
        self.assertIsNone(self.q.claim("daniel", "executor"))
        self.clock.advance(1)
        second = self.q.claim("daniel", "executor")
        failed = self.q.fail("daniel", job["id"], "executor", second["fence"], "permanent error")
        self.assertEqual(failed["status"], "failed")
        self.assertEqual(failed["attempts"], 2)
        self.clock.advance(9999)
        self.assertIsNone(self.q.claim("daniel", "executor"))

    def test_expired_final_attempt_is_terminal(self):
        job = self.enqueue(max_attempts=1)
        self.q.claim("daniel", "executor", lease_seconds=1)
        self.clock.advance(1)
        self.assertIsNone(self.q.claim("daniel", "other"))
        self.assertEqual(self.q.get("daniel", job["id"])["status"], "failed")
        self.assertEqual(self.q.audit("daniel", job["id"])[-1]["kind"], "lease_expired")

    def test_evidence_and_distinct_review_required(self):
        job = self.enqueue()
        claim = self.q.claim("daniel", "executor")
        jid, fence = job["id"], claim["fence"]
        with self.assertRaises(ValidationError):
            self.q.submit("daniel", jid, "executor", fence, result={}, tests_passed=False,
                          test_evidence="failing tests")
        with self.assertRaises(ValidationError):
            self.q.submit("daniel", jid, "executor", fence, result={}, tests_passed=True,
                          test_evidence=" ")
        with self.assertRaises(Conflict):
            self.q.review("daniel", jid, "reviewer", fence, approved=True, evidence="not reviewed")
        self.assertEqual(len(self.q.audit("daniel", jid)), 2)
        row = self.q.submit("daniel", jid, "executor", fence, result={}, tests_passed=True,
                            test_evidence="suite passes")
        self.assertEqual(row["status"], "reviewing")
        with self.assertRaises(Conflict):
            self.q.review("daniel", jid, " EXECUTOR ", fence, approved=True, evidence="self-review")
        with self.assertRaises(ValidationError):
            self.q.review("daniel", jid, "reviewer", fence, approved=True, evidence="")
        row = self.q.review("daniel", jid, "reviewer", fence, approved=True,
                            evidence="revalidated fixture and verified artifact")
        self.assertEqual(row["status"], "completed")
        self.assertEqual(row["reviewer"], "reviewer")
        self.assertTrue(row["tests_passed"])
        self.assertEqual(len(self.q.audit("daniel", jid)), 4)
        with self.assertRaises(Conflict):
            self.q.review("daniel", jid, "reviewer2", fence, approved=True, evidence="duplicate")

    def test_rejection_requeues_then_stale_review_cannot_approve_new_attempt(self):
        row = self.run_to_review()
        jid, old_fence = row["id"], row["fence"]
        rejected = self.q.review("daniel", jid, "qa", old_fence, approved=False, evidence="bad crop")
        self.assertEqual(rejected["status"], "queued")
        self.assertIsNone(rejected["result"])
        self.clock.advance(1)
        new = self.q.claim("daniel", "executor")
        self.q.submit("daniel", jid, "executor", new["fence"], result={"crop": "fixed"},
                      tests_passed=True, test_evidence="crop test")
        with self.assertRaises(Conflict):
            self.q.review("daniel", jid, "qa", old_fence, approved=True, evidence="old test")
        final = self.q.review("daniel", jid, "qa", new["fence"], approved=True, evidence="fixed")
        self.assertEqual(final["status"], "completed")
        rejected_events = [e for e in self.q.audit("daniel", jid) if e["kind"] == "review_rejected"]
        self.assertEqual(rejected_events[0]["details"]["reason"], "bad crop")

    def test_review_final_attempt_rejection_is_terminal(self):
        job = self.enqueue(max_attempts=1)
        claim = self.q.claim("daniel", "executor")
        self.q.submit("daniel", job["id"], "executor", claim["fence"], result={},
                      tests_passed=True, test_evidence="pass")
        row = self.q.review("daniel", job["id"], "qa", claim["fence"], approved=False,
                            evidence="unacceptable output")
        self.assertEqual(row["status"], "failed")

    def test_manual_approval_distinct_and_persistent_no_external_action(self):
        row = self.run_to_review(requires_approval=True)
        jid, f = row["id"], row["fence"]
        with self.assertRaises(Conflict):
            self.q.manual_approval("daniel", jid, "daniel", f, approved=True, evidence="too early")
        reviewed = self.q.review("daniel", jid, "reviewer", f, approved=True,
                                 evidence="content and metadata passed")
        self.assertEqual(reviewed["status"], "awaiting_approval")
        reopened = WorkflowQueue(self.path, clock=self.clock)
        self.assertEqual(reopened.get("daniel", jid)["status"], "awaiting_approval")
        self.assertEqual(len(reopened.list_jobs("daniel", status="awaiting_approval")), 1)
        for actor in ("Executor", " reviewer "):
            with self.assertRaises(Conflict):
                reopened.manual_approval("daniel", jid, actor, f, approved=True, evidence="self")
        done = reopened.manual_approval("daniel", jid, "daniel", f, approved=True,
                                         evidence="human approval record (fixture)")
        self.assertEqual(done["status"], "completed")
        self.assertEqual(done["approver"], "daniel")
        self.assertFalse(reopened.audit("daniel", jid)[-1]["details"]["external_action_executed"])

    def test_manual_approval_denied_never_completes(self):
        row = self.run_to_review(requires_approval=True)
        jid, f = row["id"], row["fence"]
        self.q.review("daniel", jid, "reviewer", f, approved=True, evidence="validated")
        denied = self.q.manual_approval("daniel", jid, "owner", f, approved=False,
                                         evidence="rejected by user")
        self.assertEqual(denied["status"], "failed")
        with self.assertRaises(Conflict):
            self.q.manual_approval("daniel", jid, "owner", f, approved=True, evidence="duplicate")

    def test_audit_and_accepted_result_survive_restart(self):
        row = self.run_to_review()
        jid = row["id"]
        final = self.q.review("daniel", jid, "reviewer", row["fence"], approved=True,
                              evidence="validated")
        reopened = WorkflowQueue(self.path, clock=self.clock)
        self.assertEqual(final, reopened.get("daniel", jid))
        self.assertEqual(reopened.audit("daniel", jid)[-1]["to_status"], "completed")

    def test_invalid_input_rejected_without_creating_job(self):
        for fn in (
            lambda: self.q.enqueue("", "key", {}),
            lambda: self.q.enqueue("daniel", "", {}),
            lambda: self.q.enqueue("daniel", "key", {}, max_attempts=0),
            lambda: self.q.enqueue("daniel", "key", {}, requires_approval="yes"),
            lambda: self.q.enqueue("daniel", "key", {"x": float("nan")}),
            lambda: self.q.claim("daniel", "e", lease_seconds=-1),
        ):
            with self.assertRaises(ValidationError):
                fn()
        self.assertEqual(self.q.list_jobs("daniel"), [])


if __name__ == "__main__":
    unittest.main()
