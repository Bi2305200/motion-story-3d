from pathlib import Path
import base64,os,shutil,json,subprocess as sp, time, sys
from playwright.sync_api import sync_playwright
from contextlib import contextmanager

@contextmanager
def browser():
    paths=[os.getenv("MOTION_CHROME")]
    for folder in ("PROGRAMFILES","PROGRAMFILES(X86)","LOCALAPPDATA"):
        for name in ("Google/Chrome/Application/chrome.exe","Microsoft/Edge/Application/msedge.exe"):
            paths.append(Path(os.environ.get(folder,"")) / name)
    exe=next((str(x) for x in paths if x and Path(x).is_file()),None)
    if not exe:exe=shutil.which("chromium") or shutil.which("google-chrome")
    if not exe:raise RuntimeError("Thiếu Chrome hoặc Edge. Có thể đặt biến MOTION_CHROME trỏ tới chrome.exe.")
    with sync_playwright() as pw:
        last=None
        for flags in (["--use-angle=d3d11"] if os.name=="nt" else [],["--use-angle=swiftshader","--enable-unsafe-swiftshader"]):
            b=pw.chromium.launch(executable_path=exe,headless=True,args=["--enable-webgl","--ignore-gpu-blocklist","--enable-gpu","--disable-background-networking",*flags])
            p=b.new_page()
            try:
                gpu=p.evaluate("""()=>{const gl=document.createElement('canvas').getContext('webgl2');if(!gl)return '';
                const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)}""")
            except Exception as e:gpu="";last=e
            if gpu:
                print("WebGL2",gpu,flush=True)
                try:yield p
                finally:b.close()
                return
            b.close()
        raise RuntimeError("WebGL 2 chưa sẵn sàng") from last

def check(three):
    for app in ("ffmpeg","ffprobe"):
        print(app,shutil.which(app))
        sp.run([app,"-version"],stdout=sp.DEVNULL,check=True)
    print("Three.js",json.loads((three/"package.json").read_text())["version"])
    with browser():pass

def verify(path,n,w,h,fps):
    raw=sp.check_output(["ffprobe","-v","error","-show_streams","-of","json",str(path)])
    parts=json.loads(raw)["streams"]
    v=next(s for s in parts if s["codec_type"]=="video")
    a=next(s for s in parts if s["codec_type"]=="audio")
    if (v["width"],v["height"],int(v["nb_frames"]))!=(w,h,n) or abs(float(a["duration"])-n/fps)>.08:
        raise RuntimeError("Kiểm tra lại số khung hoặc thời lượng âm thanh")
    print(path.name,w,h,n,"frames",v['duration'],"s",a["codec_name"])

def film(obj,a,root,three):
    files={"index.html":root/"assets/stage.html","scene.js":root/"assets/scene.js",
        "three.js":three/"build/three.module.js","three.core.js":three/"build/three.core.js",
        "round.js":three/"examples/jsm/geometries/RoundedBoxGeometry.js"}
    files["motion.js"]=root/"assets/motion.js"
    for name in ("journal.js","worlds.js"):
        files[name]=root/"assets"/name
    if a.art:files["scene.js"]=a.art.resolve(strict=True)
    # Only local modules explicitly listed here may load in the renderer.
    sources={key:f.read_bytes() for key,f in files.items()}
    def handle(route):
        key=route.request.url.removeprefix("https://motion.invalid/")
        if key not in sources:return route.abort()
        content="font/ttf" if key.endswith(".ttf") else "text/html; charset=utf-8" if key.endswith(".html") else "application/javascript; charset=utf-8"
        route.fulfill(body=sources[key],content_type=content)
    with browser() as page:
        gl_errors=[]
        page.on("console",lambda m:gl_errors.append(m.text[:900]) if m.type=="error" and "shader" in m.text.lower() else None)
        page.route("**/*",handle)
        page.on("pageerror",lambda e:print("BROWSER",e,file=sys.stderr))
        page.goto("https://motion.invalid/index.html")
        page.wait_for_function("typeof window.initStage==='function'",timeout=12000)
        for aspect in (["wide","tall"] if a.aspect=="both" else [a.aspect]):
            w,h=a.size*16//9,a.size
            if aspect=="tall":w,h=h,w
            page.evaluate("async args=>{window.typeReport=null;if(window.typeReady)await window.typeReady;return window.initStage(...args)}",[w,h,obj])
            def render(i,t,still):
                r=page.evaluate("args=>window.drawShot(...args)",[i,t,still])
                if gl_errors:raise RuntimeError(gl_errors[0])
                return base64.b64decode(r.split(",",1)[1])
            dest=a.out/aspect
            dest.mkdir(exist_ok=True)
            for i,sc in enumerate(obj["scenes"]):
                t=float(sc.get("poster",.52 if sc["prop"]=="brew" else min(.94,max(.72,float(sc["cue"])+.18))))
                (dest/f"scene-{i+1:02}.png").write_bytes(render(i,t,True))
            if a.mode=="stills":continue
            markers=[]
            sample_idx=set()
            for sc in obj["scenes"]:
                sample_idx.update(max(0,round(sc["start"]*a.fps)+min(sc["frames"]-1,int(sc["frames"]*v))) for v in (.04,.35,.66,.93))
            tmp=a.out/(aspect+".partial.mp4")
            args=["ffmpeg","-nostdin","-loglevel","error","-y","-f","image2pipe","-framerate",str(a.fps),"-vcodec","mjpeg","-i","pipe:0",
                  "-i",str(a.out/"mix.wav"),"-map","0:v","-map","1:a","-vf","scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p",
                  "-c:v","libx264","-crf","16","-preset","fast","-colorspace","bt709","-color_trc","bt709","-color_primaries","bt709",
                  "-c:a","aac","-b:a","192k","-ar","48000","-movflags","+faststart",str(tmp)]
            start=time.monotonic()
            n=0
            with sp.Popen(args,stdin=sp.PIPE) as ff:
                for i,sc in enumerate(obj["scenes"]):
                    for j in range(sc["frames"]):
                        raw=render(i,j/sc["frames"],False)
                        ff.stdin.write(raw)
                        if n in sample_idx:
                            folder=dest/"review"
                            folder.mkdir(exist_ok=True)
                            marker=f"{n:06d}.jpg"
                            (folder/marker).write_bytes(raw)
                            markers.append(marker)
                        n+=1
                    print(aspect,i+1,n,"frames",round(time.monotonic()-start,1),"s",flush=True)
                ff.stdin.close()
                if ff.wait():raise RuntimeError("FFmpeg không xuất được phim")
            verify(tmp,n,w,h,a.fps)
            report=page.evaluate("()=>window.typeReport")
            if report:
                print("Layout", report["count"], "bounds",report["bounds"],"violations",report["violations"],"overlap",report.get("overlap",0))
                report.update(frames=n,aspect=aspect,width=w,height=h,samples=markers)
                (a.out/(aspect+"-layout.json")).write_text(json.dumps(report,indent=2),encoding="utf-8")
                if report.get("overlap",0):raise RuntimeError("Chi tiết chính và chữ chồng nhau")
                if report["violations"]:raise RuntimeError("Chữ nằm ngoài vùng đã chọn")
            tmp.replace(a.out/(aspect+".mp4"))
