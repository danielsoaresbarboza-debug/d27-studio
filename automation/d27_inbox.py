"""D27 local inbox/outbox prototype. No networking, delivery, or external sync.

Apps may explicitly import an envelope. Imported source/author/contents are
caller assertions, not authenticated external provenance. Treat all payloads as
untrusted data, not as commands. A decision_proposal is always pending; this
module has no approval or sending operation. Outbox attempts record LOCAL draft
preparation only, never delivery. A trusted API must derive owner/actor from
identity and enforce action permissions before production use.

Envelope revisions/read-status events/outbox attempts are insert-only here.
This is local durable storage, not a tamper-evident log against DB-file access.
Protect the SQLite file with the OS; no automatic retention/credential storage.
"""
from __future__ import annotations

from contextlib import closing, contextmanager
import hashlib
import json
import math
from pathlib import Path
import re
import sqlite3
import time
from typing import Any, Callable, Iterator
import uuid


class InboxError(Exception):
    pass


class Invalid(InboxError, ValueError):
    pass


class Conflict(InboxError):
    pass


class NotFound(InboxError):
    pass


MAX_PAYLOAD_BYTES = 65_536
MAX_NODES = 2_000
MAX_DEPTH = 16
MAX_ID = 200
KINDS = frozenset({"message", "manifest", "decision_proposal", "status_report"})
OUTBOX_KINDS = frozenset({"draft_message", "export_manifest"})
SCHEMA = """
CREATE TABLE IF NOT EXISTS inbox_messages (
  owner TEXT NOT NULL,
  message_id TEXT NOT NULL,
  source TEXT NOT NULL,
  channel TEXT NOT NULL,
  external_id TEXT NOT NULL,
  PRIMARY KEY(owner,message_id),
  UNIQUE(owner,source,channel,external_id)
);
CREATE TABLE IF NOT EXISTS inbox_versions (
  owner TEXT NOT NULL,
  message_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK(revision>0),
  kind TEXT NOT NULL CHECK(kind IN ('message','manifest','decision_proposal','status_report')),
  envelope TEXT NOT NULL,
  digest TEXT NOT NULL,
  content_id TEXT,
  job_id TEXT,
  imported_at REAL NOT NULL,
  PRIMARY KEY(owner,message_id,revision),
  FOREIGN KEY(owner,message_id) REFERENCES inbox_messages(owner,message_id)
);
CREATE INDEX IF NOT EXISTS inbox_latest_idx ON inbox_versions(owner,message_id,revision DESC);
CREATE INDEX IF NOT EXISTS inbox_correlation_idx ON inbox_versions(owner,content_id,job_id);
CREATE TABLE IF NOT EXISTS inbox_read_events (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  owner TEXT NOT NULL,
  message_id TEXT NOT NULL,
  revision INTEGER NOT NULL,
  is_read INTEGER NOT NULL CHECK(is_read IN (0,1)),
  actor TEXT NOT NULL,
  recorded_at REAL NOT NULL,
  FOREIGN KEY(owner,message_id,revision) REFERENCES inbox_versions(owner,message_id,revision)
);
CREATE INDEX IF NOT EXISTS inbox_read_latest_idx ON inbox_read_events(owner,message_id,revision,seq DESC);
CREATE TABLE IF NOT EXISTS inbox_outbox (
  owner TEXT NOT NULL,
  outbox_id TEXT NOT NULL,
  idempotency_key TEXT NOT NULL,
  kind TEXT NOT NULL CHECK(kind IN ('draft_message','export_manifest')),
  destination TEXT NOT NULL,
  envelope TEXT NOT NULL,
  digest TEXT NOT NULL,
  max_attempts INTEGER NOT NULL CHECK(max_attempts BETWEEN 1 AND 10),
  created_at REAL NOT NULL,
  source_message_id TEXT,
  source_revision INTEGER,
  CHECK((source_message_id IS NULL) = (source_revision IS NULL)),
  PRIMARY KEY(owner,outbox_id),
  UNIQUE(owner,idempotency_key),
  FOREIGN KEY(owner,source_message_id,source_revision) REFERENCES inbox_versions(owner,message_id,revision)
);
CREATE TABLE IF NOT EXISTS inbox_outbox_attempts (
  owner TEXT NOT NULL,
  outbox_id TEXT NOT NULL,
  attempt INTEGER NOT NULL CHECK(attempt>0),
  attempt_key TEXT NOT NULL,
  actor TEXT NOT NULL,
  prepared INTEGER NOT NULL CHECK(prepared IN (0,1)),
  evidence TEXT NOT NULL,
  state TEXT NOT NULL CHECK(state IN ('retryable','blocked','awaiting_review')),
  digest TEXT NOT NULL,
  recorded_at REAL NOT NULL,
  PRIMARY KEY(owner,outbox_id,attempt),
  UNIQUE(owner,outbox_id,attempt_key),
  FOREIGN KEY(owner,outbox_id) REFERENCES inbox_outbox(owner,outbox_id)
);
CREATE INDEX IF NOT EXISTS inbox_outbox_latest_idx ON inbox_outbox_attempts(owner,outbox_id,attempt DESC);
"""


def _ident(value: Any, label: str, max_chars: int = MAX_ID) -> str:
    if not isinstance(value, str) or len(value) > max_chars or not value.strip():
        raise Invalid(f"{label}: nonempty string, max {max_chars} characters")
    if re.search(r"[\x00-\x1f\x7f]", value):
        raise Invalid(f"{label}: control characters not allowed")
    try:
        value.encode("utf-8", "strict")
    except UnicodeError as exc:
        raise Invalid(f"{label}: invalid Unicode") from exc
    return value.strip()


def _optional(value: Any, label: str, max_chars: int = MAX_ID) -> str | None:
    return None if value is None else _ident(value, label, max_chars)


def _revision(value: Any, label: str = "revision") -> int:
    if type(value) is not int or not 1 <= value <= 2_147_483_647:
        raise Invalid(f"{label}: positive integer required")
    return value


def _json(value: Any) -> str:
    # Bound structure before serialization. Dict keys must be strings, and
    # cycles/oversized structures fail closed via depth/node limits.
    remaining = MAX_NODES
    remaining_bytes = MAX_PAYLOAD_BYTES
    def walk(obj: Any, depth: int) -> None:
        nonlocal remaining, remaining_bytes
        remaining -= 1
        if depth > MAX_DEPTH or remaining < 0:
            raise Invalid("JSON structure exceeds depth/node bound")
        if obj is None or type(obj) is bool:
            return
        if type(obj) is int:
            if abs(obj) > 2**53-1:
                raise Invalid("integer outside portable JSON range")
            return
        if type(obj) is float:
            if not math.isfinite(obj):
                raise Invalid("non-finite JSON number")
            return
        if isinstance(obj, str):
            if len(obj) > MAX_PAYLOAD_BYTES:
                raise Invalid("JSON string too large")
            try:
                remaining_bytes -= len(obj.encode("utf-8", "strict"))
            except UnicodeError as exc:
                raise Invalid("invalid Unicode") from exc
            if remaining_bytes < 0:
                raise Invalid("aggregate JSON strings exceed byte bound")
            return
        if type(obj) is list:
            if len(obj)>MAX_NODES:
                raise Invalid("JSON list too large")
            for item in obj:
                walk(item, depth+1)
            return
        if type(obj) is dict:
            if len(obj)>MAX_NODES:
                raise Invalid("JSON object too large")
            for key, item in obj.items():
                if not isinstance(key,str) or len(key)>MAX_ID:
                    raise Invalid("invalid JSON object key")
                walk(key,depth+1); walk(item,depth+1)
            return
        raise Invalid("JSON types only")
    walk(value,0)
    try:
        data = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False,allow_nan=False)
        if len(data.encode("utf-8")) > MAX_PAYLOAD_BYTES:
            raise Invalid("envelope exceeds byte bound")
        return data
    except (UnicodeError, TypeError, ValueError) as exc:
        if isinstance(exc, Invalid):
            raise
        raise Invalid("invalid JSON envelope") from exc


def _digest(encoded: str) -> str:
    return hashlib.sha256(encoded.encode("utf-8")).hexdigest()


def _payload(payload: Any) -> dict:
    if type(payload) is not dict:
        raise Invalid("payload must be a JSON object")
    return payload


class InboxStore:
    """An explicitly imported, scoped local inbox; no transport or approval.

    Same owner/source/channel/external_id + revision + exact envelope is a no-op.
    Different replay of that revision conflicts. Explicit sequential revision
    updates are necessary; historical replay never creates a new version. Read
    state belongs to a revision; new revisions begin pending/unread.
    """
    def __init__(self, path: str | Path, *, clock: Callable[[],float] = time.time):
        if str(path) == ":memory:":
            raise Invalid("use a file-backed local database")
        self.path=str(path)
        self.clock=clock
        with closing(self._connect()) as cx:
            cx.execute("PRAGMA journal_mode=WAL")
            cx.executescript(SCHEMA)

    def _connect(self) -> sqlite3.Connection:
        cx=sqlite3.connect(self.path, timeout=10, isolation_level=None)
        cx.row_factory=sqlite3.Row
        cx.execute("PRAGMA foreign_keys=ON")
        cx.execute("PRAGMA busy_timeout=10000")
        return cx

    @contextmanager
    def _tx(self) -> Iterator[sqlite3.Connection]:
        with closing(self._connect()) as cx:
            cx.execute("BEGIN IMMEDIATE")
            try:
                yield cx
                cx.execute("COMMIT")
            except BaseException:
                if cx.in_transaction:
                    cx.execute("ROLLBACK")
                raise

    def _now(self) -> float:
        now=float(self.clock())
        if not math.isfinite(now):
            raise Invalid("clock must be finite")
        return now

    @staticmethod
    def _version(cx: sqlite3.Connection, owner: str, message_id: str,
                 revision: int | None = None) -> sqlite3.Row:
        row=cx.execute("""SELECT v.*,m.source,m.channel,m.external_id FROM inbox_versions v
          JOIN inbox_messages m ON m.owner=v.owner AND m.message_id=v.message_id
          WHERE v.owner=? AND v.message_id=? AND (? IS NULL OR v.revision=?)
          ORDER BY v.revision DESC LIMIT 1""",(owner,message_id,revision,revision)).fetchone()
        if row is None:
            raise NotFound("message/revision not found in owner scope")
        return row

    @staticmethod
    def _message_view(cx: sqlite3.Connection,row: sqlite3.Row) -> dict:
        read_event=cx.execute("""SELECT is_read FROM inbox_read_events WHERE owner=? AND message_id=?
                                AND revision=? ORDER BY seq DESC LIMIT 1""",
                              (row["owner"],row["message_id"],row["revision"])).fetchone()
        read=bool(read_event and read_event["is_read"])
        return {"owner":row["owner"],"message_id":row["message_id"],"revision":row["revision"],
                "source":row["source"],"channel":row["channel"],"external_id":row["external_id"],
                "kind":row["kind"],"envelope":json.loads(row["envelope"]),"digest":row["digest"],
                "content_id":row["content_id"],"job_id":row["job_id"],"imported_at":row["imported_at"],
                "read_state":"read" if read else "pending",
                "decision_state":"proposal_pending" if row["kind"]=="decision_proposal" else None,
                "provenance":"caller_imported_unverified","external_sync_verified":False}

    def import_message(self, owner: str, *, source: str, channel: str, external_id: str,
                       author: str, kind: str, payload: dict, revision: int=1,
                       content_id: str | None=None, job_id: str | None=None,
                       source_timestamp: str | None=None) -> dict:
        owner=_ident(owner,"owner"); source=_ident(source,"source"); channel=_ident(channel,"channel")
        external_id=_ident(external_id,"external_id"); author=_ident(author,"author")
        revision=_revision(revision)
        if not isinstance(kind,str) or kind not in KINDS:
            raise Invalid("unknown message kind; decision approvals not accepted")
        content_id=_optional(content_id,"content_id"); job_id=_optional(job_id,"job_id")
        source_timestamp=_optional(source_timestamp,"source_timestamp",100)
        if kind=="decision_proposal" and content_id is None and job_id is None:
            raise Invalid("decision proposal needs content_id or job_id")
        encoded=_json({"schema_version":1,"source":source,"channel":channel,"external_id":external_id,
                        "author":author,"kind":kind,"revision":revision,"payload":_payload(payload),
                        "content_id":content_id,"job_id":job_id,"source_timestamp":source_timestamp})
        digest=_digest(encoded)
        with self._tx() as cx:
            identity=cx.execute("""SELECT message_id FROM inbox_messages
                                   WHERE owner=? AND source=? AND channel=? AND external_id=?""",
                                (owner,source,channel,external_id)).fetchone()
            if identity:
                mid=identity["message_id"]
                previous=cx.execute("""SELECT revision,envelope,digest FROM inbox_versions
                                   WHERE owner=? AND message_id=? AND revision=?""",
                                    (owner,mid,revision)).fetchone()
                if previous is not None:
                    if previous["digest"]!=digest or previous["envelope"]!=encoded:
                        raise Conflict("same source revision contains different content")
                    return self._message_view(cx,self._version(cx,owner,mid,revision))
                current=self._version(cx,owner,mid)
                if revision!=current["revision"]+1:
                    raise Conflict("missing earlier revision or revision not sequential")
                # Edits cannot move messages between missions or convert a pending
                # decision into a different semantic class. Use a new envelope ID.
                if (kind,content_id,job_id)!=(current["kind"],current["content_id"],current["job_id"]):
                    raise Conflict("revision cannot change kind or mission correlation")
            else:
                if revision!=1:
                    raise Conflict("first import must start at revision 1")
                mid=uuid.uuid4().hex
                cx.execute("INSERT INTO inbox_messages VALUES(?,?,?,?,?)",(owner,mid,source,channel,external_id))
            cx.execute("INSERT INTO inbox_versions VALUES(?,?,?,?,?,?,?,?,?)",
                       (owner,mid,revision,kind,encoded,digest,content_id,job_id,self._now()))
            return self._message_view(cx,self._version(cx,owner,mid,revision))

    def get_message(self,owner: str,message_id: str,revision: int | None=None) -> dict:
        owner=_ident(owner,"owner"); message_id=_ident(message_id,"message_id")
        if revision is not None:
            revision=_revision(revision)
        with closing(self._connect()) as cx:
            return self._message_view(cx,self._version(cx,owner,message_id,revision))

    def history(self,owner: str,message_id: str) -> list[dict]:
        owner=_ident(owner,"owner"); message_id=_ident(message_id,"message_id")
        with closing(self._connect()) as cx:
            self._version(cx,owner,message_id)
            revisions=cx.execute("SELECT revision FROM inbox_versions WHERE owner=? AND message_id=? ORDER BY revision",
                                 (owner,message_id)).fetchall()
            return [self._message_view(cx,self._version(cx,owner,message_id,r["revision"])) for r in revisions]

    def list_messages(self, owner: str, *, pending_only: bool=False, content_id: str | None=None,
                      job_id: str | None=None, limit: int=100) -> list[dict]:
        owner=_ident(owner,"owner"); content_id=_optional(content_id,"content_id"); job_id=_optional(job_id,"job_id")
        if type(pending_only) is not bool or type(limit) is not int or not 1<=limit<=500:
            raise Invalid("invalid listing bounds")
        with closing(self._connect()) as cx:
            rows=cx.execute("""SELECT v.*,m.source,m.channel,m.external_id FROM inbox_versions v
                 JOIN inbox_messages m ON m.owner=v.owner AND m.message_id=v.message_id
                 WHERE v.owner=? AND v.revision=(SELECT MAX(revision) FROM inbox_versions z
                                                WHERE z.owner=v.owner AND z.message_id=v.message_id)
                 AND (? IS NULL OR v.content_id=?) AND (? IS NULL OR v.job_id=?)
                 AND (?=0 OR COALESCE((SELECT e.is_read FROM inbox_read_events e WHERE e.owner=v.owner
                      AND e.message_id=v.message_id AND e.revision=v.revision ORDER BY e.seq DESC LIMIT 1),0)=0)
                 ORDER BY v.imported_at DESC,v.message_id LIMIT ?""",
                 (owner,content_id,content_id,job_id,job_id,int(pending_only),limit)).fetchall()
            return [self._message_view(cx,row) for row in rows]

    def mark_read(self,owner: str,message_id: str,revision: int,*,actor: str,read: bool=True) -> dict:
        owner=_ident(owner,"owner");message_id=_ident(message_id,"message_id");actor=_ident(actor,"actor")
        revision=_revision(revision)
        if type(read) is not bool:
            raise Invalid("read must be bool")
        with self._tx() as cx:
            row=self._version(cx,owner,message_id)
            if row["revision"]!=revision:
                raise Conflict("read marker is stale; inspect latest revision")
            current=self._message_view(cx,row)
            if (current["read_state"]=="read")!=read:
                cx.execute("""INSERT INTO inbox_read_events(owner,message_id,revision,is_read,actor,recorded_at)
                              VALUES(?,?,?,?,?,?)""",(owner,message_id,revision,int(read),actor,self._now()))
            return self._message_view(cx,row)

    def read_history(self,owner: str,message_id: str) -> list[dict]:
        owner=_ident(owner,"owner");message_id=_ident(message_id,"message_id")
        with closing(self._connect()) as cx:
            self._version(cx,owner,message_id)
            return [dict(row) for row in cx.execute("""SELECT * FROM inbox_read_events
                                  WHERE owner=? AND message_id=? ORDER BY seq""",(owner,message_id))]

    @staticmethod
    def _outbox_row(cx: sqlite3.Connection,owner: str,outbox_id: str) -> sqlite3.Row:
        row=cx.execute("SELECT * FROM inbox_outbox WHERE owner=? AND outbox_id=?",(owner,outbox_id)).fetchone()
        if row is None:
            raise NotFound("outbox entry not found in owner scope")
        return row

    @staticmethod
    def _outbox_view(cx: sqlite3.Connection,row: sqlite3.Row) -> dict:
        last=cx.execute("""SELECT attempt,state FROM inbox_outbox_attempts WHERE owner=? AND outbox_id=?
                           ORDER BY attempt DESC LIMIT 1""",(row["owner"],row["outbox_id"])).fetchone()
        source_current = (InboxStore._version(cx,row["owner"],row["source_message_id"])["revision"]==row["source_revision"]
                          if row["source_message_id"] is not None else None)
        return {"owner":row["owner"],"outbox_id":row["outbox_id"],"idempotency_key":row["idempotency_key"],
                "kind":row["kind"],"destination":row["destination"],"envelope":json.loads(row["envelope"]),
                "digest":row["digest"],"created_at":row["created_at"],"max_attempts":row["max_attempts"],
                "attempts":last["attempt"] if last else 0,"state":last["state"] if last else "pending_preparation",
                "source_revision_current":source_current,
                "external_delivery_verified":False,"sent":False,"human_approval_required":True}

    def stage_outbox(self, owner: str, key: str, *, destination: str, kind: str, payload: dict,
                     content_id: str | None=None, job_id: str | None=None,
                     source_message_id: str | None=None, source_revision: int | None=None,
                     max_attempts: int=3) -> dict:
        """Record a draft for local preparation and human review, never send it."""
        owner=_ident(owner,"owner");key=_ident(key,"idempotency_key");destination=_ident(destination,"destination")
        if not isinstance(kind,str) or kind not in OUTBOX_KINDS:
            raise Invalid("outbox supports local draft_message/export_manifest only")
        content_id=_optional(content_id,"content_id");job_id=_optional(job_id,"job_id")
        source_message_id=_optional(source_message_id,"source_message_id")
        if (source_message_id is None)!=(source_revision is None):
            raise Invalid("source_message_id/source_revision must appear together")
        if source_revision is not None:
            source_revision=_revision(source_revision,"source_revision")
        if type(max_attempts) is not int or not 1<=max_attempts<=10:
            raise Invalid("max_attempts must be 1..10")
        with self._tx() as cx:
            if source_message_id is not None:
                message=self._version(cx,owner,source_message_id,source_revision)
                # Permit explicit additive correlation when input lacked one,
                # but never redirect a source's existing mission identity.
                for provided,stored in [(content_id,message["content_id"]),(job_id,message["job_id"])]:
                    if provided and stored and provided!=stored:
                        raise Conflict("outbox correlation contradicts source envelope")
                content_id=content_id or message["content_id"];job_id=job_id or message["job_id"]
            encoded=_json({"schema_version":1,"kind":kind,"destination":destination,"payload":_payload(payload),
                           "content_id":content_id,"job_id":job_id,"source_message_id":source_message_id,
                           "source_revision":source_revision,"human_approval_required":True,
                           "max_attempts":max_attempts})
            digest=_digest(encoded)
            existing=cx.execute("SELECT * FROM inbox_outbox WHERE owner=? AND idempotency_key=?",(owner,key)).fetchone()
            if existing:
                if existing["digest"]!=digest or existing["envelope"]!=encoded:
                    raise Conflict("outbox key reused with different draft")
                return self._outbox_view(cx,existing)
            if source_message_id is not None and self._version(cx,owner,source_message_id)["revision"]!=source_revision:
                raise Conflict("outbox source revision is obsolete; create a draft from the latest revision")
            oid=uuid.uuid4().hex
            cx.execute("INSERT INTO inbox_outbox VALUES(?,?,?,?,?,?,?,?,?,?,?)",
                       (owner,oid,key,kind,destination,encoded,digest,max_attempts,self._now(),source_message_id,source_revision))
            return self._outbox_view(cx,self._outbox_row(cx,owner,oid))

    def get_outbox(self,owner: str,outbox_id: str) -> dict:
        owner=_ident(owner,"owner");outbox_id=_ident(outbox_id,"outbox_id")
        with closing(self._connect()) as cx:
            return self._outbox_view(cx,self._outbox_row(cx,owner,outbox_id))

    def list_outbox(self,owner: str,*,limit:int=100) -> list[dict]:
        owner=_ident(owner,"owner")
        if type(limit) is not int or not 1<=limit<=500:
            raise Invalid("invalid list bounds")
        with closing(self._connect()) as cx:
            return [self._outbox_view(cx,row) for row in cx.execute("""SELECT * FROM inbox_outbox
                              WHERE owner=? ORDER BY created_at DESC,outbox_id LIMIT ?""",(owner,limit))]

    def record_preparation(self,owner: str,outbox_id: str,attempt: int,*,attempt_key: str,
                           actor: str,prepared: bool,evidence: str) -> dict:
        """Record LOCAL preparation result with capped attempts and replay key.

        A successful preparation only reaches awaiting_review. There is no
        approved/sent transition; an external transport is deliberately absent.
        """
        owner=_ident(owner,"owner");outbox_id=_ident(outbox_id,"outbox_id");attempt=_revision(attempt,"attempt")
        attempt_key=_ident(attempt_key,"attempt_key");actor=_ident(actor,"actor");evidence=_ident(evidence,"evidence",2000)
        if type(prepared) is not bool:
            raise Invalid("prepared must be bool")
        digest=_digest(_json({"attempt":attempt,"attempt_key":attempt_key,"actor":actor,"prepared":prepared,"evidence":evidence}))
        with self._tx() as cx:
            row=self._outbox_row(cx,owner,outbox_id)
            existing=cx.execute("""SELECT * FROM inbox_outbox_attempts WHERE owner=? AND outbox_id=? AND attempt_key=?""",
                                (owner,outbox_id,attempt_key)).fetchone()
            if existing:
                if existing["digest"]!=digest:
                    raise Conflict("attempt key reused with different result")
                return {**dict(existing),"prepared":bool(existing["prepared"]),"external_delivery_verified":False}
            current=self._outbox_view(cx,row)
            if current["source_revision_current"] is False:
                raise Conflict("outbox source revision is obsolete; stage a fresh draft")
            if current["state"] not in ("pending_preparation","retryable") or attempt!=current["attempts"]+1:
                raise Conflict("outbox state/attempt stale or blocked")
            state="awaiting_review" if prepared else "retryable" if attempt<row["max_attempts"] else "blocked"
            cx.execute("INSERT INTO inbox_outbox_attempts VALUES(?,?,?,?,?,?,?,?,?,?)",
                       (owner,outbox_id,attempt,attempt_key,actor,int(prepared),evidence,state,digest,self._now()))
            saved=cx.execute("SELECT * FROM inbox_outbox_attempts WHERE owner=? AND outbox_id=? AND attempt=?",
                             (owner,outbox_id,attempt)).fetchone()
            return {**dict(saved),"prepared":bool(saved["prepared"]),"external_delivery_verified":False}

    def outbox_history(self,owner: str,outbox_id: str) -> list[dict]:
        owner=_ident(owner,"owner");outbox_id=_ident(outbox_id,"outbox_id")
        with closing(self._connect()) as cx:
            self._outbox_row(cx,owner,outbox_id)
            return [{**dict(row),"prepared":bool(row["prepared"]),"external_delivery_verified":False}
                    for row in cx.execute("SELECT * FROM inbox_outbox_attempts WHERE owner=? AND outbox_id=? ORDER BY attempt",
                                          (owner,outbox_id))]
