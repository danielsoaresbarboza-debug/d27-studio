"""Offline D27 model-routing and budget-reservation pilot (stdlib SQLite).

No network, model invocation, prices, real API credentials or document content.
Catalog, owner identity, capability labels, pricing validity and receipts are
trusted operator attestations here, NOT authenticated/verifiable in this pilot.
Prices are integer micro-USD per million tokens plus fixed micro-USD per request;
one million micro-USD = USD 1. Local means configured loopback API and no provider
call charge, not zero electricity/hardware cost. Production must verify the
catalog against official providers, isolate local runtime, authenticate owners,
enforce token ceilings, verify local egress isolation before setting its attestation,
disable provider-side implicit fallback, and use
provider usage receipts/idempotency. The ledger prevents concurrent reservation
overspend; an unexpected real invoice can exceed a reservation, in which case
it records the full charge and freezes new remote dispatches rather than hiding it.
"""
from __future__ import annotations

import contextlib
import json
import math
import sqlite3
import time
import uuid
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Callable, Iterator
from urllib.parse import urlsplit


MICROS_PER_USD = 1_000_000
TOKEN_PRICE_DENOMINATOR = 1_000_000
MAX_MONEY = 1_000_000_000_000  # representational guardrail; not a recommendation
MAX_TOKENS = 10_000_000
ACTIVE = ("reserved", "dispatched", "uncertain")


class RouterError(Exception):
    """Base router error."""


class ValidationError(RouterError):
    pass


class Conflict(RouterError):
    pass


class NotFound(RouterError):
    pass


class NoRoute(RouterError):
    """No authorized, eligible, affordable route; fail closed."""


def _label(value, name):
    if not isinstance(value, str) or not value.strip() or len(value) > 256:
        raise ValidationError(f"invalid {name}")
    return value.strip()


def _integer(value, name, maximum=MAX_MONEY):
    if type(value) is not int or not 0 <= value <= maximum:
        raise ValidationError(f"{name} must be integer 0..{maximum}")
    return value


def _truth(value, name):
    if type(value) is not bool:
        raise ValidationError(f"{name} must be bool")
    return value


def _labels(value, name):
    if isinstance(value, str) or not isinstance(value, (tuple, list, set, frozenset)):
        raise ValidationError(f"invalid {name} collection")
    return tuple(sorted(set(_label(item, name) for item in value)))


def _json(value):
    return json.dumps(value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False)


def _safe_url(url, *, local=False):
    if not isinstance(url, str):
        return False
    try:
        p = urlsplit(url)
        _ = p.port
        if not p.hostname or p.username is not None or p.password is not None or p.fragment or p.query:
            return False
        local_hosts = {"localhost", "127.0.0.1", "::1"}
        if local:
            return p.scheme in ("http", "https") and p.hostname in local_hosts
        return p.scheme == "https" and p.hostname not in local_hosts
    except ValueError:
        return False


@dataclass(frozen=True)
class ModelSpec:
    model_id: str
    provider: str
    kind: str                         # local | free | paid
    endpoint: str                    # operator's configured API URL, not a request URL
    tasks: tuple[str, ...]
    capabilities: tuple[str, ...]
    configured: bool = False
    official_api: bool = False         # operator attestation for remote API
    credential_ready: bool = False     # presence flag only; never store the key
    private_remote_permitted: bool = False
    input_micros_per_million: int | None = None
    output_micros_per_million: int | None = None
    request_fee_micros: int | None = None
    pricing_source: str | None = None
    quote_valid_until: float | None = None
    budget_controls_supported: bool = False  # trusted adapter enforces token/price ceilings
    local_egress_isolated: bool = False      # operator attests local runtime cannot call out

    def __post_init__(self):
        for name in ("model_id", "provider"):
            object.__setattr__(self, name, _label(getattr(self, name), name))
        if self.kind not in {"local", "free", "paid"}:
            raise ValidationError("invalid model kind")
        if not _safe_url(self.endpoint, local=self.kind == "local"):
            raise ValidationError("endpoint must be trusted loopback (local) or HTTPS (remote)")
        # Explicit Ollama cloud model ID must never be mistaken for local.
        alias = self.model_id.casefold().rsplit("/", 1)[-1]
        if self.kind == "local" and (alias == "cloud" or alias.endswith((":cloud", "-cloud", "_cloud"))):
            raise ValidationError("known cloud model alias cannot be classified as local")
        # This conservative name check is not a complete cloud-model detector.
        # An arbitrary local API may proxy elsewhere: private/restricted routing
        # requires an explicit local egress-isolation attestation below.
        for name in ("tasks", "capabilities"):
            object.__setattr__(self, name, _labels(getattr(self, name), name))
        for name in ("configured", "official_api", "credential_ready",
                     "private_remote_permitted", "budget_controls_supported", "local_egress_isolated"):
            _truth(getattr(self, name), name)
        for name in ("input_micros_per_million", "output_micros_per_million", "request_fee_micros"):
            value = getattr(self, name)
            if value is not None:
                _integer(value, name)
        if self.quote_valid_until is not None:
            if (type(self.quote_valid_until) not in (int, float)
                    or not math.isfinite(self.quote_valid_until)):
                raise ValidationError("invalid quote expiry")
        if self.pricing_source is not None and not _safe_url(self.pricing_source):
            raise ValidationError("pricing_source must be HTTPS reference without query/credentials")

    def estimate(self, req: RouteRequest, now: float, frozen: bool = False) -> int | None:
        """Return a conservative upper bound; None means model is ineligible."""
        if (not self.configured or self.model_id not in req.allowed_models
                or req.task not in self.tasks
                or not set(req.capabilities).issubset(self.capabilities)):
            return None
        if self.kind == "local":
            if req.sensitivity in ("private", "restricted") and not self.local_egress_isolated:
                return None
            return 0
        if frozen or not self.official_api or not self.credential_ready:
            return None
        if req.sensitivity == "restricted":
            return None
        if req.sensitivity == "private" and not (
            self.private_remote_permitted and self.model_id in req.private_remote_models
        ):
            return None
        prices = (self.input_micros_per_million, self.output_micros_per_million, self.request_fee_micros)
        if (any(x is None for x in prices) or not self.pricing_source
                or self.quote_valid_until is None or self.quote_valid_until <= now
                or not self.budget_controls_supported):
            return None
        if self.kind == "free":
            # A free label alone is not sufficient.
            return 0 if prices == (0, 0, 0) else None
        if not req.allow_paid or prices == (0, 0, 0):
            return None
        token_cost = (req.max_input_tokens * prices[0] + req.max_output_tokens * prices[1])
        estimate = (token_cost + TOKEN_PRICE_DENOMINATOR - 1) // TOKEN_PRICE_DENOMINATOR + prices[2]
        # A paid request with zero priced token consumption is not treated as free.
        if not (0 < estimate <= MAX_MONEY):
            return None
        return estimate


@dataclass(frozen=True)
class RouteRequest:
    task: str
    capabilities: tuple[str, ...]
    sensitivity: str                  # public | private | restricted
    allowed_models: tuple[str, ...]    # explicit permission; no implicit provider list
    max_input_tokens: int
    max_output_tokens: int
    max_job_micros: int
    allow_paid: bool = False
    private_remote_models: tuple[str, ...] = ()
    max_attempts: int = 3
    retry_same_model: bool = False

    def __post_init__(self):
        object.__setattr__(self, "task", _label(self.task, "task"))
        for name in ("capabilities", "allowed_models", "private_remote_models"):
            object.__setattr__(self, name, _labels(getattr(self, name), name))
        if self.sensitivity not in {"public", "private", "restricted"}:
            raise ValidationError("invalid data classification")
        if not self.allowed_models:
            raise ValidationError("explicit model allow-list is required")
        if not set(self.private_remote_models).issubset(self.allowed_models):
            raise ValidationError("private remote allow-list outside model permissions")
        _integer(self.max_input_tokens, "max_input_tokens", MAX_TOKENS)
        _integer(self.max_output_tokens, "max_output_tokens", MAX_TOKENS)
        if not self.max_output_tokens:
            raise ValidationError("max_output_tokens must be positive")
        _integer(self.max_job_micros, "max_job_micros")
        _integer(self.max_attempts, "max_attempts", 100)
        if not self.max_attempts:
            raise ValidationError("max_attempts must be positive")
        _truth(self.allow_paid, "allow_paid")
        _truth(self.retry_same_model, "retry_same_model")


SCHEMA = """
CREATE TABLE IF NOT EXISTS model_budgets(
 owner TEXT PRIMARY KEY, limit_micros INTEGER NOT NULL CHECK(limit_micros>=0),
 frozen INTEGER NOT NULL DEFAULT 0 CHECK(frozen IN (0,1))
);
CREATE TABLE IF NOT EXISTS model_jobs(
 owner TEXT NOT NULL, job_id TEXT NOT NULL, request_json TEXT NOT NULL,
 PRIMARY KEY(owner,job_id), FOREIGN KEY(owner) REFERENCES model_budgets(owner)
);
CREATE TABLE IF NOT EXISTS model_attempts(
 id TEXT PRIMARY KEY, owner TEXT NOT NULL, job_id TEXT NOT NULL, attempt_key TEXT NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('reserved','dispatched','uncertain','settled','cancelled')),
 model_id TEXT NOT NULL, model_kind TEXT NOT NULL, model_json TEXT NOT NULL,
 reserved_micros INTEGER NOT NULL CHECK(reserved_micros>=0),
 actual_micros INTEGER CHECK(actual_micros>=0),
 success INTEGER CHECK(success IN (0,1)), reason TEXT, receipt_ref TEXT,
 dispatch_actor TEXT, created_at REAL NOT NULL, updated_at REAL NOT NULL,
 UNIQUE(owner,job_id,attempt_key),
 FOREIGN KEY(owner,job_id) REFERENCES model_jobs(owner,job_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS model_one_active_attempt
 ON model_attempts(owner,job_id) WHERE state IN ('reserved','dispatched','uncertain');
CREATE INDEX IF NOT EXISTS model_attempt_owner ON model_attempts(owner,state,job_id);
CREATE TABLE IF NOT EXISTS model_audit(
 seq INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, job_id TEXT,
 attempt_id TEXT, at REAL NOT NULL, event TEXT NOT NULL, detail_json TEXT NOT NULL
);
"""


class ModelRouter:
    """Metadata-only controller. Does not execute a model or transfer inputs."""
    def __init__(self, path: str | Path, catalog: list[ModelSpec] | tuple[ModelSpec, ...],
                 *, clock: Callable[[], float] = time.time):
        if str(path) == ":memory:":
            raise ValidationError("file-backed SQLite required")
        self.path, self.clock = str(path), clock
        self.catalog = {}
        for model in catalog:
            if not isinstance(model, ModelSpec) or model.model_id in self.catalog:
                raise ValidationError("catalog requires unique validated ModelSpec entries")
            self.catalog[model.model_id] = model
        with contextlib.closing(self._connect()) as cx:
            cx.execute("PRAGMA journal_mode=WAL")
            cx.executescript(SCHEMA)

    def _connect(self):
        cx = sqlite3.connect(self.path, isolation_level=None, timeout=10)
        cx.row_factory = sqlite3.Row
        cx.execute("PRAGMA foreign_keys=ON")
        cx.execute("PRAGMA busy_timeout=10000")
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

    def _now(self):
        now = float(self.clock())
        if not math.isfinite(now):
            raise ValidationError("invalid clock")
        return now

    @staticmethod
    def _event(cx, owner, job, attempt, now, event, detail):
        cx.execute("INSERT INTO model_audit(owner,job_id,attempt_id,at,event,detail_json) VALUES(?,?,?,?,?,?)",
                   (owner, job, attempt, now, event, _json(detail)))

    @staticmethod
    def _usage(cx, owner, job_id=None):
        # Python integer aggregation avoids SQLite SUM overflow on abnormal invoices.
        rows = cx.execute("""SELECT state,reserved_micros,actual_micros FROM model_attempts
                             WHERE owner=? AND (? IS NULL OR job_id=?)""", (owner, job_id, job_id))
        spent = held = 0
        for row in rows:
            if row["state"] == "settled":
                spent += row["actual_micros"]
            elif row["state"] in ACTIVE:
                held += row["reserved_micros"]
        return spent, held

    @staticmethod
    def _load(cx, owner, attempt):
        row = cx.execute("SELECT * FROM model_attempts WHERE owner=? AND id=?", (owner, attempt)).fetchone()
        if row is None:
            raise NotFound("reservation not found in owner scope")
        return row

    @staticmethod
    def _view(row):
        result = dict(row)
        result["model"] = json.loads(result.pop("model_json"))
        if result["success"] is not None:
            result["success"] = bool(result["success"])
        return result

    def set_budget(self, owner: str, limit_micros: int):
        """Trusted administrator operation; a freeze is NOT cleared by raising a budget."""
        owner = _label(owner, "owner")
        _integer(limit_micros, "limit_micros")
        with self._tx() as cx:
            now = self._now()
            spent, held = self._usage(cx, owner)
            if limit_micros < spent + held:
                raise Conflict("new limit below already spent or reserved funds")
            previous = cx.execute("SELECT limit_micros FROM model_budgets WHERE owner=?", (owner,)).fetchone()
            cx.execute("""INSERT INTO model_budgets(owner,limit_micros) VALUES(?,?)
                          ON CONFLICT(owner) DO UPDATE SET limit_micros=excluded.limit_micros""",
                       (owner, limit_micros))
            self._event(cx, owner, None, None, now, "budget_set",
                        {"previous": previous[0] if previous else 0, "limit_micros": limit_micros})

    def balance(self, owner: str):
        owner = _label(owner, "owner")
        # Explicit read transaction gives a consistent snapshot.
        with contextlib.closing(self._connect()) as cx:
            cx.execute("BEGIN")
            row = cx.execute("SELECT * FROM model_budgets WHERE owner=?", (owner,)).fetchone()
            spent, held = self._usage(cx, owner)
            limit = row["limit_micros"] if row else 0
            return {"limit_micros": limit, "spent_micros": spent, "reserved_micros": held,
                    "available_micros": limit-spent-held, "remote_frozen": bool(row["frozen"]) if row else False}

    def reserve(self, owner: str, job_id: str, attempt_key: str, request: RouteRequest):
        """Atomically choose a model and reserve max estimated charge for one attempt.

        Identical attempt keys return the existing reservation, not new funds.
        A new attempt is allowed only after the earlier attempt is reconciled.
        """
        owner, job_id, attempt_key = (_label(owner, "owner"), _label(job_id, "job_id"),
                                      _label(attempt_key, "attempt_key"))
        if not isinstance(request, RouteRequest):
            raise ValidationError("validated RouteRequest required")
        encoded = _json(asdict(request))
        with self._tx() as cx:
            now = self._now()
            cx.execute("INSERT OR IGNORE INTO model_budgets(owner,limit_micros) VALUES(?,0)", (owner,))
            budget = cx.execute("SELECT * FROM model_budgets WHERE owner=?", (owner,)).fetchone()
            prior = cx.execute("SELECT request_json FROM model_jobs WHERE owner=? AND job_id=?",
                               (owner, job_id)).fetchone()
            if prior and prior[0] != encoded:
                raise Conflict("job policy is immutable; cannot alter cost/permissions on retry")
            if not prior:
                cx.execute("INSERT INTO model_jobs(owner,job_id,request_json) VALUES(?,?,?)", (owner, job_id, encoded))
            old = cx.execute("SELECT * FROM model_attempts WHERE owner=? AND job_id=? AND attempt_key=?",
                             (owner, job_id, attempt_key)).fetchone()
            if old is not None:
                return self._view(old)
            previous = cx.execute("SELECT * FROM model_attempts WHERE owner=? AND job_id=?",
                                  (owner, job_id)).fetchall()
            if any(a["state"] in ACTIVE for a in previous):
                raise Conflict("another attempt active or charge uncertain; reconcile before retry")
            if any(a["state"] == "settled" and a["success"] == 1 for a in previous):
                raise Conflict("job already succeeded")
            if len(previous) >= request.max_attempts:
                raise Conflict("attempt limit reached")
            spent, held = self._usage(cx, owner)
            job_spent, job_held = self._usage(cx, owner, job_id)
            room = min(budget["limit_micros"] - spent - held, request.max_job_micros - job_spent-job_held)
            failed_models = {a["model_id"] for a in previous if a["state"] == "settled" and a["success"] == 0}
            order = {"local": 0, "free": 1, "paid": 2}
            eligible = []
            for model in self.catalog.values():
                cost = model.estimate(request, now, bool(budget["frozen"]))
                # If external billing exceeded a cap, local zero-charge work may continue.
                if cost is None or (cost > room and not (model.kind == "local" and cost == 0)):
                    continue
                if model.model_id in failed_models and not request.retry_same_model:
                    continue
                eligible.append((model.model_id in failed_models, order[model.kind], cost, model.model_id, model))
            if not eligible:
                raise NoRoute("no authorized and affordable configured model for this task")
            _, _, cost, _, model = min(eligible, key=lambda x: x[:4])
            attempt = uuid.uuid4().hex
            cx.execute("""INSERT INTO model_attempts(id,owner,job_id,attempt_key,state,model_id,model_kind,
                         model_json,reserved_micros,created_at,updated_at)
                         VALUES(?,?,?,?,'reserved',?,?,?,?,?,?)""",
                       (attempt, owner, job_id, attempt_key, model.model_id, model.kind,
                        _json(asdict(model)), cost, now, now))
            self._event(cx, owner, job_id, attempt, now, "reserved",
                        {"model_id": model.model_id, "kind": model.kind, "reserved_micros": cost,
                         "task": request.task, "sensitivity": request.sensitivity})
            return self._view(self._load(cx, owner, attempt))

    def begin_dispatch(self, owner: str, attempt: str, actor: str) -> bool:
        """Exclusive dispatch claim. False means already claimed/final; do not call a model.

        Rechecks catalog, quote, permissions and freeze. Production uses this
        only immediately before the official API call, with hidden fallbacks off.
        """
        owner, actor = _label(owner, "owner"), _label(actor, "actor")
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, attempt)
            if row["state"] != "reserved":
                return False
            req = RouteRequest(**json.loads(cx.execute(
                "SELECT request_json FROM model_jobs WHERE owner=? AND job_id=?",
                (owner, row["job_id"])).fetchone()[0]))
            budget = cx.execute("SELECT * FROM model_budgets WHERE owner=?", (owner,)).fetchone()
            model = self.catalog.get(row["model_id"])
            if (model is None or _json(asdict(model)) != row["model_json"]
                    or model.estimate(req, now, bool(budget["frozen"])) != row["reserved_micros"]):
                raise NoRoute("reservation configuration/quote/access changed; cancel before reroute")
            spent, held = self._usage(cx, owner)
            job_spent, job_held = self._usage(cx, owner, row["job_id"])
            if model.kind != "local" and (spent+held > budget["limit_micros"]
                                         or job_spent+job_held > req.max_job_micros):
                raise NoRoute("budget became overcommitted; cancel before reroute")
            cx.execute("UPDATE model_attempts SET state='dispatched',dispatch_actor=?,updated_at=? WHERE owner=? AND id=?",
                       (actor, now, owner, attempt))
            self._event(cx, owner, row["job_id"], attempt, now, "dispatch_claimed",
                        {"actor": actor})
            return True

    def cancel(self, owner: str, attempt: str, reason: str):
        """Release reservation only before dispatch, when there cannot be a provider charge."""
        owner, reason = _label(owner, "owner"), _label(reason, "reason")
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, attempt)
            if row["state"] == "cancelled" and row["reason"] == reason:
                return self._view(row)
            if row["state"] != "reserved":
                raise Conflict("only undispatched reservation can be cancelled")
            cx.execute("UPDATE model_attempts SET state='cancelled',actual_micros=0,reason=?,updated_at=? WHERE owner=? AND id=?",
                       (reason, now, owner, attempt))
            self._event(cx, owner, row["job_id"], attempt, now, "reservation_released",
                        {"reason": reason, "released_micros": row["reserved_micros"]})
            return self._view(self._load(cx, owner, attempt))

    def mark_uncertain(self, owner: str, attempt: str, reason: str):
        """Timeout/crash with unknown charge: hold funds and block retry/fallback."""
        owner, reason = _label(owner, "owner"), _label(reason, "reason")
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, attempt)
            if row["state"] == "uncertain" and row["reason"] == reason:
                return self._view(row)
            if row["state"] != "dispatched":
                raise Conflict("only dispatched attempt can become uncertain")
            cx.execute("UPDATE model_attempts SET state='uncertain',reason=?,updated_at=? WHERE owner=? AND id=?",
                       (reason, now, owner, attempt))
            self._event(cx, owner, row["job_id"], attempt, now, "charge_uncertain",
                        {"reason": reason, "held_micros": row["reserved_micros"]})
            return self._view(self._load(cx, owner, attempt))

    def settle(self, owner: str, attempt: str, *, actual_micros: int, success: bool, receipt_ref: str):
        """Reconcile verified usage; idempotent only for same receipt and outcome.

        Reference must identify the usage receipt/confirmation; no raw model
        material. A failed charged attempt counts toward job/owner spend.
        """
        owner, receipt_ref = _label(owner, "owner"), _label(receipt_ref, "receipt_ref")
        _integer(actual_micros, "actual_micros")
        _truth(success, "success")
        with self._tx() as cx:
            now = self._now()
            row = self._load(cx, owner, attempt)
            if row["state"] == "settled":
                if (row["actual_micros"], row["success"], row["receipt_ref"]) == (
                        actual_micros, int(success), receipt_ref):
                    return self._view(row)
                raise Conflict("settled receipt/outcome mismatch")
            if row["state"] not in ("dispatched", "uncertain"):
                raise Conflict("only dispatched/uncertain attempt can settle")
            # Prevent duplicate billing receipt within an owner, even between jobs.
            duplicate = cx.execute("""SELECT id FROM model_attempts WHERE owner=? AND receipt_ref=?
                                     AND state='settled' AND id<>?""", (owner, receipt_ref, attempt)).fetchone()
            if duplicate:
                raise Conflict("receipt already used by another reservation")
            overrun = max(0, actual_micros - row["reserved_micros"])
            refund = max(0, row["reserved_micros"] - actual_micros)
            cx.execute("""UPDATE model_attempts SET state='settled',actual_micros=?,success=?,
                         receipt_ref=?,updated_at=? WHERE owner=? AND id=?""",
                       (actual_micros, int(success), receipt_ref, now, owner, attempt))
            if overrun:
                cx.execute("UPDATE model_budgets SET frozen=1 WHERE owner=?", (owner,))
            self._event(cx, owner, row["job_id"], attempt, now, "settled",
                        {"actual_micros": actual_micros, "reserved_micros": row["reserved_micros"],
                         "released_micros": refund, "overrun_micros": overrun, "success": success,
                         "receipt_ref": receipt_ref, "remote_frozen_for_overrun": bool(overrun)})
            return self._view(self._load(cx, owner, attempt))

    def get_reservation(self, owner: str, attempt: str):
        with contextlib.closing(self._connect()) as cx:
            return self._view(self._load(cx, _label(owner, "owner"), attempt))

    def audit(self, owner: str, *, job_id: str | None = None):
        owner = _label(owner, "owner")
        with contextlib.closing(self._connect()) as cx:
            rows = cx.execute("""SELECT * FROM model_audit WHERE owner=? AND (? IS NULL OR job_id=?)
                               ORDER BY seq""", (owner, job_id, job_id))
            return [{**{k:v for k,v in dict(row).items() if k != "detail_json"},
                     "detail": json.loads(row["detail_json"])} for row in rows]
