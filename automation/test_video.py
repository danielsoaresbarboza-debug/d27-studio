import shutil
import subprocess
import tempfile
import unittest
import wave
from pathlib import Path
from d27_video import render, probe

@unittest.skipUnless(shutil.which("ffmpeg") and shutil.which("ffprobe"),"FFmpeg missing")
class VideoTests(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory()
        self.root=Path(self.tmp.name)
        self.assets=self.root/"assets"; self.assets.mkdir()
        self.out=self.root/"out"; self.out.mkdir()
        for name,color in [("one",(44,77,90)),("two",(173,126,55))]:
            (self.assets/(name+".ppm")).write_bytes(b"P6\n90 160\n255\n"+bytes(color)*90*160)
        with wave.open(str(self.assets/"voice.wav"),"wb") as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(16000); f.writeframes(b"\0\0"*32000)
        self.plan={"audio":"voice.wav","scenes":[{"asset":"one.ppm","duration":1},{"asset":"two.ppm","duration":1}],
                   "captions":[{"start":0,"end":1,"text":"Teste de legenda"},{"start":1,"end":2,"text":"Versão original"}],
                   "style":"clean","output":"demo.mp4"}
    def tearDown(self): self.tmp.cleanup()
    def test_render_and_validate(self):
        # 3 templates against identical narration; proof on synthetic assets, no public upload.
        for style in ["clean","documentary","accent"]:
            self.plan.update(style=style,output=style+".mp4")
            result=render(self.plan,self.assets,self.out,width=270,height=480)
            self.assertEqual((result["width"],result["height"]),(270,480))
            self.assertAlmostEqual(result["duration"],2,delta=.15)
            self.assertGreater(result["size"],1000)
            p=probe(self.out/(style+".mp4"))
            self.assertEqual({s["codec_name"] for s in p["streams"]},{"h264","aac"})
        self.assertEqual(len(list(self.out.glob("*.mp4"))),3)
        self.assertEqual(len({p.read_bytes() for p in self.out.glob("*.mp4")}),3)
        with self.assertRaises(FileExistsError):render(self.plan,self.assets,self.out,width=270,height=480)
    def test_reject_multitrack_narration(self):
        # Two silent audio streams, each with a different duration.
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","lavfi","-i",
                        "anullsrc=r=16000:cl=mono","-f","lavfi","-i","anullsrc=r=16000:cl=mono",
                        "-filter_complex","[0:a]atrim=duration=1[a];[1:a]atrim=duration=2[b]",
                        "-map","[a]","-map","[b]","-c:a","aac",str(self.assets/"multi.m4a")],check=True)
        self.plan["audio"]="multi.m4a"
        with self.assertRaisesRegex(ValueError,"exactly one audio stream"):
            render(self.plan,self.assets,self.out,width=270,height=480)
        self.assertFalse(list(self.out.glob("*.mp4")))
    def test_quantize_many_short_scenes(self):
        with wave.open(str(self.assets/"voice.wav"),"wb") as f:
            f.setnchannels(1);f.setsampwidth(2);f.setframerate(16000);f.writeframes(b"\0\0"*83200)
        self.plan["scenes"]=[{"asset":"one.ppm","duration":0.26} for _ in range(20)]
        self.plan["captions"]=[]
        result=render(self.plan,self.assets,self.out,width=270,height=480,fps=24)
        self.assertEqual(result["frames"],125)
        self.assertAlmostEqual(result["video_duration"],5.2,delta=1/24+.012)
        self.assertAlmostEqual(result["audio_duration"],5.2,delta=.08)
    def test_reject_traversal(self):
        self.plan["audio"]="../voice.wav"
        with self.assertRaises(ValueError):render(self.plan,self.assets,self.out,width=270,height=480)
    def test_reject_bad_timing_before_output(self):
        self.plan["captions"][0]["end"]=3
        with self.assertRaises(ValueError):render(self.plan,self.assets,self.out,width=270,height=480)
        self.assertFalse(list(self.out.glob("*.mp4")))
    def test_reject_missing_scene_coverage(self):
        self.plan["scenes"][0]["duration"]=0.5
        with self.assertRaises(ValueError):render(self.plan,self.assets,self.out,width=270,height=480)
    def test_reject_output_path(self):
        self.plan["output"]="../escape.mp4"
        with self.assertRaises(ValueError):render(self.plan,self.assets,self.out,width=270,height=480)
if __name__=="__main__":unittest.main()
