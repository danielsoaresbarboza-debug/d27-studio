"""D27 work-queue pilot. Stdlib only; file-backed SQLite, no network/AI.

All identity strings are caller assertions, NOT authentication. Intended for a
trusted local process. The future API must obtain owner/actor from authenticated
credentials, enforce roles, and keep privileged operations off the client.
Evidence is persisted as supplied; this module cannot verify its truth. A
reviewer must validate independent evidence. "completed" is an internally
approved result, never proof that an external publication/action happened.
SQLite here is a durable local pilot, not the D27 production shared database.
"""
from __future__ import annotations

import contextlib
import json
import math
import sqlite3
import time
import uuid
from pathlib import Path
from typing import Any, Callable, Iterator


class WorkflowError(Exception):
    """Base workflow error."""


class NotFound(WorkflowError):
    """Job absent in the caller's owner scope."""


class Conflict(WorkflowError):
    """Idempotency conflict, stale lease, or invalid state transition."""


class ValidationError(WorkflowError):
    """Invalid input or insufficient evidence."""


SCHEMA = """
CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    owner TEXT NOT NULL,
    idempotency_key TEXT NOT NULL,
    payload TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN (
        'queued','running','reviewing','completed','failed','awaiting_approval')),
    requires_approval INTEGER NOT NULL CHECK(requires_approval IN (0,1)),
    max_attempts INTEGER NOT NULL CHECK(max_attempts >= 1),
    attempts INTEGER NOT NULL DEFAULT 0 CHECK(attempts >= 0),
    fence INTEGER NOT NULL DEFAULT 0 CHECK(fence >= 0),
    available_at REAL NOT NULL,
    lease_until REAL,
    executor TEXT,
    result TEXT,
    tests_passed INTEGER,
    test_evidence TEXT,
    reviewer TEXT,
    review_evidence TEXT,
    approver TEXT,
    approval_evidence TEXT,
    last_error TEXT,
    created_at REAL NOT NULL,
    updated_at REAL NOT NULL,
    UNIQUE(owner, idempotency_key)
);
CREATE INDEX IF NOT EXISTS jobs_claim_idx ON jobs(owner, status, available_at, created_at);
CREATE INDEX IF NOT EXISTS jobs_lease_idx ON jobs(owner, status, lease_until);
CREATE TABLE IF NOT EXISTS events (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL REFERENCES jobs(id),
    owner TEXT NOT NULL,
    event_at REAL NOT NULL,
    actor TEXT NOT NULL,
    kind TEXT NOT NULL,
    from_status TEXT,
    to_status TEXT NOT NULL,
    fence INTEGER NOT NULL,
    details TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS events_job_idx ON events(owner, job_id, seq);
"""


def _nonempty(value: str, field: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValidationError(f"{field} must be nonempty")
    return value.strip()


def _json(value: Any) -> str:
    try:
        return json.dumps(value, sort_keys=True, ensure_ascii=False, allow_nan=False,
                          separators=(",", ":"))
    except (ValueError, TypeError) as exc:
        raise ValidationError("payload/result must be finite JSON") from exc


class WorkflowQueue:
    """Local file-backed work queue.

    Each mutation uses BEGIN IMMEDIATE and completes state and audit write in
    one transaction. All public job operations are scoped to owner. Workers
    claim a job, receive a monotonically increasing fencing token, optionally
    heartbeat, then submit tested results or fail. Expired workers cannot
    commit even before recovery runs. Retry count is capped by max_attempts.
    Reviewing and awaiting_approval persist across process restarts; callers
    retrieve their jobs via get/list_jobs. Review decisions must include the
    current fence, preventing stale approval of a later attempt.
    """
    def __init__(self, path: str | Path, *, clock: Callable[[], float] = time.time):
        if str(path) == ":memory:":
            raise ValidationError("use a local file-backed database")
        self.path = str(path)
        self.clock = clock
        with contextlib.closing(self._connect()) as cx:
            cx.execute("PRAGMA journal_mode = WAL")
            cx.executescript(SCHEMA)

    def _connect(self) -> sqlite3.Connection:
        cx = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        cx.row_factory = sqlite3.Row
        cx.execute("PRAGMA foreign_keys = ON")
        cx.execute("PRAGMA busy_timeout = 10000")
        return cx

    @contextlib.contextmanager
    def _tx(self) -> Iterator[sqlite3.Connection]:
        with contextlib.closing(self._connect()) as cx:
            cx.execute("BEGIN IMMEDIATE")
            try:
                yield cx
                cx.execute("COMMIT")
            except BaseException:
                cx.execute("ROLLBACK")
                raise

    def _now(self) -> float:
        now = float(self.clock())
        if not math.isfinite(now):
            raise ValidationError("clock must return finite seconds")
        return now

    @staticmethod
    def _load(cx: sqlite3.Connection, owner: str, job_id: str) -> sqlite3.Row:
        row = cx.execute("SELECT * FROM jobs WHERE owner = ? AND id = ?",
                         (owner, job_id)).fetchone()
        if row is None:
            raise NotFound("job not found in owner scope")
        return row

    @staticmethod
    def _view(row: sqlite3.Row) -> dict:
        result = dict(row)
        result["payload"] = json.loads(result["payload"])
        if result["result"] is not None:
            result["result"] = json.loads(result["result"])
        result["requires_approval"] = bool(result["requires_approval"])
        if result["tests_passed"] is not None:
            result["tests_passed"] = bool(result["tests_passed"])
        return result

    @staticmethod
    def _event(cx: sqlite3.Connection, row: sqlite3.Row, at: float, actor: str,
               kind: str, to_status: str, details: dict, *,
               old: str | None = None, fence: int | None = None) -> None:
        cx.execute("""INSERT INTO events(job_id,owner,event_at,actor,kind,from_status,
                   to_status,fence,details) VALUES(?,?,?,?,?,?,?,?,?)""",
                   (row["id"], row["owner"], at, actor, kind, old, to_status,
                    row["fence"] if fence is None else fence, _json(details)))

    def enqueue(self, owner: str, key: str, payload: Any, *,
                requires_approval: bool = False, max_attempts: int = 3) -> dict:
        owner = _nonempty(owner, "owner")
        key = _nonempty(key, "key")
        if not isinstance(requires_approval, bool):
            raise ValidationError("requires_approval must be bool")
        if type(max_attempts) is not int or not 1 <= max_attempts <= 100:
            raise ValidationError("max_attempts must be an integer 1..100")
        encoded = _json(payload)
        with self._tx() as cx:
            now = self._now()
            existing = cx.execute("SELECT * FROM jobs WHERE owner = ? AND idempotency_key = ?",
                                  (owner, key)).fetchone()
            if existing is not None:
                if (existing["payload"], existing["requires_approval"], existing["max_attempts"]) != (
                        encoded, int(requires_approval), max_attempts):
                    raise Conflict("idempotency key already used with another request")
                return self._view(existing)
            job_id = uuid.uuid4().hex
            cx.execute("""INSERT INTO jobs(id,owner,idempotency_key,payload,status,
                       requires_approval,max_attempts,available_at,created_at,updated_at)
                       VALUES(?,?,?,?,'queued',?,?,?,?,?)""",
                       (job_id, owner, key, encoded, int(requires_approval), max_attempts,
                        now, now, now))
            row = self._load(cx, owner, job_id)
            self._event(cx, row, now, owner, "enqueued", "queued",
                        {"key": key, "requires_approval": requires_approval,
                         "max_attempts": max_attempts})
            return self._view(row)

    def get(self, owner: str, job_id: str) -> dict:
        with contextlib.closing(self._connect()) as cx:
            return self._view(self._load(cx, _nonempty(owner, "owner"), job_id))

    def list_jobs(self, owner: str, *, status: str | None = None) -> list[dict]:
        owner = _nonempty(owner, "owner")
        with contextlib.closing(self._connect()) as cx:
            rows = cx.execute("""SELECT * FROM jobs WHERE owner=? AND (? IS NULL OR status=?)
                              ORDER BY created_at,id""", (owner, status, status))
            return [self._view(row) for row in rows]

    def audit(self, owner: str, job_id: str) -> list[dict]:
        owner = _nonempty(owner, "owner")
        with contextlib.closing(self._connect()) as cx:
            self._load(cx, owner, job_id)
            events = cx.execute("SELECT * FROM events WHERE owner=? AND job_id=? ORDER BY seq",
                                (owner, job_id))
            return [{**dict(event), "details": json.loads(event["details"])}
                    for event in events]

    @staticmethod
    def _backoff(attempts: int) -> float:
        # Bounded exponential delay, deterministic to simplify local tests.
        return float(min(300, 2 ** min(attempts - 1, 10)))

    def _retry_or_fail(self, cx: sqlite3.Connection, row: sqlite3.Row,
                       now: float, actor: str, kind: str, reason: str,
                       extra: dict | None = None) -> str:
        state = "queued" if row["attempts"] < row["max_attempts"] else "failed"
        available = now + self._backoff(row["attempts"]) if state == "queued" else now
        cx.execute("""UPDATE jobs SET status=?,available_at=?,lease_until=NULL,
                   executor=NULL,result=NULL,tests_passed=NULL,test_evidence=NULL,
                   reviewer=NULL,review_evidence=NULL,approver=NULL,approval_evidence=NULL,
                   last_error=?,updated_at=? WHERE id=? AND owner=?""",
                   (state, available, reason, now, row["id"], row["owner"]))
        details = {"reason": reason, "attempt": row["attempts"],
                   "available_at": available, **(extra or {})}
        self._event(cx, row, now, actor, kind, state, details, old=row["status"])
        return state

    def _recover(self, cx: sqlite3.Connection, owner: str, now: float) -> int:
        expired = cx.execute("""SELECT * FROM jobs WHERE owner=? AND status='running'
                             AND lease_until <= ? ORDER BY created_at,id""", (owner, now)).fetchall()
        for row in expired:
            self._retry_or_fail(cx, row, now, "system:recovery", "lease_expired",
                                "executor lease expired", {"executor": row["executor"]})
        return len(expired)

    def recover(self, owner: str) -> int:
        """Recover only this owner's expired running jobs; due retries wait backoff."""
        owner = _nonempty(owner, "owner")
        with self._tx() as cx:
            return self._recover(cx, owner, self._now())

    @staticmethod
    def _lease_duration(lease_seconds: float) -> float:
        if isinstance(lease_seconds, bool) or not isinstance(lease_seconds, (int, float)):
            raise ValidationError("lease_seconds must be numeric")
        if not math.isfinite(lease_seconds) or not 0 < lease_seconds <= 3600:
            raise ValidationError("lease_seconds must be finite in (0,3600]")
        return float(lease_seconds)

    def claim(self, owner: str, executor: str, *, lease_seconds: float = 60) -> dict | None:
        owner = _nonempty(owner, "owner")
        executor = _nonempty(executor, "executor")
        lease_seconds = self._lease_duration(lease_seconds)
        with self._tx() as cx:
            now = self._now()
            self._recover(cx, owner, now)
            row = cx.execute("""SELECT * FROM jobs WHERE owner=? AND status='queued'
                             AND available_at <= ? AND attempts < max_attempts
                             ORDER BY available_at,created_at,id LIMIT 1""",
                             (owner, now)).fetchone()
            if row is None:
                return None
            fence = row["fence"] + 1
            cx.execute("""UPDATE jobs SET status='running',executor=?,attempts=attempts+1,
                       fence=?,lease_until=?,updated_at=? WHERE id=? AND owner=?""",
                       (executor, fence, now + lease_seconds, now, row["id"], owner))
            self._event(cx, row, now, executor, "claimed", "running",
                        {"attempt": row["attempts"] + 1, "lease_until": now + lease_seconds},
                        old="queued", fence=fence)
            return self._view(self._load(cx, owner, row["id"]))

    @staticmethod
    def _check_fence(row: sqlite3.Row, fence: int, status: str) -> None:
        if type(fence) is not int or row["fence"] != fence or row["status"] != status:
            raise Conflict("stale fence or invalid state")

    @classmethod
    def _check_running(cls, row: sqlite3.Row, executor: str, fence: int, now: float) -> None:
        cls._check_fence(row, fence, "running")
        if row["executor"] != executor or row["lease_until"] is None or row["lease_until"] <= now:
            raise Conflict("worker identity or lease is stale")

    def heartbeat(self, owner: str, job_id: str, executor: str, fence: int, *,
                  lease_seconds: float = 60) -> dict:
        owner = _nonempty(owner, "owner")
        executor = _nonempty(executor, "executor")
        lease_seconds = self._lease_duration(lease_seconds)
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, job_id)
            self._check_running(row, executor, fence, now)
            end = max(row["lease_until"], now + lease_seconds)
            cx.execute("UPDATE jobs SET lease_until=?,updated_at=? WHERE id=? AND owner=?",
                       (end, now, job_id, owner))
            self._event(cx, row, now, executor, "heartbeat", "running",
                        {"lease_until": end}, old="running")
            return self._view(self._load(cx, owner, job_id))

    def fail(self, owner: str, job_id: str, executor: str, fence: int, reason: str) -> dict:
        owner = _nonempty(owner, "owner")
        executor = _nonempty(executor, "executor")
        reason = _nonempty(reason, "reason")
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, job_id)
            self._check_running(row, executor, fence, now)
            self._retry_or_fail(cx, row, now, executor, "execution_failed", reason)
            return self._view(self._load(cx, owner, job_id))

    def submit(self, owner: str, job_id: str, executor: str, fence: int, *,
               result: Any, tests_passed: bool, test_evidence: str) -> dict:
        """Only tested results move to review. False/missing evidence cannot complete."""
        owner = _nonempty(owner, "owner")
        executor = _nonempty(executor, "executor")
        if tests_passed is not True:
            raise ValidationError("test execution must pass before review; use fail for retry")
        test_evidence = _nonempty(test_evidence, "test_evidence")
        encoded = _json(result)
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, job_id)
            self._check_running(row, executor, fence, now)
            cx.execute("""UPDATE jobs SET status='reviewing',lease_until=NULL,result=?,
                       tests_passed=1,test_evidence=?,updated_at=?
                       WHERE id=? AND owner=?""", (encoded, test_evidence, now, job_id, owner))
            self._event(cx, row, now, executor, "result_submitted", "reviewing",
                        {"test_evidence": test_evidence, "result": result}, old="running")
            return self._view(self._load(cx, owner, job_id))

    def review(self, owner: str, job_id: str, reviewer: str, fence: int, *,
               approved: bool, evidence: str) -> dict:
        """Reviewer identity must differ from the executor. Reject consumes attempt."""
        owner = _nonempty(owner, "owner")
        reviewer = _nonempty(reviewer, "reviewer")
        evidence = _nonempty(evidence, "review evidence")
        if not isinstance(approved, bool):
            raise ValidationError("approved must be bool")
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, job_id)
            self._check_fence(row, fence, "reviewing")
            if reviewer.casefold() == row["executor"].casefold():
                raise Conflict("reviewer must differ from executor")
            if row["tests_passed"] != 1 or not row["test_evidence"]:
                raise Conflict("missing passed-test evidence")
            if not approved:
                self._retry_or_fail(cx, row, now, reviewer, "review_rejected", evidence,
                                    {"reviewer": reviewer})
            else:
                state = "awaiting_approval" if row["requires_approval"] else "completed"
                cx.execute("""UPDATE jobs SET status=?,reviewer=?,review_evidence=?,
                           last_error=NULL,updated_at=? WHERE id=? AND owner=?""",
                           (state, reviewer, evidence, now, job_id, owner))
                self._event(cx, row, now, reviewer, "review_approved", state,
                            {"review_evidence": evidence}, old="reviewing")
            return self._view(self._load(cx, owner, job_id))

    def manual_approval(self, owner: str, job_id: str, approver: str, fence: int, *,
                        approved: bool, evidence: str) -> dict:
        """Record a separate manual decision; do not execute any external action.

        Future trusted API must authenticate human approver and approval scope.
        Here actor labels only enforce separation syntactically.
        """
        owner = _nonempty(owner, "owner")
        approver = _nonempty(approver, "approver")
        evidence = _nonempty(evidence, "approval evidence")
        if not isinstance(approved, bool):
            raise ValidationError("approved must be bool")
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, job_id)
            self._check_fence(row, fence, "awaiting_approval")
            if approver.casefold() in {row["executor"].casefold(), row["reviewer"].casefold()}:
                raise Conflict("manual approval must be distinct from executor and reviewer")
            if not row["requires_approval"] or row["tests_passed"] != 1 or not (
                    row["test_evidence"] and row["review_evidence"]):
                raise Conflict("missing test/review evidence or approval not required")
            state = "completed" if approved else "failed"
            cx.execute("""UPDATE jobs SET status=?,approver=?,approval_evidence=?,last_error=?,
                       updated_at=? WHERE id=? AND owner=?""",
                       (state, approver, evidence, None if approved else evidence, now, job_id, owner))
            self._event(cx, row, now, approver,
                        "manual_approval_granted" if approved else "manual_approval_denied",
                        state, {"approval_evidence": evidence, "external_action_executed": False},
                        old="awaiting_approval")
            return self._view(self._load(cx, owner, job_id))
