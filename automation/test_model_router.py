"""Tests use invented model IDs, prices, API flags and receipts. No live quotes/calls."""
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Barrier
import unittest

from d27_model_router import (ModelRouter, ModelSpec, RouteRequest,
                             Conflict, NoRoute, NotFound, ValidationError)

LOCAL = ModelSpec("local-fixture", "local-fixture", "local", "http://127.0.0.1:9999/v1",
                  ("draft", "review"), ("chat",), configured=True, local_egress_isolated=True)
# Synthetic prices only: 1.0 micro-USD/input token, 2.0 micro-USD/output token,
# fixed 7 micro-USD. The default fixture request costs 100+20+7=127 micro-USD.
FREE = ModelSpec("free-fixture", "remote-fixture", "free", "https://api.example.invalid/v1",
                 ("draft", "review"), ("chat",), True, True, True, False,
                 0, 0, 0, "https://example.invalid/pricing", 2000, True)
PAID = replace(FREE, model_id="paid-fixture", kind="paid", capabilities=("chat", "vision"),
               input_micros_per_million=1_000_000, output_micros_per_million=2_000_000,
               request_fee_micros=7, private_remote_permitted=True)
ALL = (LOCAL.model_id, FREE.model_id, PAID.model_id)


class Clock:
    def __init__(self):
        self.now = 1000.0
    def __call__(self):
        return self.now


class RouterTests(unittest.TestCase):
    def setUp(self):
        self.temp = TemporaryDirectory()
        self.path = Path(self.temp.name) / "router.sqlite"
        self.clock = Clock()
        self.router = ModelRouter(self.path, [LOCAL, FREE, PAID], clock=self.clock)

    def tearDown(self):
        self.temp.cleanup()

    def req(self, **changes):
        return replace(RouteRequest("draft", ("chat",), "public", ALL, 100, 10, 1000),
                       **changes)

    def paid_req(self, **changes):
        return self.req(allowed_models=(PAID.model_id,), allow_paid=True, **changes)

    def finish(self, reservation, *, actual=0, success=True, suffix="usage"):
        self.assertTrue(self.router.begin_dispatch(reservation["owner"], reservation["id"], "worker"))
        return self.router.settle(reservation["owner"], reservation["id"],
                                  actual_micros=actual, success=success,
                                  receipt_ref=reservation["id"] + suffix)

    def test_prefer_local_then_free_and_paid_only_with_permission(self):
        self.router.set_budget("owner-demo", 1000)
        request = self.req()
        a = self.router.reserve("owner-demo", "job", "a", request)
        self.assertEqual(a["model_id"], LOCAL.model_id)
        self.finish(a, success=False)
        b = self.router.reserve("owner-demo", "job", "b", request)
        self.assertEqual(b["model_id"], FREE.model_id)
        self.finish(b, success=False)
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "job", "c", request)
        # Explicitly separate job policy that authorizes paid fallback.
        paid = self.req(allow_paid=True)
        a = self.router.reserve("owner-demo", "new-job", "a", paid)
        self.finish(a, success=False)
        b = self.router.reserve("owner-demo", "new-job", "b", paid)
        self.finish(b, success=False)
        c = self.router.reserve("owner-demo", "new-job", "c", paid)
        self.assertEqual(c["model_id"], PAID.model_id)
        self.assertEqual(c["reserved_micros"], 127)

    def test_task_capabilities_and_allowlist(self):
        self.router.set_budget("owner-demo", 1000)
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "vision", "a", self.req(capabilities=("vision",)))
        a = self.router.reserve("owner-demo", "vision", "a",
                                self.req(capabilities=("vision",), allow_paid=True))
        self.assertEqual(a["model_id"], PAID.model_id)
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "no-code", "a", self.req(task="code"))

    def test_private_remote_requires_exact_explicit_model_permission_and_provider_policy(self):
        self.router.set_budget("owner-demo", 1000)
        request = self.req(sensitivity="private", allow_paid=True)
        a = self.router.reserve("owner-demo", "private-job", "a", request)
        self.assertEqual(a["model_id"], LOCAL.model_id)
        self.finish(a, success=False)
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "private-job", "b", request)
        free_request = self.req(sensitivity="private", allowed_models=(FREE.model_id,),
                                private_remote_models=(FREE.model_id,))
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "private-free", "a", free_request)
        approved = self.paid_req(sensitivity="private", private_remote_models=(PAID.model_id,))
        a = self.router.reserve("owner-demo", "private-approved", "a", approved)
        self.assertEqual(a["model_id"], PAID.model_id)
        restricted = replace(approved, sensitivity="restricted")
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "restricted", "a", restricted)

    def test_zero_cost_requires_verified_free_config_credentials_and_current_quote(self):
        bad_values = [
            replace(FREE, credential_ready=False),
            replace(FREE, official_api=False),
            replace(FREE, configured=False),
            replace(FREE, pricing_source=None),
            replace(FREE, quote_valid_until=1000),
            replace(FREE, input_micros_per_million=None),
            replace(FREE, request_fee_micros=1),
            replace(FREE, budget_controls_supported=False),
        ]
        for i, invalid in enumerate(bad_values):
            db = self.path.with_name(f"free-invalid-{i}.sqlite")
            router = ModelRouter(db, [invalid], clock=self.clock)
            with self.assertRaises(NoRoute):
                router.reserve("owner-demo", "job", "a", self.req(allowed_models=(FREE.model_id,)))

    def test_paid_requires_prices_credentials_and_explicit_authorization(self):
        self.router.set_budget("owner-demo", 1000)
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "job", "a", self.req(allowed_models=(PAID.model_id,)))
        for i, invalid in enumerate([
            replace(PAID, input_micros_per_million=None),
            replace(PAID, output_micros_per_million=None),
            replace(PAID, request_fee_micros=None),
            replace(PAID, credential_ready=False),
            replace(PAID, quote_valid_until=None),
            replace(PAID, pricing_source=None),
            replace(PAID, official_api=False),
            replace(PAID, budget_controls_supported=False),
        ]):
            router = ModelRouter(self.path.with_name(f"paid-invalid-{i}.sqlite"), [invalid], clock=self.clock)
            router.set_budget("owner-demo", 1000)
            with self.assertRaises(NoRoute):
                router.reserve("owner-demo", "job", "a", self.paid_req())

    def test_missing_budget_is_zero_paid_blocked_free_still_allowed(self):
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "paid", "a", self.paid_req())
        a = self.router.reserve("owner-demo", "free", "a", self.req(allowed_models=(FREE.model_id,)))
        self.assertEqual(a["reserved_micros"], 0)
        self.assertEqual(self.router.balance("owner-demo")["limit_micros"], 0)

    def test_integer_rounding_is_conservative(self):
        model = replace(PAID, input_micros_per_million=1, output_micros_per_million=1,
                        request_fee_micros=0)
        router = ModelRouter(self.path.with_name("rounding.db"), [model], clock=self.clock)
        router.set_budget("owner-demo", 1)
        a = router.reserve("owner-demo", "job", "a", self.paid_req())
        self.assertEqual(a["reserved_micros"], 1)

    def test_one_owner_ledger_reservation_cap_and_release(self):
        self.router.set_budget("owner-demo", 200)
        a = self.router.reserve("owner-demo", "one", "a", self.paid_req())
        self.assertEqual(self.router.balance("owner-demo"), {
            "limit_micros": 200, "spent_micros": 0, "reserved_micros": 127,
            "available_micros": 73, "remote_frozen": False})
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "two", "a", self.paid_req())
        self.assertEqual(self.finish(a, actual=50)["state"], "settled")
        self.assertEqual(self.router.balance("owner-demo")["available_micros"], 150)
        b = self.router.reserve("owner-demo", "two", "a", self.paid_req())
        self.router.cancel("owner-demo", b["id"], "not dispatched")
        self.assertEqual(self.router.balance("owner-demo")["available_micros"], 150)
        events = self.router.audit("owner-demo", job_id="one")
        self.assertEqual(events[-1]["detail"]["released_micros"], 77)

    def test_cap_is_cumulative_per_job_and_failed_attempt_charges_count(self):
        self.router.set_budget("owner-demo", 800)
        request = self.paid_req(max_job_micros=200, retry_same_model=True)
        a = self.router.reserve("owner-demo", "job", "a", request)
        self.finish(a, actual=90, success=False)
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "job", "b", request)
        self.assertEqual(self.router.balance("owner-demo")["spent_micros"], 90)
        # Request is immutable, cannot enlarge job cap or change policy on fallback.
        with self.assertRaises(Conflict):
            self.router.reserve("owner-demo", "job", "b", replace(request, max_job_micros=700))

    def test_reservation_is_idempotent_and_policy_conflict_is_blocked(self):
        self.router.set_budget("owner-demo", 500)
        request = self.paid_req()
        a = self.router.reserve("owner-demo", "job", "a", request)
        b = self.router.reserve("owner-demo", "job", "a", request)
        self.assertEqual(a["id"], b["id"])
        self.assertEqual(self.router.balance("owner-demo")["reserved_micros"], 127)
        with self.assertRaises(Conflict):
            self.router.reserve("owner-demo", "job", "b", request)
        with self.assertRaises(Conflict):
            self.router.reserve("owner-demo", "job", "a", replace(request, sensitivity="private"))
        self.assertTrue(self.router.begin_dispatch("owner-demo", a["id"], "worker"))
        self.assertFalse(self.router.begin_dispatch("owner-demo", a["id"], "worker"))
        done = self.router.settle("owner-demo", a["id"], actual_micros=100, success=True, receipt_ref="r1")
        again = self.router.settle("owner-demo", a["id"], actual_micros=100, success=True, receipt_ref="r1")
        self.assertEqual(done, again)
        self.assertEqual(self.router.reserve("owner-demo", "job", "a", request)["state"], "settled")
        with self.assertRaises(Conflict):
            self.router.settle("owner-demo", a["id"], actual_micros=101, success=True, receipt_ref="r1")
        with self.assertRaises(Conflict):
            self.router.reserve("owner-demo", "job", "b", request)
        self.assertEqual(self.router.balance("owner-demo")["spent_micros"], 100)

    def test_uncertain_timeout_holds_budget_and_reconciliation_allows_retry(self):
        self.router.set_budget("owner-demo", 300)
        request = self.paid_req(retry_same_model=True)
        a = self.router.reserve("owner-demo", "job", "a", request)
        self.assertTrue(self.router.begin_dispatch("owner-demo", a["id"], "worker"))
        # Simulate process death; re-open persistent database with active dispatch.
        reopened = ModelRouter(self.path, [LOCAL, FREE, PAID], clock=self.clock)
        uncertain = reopened.mark_uncertain("owner-demo", a["id"], "timeout; provider invoice unknown")
        self.assertEqual(uncertain["state"], "uncertain")
        self.assertEqual(reopened.balance("owner-demo")["reserved_micros"], 127)
        with self.assertRaises(Conflict):
            reopened.cancel("owner-demo", a["id"], "try refund")
        with self.assertRaises(Conflict):
            reopened.reserve("owner-demo", "job", "b", request)
        reopened.settle("owner-demo", a["id"], actual_micros=30, success=False, receipt_ref="r-timeout")
        b = reopened.reserve("owner-demo", "job", "b", request)
        self.assertEqual(b["model_id"], PAID.model_id)
        self.assertEqual(reopened.balance("owner-demo")["spent_micros"], 30)

    def test_undispatched_cancellation_idempotent_and_never_settles(self):
        self.router.set_budget("owner-demo", 200)
        a = self.router.reserve("owner-demo", "job", "one", self.paid_req())
        with self.assertRaises(Conflict):
            self.router.settle("owner-demo", a["id"], actual_micros=0, success=True, receipt_ref="fake")
        first = self.router.cancel("owner-demo", a["id"], "pre-dispatch cancel")
        second = self.router.cancel("owner-demo", a["id"], "pre-dispatch cancel")
        self.assertEqual(first, second)
        self.assertFalse(self.router.begin_dispatch("owner-demo", a["id"], "worker"))
        self.assertEqual(self.router.balance("owner-demo")["reserved_micros"], 0)

    def test_concurrent_jobs_cannot_reserve_more_than_account_budget(self):
        self.router.set_budget("owner-demo", 254)  # exactly 2 fixture calls
        request = self.paid_req()
        barrier = Barrier(8)
        def reserve(index):
            barrier.wait()
            try:
                return self.router.reserve("owner-demo", f"job-{index}", "a", request)
            except NoRoute:
                return None
        with ThreadPoolExecutor(max_workers=8) as pool:
            futures = [pool.submit(reserve, i) for i in range(8)]
            results = [f.result(timeout=10) for f in futures]
        self.assertEqual(len([r for r in results if r]), 2)
        self.assertEqual(self.router.balance("owner-demo")["reserved_micros"], 254)

    def test_concurrent_duplicate_reservation_and_dispatch_are_exclusive(self):
        self.router.set_budget("owner-demo", 127)
        request = self.paid_req()
        b = Barrier(5)
        def reserve():
            b.wait()
            return self.router.reserve("owner-demo", "same", "a", request)
        with ThreadPoolExecutor(max_workers=5) as p:
            rows = [p.submit(reserve) for _ in range(5)]
            ids = {f.result(timeout=10)["id"] for f in rows}
        self.assertEqual(len(ids), 1)
        attempt = next(iter(ids))
        self.assertEqual(self.router.balance("owner-demo")["reserved_micros"], 127)
        b = Barrier(5)
        def dispatch(i):
            b.wait()
            return self.router.begin_dispatch("owner-demo", attempt, f"worker-{i}")
        with ThreadPoolExecutor(max_workers=5) as p:
            rows = [p.submit(dispatch, i) for i in range(5)]
            self.assertEqual(sum(f.result(timeout=10) for f in rows), 1)

    def test_owner_isolation_including_receipts_and_budgets(self):
        self.router.set_budget("owner-demo", 127)
        self.router.set_budget("outro", 127)
        a = self.router.reserve("owner-demo", "job", "a", self.paid_req())
        b = self.router.reserve("outro", "job", "a", self.paid_req())
        self.assertNotEqual(a["id"], b["id"])
        for action in (
            lambda: self.router.get_reservation("outro", a["id"]),
            lambda: self.router.begin_dispatch("outro", a["id"], "worker"),
            lambda: self.router.cancel("outro", a["id"], "bad-scope"),
            lambda: self.router.mark_uncertain("outro", a["id"], "bad-scope"),
            lambda: self.router.settle("outro", a["id"], actual_micros=10, success=False, receipt_ref="bad-scope"),
        ):
            with self.assertRaises(NotFound):
                action()
        self.finish(a, actual=100)
        self.assertEqual(self.router.balance("outro")["spent_micros"], 0)
        self.assertFalse(any(e["attempt_id"] == a["id"] for e in self.router.audit("outro")))

    def test_actual_overrun_recorded_and_remote_frozen(self):
        self.router.set_budget("owner-demo", 300)
        a = self.router.reserve("owner-demo", "job", "a", self.paid_req())
        b = self.router.reserve("owner-demo", "pending", "a", self.paid_req())
        self.finish(a, actual=200)
        balance = self.router.balance("owner-demo")
        self.assertTrue(balance["remote_frozen"])
        self.assertEqual(balance["spent_micros"], 200)
        self.assertEqual(balance["available_micros"], -27)
        with self.assertRaises(NoRoute):
            self.router.begin_dispatch("owner-demo", b["id"], "worker")
        self.router.cancel("owner-demo", b["id"], "remote frozen")
        with self.assertRaises(Conflict):
            self.router.set_budget("owner-demo", 199)
        self.router.set_budget("owner-demo", 900)
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "free", "a", self.req(allowed_models=(FREE.model_id,)))
        self.assertTrue(self.router.balance("owner-demo")["remote_frozen"])
        row = self.router.reserve("owner-demo", "local", "a", self.req(allowed_models=(LOCAL.model_id,)))
        self.assertEqual(row["reserved_micros"], 0)
        event = self.router.audit("owner-demo", job_id="job")[-1]
        self.assertEqual(event["detail"]["overrun_micros"], 73)

    def test_dispatch_revalidates_price_expiry_and_credential_revocation(self):
        self.router.set_budget("owner-demo", 300)
        a = self.router.reserve("owner-demo", "job", "a", self.paid_req())
        revoked = ModelRouter(self.path, [replace(PAID, credential_ready=False)], clock=self.clock)
        with self.assertRaises(NoRoute):
            revoked.begin_dispatch("owner-demo", a["id"], "worker")
        self.clock.now = 2000
        with self.assertRaises(NoRoute):
            self.router.begin_dispatch("owner-demo", a["id"], "worker")
        self.assertEqual(self.router.get_reservation("owner-demo", a["id"])["state"], "reserved")
        self.router.cancel("owner-demo", a["id"], "quote expired")
        with self.assertRaises(NoRoute):
            self.router.reserve("owner-demo", "job", "b", self.paid_req())

    def test_retry_count_limit_even_if_no_spend(self):
        request = self.req(max_attempts=1, retry_same_model=True)
        a = self.router.reserve("owner-demo", "job", "a", request)
        self.finish(a, success=False)
        with self.assertRaises(Conflict):
            self.router.reserve("owner-demo", "job", "b", request)

    def test_receipt_cannot_double_settle_another_job(self):
        self.router.set_budget("owner-demo", 300)
        a = self.router.reserve("owner-demo", "one", "a", self.paid_req())
        b = self.router.reserve("owner-demo", "two", "a", self.paid_req())
        self.assertTrue(self.router.begin_dispatch("owner-demo", a["id"], "worker"))
        self.assertTrue(self.router.begin_dispatch("owner-demo", b["id"], "worker"))
        self.router.settle("owner-demo", a["id"], actual_micros=100, success=True, receipt_ref="unique-receipt")
        with self.assertRaises(Conflict):
            self.router.settle("owner-demo", b["id"], actual_micros=100, success=True, receipt_ref="unique-receipt")
        self.assertEqual(self.router.balance("owner-demo")["reserved_micros"], 127)

    def test_known_cloud_aliases_and_private_local_egress_attestation(self):
        for alias in ("gpt-oss:120b-cloud", "gemma4:cloud", "ollama/cloud", "model_cloud", "model-CLOUD"):
            with self.assertRaises(ValidationError):
                replace(LOCAL, model_id=alias, provider="ollama")
        unverified = replace(LOCAL, local_egress_isolated=False)
        router = ModelRouter(self.path.with_name("egress.db"), [unverified], clock=self.clock)
        for sensitivity in ("private", "restricted"):
            with self.assertRaises(NoRoute):
                router.reserve("owner-demo", sensitivity, "a", self.req(
                    allowed_models=(LOCAL.model_id,), sensitivity=sensitivity))
        public = router.reserve("owner-demo", "public", "a", self.req(allowed_models=(LOCAL.model_id,)))
        self.assertEqual(public["reserved_micros"], 0)
        verified = ModelRouter(self.path.with_name("verified-egress.db"), [LOCAL], clock=self.clock)
        row = verified.reserve("owner-demo", "restricted", "a", self.req(
            allowed_models=(LOCAL.model_id,), sensitivity="restricted"))
        self.assertTrue(verified.begin_dispatch("owner-demo", row["id"], "worker"))
        # Revoking attestation after reservation blocks the same private dispatch.
        pending = verified.reserve("owner-demo", "private", "a", self.req(
            allowed_models=(LOCAL.model_id,), sensitivity="private"))
        changed = ModelRouter(self.path.with_name("verified-egress.db"), [unverified], clock=self.clock)
        with self.assertRaises(NoRoute):
            changed.begin_dispatch("owner-demo", pending["id"], "worker")

    def test_invalid_configuration_rejected(self):
        for bad in (
            lambda: replace(LOCAL, endpoint="https://remote.example.invalid/v1"),
            lambda: replace(LOCAL, model_id="anything:cloud"),
            lambda: replace(FREE, endpoint="https://api-key@remote.example.invalid/v1"),
            lambda: replace(PAID, input_micros_per_million=1.5),
            lambda: replace(PAID, request_fee_micros=True),
            lambda: self.router.set_budget("owner-demo", 100.0),
            lambda: self.router.set_budget("owner-demo", -1),
            lambda: self.req(allowed_models=()),
        ):
            with self.assertRaises(ValidationError):
                bad()


if __name__ == "__main__":
    unittest.main()
