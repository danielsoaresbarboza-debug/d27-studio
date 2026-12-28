"""Cross-module contract proof with invented data; not live D27 E2E."""
import hashlib
import shutil
import tempfile
import wave
import unittest
from pathlib import Path
from d27_memory import MemoryStore
from d27_workflow import WorkflowQueue, Conflict
from d27_video import render, probe

@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"),"FFmpeg missing")
class IntegratedProof(unittest.TestCase):
    def test_document_to_verified_video_with_reopen_and_external_approval(self):
        with tempfile.TemporaryDirectory() as path:
            root=Path(path); assets=root/"assets";assets.mkdir();out=root/"out";out.mkdir()
            owner="demo-owner"
            with MemoryStore(root/"memory.sqlite") as mem:
                mem.put_document(owner,"decision-demo",title="Regra editorial",body="Vídeos precisam de revisão e legendas sincronizadas.",authority="approved")
                mem.put_document(owner,"visual-demo",title="Banco visual",body="Use imagens próprias autorizadas.",authority="reference")
                mem.add_link(owner,"decision-demo","visual-demo",relation="related")
                hit=mem.search(owner,"revisão legendas",authority="approved")[0]
                self.assertTrue(mem.verify_citation(owner,hit))
                self.assertFalse(mem.verify_citation("other-owner",hit))
                snapshot={"citation":hit.citation,"hash":hit.content_hash,"source":hit.source_id}
                queue=WorkflowQueue(root/"jobs.sqlite")
                job=queue.enqueue(owner,"demo-v1",{"type":"render","source":snapshot})
                self.assertEqual(queue.enqueue(owner,"demo-v1",{"type":"render","source":snapshot})["id"], job["id"])
                claim=queue.claim(owner,"render-worker",lease_seconds=120)
                self.assertEqual(claim["id"],job["id"])
                # Actual local rendering from original, synthetic test assets (silent WAV).
                (assets/"card.ppm").write_bytes(b"P6\n90 160\n255\n"+bytes([30,70,84])*90*160)
                with wave.open(str(assets/"test.wav"),"wb") as f:
                    f.setnchannels(1);f.setsampwidth(2);f.setframerate(16000);f.writeframes(b"\0\0"*32000)
                plan={"audio":"test.wav","scenes":[{"asset":"card.ppm","duration":2}],
                      "captions":[{"start":0,"end":2,"text":"D27 — teste de integração"}],"style":"clean","output":"demo.mp4"}
                rendered=render(plan,assets,out)
                output=out/"demo.mp4"
                digest=hashlib.sha256(output.read_bytes()).hexdigest()
                result={"sha256":digest,"media":{k:v for k,v in rendered.items() if k!="file"},"citation":snapshot}
                queue.submit(owner,job["id"],"render-worker",claim["fence"],result=result,
                             tests_passed=True,test_evidence="ffprobe checked H264/AAC, 1080x1920, 2 seconds")
                # Re-open the workflow store as if process restarted before review.
                queue=WorkflowQueue(root/"jobs.sqlite")
                self.assertEqual(queue.get(owner,job["id"])["status"],"reviewing")
                independent_probe=probe(output)
                self.assertEqual({x["codec_name"] for x in independent_probe["streams"]},{"h264","aac"})
                self.assertEqual(hashlib.sha256(output.read_bytes()).hexdigest(),digest)
                self.assertTrue(mem.verify_citation(owner,hit))
                self.assertTrue(any(s["codec_type"]=="video" and s["width"]==1080 and s["height"]==1920 for s in independent_probe["streams"]))
                with self.assertRaises(Conflict):
                    queue.review(owner,job["id"],"render-worker",claim["fence"],approved=True,evidence="self review")
                final=queue.review(owner,job["id"],"test-reviewer",claim["fence"],approved=True,evidence=f"verified test artifact SHA256 {digest}")
                self.assertEqual(final["status"],"completed")
                # This separate job simulates an external action request; cannot proceed without manual gate.
                publication=queue.enqueue(owner,"publication-v1",{"artifact":digest},requires_approval=True)
                ext=queue.claim(owner,"preparer")
                self.assertEqual(ext["id"],publication["id"])
                queue.submit(owner,ext["id"],"preparer",ext["fence"],result={"artifact":digest},
                             tests_passed=True,test_evidence="verified hash")
                pending=queue.review(owner,ext["id"],"reviewer",ext["fence"],approved=True,evidence="test policy check")
                self.assertEqual(pending["status"],"awaiting_approval")
                self.assertEqual(queue.get(owner,publication["id"])["status"],"awaiting_approval")
                # Source revision invalidates the old citation for new work.
                mem.put_document(owner,"decision-demo",title="Regra editorial",body="Vídeos precisam de revisão, legenda e capa.",authority="approved",expected_revision=hit.revision)
                self.assertFalse(mem.verify_citation(owner,hit))
                self.assertTrue(mem.verify_citation(owner,hit,require_current=False))
                self.assertGreaterEqual(len(queue.audit(owner,job["id"])),4)

if __name__=="__main__":unittest.main()
