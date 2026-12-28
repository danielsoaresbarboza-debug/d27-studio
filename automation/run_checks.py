"""Produce repeatable local pilot evidence. Exit nonzero for any failed/skipped test.
Not a production security audit or a claim of integration with the installed Studio.
"""
from __future__ import annotations
import datetime, hashlib, json, os, re, shutil, subprocess, sys
from pathlib import Path

root=Path(__file__).resolve().parent
files=sorted([*root.glob("d27_*.py"),*root.glob("test_*.py"),Path(__file__).resolve()])
base={"generated_at_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),
      "scope":"isolated synthetic pilot; no real Studio, Supabase, Drive, Instagram or AI connector",
      "python":sys.version.split()[0],
      "source_sha256":{f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in files}}
if not all(shutil.which(tool) for tool in ("ffmpeg","ffprobe")):
    base.update(status="BLOCKED",reason="Install FFmpeg and FFprobe; no media tests executed.")
    print(json.dumps(base,ensure_ascii=False,indent=2))
    sys.exit(1)
env={**os.environ,"PYTHONDONTWRITEBYTECODE":"1"}
report=subprocess.run([sys.executable,"-m","unittest","discover","-v"],cwd=root,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
count=re.search(r"Ran (\d+) tests? in ([\d.]+)s",report.stdout)
passed=sum(line.endswith(" ... ok") for line in report.stdout.splitlines())
expected=int(count.group(1)) if count else 0
base.update(status="PASS" if report.returncode==0 and expected>0 and passed==expected else "FAIL",
            tests=expected,passed=passed,returncode=report.returncode,
            seconds=float(count.group(2)) if count else None,
            ffmpeg=subprocess.run(["ffmpeg","-version"],check=True,capture_output=True,text=True).stdout.splitlines()[0],
            raw_test_output=report.stdout)
print(json.dumps(base,ensure_ascii=False,indent=2))
sys.exit(0 if base["status"]=="PASS" else 1)
