"""D27: catálogo local não destrutivo para raízes autorizadas. Stdlib/SQLite.

O usuário não precisa mover/copy seus arquivos. SHA256 representa conteúdo, não
identidade de localização; aliases (root_id, relative_path) ficam independentes.
Versões são OBSERVAÇÕES de metadados, não backups que permitam restaurar bytes.
Nenhum arquivo de origem é escrito, alterado, movido, apagado ou copiado. A
leitura pode atualizar atime pelo próprio sistema operacional. Tags e categorias
são sugestões determinísticas por extensão/nome, não resultados de análise IA.

SEGURANÇA: o chamador autenticado deve derivar owner e autorização da sessão, e
registrar somente pastas aprovadas. `authorized=True` é confirmação explícita para
o serviço local confiável, não substitui autenticação. Exige dir_fd/O_NOFOLLOW
em POSIX; falha fechada em Windows (o futuro worker Windows deve usar handles e
reparse-point guards próprios). Não segue symlinks, hardlinks (>1), dispositivos
nem atravessa st_dev distinto. Verifica inode da raiz e metadados antes/depois da
leitura; alterações concorrentes são registradas como incompletas, não ausências.
Isso não é sandbox contra processos hostis/mounts e renomes concorrentes; para
uso real, isolar worker em permissões mínimas/mount read-only.

Os limites são por varredura. Se a lista for parcial, não marca arquivos não
vistos como ausentes e a busca default só mostra itens observados na última
varredura. Revogar raiz é definitivo no piloto: oculta busca e histórico da API,
não apaga metadados SQLite. SQLite contém nomes/paths/hashes em texto simples;
proteger com SO e implementar expurgo/retention antes de uso sensível. Raiz e
revogação são serializadas durante scan (não interrompe scan em curso).
"""
from __future__ import annotations

from contextlib import contextmanager
from dataclasses import dataclass
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import sqlite3
import stat
import unicodedata


class AuthorizationError(PermissionError):
    """Raiz não registrada, revogada, substituída ou escopo indevido."""


@dataclass(frozen=True)
class ScanLimits:
    max_files: int = 5000
    max_entries: int = 10000
    max_depth: int = 25
    max_file_bytes: int = 100 * 1024**2
    max_total_bytes: int = 500 * 1024**2

    def validate(self):
        values = (self.max_files, self.max_entries, self.max_depth, self.max_file_bytes, self.max_total_bytes)
        # Limites rígidos do piloto mantêm memória, recursão e volume controláveis.
        caps = (100000, 200000, 64, 10 * 1024**3, 20 * 1024**3)
        if any(type(v) is not int or v < 1 or v > cap for v, cap in zip(values, caps)):
            raise ValueError("limites devem ser inteiros positivos dentro dos tetos do piloto")


@dataclass(frozen=True)
class ScanIssue:
    path: str
    reason: str


@dataclass(frozen=True)
class ScanReport:
    owner: str
    root_id: str
    scan_id: int
    complete: bool
    files_verified: int
    bytes_read: int
    versions_added: int
    missing_marked: int
    entries_seen: int
    issues: tuple[ScanIssue, ...]
    issue_count: int


@dataclass(frozen=True)
class CatalogItem:
    owner: str
    root_id: str
    relative_path: str
    revision: int
    sha256: str
    size: int
    mtime_ns: int
    extension: str
    media_type: str
    category: str
    proposed_tags: tuple[str, ...]
    status: str
    observed_scan_id: int
    root_latest_scan_id: int
    latest_scan_complete: bool

    @property
    def provenance(self) -> tuple[str, str, str, int, str]:
        return (self.owner, self.root_id, self.relative_path, self.revision, self.sha256)

    @property
    def observed_in_latest_scan(self) -> bool:
        return self.status == "present" and self.observed_scan_id == self.root_latest_scan_id


DDL = """
CREATE TABLE IF NOT EXISTS catalog_roots (
 owner TEXT NOT NULL, root_id TEXT NOT NULL, path TEXT NOT NULL,
 device INTEGER NOT NULL, inode INTEGER NOT NULL, active INTEGER NOT NULL CHECK(active IN (0,1)),
 latest_scan INTEGER NOT NULL DEFAULT 0, latest_complete INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(owner,root_id), UNIQUE(owner,path)
);
CREATE TABLE IF NOT EXISTS catalog_blobs (
 owner TEXT NOT NULL, sha256 TEXT NOT NULL, size INTEGER NOT NULL,
 PRIMARY KEY(owner,sha256)
);
CREATE TABLE IF NOT EXISTS catalog_entries (
 owner TEXT NOT NULL, root_id TEXT NOT NULL, relative_path TEXT NOT NULL,
 current_revision INTEGER NOT NULL, last_seen_scan INTEGER NOT NULL,
 PRIMARY KEY(owner,root_id,relative_path),
 FOREIGN KEY(owner,root_id) REFERENCES catalog_roots(owner,root_id)
);
CREATE TABLE IF NOT EXISTS catalog_versions (
 owner TEXT NOT NULL, root_id TEXT NOT NULL, relative_path TEXT NOT NULL,
 revision INTEGER NOT NULL, sha256 TEXT NOT NULL, size INTEGER NOT NULL,
 mtime_ns INTEGER NOT NULL, extension TEXT NOT NULL, media_type TEXT NOT NULL,
 category TEXT NOT NULL, tags_json TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('present','missing')),
 scan_id INTEGER NOT NULL, recorded_at TEXT NOT NULL DEFAULT(strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 PRIMARY KEY(owner,root_id,relative_path,revision),
 FOREIGN KEY(owner,root_id,relative_path) REFERENCES catalog_entries(owner,root_id,relative_path),
 FOREIGN KEY(owner,sha256) REFERENCES catalog_blobs(owner,sha256)
);
CREATE TABLE IF NOT EXISTS catalog_scans (
 owner TEXT NOT NULL, root_id TEXT NOT NULL, scan_id INTEGER NOT NULL,
 complete INTEGER NOT NULL, files_verified INTEGER NOT NULL, bytes_read INTEGER NOT NULL,
 versions_added INTEGER NOT NULL, missing_marked INTEGER NOT NULL, entries_seen INTEGER NOT NULL,
 issues_json TEXT NOT NULL, issue_count INTEGER NOT NULL,
 recorded_at TEXT NOT NULL DEFAULT(strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 PRIMARY KEY(owner,root_id,scan_id), FOREIGN KEY(owner,root_id) REFERENCES catalog_roots(owner,root_id)
);
CREATE INDEX IF NOT EXISTS catalog_versions_sha ON catalog_versions(owner,sha256);
"""

# Tabela explícita: não interpretar o conteúdo nem declarar tipo real (só extensão).
FORMATS = {
 ".pdf": ("application/pdf", "documento"),
 ".md": ("text/markdown", "documento"), ".txt": ("text/plain", "documento"),
 ".docx": ("application/vnd.openxmlformats-officedocument.wordprocessingml.document", "documento"),
 ".odt": ("application/vnd.oasis.opendocument.text", "documento"),
 ".csv": ("text/csv", "planilha"), ".xlsx": ("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "planilha"),
 ".pptx": ("application/vnd.openxmlformats-officedocument.presentationml.presentation", "apresentacao"),
 ".jpg": ("image/jpeg", "imagem"), ".jpeg": ("image/jpeg", "imagem"),
 ".png": ("image/png", "imagem"), ".webp": ("image/webp", "imagem"), ".gif": ("image/gif", "imagem"),
 ".mp4": ("video/mp4", "video"), ".mov": ("video/quicktime", "video"), ".webm": ("video/webm", "video"),
 ".wav": ("audio/wav", "audio"), ".mp3": ("audio/mpeg", "audio"), ".m4a": ("audio/mp4", "audio"),
 ".json": ("application/json", "dados"), ".zip": ("application/zip", "arquivo"),
}


def _required(value, label):
    if not isinstance(value, str) or not value.strip() or "\0" in value:
        raise ValueError(f"{label} inválido")


def _fold(value):
    return "".join(ch for ch in unicodedata.normalize("NFKD", value.casefold()) if not unicodedata.combining(ch))


def _relative(path):
    _required(path, "relative_path")
    parts = path.split("/")
    if path.startswith("/") or "\\" in path or any(p in ("", ".", "..") for p in parts):
        raise ValueError("relative_path precisa ser canônico e permanecer na raiz")
    try:
        path.encode('utf-8')
    except UnicodeEncodeError as exc:
        raise ValueError('nome de arquivo não codificável') from exc
    return path


def _absolute_path(path):
    value = os.fspath(path)
    if not isinstance(value, str) or not value.startswith("/") or value.startswith("//") or "\0" in value:
        raise ValueError("raiz POSIX absoluta obrigatória")
    raw_parts = value.rstrip("/").split("/")[1:]
    if not raw_parts or any(p in ("", ".", "..") for p in raw_parts):
        raise ValueError("raiz precisa ser canônica e não pode ser / ou conter . / ..")
    try:
        value.encode('utf-8')
    except UnicodeEncodeError as exc:
        raise ValueError('raiz não codificável') from exc
    return "/" + "/".join(raw_parts)


def _platform_support():
    if (os.name != 'posix' or not hasattr(os, 'O_NOFOLLOW') or not hasattr(os, 'O_DIRECTORY')
            or os.open not in os.supports_dir_fd or os.stat not in os.supports_dir_fd
            or os.scandir not in os.supports_fd or os.stat not in os.supports_follow_symlinks):
        raise NotImplementedError("scan seguro indisponível nesta plataforma; sem fallback inseguro")


def _open_root(path):
    """Abre todos os componentes por descritores, nunca segue link de ancestral."""
    _platform_support()
    flags = os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW | getattr(os, 'O_CLOEXEC', 0)
    fd = os.open('/', flags)
    try:
        for part in path.split('/')[1:]:
            child = os.open(part, flags, dir_fd=fd)
            os.close(fd)
            fd = child
        return fd
    except BaseException:
        os.close(fd)
        raise


def _fingerprint(st):
    return (st.st_dev, st.st_ino, st.st_mode, st.st_size, st.st_mtime_ns, st.st_ctime_ns, st.st_nlink)


def _classification(relative_path):
    extension = PurePosixPath(relative_path).suffix.lower()
    media_type, category = FORMATS.get(extension, ("application/octet-stream", "outros"))
    tags = {category}
    if extension:
        tags.add(extension[1:])
    names = set(re.findall(r"[^\W_]+", _fold(relative_path)))
    # Propostas conservadoras, nunca mudança de nome/local ou inferência do conteúdo.
    rules = {"roteiro": {"roteiro", "roteiros", "script"}, "referencia": {"referencia", "referencias"},
             "publicacao": {"post", "posts", "reel", "reels", "publicacao", "publicacoes"},
             "planejamento": {"agenda", "calendario", "planejamento"}, "rascunho": {"rascunho", "draft"}}
    tags.update(tag for tag, terms in rules.items() if names & terms)
    return extension, media_type, category, tuple(sorted(tags))


class _Walker:
    def __init__(self, limits, device):
        self.limits = limits
        self.device = device
        self.rows = []
        self.issues = []
        self.issue_count = 0
        self.entries_seen = 0
        self.files_seen = 0
        self.bytes_read = 0
        self.stop = False

    def issue(self, path, reason, *, stop=False):
        self.issue_count += 1
        if len(self.issues) < 200:
            safe_path = (path or '.').encode('utf-8', errors='backslashreplace').decode('utf-8')
            self.issues.append(ScanIssue(safe_path, reason))
        self.stop |= stop

    def walk(self, fd, prefix="", depth=0):
        if self.stop:
            return
        try:
            entries = os.scandir(fd)
            with entries:
                for entry in entries:
                    if self.stop:
                        break
                    if self.entries_seen >= self.limits.max_entries:
                        self.issue(prefix, "entry_limit", stop=True)
                        break
                    self.entries_seen += 1
                    name = entry.name
                    relative = f"{prefix}/{name}" if prefix else name
                    # Backslash is a valid POSIX filename, but ambiguous on clients; refuse.
                    try:
                        _relative(relative)
                    except ValueError:
                        self.issue(relative, "unsafe_path")
                        continue
                    try:
                        st = entry.stat(follow_symlinks=False)
                    except OSError:
                        self.issue(relative, "stat_failed")
                        continue
                    if stat.S_ISLNK(st.st_mode):
                        self.issue(relative, "symlink_skipped")
                    elif st.st_dev != self.device:
                        self.issue(relative, "cross_device_skipped")
                    elif stat.S_ISDIR(st.st_mode):
                        if depth >= self.limits.max_depth:
                            self.issue(relative, "depth_limit")
                            continue
                        try:
                            child = os.open(name, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW |
                                            getattr(os, 'O_CLOEXEC', 0), dir_fd=fd)
                        except OSError:
                            self.issue(relative, "directory_open_failed")
                            continue
                        try:
                            actual = os.fstat(child)
                            if (st.st_dev, st.st_ino) != (actual.st_dev, actual.st_ino):
                                self.issue(relative, "directory_changed")
                                continue
                            before_rows = len(self.rows)
                            self.walk(child, relative, depth + 1)
                            try:
                                after = os.stat(name, dir_fd=fd, follow_symlinks=False)
                                if _fingerprint(after) != _fingerprint(actual):
                                    self.issue(relative, "directory_changed")
                                    del self.rows[before_rows:]
                            except OSError:
                                self.issue(relative, "directory_changed")
                                del self.rows[before_rows:]
                        finally:
                            os.close(child)
                    elif stat.S_ISREG(st.st_mode):
                        if self.files_seen >= self.limits.max_files:
                            self.issue(relative, "file_count_limit", stop=True)
                            break
                        self.files_seen += 1
                        if st.st_nlink != 1:
                            self.issue(relative, "hardlink_skipped")
                        elif st.st_size > self.limits.max_file_bytes:
                            self.issue(relative, "file_size_limit")
                        elif self.bytes_read + st.st_size > self.limits.max_total_bytes:
                            self.issue(relative, "total_bytes_limit", stop=True)
                        else:
                            self._file(fd, name, relative, st)
                    else:
                        self.issue(relative, "non_regular_skipped")
        except OSError:
            self.issue(prefix, "directory_read_failed")

    def _file(self, dir_fd, name, relative, st):
        try:
            fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | getattr(os, 'O_NONBLOCK', 0) |
                         getattr(os, 'O_CLOEXEC', 0), dir_fd=dir_fd)
        except OSError:
            self.issue(relative, "file_open_failed")
            return
        try:
            opened = os.fstat(fd)
            if not stat.S_ISREG(opened.st_mode) or _fingerprint(opened) != _fingerprint(st):
                self.issue(relative, "file_changed_before_read")
                return
            digest = hashlib.sha256()
            remaining = opened.st_size
            while remaining:
                block = os.read(fd, min(65536, remaining))
                if not block:
                    self.issue(relative, "file_truncated")
                    return
                self.bytes_read += len(block)
                remaining -= len(block)
                digest.update(block)
            after = os.fstat(fd)
            name_after = os.stat(name, dir_fd=dir_fd, follow_symlinks=False)
            if _fingerprint(after) != _fingerprint(opened) or _fingerprint(name_after) != _fingerprint(opened):
                self.issue(relative, "file_changed_during_read")
                return
            self.rows.append((relative, digest.hexdigest(), after.st_size, after.st_mtime_ns, *_classification(relative)))
        except OSError:
            self.issue(relative, "file_read_failed")
        finally:
            os.close(fd)


class CatalogStore:
    def __init__(self, path: str | Path = ':memory:'):
        self._database_path = None if str(path) == ':memory:' else Path(path).resolve()
        self._conn = sqlite3.connect(str(path), isolation_level=None, timeout=10)
        self._conn.row_factory = sqlite3.Row
        self._conn.execute('PRAGMA foreign_keys=ON')
        self._conn.executescript(DDL)

    def __enter__(self):
        return self

    def __exit__(self, *_exc):
        self.close()

    def close(self):
        self._conn.close()

    @contextmanager
    def _write(self):
        self._conn.execute('BEGIN IMMEDIATE')
        try:
            yield
            self._conn.execute('COMMIT')
        except BaseException:
            if self._conn.in_transaction:
                self._conn.execute('ROLLBACK')
            raise

    def _root(self, owner, root_id):
        _required(owner, 'owner'); _required(root_id, 'root_id')
        row = self._conn.execute('SELECT * FROM catalog_roots WHERE owner=? AND root_id=? AND active=1',
                                 (owner, root_id)).fetchone()
        if row is None:
            raise AuthorizationError('raiz não disponível neste escopo')
        return row

    def register_root(self, owner: str, root_id: str, path: str | Path, *, authorized: bool = False) -> bool:
        """Registra raiz explicitamente autorizada, sem percorrê-la. ID é imutável."""
        _required(owner, 'owner'); _required(root_id, 'root_id')
        if authorized is not True:
            raise AuthorizationError('autorização explícita da raiz é obrigatória')
        _platform_support()
        path = _absolute_path(path)
        if self._database_path is not None and self._database_path.is_relative_to(Path(path)):
            raise ValueError('banco do catálogo precisa permanecer fora da raiz indexada')
        try:
            fd = _open_root(path)
        except OSError as exc:
            raise AuthorizationError('raiz não acessível sem seguir links') from exc
        try:
            st = os.fstat(fd)
        finally:
            os.close(fd)
        with self._write():
            existing = self._conn.execute('SELECT * FROM catalog_roots WHERE owner=? AND root_id=?',
                                          (owner, root_id)).fetchone()
            if existing:
                if (existing['active'] and existing['path'] == path and
                        (existing['device'], existing['inode']) == (st.st_dev, st.st_ino)):
                    return False
                raise AuthorizationError('ID já registrado ou revogado; raiz não pode ser substituída')
            try:
                self._conn.execute('INSERT INTO catalog_roots(owner,root_id,path,device,inode,active) VALUES(?,?,?,?,?,1)',
                                   (owner, root_id, path, st.st_dev, st.st_ino))
            except sqlite3.IntegrityError as exc:
                raise AuthorizationError('caminho já registrado ou revogado neste escopo') from exc
        return True

    def revoke_root(self, owner: str, root_id: str) -> bool:
        """Oculta tudo da raiz na API; nenhuma entrada original é afetada."""
        _required(owner, 'owner'); _required(root_id, 'root_id')
        with self._write():
            cursor = self._conn.execute('UPDATE catalog_roots SET active=0 WHERE owner=? AND root_id=? AND active=1',
                                        (owner, root_id))
            return cursor.rowcount == 1

    def _matching_root_fd(self, root):
        fd = _open_root(root['path'])
        st = os.fstat(fd)
        if (st.st_dev, st.st_ino) != (root['device'], root['inode']):
            os.close(fd)
            raise AuthorizationError('identidade da raiz mudou')
        return fd

    def _observation(self, owner, root_id, scan_id, observed):
        relative, digest, size, mtime_ns, extension, media_type, category, tags = observed
        tags_json = json.dumps(tags, ensure_ascii=False, separators=(',', ':'))
        entry = self._conn.execute("""SELECT v.* FROM catalog_entries e JOIN catalog_versions v
          ON e.owner=v.owner AND e.root_id=v.root_id AND e.relative_path=v.relative_path AND e.current_revision=v.revision
          WHERE e.owner=? AND e.root_id=? AND e.relative_path=?""", (owner, root_id, relative)).fetchone()
        values = (digest, size, mtime_ns, extension, media_type, category, tags_json, 'present')
        if entry and tuple(entry[k] for k in ('sha256','size','mtime_ns','extension','media_type','category','tags_json','status')) == values:
            self._conn.execute('UPDATE catalog_entries SET last_seen_scan=? WHERE owner=? AND root_id=? AND relative_path=?',
                               (scan_id, owner, root_id, relative))
            return 0
        self._conn.execute('INSERT OR IGNORE INTO catalog_blobs VALUES(?,?,?)', (owner, digest, size))
        recorded_blob = self._conn.execute('SELECT size FROM catalog_blobs WHERE owner=? AND sha256=?', (owner,digest)).fetchone()
        if recorded_blob['size'] != size:
            raise RuntimeError('hash idêntico com tamanho divergente: não fundir conteúdo')
        revision = entry['revision'] + 1 if entry else 1
        if entry:
            self._conn.execute('UPDATE catalog_entries SET current_revision=?,last_seen_scan=? WHERE owner=? AND root_id=? AND relative_path=?',
                               (revision, scan_id, owner, root_id, relative))
        else:
            self._conn.execute('INSERT INTO catalog_entries VALUES(?,?,?,?,?)', (owner, root_id, relative, revision, scan_id))
        self._conn.execute("""INSERT INTO catalog_versions
          (owner,root_id,relative_path,revision,sha256,size,mtime_ns,extension,media_type,category,tags_json,status,scan_id)
          VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)""", (owner, root_id, relative, revision, *values, scan_id))
        return 1

    def _mark_missing(self, owner, root_id, scan_id):
        # Só chamada após varredura completa, sem nenhum erro/limite/symlink.
        rows = self._conn.execute("""SELECT v.* FROM catalog_entries e JOIN catalog_versions v
          ON e.owner=v.owner AND e.root_id=v.root_id AND e.relative_path=v.relative_path AND e.current_revision=v.revision
          WHERE e.owner=? AND e.root_id=? AND e.last_seen_scan<>? AND v.status='present'""",
                                  (owner,root_id,scan_id)).fetchall()
        for row in rows:
            revision = row['revision'] + 1
            self._conn.execute('UPDATE catalog_entries SET current_revision=? WHERE owner=? AND root_id=? AND relative_path=?',
                               (revision,owner,root_id,row['relative_path']))
            fields = tuple(row[k] for k in ('sha256','size','mtime_ns','extension','media_type','category','tags_json'))
            self._conn.execute("""INSERT INTO catalog_versions
              (owner,root_id,relative_path,revision,sha256,size,mtime_ns,extension,media_type,category,tags_json,status,scan_id)
              VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)""", (owner,root_id,row['relative_path'],revision,*fields,'missing',scan_id))
        return len(rows)

    def scan(self, owner: str, root_id: str, *, limits: ScanLimits | None = None) -> ScanReport:
        _platform_support()
        limits = limits or ScanLimits()
        limits.validate()
        # Serializa revogação/scan em conexões distintas; limita duração por orçamento.
        with self._write():
            root = self._root(owner,root_id)
            scan_id = root['latest_scan'] + 1
            walker = _Walker(limits,root['device'])
            try:
                fd = self._matching_root_fd(root)
            except (OSError, AuthorizationError):
                walker.issue('.', 'root_unavailable_or_replaced')
            else:
                try:
                    before = os.fstat(fd)
                    walker.walk(fd)
                    # Caminho raiz mudou durante scan: não usar nenhuma observação desta passagem.
                    try:
                        check_fd = self._matching_root_fd(root)
                    except (OSError, AuthorizationError):
                        walker.issue('.', 'root_changed_during_scan')
                        walker.rows.clear()
                    else:
                        try:
                            if _fingerprint(os.fstat(check_fd)) != _fingerprint(before):
                                walker.issue('.', 'root_changed_during_scan')
                                walker.rows.clear()
                        finally:
                            os.close(check_fd)
                finally:
                    os.close(fd)
            complete = walker.issue_count == 0
            added = sum(self._observation(owner,root_id,scan_id,r) for r in walker.rows)
            missing = self._mark_missing(owner,root_id,scan_id) if complete else 0
            self._conn.execute('UPDATE catalog_roots SET latest_scan=?,latest_complete=? WHERE owner=? AND root_id=?',
                               (scan_id,int(complete),owner,root_id))
            self._conn.execute("""INSERT INTO catalog_scans(owner,root_id,scan_id,complete,files_verified,bytes_read,
              versions_added,missing_marked,entries_seen,issues_json,issue_count) VALUES(?,?,?,?,?,?,?,?,?,?,?)""",
                               (owner,root_id,scan_id,int(complete),len(walker.rows),walker.bytes_read,added,missing,
                                walker.entries_seen,json.dumps([(i.path,i.reason) for i in walker.issues],ensure_ascii=False),walker.issue_count))
            return ScanReport(owner,root_id,scan_id,complete,len(walker.rows),walker.bytes_read,added,missing,
                              walker.entries_seen,tuple(walker.issues),walker.issue_count)

    @staticmethod
    def _item(row):
        return CatalogItem(row['owner'],row['root_id'],row['relative_path'],row['revision'],row['sha256'],row['size'],
                           row['mtime_ns'],row['extension'],row['media_type'],row['category'],tuple(json.loads(row['tags_json'])),
                           row['status'],row['observed_scan_id'],row['latest_scan'],bool(row['latest_complete']))

    def search(self, owner: str, *, root_id: str | None = None, name: str | None = None,
               tag: str | None = None, sha256: str | None = None, include_stale: bool = False,
               limit: int = 100) -> list[CatalogItem]:
        _required(owner,'owner')
        if root_id is not None:
            self._root(owner,root_id)
        if type(limit) is not int or not 1 <= limit <= 10000:
            raise ValueError('limit inválido')
        if name is not None:
            _required(name,'name'); name = _fold(name)
        if tag is not None:
            _required(tag,'tag'); tag = _fold(tag)
        if sha256 is not None and (not isinstance(sha256,str) or re.fullmatch('[0-9a-fA-F]{64}',sha256) is None):
            raise ValueError('sha256 inválido')
        digest = sha256.lower() if sha256 else None
        rows = self._conn.execute("""SELECT v.*, e.last_seen_scan AS observed_scan_id, r.latest_scan,r.latest_complete
          FROM catalog_entries e JOIN catalog_versions v
          ON e.owner=v.owner AND e.root_id=v.root_id AND e.relative_path=v.relative_path AND e.current_revision=v.revision
          JOIN catalog_roots r ON e.owner=r.owner AND e.root_id=r.root_id
          WHERE e.owner=? AND (? IS NULL OR e.root_id=?) AND r.active=1 AND v.status='present'
          AND (? OR e.last_seen_scan=r.latest_scan) AND (? IS NULL OR v.sha256=?) ORDER BY v.root_id,v.relative_path""",
                                  (owner,root_id,root_id,int(include_stale),digest,digest))
        results = []
        for row in rows:
            item = self._item(row)
            if name is not None and name not in _fold(item.relative_path):
                continue
            if tag is not None and tag not in map(_fold,item.proposed_tags):
                continue
            results.append(item)
            if len(results) >= limit:
                break
        return results

    def history(self, owner: str, root_id: str, relative_path: str) -> list[CatalogItem]:
        self._root(owner,root_id)
        path = _relative(relative_path)
        # Histórico de versão preserva o id do scan que criou a observação; não reinterpreta freshness.
        rows = self._conn.execute("""SELECT v.*, v.scan_id AS observed_scan_id,r.latest_scan,r.latest_complete
          FROM catalog_versions v JOIN catalog_roots r ON v.owner=r.owner AND v.root_id=r.root_id
          WHERE v.owner=? AND v.root_id=? AND v.relative_path=? AND r.active=1 ORDER BY v.revision""",
                                  (owner,root_id,path))
        return [self._item(row) for row in rows]

    def latest_report(self, owner: str, root_id: str) -> ScanReport | None:
        root = self._root(owner,root_id)
        row = self._conn.execute("""SELECT s.* FROM catalog_scans s JOIN catalog_roots r
          ON s.owner=r.owner AND s.root_id=r.root_id AND s.scan_id=r.latest_scan
          WHERE s.owner=? AND s.root_id=? AND r.active=1""", (owner,root_id)).fetchone()
        if row is None:
            return None
        return ScanReport(owner,root_id,row['scan_id'],bool(row['complete']),row['files_verified'],row['bytes_read'],
                          row['versions_added'],row['missing_marked'],row['entries_seen'],
                          tuple(ScanIssue(*i) for i in json.loads(row['issues_json'])),row['issue_count'])
