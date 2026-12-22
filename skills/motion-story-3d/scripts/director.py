"""Small offline shot planner. Only a successful default render advances local history."""
from pathlib import Path
import hashlib, json, re
from collections import Counter
FEATURES={"bridge","window","ridge","diagram","angles","orbit","return","end","meter","saturn","moon"}
MOVES=["push","arc","pull","rise"]
PALETTES=["harbour","ginger","jade","berry"]
def infer(s):
    for kind,pat in [
        ("saturn",r"\bsao thổ\b"), ("orbit",r"trái đất.*mặt trăng|mặt trăng.*trái đất"),
        ("bridge",r"chuyến tàu|tàu hỏa|đường ray|tàu chạy|xe lửa"),
        ("ridge",r"dãy núi|đỉnh núi"), ("window",r"cửa sổ tàu|toa tàu"),
        ("moon",r"mặt trăng|ánh trăng|trăng tròn|vầng trăng"),
        ("meter",r"\b\d{1,3}(?:[.,]\d+)?\s*%(?!\w)")]:
        if re.search(pat,s,re.I):
            if kind=="meter" and (re.search(r"[-−]\s*\d",s) or len(re.findall(r"\d+\s*%",s))!=1 or float(re.search(pat,s,re.I)[0].replace("%","").replace(",",".").strip())>100):continue
            return kind
def lookup(rt):
    try:
        d=json.loads((rt/"visual-history-v3.json").read_text(encoding="utf8"))
        return [x for x in d if isinstance(x,dict) and all(k in x for k in ("key","variation","set","music"))][-12:]
    except (OSError,ValueError,TypeError):return []
def direct(obj,rt,a):
    scenes=obj["scenes"]
    key=hashlib.sha256(json.dumps([[s["text"],s["prop"]] for s in scenes],ensure_ascii=False).encode()).hexdigest()[:16]
    hist=[] if a.no_history else lookup(rt)
    prev=next((h for h in reversed(hist) if h["key"]==key),{})
    var=a.variation if a.variation is not None else obj.get("variation",prev.get("variation",int(key[:8],16)%4))
    if not isinstance(var,int) or not 0<=var<=3:raise ValueError("variation phải từ 0 đến 3")
    if a.variation is None and "variation" not in obj and not prev and hist:
        recent={h['variation'] for h in hist[-2:]}
        var=next(j%4 for j in range(var,var+4) if j%4 not in recent)
    styles=Counter(s["prop"] for s in scenes)
    obj["variation"]=var
    obj.setdefault("set","cafe" if styles["brew"] or styles["takeaway"] else "studio")
    obj.setdefault("palette",PALETTES[var])
    features=sum(n for k,n in styles.items() if k in FEATURES)
    obj.setdefault("music","nocturne" if features and not styles["meter"] else ["daylight","steps","pocket","breeze"][var])
    obj.setdefault("title","Phim ngắn")
    for i,sc in enumerate(scenes):
        mode=sc['prop']
        sc.setdefault("move",MOVES[(i+var)%4])
        if mode=="meter":
            m=re.search(r"(\d{1,3}(?:[.,]\d+)?)\s*%",sc["text"])
            if "number" not in sc and m:sc['number']=float(m[1].replace(",","."))
            if "number" not in sc:raise ValueError("meter cần number")
            sc.setdefault("unit","%")
            sc.setdefault("maximum",100 if sc["unit"]=="%" else max(1,float(sc["number"])))
            if not 0<=float(sc["number"])<=float(sc["maximum"]) or float(sc["maximum"])<=0:raise ValueError("Kiểm tra thang đo cho meter")
        if mode=="card" and not sc.get("tag"):
            sc["tag"]=" ".join(sc["text"].split()[:3]).strip(".,:!?")
        if "label" in sc and sc.get("lane")=="upper" and mode in FEATURES:
            raise ValueError("Các cảnh minh họa dùng phụ đề bên dưới. Hãy xóa lane upper.")
        sc.setdefault("cut","track" if mode not in FEATURES else "dissolve")
        if sc["cut"] not in ("track","cut","dissolve"):raise ValueError("cut cần track, cut hoặc dissolve")
    obj['direction']={'key':key,'variation':var,'set':obj["set"],'music':obj["music"]}
def remember(rt,obj,a):
    if a.no_history or a.art:return
    entry=obj["direction"]
    keep=[x for x in lookup(rt) if x['key']!=entry['key']]
    path=rt/"visual-history-v3.json"
    try:
        import os
        tmp=path.with_suffix("."+str(os.getpid())+".tmp")
        tmp.write_text(json.dumps(keep[-11:]+[entry],ensure_ascii=False),encoding='utf8')
        tmp.replace(path)
    except OSError as e:print("Đã dựng phim. Chưa lưu được lịch sử phối cảnh:",e)
