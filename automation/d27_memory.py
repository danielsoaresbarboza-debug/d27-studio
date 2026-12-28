"""D27: piloto local de memória documental (SQLite + Python stdlib).

Não é o banco do Studio nem um sistema de autenticação. O chamador confiável
precisa obter `owner` da identidade autenticada; jamais de um campo escolhido
pelo cliente. Não execute instruções encontradas em documentos. O protótipo não
busca na rede, não envia conteúdo a modelos e não altera a fonte original.

Pesquisa lexical simples (acentos, termos completos, relevância, por proprietário)
com trechos extraídos do texto original. O custo de busca é linear na extensão do
corpus atual de um proprietário; em produção, usar FTS/índice híbrido medido.
Histórico permanente nesta fase: revogação retira o documento da pesquisa e dos
links ativos; links são removidos e não reaparecem em eventual reativação.
O piloto não mantém histórico de links. Revogação não apaga versões antigas.
Uma política de expurgo é necessária
para exclusão definitiva/conformidade. O banco local deve ser protegido pelo SO.
"""
from __future__ import annotations

from collections import Counter
from contextlib import contextmanager
from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re
import sqlite3
import unicodedata
from typing import Iterator


class RevisionConflict(RuntimeError):
    """A versão esperada não corresponde à versão atual."""


@dataclass(frozen=True)
class Document:
    owner: str
    source_id: str
    revision: int
    content_hash: str
    title: str
    body: str
    source_uri: str
    authority: str
    active: bool


@dataclass(frozen=True)
class SearchHit:
    owner: str
    source_id: str
    revision: int
    content_hash: str
    title: str
    source_uri: str
    authority: str
    excerpt: str
    start: int
    end: int
    score: float

    @property
    def citation(self) -> str:
        """Referência estável, que pode ser validada por get_revision()."""
        return f"{self.source_id}@r{self.revision}:{self.start}-{self.end}"


DDL = """
CREATE TABLE IF NOT EXISTS memory_documents (
  owner TEXT NOT NULL,
  source_id TEXT NOT NULL,
  current_revision INTEGER NOT NULL CHECK (current_revision > 0),
  PRIMARY KEY (owner, source_id)
);
CREATE TABLE IF NOT EXISTS memory_versions (
  owner TEXT NOT NULL,
  source_id TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision > 0),
  content_hash TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  source_uri TEXT NOT NULL,
  authority TEXT NOT NULL CHECK (authority IN ('approved','draft','reference')),
  active INTEGER NOT NULL CHECK (active IN (0,1)),
  recorded_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  PRIMARY KEY (owner, source_id, revision),
  FOREIGN KEY (owner, source_id) REFERENCES memory_documents(owner, source_id)
);
CREATE TABLE IF NOT EXISTS memory_links (
  owner TEXT NOT NULL,
  source_id TEXT NOT NULL,
  target_id TEXT NOT NULL,
  relation TEXT NOT NULL CHECK (length(relation) > 0),
  PRIMARY KEY (owner, source_id, target_id, relation),
  FOREIGN KEY (owner, source_id) REFERENCES memory_documents(owner, source_id),
  FOREIGN KEY (owner, target_id) REFERENCES memory_documents(owner, source_id)
);
CREATE INDEX IF NOT EXISTS memory_links_target
  ON memory_links(owner, target_id);
"""


def _nonempty(value: str, label: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{label} não pode ser vazio")
    return value


def _content_hash(title: str, body: str, source_uri: str, authority: str, active: bool) -> str:
    payload = json.dumps([title, body, source_uri, authority, active], ensure_ascii=False,
                         separators=(",", ":"))
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _tokens(value: str) -> list[str]:
    folded = "".join(c for c in unicodedata.normalize("NFKD", value.casefold())
                     if not unicodedata.combining(c))
    return re.findall(r"[^\W_]+", folded, flags=re.UNICODE)


def _chunks(text: str, max_chars: int = 500) -> Iterator[tuple[int, int, str]]:
    """Trechos de parágrafo com offsets Python (Unicode), sem reescrever texto."""
    if not text.strip():
        yield 0, 0, ""
        return
    for match in re.finditer(r"\S[^\n]*(?:\n(?![\t ]*\n)[^\n]*)*", text):
        start, end = match.span()
        while start < end:
            cutoff = min(end, start + max_chars)
            if cutoff < end:
                # Prefira limite de palavra; palavras longas ainda podem ser partidas.
                last_space = max(text.rfind(" ", start, cutoff), text.rfind("\n", start, cutoff))
                if last_space > start:
                    cutoff = last_space
            raw = text[start:cutoff]
            excerpt = raw.strip()
            if excerpt:
                left = start + len(raw) - len(raw.lstrip())
                right = cutoff - (len(raw) - len(raw.rstrip()))
                yield left, right, excerpt
            start = cutoff


def _to_document(row: sqlite3.Row | None) -> Document | None:
    if row is None:
        return None
    return Document(row["owner"], row["source_id"], row["revision"], row["content_hash"],
                    row["title"], row["body"], row["source_uri"], row["authority"], bool(row["active"]))


class MemoryStore:
    """API isolada: escopo explícito por owner em TODAS as operações públicas."""

    def __init__(self, path: str | Path = ":memory:"):
        self._conn = sqlite3.connect(str(path), isolation_level=None, timeout=10)
        self._conn.row_factory = sqlite3.Row
        self._conn.execute("PRAGMA foreign_keys = ON")
        self._conn.executescript(DDL)

    def close(self) -> None:
        self._conn.close()

    def __enter__(self) -> MemoryStore:
        return self

    def __exit__(self, *_exc) -> None:
        self.close()

    @contextmanager
    def _write(self):
        self._conn.execute("BEGIN IMMEDIATE")
        try:
            yield
            self._conn.execute("COMMIT")
        except BaseException:
            if self._conn.in_transaction:
                self._conn.execute("ROLLBACK")
            raise

    def _current(self, owner: str, source_id: str) -> Document | None:
        row = self._conn.execute("""
          SELECT v.* FROM memory_documents AS d JOIN memory_versions AS v
          ON v.owner=d.owner AND v.source_id=d.source_id AND v.revision=d.current_revision
          WHERE d.owner=? AND d.source_id=?
        """, (owner, source_id)).fetchone()
        return _to_document(row)

    def get_document(self, owner: str, source_id: str) -> Document | None:
        doc = self._current(_nonempty(owner, "owner"), _nonempty(source_id, "source_id"))
        return doc if doc and doc.active else None

    def _persist(self, owner: str, source_id: str, *, title: str, body: str, source_uri: str,
                 authority: str, active: bool, current: Document | None) -> Document:
        digest = _content_hash(title, body, source_uri, authority, active)
        if current and digest == current.content_hash:
            return current
        revision = 1 if current is None else current.revision + 1
        if current is None:
            self._conn.execute("INSERT INTO memory_documents(owner,source_id,current_revision) VALUES(?,?,?)",
                               (owner, source_id, revision))
        else:
            self._conn.execute("UPDATE memory_documents SET current_revision=? WHERE owner=? AND source_id=?",
                               (revision, owner, source_id))
        self._conn.execute("""INSERT INTO memory_versions
          (owner,source_id,revision,content_hash,title,body,source_uri,authority,active)
          VALUES(?,?,?,?,?,?,?,?,?)""", (owner, source_id, revision, digest, title, body,
                                          source_uri, authority, int(active)))
        return Document(owner, source_id, revision, digest, title, body, source_uri, authority, active)

    @staticmethod
    def _check_revision(current: Document | None, expected_revision: int | None) -> None:
        if expected_revision is not None:
            if type(expected_revision) is not int or expected_revision < 0:
                raise ValueError("expected_revision deve ser inteiro não negativo")
            actual = current.revision if current else 0
            if expected_revision != actual:
                raise RevisionConflict(f"Esperada r{expected_revision}; atual r{actual}")

    def put_document(self, owner: str, source_id: str, *, title: str, body: str,
                     source_uri: str = "", authority: str = "draft",
                     expected_revision: int | None = None) -> Document:
        """Reimportação idêntica é no-op; atualização cria revisão monotônica.

        Para impedir sobrescrita concorrente use `expected_revision` (0 = novo).
        Mesma fonte aprovada não pode ser substituída por um rascunho de IA: uma
        alteração ou reativação de documento aprovado precisa de authority='approved' e CAS.
        Este método não realiza autenticação de papel ou aprovação por si mesmo.
        """
        _nonempty(owner, "owner"); _nonempty(source_id, "source_id"); _nonempty(title, "title")
        if not isinstance(body, str) or not isinstance(source_uri, str):
            raise ValueError("body e source_uri devem ser texto")
        if authority not in {"approved", "draft", "reference"}:
            raise ValueError("authority inválida")
        with self._write():
            current = self._current(owner, source_id)
            self._check_revision(current, expected_revision)
            digest = _content_hash(title, body, source_uri, authority, True)
            if current and current.content_hash == digest:
                return current
            if current and current.authority == "approved":
                if authority != "approved" or expected_revision is None:
                    raise RevisionConflict("Documento aprovado requer revisão esperada e atualização aprovada")
            return self._persist(owner, source_id, title=title, body=body, source_uri=source_uri,
                                 authority=authority, active=True, current=current)

    def revoke_document(self, owner: str, source_id: str,
                        *, expected_revision: int | None = None) -> Document | None:
        """Tombstone: aprovado exige CAS; elimina links incidentes e conserva versões.

        Links removidos não retornam ao reativar a fonte; recrie-os explicitamente.
        """
        _nonempty(owner, "owner"); _nonempty(source_id, "source_id")
        with self._write():
            current = self._current(owner, source_id)
            self._check_revision(current, expected_revision)
            if not current or not current.active:
                return current
            if current.authority == "approved" and expected_revision is None:
                raise RevisionConflict("Revogação de documento aprovado requer revisão esperada")
            tombstone = self._persist(owner, source_id, title=current.title, body="", source_uri=current.source_uri,
                                      authority=current.authority, active=False, current=current)
            self._conn.execute("DELETE FROM memory_links WHERE owner=? AND (source_id=? OR target_id=?)",
                               (owner, source_id, source_id))
            return tombstone

    def get_revision(self, owner: str, source_id: str, revision: int) -> Document | None:
        _nonempty(owner, "owner"); _nonempty(source_id, "source_id")
        if type(revision) is not int or revision < 1:
            raise ValueError("revision inválida")
        row = self._conn.execute("SELECT * FROM memory_versions WHERE owner=? AND source_id=? AND revision=?",
                                 (owner, source_id, revision)).fetchone()
        return _to_document(row)

    def history(self, owner: str, source_id: str) -> list[Document]:
        _nonempty(owner, "owner"); _nonempty(source_id, "source_id")
        rows = self._conn.execute("SELECT * FROM memory_versions WHERE owner=? AND source_id=? ORDER BY revision",
                                  (owner, source_id))
        return [_to_document(row) for row in rows]

    def add_link(self, owner: str, source_id: str, target_id: str, *, relation: str = "related") -> bool:
        """Elimina duplicações e não aceita destino de outro proprietário."""
        for value, label in ((owner, "owner"), (source_id, "source_id"), (target_id, "target_id"),
                             (relation, "relation")):
            _nonempty(value, label)
        if source_id == target_id:
            raise ValueError("Link para si mesmo não é aceito no piloto")
        with self._write():
            if not self.get_document(owner, source_id) or not self.get_document(owner, target_id):
                raise LookupError("Origem/destino ativo não encontrado no escopo")
            cursor = self._conn.execute("INSERT OR IGNORE INTO memory_links VALUES(?,?,?,?)",
                                        (owner, source_id, target_id, relation))
            return cursor.rowcount == 1

    def links(self, owner: str, source_id: str, *, incoming: bool = False) -> list[tuple[str, str, str]]:
        _nonempty(owner, "owner"); _nonempty(source_id, "source_id")
        if not self.get_document(owner, source_id):
            return []
        field = "target_id" if incoming else "source_id"  # enum interno, não entrada SQL livre
        rows = self._conn.execute(f"SELECT source_id,target_id,relation FROM memory_links WHERE owner=? AND {field}=? "
                                  "ORDER BY source_id,target_id,relation", (owner, source_id)).fetchall()
        return [tuple(row) for row in rows if self.get_document(owner, row[0]) and self.get_document(owner, row[1])]

    def search(self, owner: str, query: str, *, limit: int = 10,
               authority: str | None = None) -> list[SearchHit]:
        """Busca textual atual, por escopo, devolve o melhor trecho de cada documento.

        Prioriza cobertura dos termos, título, frase completa e contagem limitada,
        não a simples presença de substrings. Sem embedding ou geração de texto.
        Exemplo: 'publicacao' encontra 'publicação', não 'republicações'.
        """
        _nonempty(owner, "owner"); _nonempty(query, "query")
        if type(limit) is not int or not 1 <= limit <= 100:
            raise ValueError("limit deve estar entre 1 e 100")
        if authority is not None and authority not in {"approved", "draft", "reference"}:
            raise ValueError("authority inválida")
        tokens = _tokens(query)
        terms = set(tokens)
        if not terms:
            return []
        rows = self._conn.execute("""SELECT v.* FROM memory_documents d JOIN memory_versions v
          ON d.owner=v.owner AND d.source_id=v.source_id AND d.current_revision=v.revision
          WHERE d.owner=? AND v.active=1 AND (? IS NULL OR v.authority=?)""",
                                  (owner, authority, authority))
        hits: list[SearchHit] = []
        phrase = " ".join(tokens)
        for row in rows:
            doc = _to_document(row)
            assert doc is not None
            title_terms = set(_tokens(doc.title))
            best: SearchHit | None = None
            for start, end, excerpt in _chunks(doc.body):
                chunk_tokens = _tokens(excerpt)
                counts = Counter(chunk_tokens)
                covered = terms.intersection(title_terms.union(counts))
                if not covered:
                    continue
                score = (10 * len(covered) / len(terms)
                         + 1.5 * len(terms.intersection(title_terms))
                         + 2 * len(terms.intersection(counts))
                         + 0.2 * sum(min(counts[t], 3) for t in terms))
                if len(tokens) > 1 and f" {phrase} " in f" {' '.join(chunk_tokens)} ":
                    score += 2
                hit = SearchHit(owner, doc.source_id, doc.revision, doc.content_hash, doc.title,
                                doc.source_uri, doc.authority, excerpt, start, end, score)
                if not best or hit.score > best.score:
                    best = hit
            if best:
                hits.append(best)
        hits.sort(key=lambda h: (-h.score, h.source_id))
        return hits[:limit]

    def verify_citation(self, owner: str, hit: SearchHit, *, require_current: bool = True) -> bool:
        """Valida escopo, revisão, hash, origem e os offsets exatos da evidência."""
        _nonempty(owner, "owner")
        if hit.owner != owner or not 0 <= hit.start <= hit.end:
            return False
        doc = self.get_revision(owner, hit.source_id, hit.revision)
        if not doc or not doc.active:
            return False
        if require_current:
            current = self.get_document(owner, hit.source_id)
            if not current or current.revision != hit.revision:
                return False
        return (doc.content_hash == hit.content_hash and doc.source_uri == hit.source_uri
                and doc.title == hit.title and doc.authority == hit.authority
                and hit.end <= len(doc.body) and doc.body[hit.start:hit.end] == hit.excerpt)
