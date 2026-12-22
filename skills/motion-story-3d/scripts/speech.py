"""TTS, alignment estimates, procedural underscoring and editable dry stems."""
import hashlib, json, subprocess as sp, math, os
from pathlib import Path
import numpy as np
import soundfile as sf
SR=48000

def engine():
    from vieneu import Vieneu
    return Vieneu(backend="onnx",precision="int8")

def align(x,caption,lead):
    # Search nearby low energy points around syllable-duration priors.
    words=caption.split()
    w=np.array([.78+.055*min(8,len(s))+.32*(s[-1] in ',;:.?!') for s in words])
    times=(np.cumsum(w)-w)*len(x)/(w.sum()*SR)
    if len(x)>480:
        e=np.sqrt((x[:len(x)//480*480].reshape(-1,480)**2).mean(1))
        e=e/max(float(np.quantile(e,.82)),1.e-5)
        for i in range(1,len(times)):
            loc=times[i]*100
            radius=min(12,int(.42*len(x)/SR/len(times)*100))
            k=np.arange(max(0,round(loc)-radius),min(len(e),round(loc)+radius+1))
            if len(k):times[i]=k[(e[k]+.45*((k-loc)/max(1,radius))**2).argmin()]/100
    return [{"t":round(lead+float(t),3),"word":s} for t,s in zip(times,words)]

def ts(t):
    ms=round(t*1000)
    return f"{ms//3600000:02}:{ms//60000%60:02}:{ms//1000%60:02},{ms%1000:03}"

def mark_phrases(sc):
    words=sc["words"]
    if sc.get("phrases"):
        groups=[item.split() for item in sc["phrases"]]
        if not all(groups) or sum(groups,[])!=sc["text"].split():raise ValueError("phrases cần ghép lại đúng với text")
        end=0
        for part in groups:
            end+=len(part)
            words[end-1]["end"]=True
        return
    start=0
    for j,w in enumerate(words):
        if w["word"][-1] in ".,;:!?" or j==len(words)-1:
            n=j+1-start
            while n>5:
                take=round(n/math.ceil(n/5))
                words[start+take-1]["end"]=True
                start+=take
                n-=take
            words[j]["end"]=True
            start=j+1

def cues(sc):
    if sc.get("captions"):
        items=sc["captions"]
        for i,item in enumerate(items):
            start=item['at']
            end=item.get('until',items[i+1]['at'] if i+1<len(items) else sc.get('captionEnd',sc["duration"]-.053))
            next_start=items[i+1]['at'] if i+1<len(items) else sc['duration']
            if not 0<=start<end<=min(next_start,sc['duration'])+.00001:raise ValueError("Kiểm tra mốc captions theo giây trong cảnh")
            if not isinstance(item.get("text"),str) or not item["text"].strip():raise ValueError("Mỗi caption cần có text")
            yield sc["start"]+start,sc["start"]+end,item["text"]
        return
    words=sc["words"]
    block=[]
    for j,w in enumerate(words):
        block.append(w)
        if w.get("end") or j==len(words)-1:
            yield (sc["start"]+block[0]["t"], sc["start"]+(words[j+1]["t"] if j+1<len(words) else sc.get('captionEnd',sc["duration"]-.06))," ".join(u["word"] for u in block))
            block.clear()

from soundtrack import soundtrack

def master(mix,out):
    """Measure the complete stereo mix before applying one gain across the whole cut."""
    import re
    log=sp.run(["ffmpeg","-nostats","-hide_banner","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af","ebur128=peak=true:framelog=verbose","-f","null","-"],input=np.asarray(mix,dtype="<f4").tobytes(),capture_output=True,check=True).stderr.decode("utf8",errors="replace")
    measured=re.findall(r"I:\s*([-\d.]+) LUFS",log)
    peak=re.findall(r"Peak:\s*([-\d.]+) dBFS",log)
    if not measured or not peak: raise ValueError("Không đo được âm lượng bản phối")
    loud,pk=float(measured[-1]),float(peak[-1])
    db=min(8.,-15.5-loud,-1.9-pk)
    info={"measured_input_lufs":loud,"peak_db_before_gain":pk,"gain_db":round(db,2),"estimated_output_lufs":round(loud+db,2),"sample_rate":SR,"channels":2}
    (out/"audio.json").write_text(json.dumps(info,indent=2),encoding="utf-8")
    return mix*10**(db/20)

def narrate(obj,a):
    cache=a.out/".takes"
    cache.mkdir(exist_ok=True)
    voice=None; ids=set(); parts=[]; total=0
    for i,sc in enumerate(obj["scenes"]):
        line=sc.get("say",sc["text"]).strip()
        name=a.voice or sc.get("voice",obj["voice"])
        key=hashlib.sha256(json.dumps([line,name,"v3-3.9.0"],ensure_ascii=False).encode()).hexdigest()[:20]
        wav=cache/(key+".wav")
        if a.new_takes or not wav.is_file():
            if voice is None:
                voice=engine()
                ids={row[1] for row in voice.list_preset_voices()}
            if name not in ids:raise ValueError("Giọng chưa có. Chọn một trong "+", ".join(sorted(ids)))
            y=np.asarray(voice.infer(line,voice=name),dtype="float32").ravel()
            if not np.isfinite(y).all() or len(y)<SR//6 or np.max(abs(y))<.001:raise ValueError("Giọng đọc rỗng, thử tạo lại cảnh "+str(i+1))
            sf.write(wav,y,SR)
        x,sr=sf.read(wav,dtype="float32")
        if sr!=SR:raise ValueError("Cần WAV 48 kHz")
        pace=round(float(sc.get("pace",1))*a.pace,5)
        if not .68<=pace<=1.5:raise ValueError(f"Tốc độ tổng hợp cảnh {i+1} nằm ngoài giới hạn")
        if pace!=1:
            x=np.frombuffer(sp.check_output(["ffmpeg","-v","error","-i",str(wav),"-af",f"atempo={pace}","-ar",str(SR),"-f","f32le","-"]),dtype="<f4").copy()
        active=np.flatnonzero(np.abs(x)>.014*np.max(np.abs(x)))
        if not len(active):raise ValueError("Kiểm tra bản đọc cảnh "+str(i+1))
        x=x[max(0,active[0]-1900):active[-1]+3600].copy()
        x*=min(.81/max(1e-5,float(np.max(abs(x)))),.146/max(1e-5,float(np.mean(x*x)**.5)))
        edge=min(len(x)//4,250)
        x[:edge]*=np.linspace(0,1,edge);x[-edge:]*=np.linspace(1,0,edge)
        pre=float(sc.get("pre",.24 if i==0 else .135))
        post=float(sc.get("post",.54 if i==len(obj["scenes"])-1 else .18))
        if not (.04<=pre<=6 and .08<=post<=6):raise ValueError("Khoảng nghỉ không hợp lệ")
        frames=math.ceil((len(x)/SR+pre+post)*a.fps)
        n=frames*SR//a.fps
        pre_n=int(pre*SR)
        sc.update(start=total/SR,duration=frames/a.fps,frames=frames,words=align(x,sc["text"],pre),voice=name)
        sc["speechEnd"]=round(pre+len(x)/SR,4)
        sc["captionEnd"]=min(sc["duration"]-.053,sc["speechEnd"]+.24)
        if "wordStarts" in sc:
            timings=sc["wordStarts"]
            if len(timings)!=len(sc["words"]) or not all(0<=x<y for x,y in zip(timings,timings[1:]+[sc["captionEnd"]])):
                raise ValueError(f"Kiểm tra wordStarts, mỗi từ cần một mốc tăng dần trong cảnh {i+1}")
            for word,at in zip(sc["words"],timings):word["t"]=at
        mark_phrases(sc)
        if sc.get("display") and not sc.get("captions"):
            blocks=list(cues(sc))
            texts=sc["display"]
            if not isinstance(texts,list) or len(texts)!=len(blocks) or any(not isinstance(v,str) or not v.strip() for v in texts):
                raise ValueError("display cần một dòng chữ cho từng cụm trong phrases")
            sc["captions"]=[{"at":round(begin-sc["start"],3),"text":txt} for (begin,_,_),txt in zip(blocks,texts)]
        parts.append(np.pad(x,(pre_n,n-len(x)-pre_n)))
        total+=n
        print("Voice",i+1,name,round(n/SR,2),"s",flush=True)
    dry=np.concatenate(parts)
    bed,fx,mix=soundtrack(dry,obj,a)
    mix=master(mix,a.out)
    for k,x in [("voice",dry),("music",bed),("effects",fx),("mix",mix)]:sf.write(a.out/(k+".wav"),x,SR)
    lines=[q for sc in obj["scenes"] for q in cues(sc)]
    (a.out/"captions.srt").write_text("".join(f"{j}\n{ts(s)} --> {ts(t)}\n{line}\n\n" for j,(s,t,line) in enumerate(lines,1)),encoding="utf-8-sig")
