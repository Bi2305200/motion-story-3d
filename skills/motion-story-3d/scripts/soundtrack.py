"""Offline score and stereo Foley with a clean dialogue bus."""
import math
import numpy as np
from scipy.signal import butter,sosfilt
from scipy.ndimage import uniform_filter1d
SR=48000
def soundtrack(dry,obj,a):
    n=len(dry)
    if obj.get('music')=='none':a.no_music=True
    bed=np.zeros((n,2),np.float32)
    fx=np.zeros_like(bed)
    rand=np.random.default_rng(478)
    def add(bus,sec,wave,pan=0):
        j=round(sec*SR); k=max(0,-j);m=min(n-j,len(wave))
        if k>=m:return
        data=wave[k:m].astype(np.float32)
        bus[j+k:j+m,0]+=data*np.sqrt(1-pan)
        bus[j+k:j+m,1]+=data*np.sqrt(1+pan)
    def tone(bus,sec,d,f,level,pan=0,voice='felt'):
        t=np.arange(round(d*SR))/SR
        phase=2*np.pi*f*t
        if voice=='pad':
            val=(np.sin(phase)+.38*np.sin(phase*.997)+.18*np.sin(phase*2.001))*np.sin(np.pi*t/d)**1.65
        elif voice=='click':
            val=(np.sin(phase)+.5*np.sin(phase*1.552))*np.exp(-9*t/d)*(1-np.exp(-2000*t))
        else:
            val=np.sin(phase)+.31*np.sin(phase*2.002)*np.exp(-2*t)+.14*np.sin(phase*3.007)*np.exp(-5*t)
            val*=np.exp(-5*t/d)*(1-np.exp(-295*t))
            val+=np.sin(phase*.997)*.18*np.exp(-4*t/d)*(1-np.exp(-45*t))
        val*=np.minimum(1.,(d-t)*33.)
        add(bus,sec,val*level,pan)
        if voice=='felt':add(bus,sec+.214,val*level*.149,-pan)
    def air(sec,d,low,high,level,pan):
        t=np.arange(round(d*SR))/SR
        w=sosfilt(butter(2,[low,high],fs=SR,output='sos',btype='bandpass'),rand.normal(size=len(t)))
        add(fx,sec,w*(level/(np.std(w)+.0000001))*np.sin(np.pi*t/d)**1.5,pan)
    def midi(x):return 440.*2**((x-69)/12)
    profile=obj.get("music","daylight")
    night=profile=="nocturne"
    beat={"daylight":.294,"pocket":.274,"steps":.321,"breeze":.367,"nocturne":.421}.get(profile,.358)
    transpose={"daylight":2,"pocket":5,"steps":-3,"breeze":0,"nocturne":-2}.get(profile,0)
    chords=[(48,55,62,64,67),(43,55,59,62,69),(45,52,60,64,67),(41,53,57,60,67),(50,57,60,65,69),(43,55,59,62,69),(41,53,57,64,67),(48,55,60,64,67)]
    if not a.no_music:
        for j in range(math.ceil(n/SR/(beat*8))):
            t=j*8*beat
            chord=chords[j%len(chords)]
            for i,f in enumerate(chord[:4]):
                tone(bed,t-.28,beat*9.5,midi(f+transpose),.023 if i==0 else .010,(-.17,.42,-.49,.25)[i],"pad")
            for m,ix in enumerate([[0,2,4,3,1],[0,1,3,4,2],[0,2,3,1,4]][j%3]):
                if night and j in (2,4) and m==4:continue
                on=t+beat*([0,1.5,3,4,6.5] if night else [0,1,3,4.5,6])[m]
                tone(bed,on,beat*5.5,midi(chord[ix]+transpose+(12 if ix>0 else 0)),.028 if m<2 else .019,(-.31,.18,.36,-.25,.12)[m])
    if not a.no_sfx:
        for i,sc in enumerate(obj['scenes']):
            s,d=sc["start"],sc["duration"];mode=sc["prop"];q=s+sc["cue"]*d
            if mode in ('bridge','window','ridge','return','end'):
                for j in range(math.ceil(d/.412)):
                    at=s+j*.412
                    vol=.022 if mode in ('window','return') else .013
                    for off,h,l in [(0,123,1),(.097,162,.63)]:
                        tone(fx,at+off,.146,h,vol*2*l,(-1)**j*.28,'click')
                        air(at+off,.077,370,1670,vol*.42*l,(-1)**j*.52)
                for p in [-.56,.56]:air(s-.28,d+.57,45,193,.010,p)
                if mode in ('bridge','end'):
                    for j,f in enumerate([392,493.88,587.33]):
                        tone(fx,s+d*.16,.94,f,.008/(1+.52*j),-.47,'pad')
                if mode in ('window','ridge','return'):
                    for j in range(4):air(s+j*d/4,.36,140,800,.009,.78-.47*j)
            elif mode in ('moon','orbit','saturn'):
                air(s-.29,1.15,95,587,.013,-.53)
                for j,h in enumerate([659.25,987.77,1318.51]):tone(fx,s+.12+j*.166,2.31,h,.013,(j-1)*.46)
            elif mode in ('diagram','angles','meter','chart','bank','clock'):
                for k,r in enumerate([.16,.46,.73]):
                    tone(fx,s+d*r,.096,594+149*k,.034,-.42+.4*k,'click')
                tone(fx,s+d*.74,.671,987.77,.022,.32)
            elif mode=='brew':air(s+.12*d,.53*d,400,1900,.012,.3)
            else:
                tone(fx,q,.45,784,.025,.13)
                tone(fx,q+.082,.46,1175,.018,-.24)
            if i and obj['scenes'][i-1]['prop']!=mode and sc.get('cut') not in ('cut','track'):
                air(s-.2,.38,260,1000,.009,.27)
            for cue in sc.get('sfx',[]):
                at=s+float(cue.get("at",0))
                if not s<=at<s+d:raise ValueError("Mốc hiệu ứng nằm ngoài cảnh")
                vol=float(cue.get("gain",1))
                pan=float(cue.get("pan",0))
                if not 0<=vol<=3 or not -1<=pan<=1:raise ValueError("Kiểm tra gain/pan")
                typ=cue['type']
                if typ=='swish':air(at,.41,240,1890,.012*vol,pan)
                elif typ in ['click','bell','thump']:
                    tone(fx,at,{'click':.15,'bell':1.4,'thump':.28}[typ],{'click':512,'bell':987.77,'thump':110}[typ],.045*vol,pan,'felt' if typ=='bell' else 'click')
                else:raise ValueError("Chọn swish, click, bell hoặc thump")
    # Slow gain changes under speech, light compression and overshoot headroom.
    rms=np.sqrt(np.maximum(0.,uniform_filter1d(dry.astype(float)**2,int(.115*SR))))
    duck=uniform_filter1d(np.minimum(1,rms/.038),int(.21*SR))
    gain=.975*(1+.36*np.clip((.115-rms)/.115,0,1))
    speech=dry*gain
    bed*=(1.-.38*duck[:,None])
    fx*=.69*(1.-.17*duck[:,None])
    for b in (bed,fx):
        m=min(n,int(.60*SR))
        b[-m:]*=np.linspace(1,0,m)[:,None]
        b[:min(n,1600)]*=np.linspace(0,1,min(n,1600))[:,None]
    mix=.90*np.tanh(1.65*(speech[:,None]+bed+fx))
    return bed,fx,mix
