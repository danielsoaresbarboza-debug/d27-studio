"""Testes de memória com fontes e proprietários sintéticos."""
from dataclasses import replace
from pathlib import Path
import tempfile
import unittest

from d27_memory import MemoryStore, RevisionConflict


class MemoryTests(unittest.TestCase):
    def setUp(self):
        self.store = MemoryStore()
        self.addCleanup(self.store.close)

    def put(self, source="note-a", owner="owner-a", **kwargs):
        payload = {"title": "Calendário", "body": "Produção editorial.\n\nPlanejar publicação diária.",
                   "source_uri": "local://synthetic/doc-a", "authority": "draft"}
        payload.update(kwargs)
        return self.store.put_document(owner, source, **payload)

    def test_idempotent_reimport_does_not_create_duplicate_versions(self):
        one = self.put()
        two = self.put()
        self.assertEqual(one, two)
        self.assertEqual(1, len(self.store.history("owner-a", "note-a")))
        self.assertEqual(1, len(self.store.search("owner-a", "publicação")))
        self.assertEqual(64, len(one.content_hash))

    def test_versioning_removes_stale_search_but_preserves_history(self):
        v1 = self.put()
        old_hit = self.store.search("owner-a", "diária")[0]
        v2 = self.put(body="Novo procedimento: revisão mensal.", expected_revision=1)
        self.assertEqual(2, v2.revision)
        self.assertNotEqual(v1.content_hash, v2.content_hash)
        self.assertEqual([], self.store.search("owner-a", "diária"))
        self.assertEqual(2, self.store.search("owner-a", "mensal")[0].revision)
        self.assertEqual([v1, v2], self.store.history("owner-a", "note-a"))
        self.assertFalse(self.store.verify_citation("owner-a", old_hit))
        self.assertTrue(self.store.verify_citation("owner-a", old_hit, require_current=False))
        self.assertEqual(v1, self.store.get_revision("owner-a", "note-a", 1))

    def test_cas_prevents_stale_write(self):
        self.put(expected_revision=0)
        self.put(body="Atualizado", expected_revision=1)
        with self.assertRaises(RevisionConflict):
            self.put(body="Dado antigo", expected_revision=1)
        self.assertEqual("Atualizado", self.store.get_document("owner-a", "note-a").body)
        self.assertEqual(2, len(self.store.history("owner-a", "note-a")))

    def test_complete_term_relevance_and_accent_insensitive_search(self):
        self.put("best", title="Produção", body="Checklist: publicação editorial da semana.")
        self.put("weaker", title="Pauta", body="Publicação de imagem.")
        self.put("substring", title="Diversos", body="Uma republicação e anotações.")
        hits = self.store.search("owner-a", "publicacao editorial")
        self.assertEqual(["best", "weaker"], [hit.source_id for hit in hits])
        self.assertGreater(hits[0].score, hits[1].score)

    def test_exact_excerpt_offsets_and_provenance(self):
        doc = self.put(body="  Parágrafo não importante.\n\n  Produção 🧪 e publicação diária. \n\nFinal.")
        hit = self.store.search("owner-a", "publicação diária")[0]
        self.assertEqual("Produção 🧪 e publicação diária.", hit.excerpt)
        self.assertEqual(hit.excerpt, doc.body[hit.start:hit.end])
        self.assertEqual(doc.content_hash, hit.content_hash)
        self.assertEqual(doc.source_uri, hit.source_uri)
        self.assertEqual(f"note-a@r1:{hit.start}-{hit.end}", hit.citation)
        self.assertTrue(self.store.verify_citation("owner-a", hit))
        self.assertFalse(self.store.verify_citation("owner-a", replace(hit, excerpt="inventado")))
        self.assertFalse(self.store.verify_citation("owner-a", replace(hit, end=999)))
        self.assertFalse(self.store.verify_citation("owner-a", replace(hit, source_uri="fake://ref")))

    def test_multiple_owners_same_source_no_cross_leak(self):
        one = self.put(owner="owner-a", body="Segredo sintético um")
        two = self.put(owner="owner-b", body="Segredo sintético dois")
        self.assertNotEqual(one.body, two.body)
        self.assertEqual([], self.store.search("owner-a", "dois"))
        self.assertEqual([], self.store.search("owner-b", "um"))
        self.assertEqual([], self.store.history("owner-c", "note-a"))
        self.assertIsNone(self.store.get_revision("owner-c", "note-a", 1))
        self.assertEqual(one, self.store.get_document("owner-a", "note-a"))
        hit = self.store.search("owner-a", "segredo")[0]
        self.assertFalse(self.store.verify_citation("owner-b", hit))

    def test_links_idempotency_backlinks_and_owner_scope(self):
        self.put("a")
        self.put("b")
        self.put("c", owner="owner-b")
        self.assertTrue(self.store.add_link("owner-a", "a", "b", relation="depends_on"))
        self.assertFalse(self.store.add_link("owner-a", "a", "b", relation="depends_on"))
        self.assertEqual([("a", "b", "depends_on")], self.store.links("owner-a", "a"))
        self.assertEqual([("a", "b", "depends_on")], self.store.links("owner-a", "b", incoming=True))
        with self.assertRaises(LookupError):
            self.store.add_link("owner-a", "a", "c")
        self.assertEqual([], self.store.links("owner-b", "c"))

    def test_revocation_idempotent_and_invisible_in_current_lookup(self):
        self.put("a", body="Pauta exercício criatividade")
        self.put("b", body="Imagem teste")
        self.store.add_link("owner-a", "b", "a")
        self.assertEqual(1, len(self.store.search("owner-a", "criatividade")))
        rev = self.store.revoke_document("owner-a", "a", expected_revision=1)
        self.assertFalse(rev.active)
        self.assertEqual(rev, self.store.revoke_document("owner-a", "a"))
        self.assertIsNone(self.store.get_document("owner-a", "a"))
        self.assertEqual([], self.store.search("owner-a", "criatividade"))
        self.assertEqual([], self.store.links("owner-a", "b"))
        self.assertEqual([], self.store.links("owner-a", "a", incoming=True))
        self.assertEqual([True, False], [v.active for v in self.store.history("owner-a", "a")])
        with self.assertRaises(LookupError):
            self.store.add_link("owner-a", "b", "a")

    def test_approved_document_requires_explicit_revision_and_authority(self):
        v1 = self.put(authority="approved")
        self.assertEqual(v1, self.put(authority="approved"))
        with self.assertRaises(RevisionConflict):
            self.put(body="Texto IA", authority="draft", expected_revision=1)
        with self.assertRaises(RevisionConflict):
            self.put(body="Texto IA", authority="approved")
        v2 = self.put(body="Alteração aprovada", authority="approved", expected_revision=1)
        self.assertEqual(2, v2.revision)
        self.put("draft-only", body="Alteração sugerida", authority="draft")
        self.assertEqual(["note-a"], [h.source_id for h in self.store.search("owner-a", "alteração", authority="approved")])

    def test_revoked_approved_document_cannot_be_downgraded(self):
        v1 = self.put(authority="approved")
        with self.assertRaises(RevisionConflict):
            self.store.revoke_document("owner-a", "note-a")
        self.assertEqual(v1, self.store.get_document("owner-a", "note-a"))
        tombstone = self.store.revoke_document("owner-a", "note-a", expected_revision=1)
        self.assertFalse(tombstone.active)
        self.assertEqual("approved", tombstone.authority)
        with self.assertRaises(RevisionConflict):
            self.put(body="Tentativa de bypass", authority="draft", expected_revision=2)
        with self.assertRaises(RevisionConflict):
            self.put(body="Tentativa sem CAS", authority="approved")
        with self.assertRaises(RevisionConflict):
            self.put(body="CAS obsoleto", authority="approved", expected_revision=1)
        self.assertIsNone(self.store.get_document("owner-a", "note-a"))
        v3 = self.put(body="Reativação aprovada", authority="approved", expected_revision=2)
        self.assertTrue(v3.active)
        self.assertEqual(3, v3.revision)
        self.assertEqual(["approved"] * 3, [v.authority for v in self.store.history("owner-a", "note-a")])

    def test_revoked_links_do_not_resurrect_after_reactivation(self):
        self.put("a")
        self.put("b")
        self.put("c")
        self.store.add_link("owner-a", "a", "b")
        self.store.add_link("owner-a", "c", "a")
        self.store.add_link("owner-a", "b", "c")
        self.store.revoke_document("owner-a", "a")
        self.put("a", expected_revision=2)
        self.assertEqual([], self.store.links("owner-a", "a"))
        self.assertEqual([], self.store.links("owner-a", "a", incoming=True))
        self.assertEqual([("b", "c", "related")], self.store.links("owner-a", "b"))
        self.assertTrue(self.store.add_link("owner-a", "a", "b"))

    def test_long_paragraph_offsets_title_only_and_empty_body(self):
        body = "palavra " * 180 + "marcador singular"
        doc = self.put(body=body)
        hit = self.store.search("owner-a", "marcador singular")[0]
        self.assertLessEqual(len(hit.excerpt), 500)
        self.assertEqual(hit.excerpt, body[hit.start:hit.end])
        self.assertEqual(doc.content_hash, hit.content_hash)
        self.put("empty", title="Vocabulário", body="")
        hit_empty = self.store.search("owner-a", "vocabulário")[0]
        self.assertEqual("", hit_empty.excerpt)
        self.assertTrue(self.store.verify_citation("owner-a", hit_empty))

    def test_invalid_arguments_and_sql_injection_not_interpreted(self):
        self.put()
        self.assertEqual([], self.store.search("owner-a' OR 1=1 --", "publicação"))
        self.assertEqual([], self.store.search("owner-a", "!!!"))
        with self.assertRaises(ValueError):
            self.store.search("", "publicação")
        with self.assertRaises(ValueError):
            self.store.search("owner-a", "publicação", limit=0)
        with self.assertRaises(ValueError):
            self.put(authority="unknown")
        self.assertEqual(1, len(self.store.history("owner-a", "note-a")))

    def test_file_restart_persistence_and_noop(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "memory.sqlite3"
            with MemoryStore(path) as first:
                doc = first.put_document("a", "stable", title="Doc", body="Teste sintético persistente.")
            with MemoryStore(path) as second:
                self.assertEqual(doc, second.get_document("a", "stable"))
                self.assertEqual(doc, second.put_document("a", "stable", title="Doc", body="Teste sintético persistente."))
                self.assertEqual(1, len(second.history("a", "stable")))
                self.assertEqual(1, len(second.search("a", "persistente")))


if __name__ == "__main__":
    unittest.main(verbosity=2)
