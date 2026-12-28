"""Catálogo: fixtures sintéticas criadas exclusivamente em TemporaryDirectory."""
import hashlib
import os
from pathlib import Path
import sqlite3
import tempfile
import unittest
from unittest.mock import patch

from d27_catalog import AuthorizationError, CatalogStore, ScanLimits


@unittest.skipUnless(os.name == 'posix' and hasattr(os, 'O_NOFOLLOW'), 'scanner piloto POSIX')
class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.base = Path(self.temp.name)
        self.root = self.base / 'autorizado'
        self.root.mkdir()
        self.outside = self.base / 'fora'
        self.outside.mkdir()
        self.database = self.base / 'catalog.sqlite3'
        self.store = CatalogStore(self.database)
        self.addCleanup(self.store.close)

    def register(self, owner='A', root_id='root', path=None):
        return self.store.register_root(owner, root_id, self.root if path is None else path, authorized=True)

    def write(self, relative, content=b'sintetico'):
        p = self.root / relative
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(content)
        return p

    def test_explicit_registration_and_idempotent_root(self):
        with self.assertRaises(AuthorizationError):
            self.store.register_root('A','root',self.root)
        with self.assertRaises(AuthorizationError):
            self.store.scan('A','root')
        self.assertTrue(self.register())
        self.assertFalse(self.register())
        with self.assertRaises(AuthorizationError):
            self.register(root_id='other')
        with self.assertRaises(AuthorizationError):
            self.register(path=self.outside)
        self.assertEqual([],self.store.search('A'))

    def test_read_only_aliases_dedup_and_classification(self):
        self.register()
        a = self.write('roteiros/Planejamento.md', b'ABC')
        b = self.write('referências/Copia.txt', b'ABC')
        c = self.write('posts/Separado.mp4', b'video-ficticio')
        before = {p: (p.read_bytes(), p.stat().st_mtime_ns) for p in (a,b,c)}
        report = self.store.scan('A','root')
        self.assertTrue(report.complete)
        self.assertEqual(3,report.files_verified)
        self.assertEqual(3,report.versions_added)
        digest = hashlib.sha256(b'ABC').hexdigest()
        aliases = self.store.search('A',sha256=digest)
        self.assertEqual({'roteiros/Planejamento.md','referências/Copia.txt'}, {i.relative_path for i in aliases})
        self.assertEqual({digest},{i.sha256 for i in aliases})
        with sqlite3.connect(self.database) as db:
            self.assertEqual(2,db.execute('SELECT count(*) FROM catalog_blobs WHERE owner=?',('A',)).fetchone()[0])
        self.assertEqual(['referências/Copia.txt'],[i.relative_path for i in self.store.search('A',tag='REFERÊNCIA')])
        self.assertEqual(['roteiros/Planejamento.md'],[i.relative_path for i in self.store.search('A',tag='roteiro', name='planejamento')])
        self.assertEqual('video/mp4',self.store.search('A',tag='video')[0].media_type)
        self.assertEqual(('A','root',aliases[0].relative_path,1,digest),aliases[0].provenance)
        self.assertEqual(before,{p:(p.read_bytes(),p.stat().st_mtime_ns) for p in (a,b,c)})
        self.assertEqual({a,b,c},{p for p in self.root.rglob('*') if p.is_file()})
        self.assertEqual(report,self.store.latest_report('A','root'))

    def test_unchanged_reimport_is_noop_but_updates_scan_freshness(self):
        self.register(); self.write('note.md')
        one = self.store.scan('A','root'); two = self.store.scan('A','root')
        self.assertEqual(1,one.versions_added)
        self.assertEqual(0,two.versions_added)
        self.assertEqual(1,len(self.store.history('A','root','note.md')))
        current = self.store.search('A')[0]
        self.assertEqual(two.scan_id,current.observed_scan_id)
        self.assertTrue(current.observed_in_latest_scan)

    def test_same_size_same_mtime_edit_new_revision(self):
        self.register(); p = self.write('note.md',b'abc')
        self.store.scan('A','root'); old = self.store.search('A')[0]
        before = p.stat()
        p.write_bytes(b'xyz')  # same size and restored timestamp, must rehash.
        os.utime(p,ns=(before.st_atime_ns,before.st_mtime_ns))
        new_report = self.store.scan('A','root')
        history = self.store.history('A','root','note.md')
        self.assertEqual(2,len(history))
        self.assertEqual(1,new_report.versions_added)
        self.assertEqual(old.size,history[-1].size)
        self.assertEqual(old.mtime_ns,history[-1].mtime_ns)
        self.assertNotEqual(old.sha256,history[-1].sha256)
        self.assertEqual([],self.store.search('A',sha256=old.sha256))
        self.assertEqual(2,self.store.search('A')[0].revision)

    def test_missing_after_complete_scan_and_reappearance_history(self):
        self.register(); p = self.write('a.md')
        self.store.scan('A','root'); p.unlink()
        report = self.store.scan('A','root')
        self.assertTrue(report.complete)
        self.assertEqual(1,report.missing_marked)
        self.assertEqual([],self.store.search('A',include_stale=True))
        self.assertEqual(['present','missing'],[i.status for i in self.store.history('A','root','a.md')])
        self.write('a.md'); self.store.scan('A','root')
        self.assertEqual(['present','missing','present'],[i.status for i in self.store.history('A','root','a.md')])
        self.assertEqual(3,self.store.search('A')[0].revision)

    def test_rename_keeps_old_history_and_new_alias_without_automatic_merge(self):
        self.register(); p = self.write('before.md')
        self.store.scan('A','root'); original = self.store.search('A')[0]
        p.rename(self.root/'after.md')
        self.store.scan('A','root')
        self.assertEqual(['after.md'], [i.relative_path for i in self.store.search('A',sha256=original.sha256)])
        self.assertEqual('missing',self.store.history('A','root','before.md')[-1].status)
        self.assertEqual('present',self.store.history('A','root','after.md')[-1].status)

    def test_symlinks_and_partial_scan_do_not_read_outside_or_mark_absence(self):
        self.register(); p = self.write('before.txt',b'old')
        self.store.scan('A','root')
        secret = self.outside/'outside.txt'; secret.write_bytes(b'outside-synthetic')
        p.unlink(); p.symlink_to(secret)
        (self.root/'directory-link').symlink_to(self.outside,target_is_directory=True)
        good = self.write('ok.txt',b'ok')
        report = self.store.scan('A','root')
        self.assertFalse(report.complete)
        self.assertEqual(2,report.bytes_read)
        self.assertEqual(1,report.files_verified)
        self.assertEqual(0,report.missing_marked)
        self.assertEqual(['ok.txt'],[i.relative_path for i in self.store.search('A')])
        self.assertEqual([],self.store.search('A',sha256=hashlib.sha256(secret.read_bytes()).hexdigest()))
        stale = self.store.search('A',name='before',include_stale=True)[0]
        self.assertFalse(stale.observed_in_latest_scan)
        self.assertFalse(stale.latest_scan_complete)
        self.assertEqual(['present'],[i.status for i in self.store.history('A','root','before.txt')])
        self.assertEqual({'before.txt','directory-link'},{i.path for i in report.issues if i.reason=='symlink_skipped'})
        self.assertTrue(p.is_symlink()); self.assertTrue(good.exists())

    def test_linked_ancestor_traversal_and_root_replacement(self):
        linked = self.base/'root-link'; linked.symlink_to(self.root,target_is_directory=True)
        with self.assertRaises(AuthorizationError):
            self.register(path=linked)
        with self.assertRaises(AuthorizationError):
            self.register(path=linked/'child')
        with self.assertRaises(ValueError):
            self.register(path=f'{self.root}/../fora')
        with self.assertRaises(ValueError):
            self.register(path='/')
        self.register(); self.write('old.txt'); self.store.scan('A','root')
        self.root.rename(self.base/'old-root')
        self.root.mkdir()
        (self.root/'new.txt').write_bytes(b'new-synthetic')
        report = self.store.scan('A','root')
        self.assertFalse(report.complete)
        self.assertEqual(0,report.bytes_read)
        self.assertEqual([],self.store.search('A'))
        self.assertEqual('root_unavailable_or_replaced',report.issues[0].reason)
        with self.assertRaises(ValueError):
            self.store.history('A','root','../outside.txt')

    def test_hardlink_and_fifo_not_read(self):
        self.register()
        target = self.outside/'target.txt'; target.write_bytes(b'fixture-outside')
        os.link(target,self.root/'hardlink.txt')
        os.mkfifo(self.root/'pipe')
        self.write('ok.txt',b'a')
        report = self.store.scan('A','root')
        self.assertFalse(report.complete)
        self.assertEqual(1,report.bytes_read)
        self.assertEqual(['ok.txt'],[i.relative_path for i in self.store.search('A')])
        self.assertEqual({'hardlink_skipped','non_regular_skipped'},{i.reason for i in report.issues})

    def test_file_size_total_bytes_entry_and_depth_limits(self):
        self.register()
        self.write('small.txt',b'123')
        self.write('big.txt',b'1234567')
        self.write('one/two/deep.txt',b'12')
        limited = self.store.scan('A','root',limits=ScanLimits(max_file_bytes=4,max_depth=1))
        self.assertFalse(limited.complete)
        self.assertEqual(3,limited.bytes_read)
        self.assertTrue({'file_size_limit','depth_limit'} <= {i.reason for i in limited.issues})
        total = self.store.scan('A','root',limits=ScanLimits(max_total_bytes=5))
        self.assertFalse(total.complete)
        self.assertLessEqual(total.bytes_read,5)
        self.assertIn('total_bytes_limit',{i.reason for i in total.issues})
        entries = self.store.scan('A','root',limits=ScanLimits(max_entries=1))
        self.assertFalse(entries.complete)
        self.assertEqual(1,entries.entries_seen)
        self.assertIn('entry_limit',{i.reason for i in entries.issues})
        files = self.store.scan('A','root',limits=ScanLimits(max_files=1))
        self.assertFalse(files.complete)
        self.assertLessEqual(files.files_verified,1)
        self.assertIn('file_count_limit',{i.reason for i in files.issues})

    def test_concurrent_file_mutation_conservatively_rejected(self):
        self.register(); p = self.write('changing.txt',b'abc')
        original_read = os.read
        already = False
        def modify_during_read(fd,size):
            nonlocal already
            data = original_read(fd,size)
            if not already:
                already = True
                p.write_bytes(b'xyz')
            return data
        with patch('d27_catalog.os.read',side_effect=modify_during_read):
            report = self.store.scan('A','root')
        self.assertFalse(report.complete)
        self.assertIn('file_changed_during_read',{i.reason for i in report.issues})
        self.assertEqual(0,report.files_verified)
        self.assertEqual([],self.store.search('A'))

    def test_owner_isolation_revocation_and_history(self):
        self.register(); a = self.write('alpha.txt',b'owner-a')
        self.register(owner='B',path=self.outside)
        (self.outside/'beta.txt').write_bytes(b'owner-b')
        self.store.scan('A','root'); self.store.scan('B','root')
        self.assertEqual(['alpha.txt'],[i.relative_path for i in self.store.search('A')])
        self.assertEqual(['beta.txt'],[i.relative_path for i in self.store.search('B')])
        self.assertEqual([],self.store.search('C'))
        with self.assertRaises(AuthorizationError):
            self.store.history('C','root','alpha.txt')
        with self.assertRaises(AuthorizationError):
            self.store.scan('C','root')
        self.assertTrue(self.store.revoke_root('A','root'))
        self.assertFalse(self.store.revoke_root('A','root'))
        self.assertEqual([],self.store.search('A',include_stale=True))
        with self.assertRaises(AuthorizationError):
            self.store.history('A','root','alpha.txt')
        with self.assertRaises(AuthorizationError):
            self.store.latest_report('A','root')
        with self.assertRaises(AuthorizationError):
            self.store.scan('A','root')
        with self.assertRaises(AuthorizationError):
            self.register()
        self.assertTrue(a.exists())
        self.assertEqual(['beta.txt'],[i.relative_path for i in self.store.search('B')])

    def test_restart_keeps_scope_and_current_revision(self):
        self.register(); self.write('example.md'); first = self.store.scan('A','root')
        with CatalogStore(self.database) as reopened:
            self.assertEqual(first,reopened.latest_report('A','root'))
            self.assertEqual(1,reopened.search('A')[0].revision)
            self.assertEqual([],reopened.search('different'))
            self.assertEqual(0,reopened.scan('A','root').versions_added)

    def test_db_inside_root_rejected_and_invalid_filters(self):
        with CatalogStore(self.root/'inside.sqlite3') as local:
            with self.assertRaises(ValueError):
                local.register_root('A','root',self.root,authorized=True)
        self.register()
        with self.assertRaises(ValueError):
            self.store.search('A',sha256='not valid')
        with self.assertRaises(ValueError):
            self.store.scan('A','root',limits=ScanLimits(max_entries=0))
        self.assertEqual([],self.store.search("A' OR 1=1--"))


if __name__ == '__main__':
    unittest.main(verbosity=2)
