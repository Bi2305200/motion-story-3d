"""Motion Story 3D. Entry point for the per-user Windows runtime."""
from pathlib import Path
import os, re, sys, subprocess as sp, json, argparse, shutil
ROOT = Path(__file__).resolve().parents[1]
RT = Path(os.environ.get("LOCALAPPDATA", Path.home() / ".local")) / "MotionStory3D" / "v1"
PY = RT / "venv" / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
THREE = RT / "node_modules/three"
os.environ.update(HF_HOME=str(RT/"hf"), HF_HUB_DISABLE_TELEMETRY="1", HF_HUB_DISABLE_SYMLINKS_WARNING="1",
                  HF_HUB_DISABLE_XET="1", HF_HUB_DISABLE_IMPLICIT_TOKEN="1", GRADIO_ANALYTICS_ENABLED="False",
                  PYTHONDONTWRITEBYTECODE="1", PYTHONUTF8="1", PYTHONIOENCODING="utf-8")
sys.dont_write_bytecode=True
if hasattr(sys.stdout,"reconfigure"): sys.stdout.reconfigure(encoding="utf-8",errors="replace")

def setup():
    RT.mkdir(parents=True,exist_ok=True)
    if not PY.is_file(): sp.run([sys.executable,"-m","venv",str(RT/"venv")],check=True)
    sp.run([str(PY),"-m","pip","install","--prefer-binary","-r",str(ROOT/"scripts/requirements.txt")],check=True)
    sp.run([shutil.which("npm.cmd" if os.name=="nt" else "npm") or "npm","install","--ignore-scripts","--no-audit","--no-fund","--prefix",str(RT),"--save-exact","three@0.180.0"],check=True)
    sp.run([str(PY),__file__,"voices","--fetch"],check=True)

def dump(p,obj):
    p.write_text(json.dumps(obj,ensure_ascii=False,indent=2),encoding="utf-8")

from director import direct, infer, remember

def guess(text):
    visual=infer(text)
    if visual:return visual
    for kind,expression in [
        ("brew","tự pha|pha ở nhà|pha cà phê"),("takeaway","cà phê|cốc|ly trà|cafe"),
        ("trip","du lịch|kỳ nghỉ|chuyến đi|máy bay"),("bank","tiết kiệm|để dành|tích lũy|tiền|nghìn|lương|đồng tiền"),
        ("plant","rễ|hạt giống|nảy mầm|cây|môi trường|trồng"),("clock","phút|giờ|thời gian|hạn chót"),
        ("phone","điện thoại|màn hình|ứng dụng|tin nhắn"),("chart","tăng|giảm|doanh thu|biểu đồ|phần trăm|%"),
        ("idea","ý tưởng|điện|năng lượng|bóng đèn|ánh sáng")]:
        if re.search(expression,text.lower()):return kind
    return "card"

def read_project(path):
    raw=path.read_text(encoding="utf-8-sig")
    if path.suffix.lower()==".json":
        obj=json.loads(raw)
    else:
        lines=[]
        for line in raw.splitlines():
            for s in re.split(r'(?<=[.?!…])\s+',line.strip()):
                words=s.split()
                while len(words)>32:
                    k=next((k for k in range(28,11,-1) if words[k-1][-1] in ",;:"),24)
                    lines.append(" ".join(words[:k]))
                    words=words[k:]
                if words: lines.append(" ".join(words))
        obj={"title":path.stem,"scenes":[{"text":s} for s in lines]}
    if not isinstance(obj,dict) or not obj.get("scenes"): raise ValueError("Kịch bản rỗng")
    for i,sc in enumerate(obj["scenes"]):
        if not isinstance(sc,dict) or not sc.get("text","").strip():raise ValueError(f"Cảnh {i+1} thiếu text")
        sc['text']=" ".join(sc['text'].split())
        sc.setdefault("prop",guess(sc["text"]))
        sc.setdefault("label","")
        match=re.search(r"\d[\d.,]*\s*(?:%|đồng|nghìn|triệu|giây|phút|giờ|ngày|tháng|năm|đ|kg|km)\b|\d+(?:[.,]\d+)?%",sc["text"])
        sc.setdefault("value",match[0] if match else "")
        sc.setdefault("tag","")
        sc.setdefault("accent",["#ffc473","#9ae8ce","#ffba71","#a6ddff"][i%4])
        sc.setdefault("cue",.35)
        if not 0<=float(sc["cue"])<=1: raise ValueError(f"Cảnh {i+1} cần cue từ 0 đến 1")
        if not re.fullmatch(r"#[\da-fA-F]{6}",sc['accent']):raise ValueError("accent cần mã #RRGGBB")
    return obj

def main():
    parser=argparse.ArgumentParser(description="Lời đọc, ảnh và phim 3D từ kịch bản tiếng Việt")
    parser.add_argument("cmd",choices=["setup","voices","plan","build","check"])
    parser.add_argument("input",nargs="?",type=Path)
    parser.add_argument("--out",type=Path)
    parser.add_argument("--art",type=Path,help="Bản scene.js tùy chỉnh do bạn hoặc Codex viết cho dự án")
    parser.add_argument("--voice")
    parser.add_argument("--pace",type=float,default=1.0)
    parser.add_argument("--fetch",action="store_true")
    parser.add_argument("--aspect",choices=["both","wide","tall"],default="both")
    parser.add_argument("--mode",choices=["all","voice","stills"],default="all")
    parser.add_argument("--size",type=int,choices=[360,540,720,1080,1440],default=1080)
    parser.add_argument("--fps",type=int,choices=[24,25,30,50,60],default=60)
    parser.add_argument("--no-music",action="store_true")
    parser.add_argument("--no-sfx",action="store_true")
    parser.add_argument("--no-captions",action="store_true")
    parser.add_argument("--new-takes",action="store_true")
    parser.add_argument("--variation",type=int,choices=range(4),help="Biến thể máy quay và phối màu, từ 0 đến 3")
    parser.add_argument("--no-history",action="store_true")
    a=parser.parse_args()
    if a.cmd=="setup":return setup()
    if a.cmd in ("build","plan") and (not a.input or not a.out):parser.error("Cần tệp kịch bản và --out")
    if a.cmd=="plan":
        a.out.parent.mkdir(parents=True,exist_ok=True)
        if a.out.exists():parser.error("Chọn tên tệp mới cho kịch bản")
        obj=read_project(a.input)
        direct(obj,RT,a)
        dump(a.out,obj)
        return
    if not PY.is_file():parser.error("Hãy chạy studio.py setup một lần")
    if Path(sys.executable).resolve()!=PY.resolve():
        sys.exit(sp.call([str(PY),"-u",str(Path(__file__).resolve()),*sys.argv[1:]]))
    if not a.fetch:os.environ["HF_HUB_OFFLINE"]="1"
    from speech import engine,narrate
    if a.cmd=="voices":
        print(json.dumps(engine().list_preset_voices(),ensure_ascii=False,indent=2))
        return
    from filming import film,check
    if a.cmd=="check":return check(THREE)
    if not .7<=a.pace<=1.45:parser.error("Tốc độ đọc từ 0.7 đến 1.45")
    obj=read_project(a.input)
    direct(obj,RT,a)
    obj["voice"]=a.voice or obj.get("voice") or "Hải Đăng"
    obj["fps"]=a.fps
    obj["captions"]=not a.no_captions
    a.out=a.out.resolve()
    a.out.mkdir(parents=True,exist_ok=True)
    if a.mode=="stills":
        for i,s in enumerate(obj["scenes"]):s.update(duration=3.5,start=i*3.5,words=[])
    else:narrate(obj,a)
    dump(a.out/"timeline.json",obj)
    if a.mode!="voice":film(obj,a,ROOT,THREE)
    if a.mode=="all":remember(RT,obj,a)
    print("Hoàn tất",a.out)

if __name__=="__main__": main()
