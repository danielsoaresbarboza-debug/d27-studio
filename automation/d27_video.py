"""Local, offline render proof. No AI, no external media fetching, no publishing.
Inputs must be authorized files in an operator-controlled directory.
"""
from __future__ import annotations
import json, math, os, re, shutil, subprocess, tempfile
from pathlib import Path
from fractions import Fraction

STYLES = {
    "clean": {"font": 45, "margin": 270, "color": "&H00FFFFFF", "back": "&HBC101010"},
    "documentary": {"font": 43, "margin": 300, "color": "&H00E8E8E8", "back": "&HBC202020"},
    "accent": {"font": 47, "margin": 250, "color": "&H0046E2FF", "back": "&HBC141414"},
}
IMAGE = {".png", ".jpg", ".jpeg", ".ppm", ".webp"}
VIDEO = {".mp4", ".mov", ".mkv", ".webm"}
AUDIO = {".wav", ".mp3", ".m4a", ".aac", ".flac", ".ogg"}

def run(command, cwd=None):
    result = subprocess.run(command, cwd=cwd, check=False, stdout=subprocess.PIPE,
                            stderr=subprocess.PIPE, text=True, timeout=300)
    if result.returncode:
        raise RuntimeError(f"Media processing failed ({result.returncode}): {result.stderr[-1200:]}")
    return result.stdout

def safe_input(root, relative, extensions):
    raw = Path(relative)
    if raw.is_absolute() or ".." in raw.parts:
        raise ValueError("Use local relative asset paths")
    path = (root / raw).resolve(strict=True)
    if not path.is_relative_to(root) or not path.is_file() or path.suffix.lower() not in extensions:
        raise ValueError("Asset outside authorized directory or unsupported type")
    return path

def probe(path):
    return json.loads(run(["ffprobe","-v","error","-protocol_whitelist","file,pipe",
                           "-show_streams","-show_format","-of","json",str(path)]))

def duration(data):
    value=float(data["format"]["duration"])
    if not math.isfinite(value) or value <= 0 or value > 300:
        raise ValueError("Duration must be 0–300s")
    return value

def stream_duration(stream):
    try:
        value=float(stream["duration"])
    except (KeyError, ValueError, TypeError) as exc:
        raise ValueError("Stream duration is not measurable") from exc
    if not math.isfinite(value) or value <= 0 or value > 301:
        raise ValueError("Invalid stream duration")
    return value

def finite_number(value):
    if isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value):
        raise ValueError("Invalid numeric timing")
    return float(value)

def srt_time(secs):
    millis = round(secs*1000)
    return f"{millis//3600000:02d}:{millis//60000%60:02d}:{millis//1000%60:02d},{millis%1000:03d}"

def write_captions(path, captions, total):
    if not isinstance(captions,list) or len(captions)>400:
        raise ValueError("Invalid captions")
    previous=0.0
    parts=[]
    for i, c in enumerate(captions,1):
        start,end=finite_number(c["start"]),finite_number(c["end"])
        txt=c["text"]
        if not (previous <= start < end <= total+0.001) or end-start<0.05:
            raise ValueError("Captions must be ordered, nonoverlapping and in audio bounds")
        if not isinstance(txt,str) or not txt.strip() or len(txt)>160 or re.search(r"[<>\{\}\\\x00-\x08\x0b-\x1f]",txt):
            raise ValueError("Caption must be plain text ≤160 chars")
        txt=" ".join(txt.split())
        parts.append(f"{i}\n{srt_time(start)} --> {srt_time(end)}\n{txt}\n\n")
        previous=end
    path.write_text("".join(parts),encoding="utf-8")

def render(manifest, assets_root, output_root, *, width=1080, height=1920, fps=30):
    """Render one approved plan into a fresh MP4. Captions are supplied, not transcribed.
    All visual clips are decorative; only the provided narration is used as audio.
    Returns measured metadata. Output file is never overwritten.
    """
    if not (shutil.which("ffmpeg") and shutil.which("ffprobe")):
        raise RuntimeError("FFmpeg and FFprobe required")
    if not (isinstance(width,int) and isinstance(height,int) and 160<=width<=1080 and
            160<=height<=1920 and width%2==height%2==0 and width*16==height*9 and fps in (24,25,30)):
        raise ValueError("Use a supported even 9:16 resolution and 24/25/30 fps")
    root=Path(assets_root).resolve(strict=True)
    out=Path(output_root).resolve(strict=True)
    if not root.is_dir() or not out.is_dir():raise ValueError("Directories needed")
    output=manifest["output"]
    if not isinstance(output,str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,80}\.mp4",output):
        raise ValueError("Output must be a safe MP4 filename")
    target=out/output
    if os.path.lexists(target):raise FileExistsError(target)
    style=STYLES.get(manifest["style"])
    if not style:raise ValueError("Unknown template")
    audio=safe_input(root,manifest["audio"],AUDIO)
    a=probe(audio)
    narrations=[s for s in a["streams"] if s["codec_type"]=="audio"]
    if len(narrations)!=1:
        raise ValueError("Narration must contain exactly one audio stream; select a track before importing")
    total=stream_duration(narrations[0])
    if total>300:raise ValueError("Duration must be 0–300s")
    scenes=manifest["scenes"]
    if not isinstance(scenes,list) or not (1<=len(scenes)<=80):raise ValueError("Invalid scene count")
    prepared=[]
    for scene in scenes:
        length=finite_number(scene["duration"])
        if not 0.25<=length<=300:raise ValueError("Invalid scene duration")
        visual=safe_input(root,scene["asset"],IMAGE|VIDEO)
        p=probe(visual)
        if not any(s["codec_type"]=="video" for s in p["streams"]):
            raise ValueError("Visual asset must contain video or image")
        prepared.append((visual,length))
    if abs(sum(t for _,t in prepared)-total)>max(1/fps,0.04):
        raise ValueError("Scene durations must match narration within one frame")
    common=["ffmpeg","-nostdin","-hide_banner","-loglevel","error","-y"]
    with tempfile.TemporaryDirectory(prefix=".d27-render-",dir=out) as temp:
        tmp=Path(temp)
        write_captions(tmp/"captions.srt",manifest.get("captions",[]),total)
        concat=[]
        # Quantize cumulative boundaries, not each scene independently. This keeps
        # long batches of short cuts from accumulating frame rounding errors.
        elapsed=0.0
        prior_frame=0
        target_frames=math.ceil(total*fps-1e-9)
        for i,(visual,seconds) in enumerate(prepared):
            elapsed+=seconds
            end_frame=target_frames if i==len(prepared)-1 else round(elapsed*fps)
            frames=end_frame-prior_frame
            if frames<1:raise ValueError("Invalid frame allocation")
            prior_frame=end_frame
            name=f"scene_{i:03d}.mp4"
            loops=["-loop","1"] if visual.suffix.lower() in IMAGE else ["-stream_loop","-1"]
            vf=f"scale={width}:{height}:force_original_aspect_ratio=increase,crop={width}:{height},setsar=1,fps={fps}"
            run(common+["-protocol_whitelist","file,pipe"]+loops+["-i",str(visual),"-frames:v",str(frames),
                        "-map","0:v:0","-an","-vf",vf,"-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p",
                        "-threads","2",name],cwd=tmp)
            concat.append(f"file '{name}'\n")
        (tmp/"concat.txt").write_text("".join(concat),encoding="ascii")
        filters=[]
        if manifest.get("captions"):
            # Subtitle resolution is the ASS default; specify style in normalized 288px heights.
            fs=max(14,round(style["font"]*288/1920))
            # FFmpeg/libass default PlayResY=288; use safe bottom margin in same units.
            margin=round(style["margin"]*288/1920)
            filters=["-vf",f"subtitles=captions.srt:force_style='FontName=DejaVu Sans,FontSize={fs},Alignment=2,MarginV={margin},MarginL=12,MarginR=12,PrimaryColour={style['color']},OutlineColour=&H00101010,BackColour={style['back']},BorderStyle=3,Outline=1,Shadow=0'"]
        run(common+["-f","concat","-safe","1","-protocol_whitelist","file,pipe","-i","concat.txt",
                   "-protocol_whitelist","file,pipe","-i",str(audio),"-map","0:v:0","-map","1:a:0",
                   "-t",f"{total:.6f}"]+filters+["-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p",
                   "-threads","2","-c:a","aac","-b:a","128k","-movflags","+faststart","render.mp4"],cwd=tmp)
        result=probe(tmp/"render.mp4")
        vs=[s for s in result["streams"] if s["codec_type"]=="video"]
        aud=[s for s in result["streams"] if s["codec_type"]=="audio"]
        if len(vs)!=1 or len(aud)!=1 or (vs[0]["width"],vs[0]["height"])!=(width,height) or vs[0]["codec_name"]!="h264" or aud[0]["codec_name"]!="aac":
            raise RuntimeError("Output streams do not satisfy the contract")
        actual=duration(result)
        video_duration=stream_duration(vs[0]); audio_duration=stream_duration(aud[0])
        if (abs(actual-total)>max(0.15,2/fps)
                or abs(video_duration-total)>1/fps+0.012
                or abs(audio_duration-total)>0.08
                or abs(video_duration-audio_duration)>1/fps+0.08
                or Fraction(vs[0]["avg_frame_rate"]) != fps
                or int(vs[0]["nb_frames"]) != target_frames):
            raise RuntimeError(f"Output sync/fps mismatch: video={video_duration}, audio={audio_duration}, expected={total}")
        # Atomic create without overwriting a concurrent output.
        os.link(tmp/"render.mp4",target)
    return {"file":str(target),"duration":actual,"width":width,"height":height,"fps":fps,
            "video_codec":"h264","audio_codec":"aac","video_duration":video_duration,"audio_duration":audio_duration,"frames":target_frames,"size":target.stat().st_size}
