// Draw final typography after the 3D shutter. All dimensions are local to the active output.
const sat=x=>Math.min(1,Math.max(0,x))
export const smooth=x=>(x=sat(x),x*x*x*(10+x*(6*x-15)))
export const ramp=(t,a,b)=>smooth((t-a)/(b-a))
export const blend=(a,b,k)=>a+(b-a)*k
export const spring=(x,drag=7,frequency=11)=>x<=0?0:x>=1?1:1-Math.exp(-drag*x)*(Math.cos(frequency*x)+drag/frequency*Math.sin(frequency*x))
// Layout percentages measured against the supplied 555x984 preview.
export const ready=Promise.resolve(true)
window.typeReady=ready
export function textArea(w,h){
 return h>w?{l:w*.08,r:w*.81,t:h*.19,b:h*.78}:{l:w*.06,r:w*.94,t:h*.06,b:h*.925}
}
let boxes=[]
export function beginFrame(i,u){ boxes=[];window.frameKey=[i,+u.toFixed(4)] }
export function checkBox(c,name,x0,y0,x1,y1){
 if(window.ignoreBoxes)return
 const w=c.canvas.width,h=c.canvas.height,b=textArea(w,h)
 const report=window.typeReport??={count:0,bounds:[w,h,0,0],violations:0,byLayer:{}}
 const T=report.bounds
 const Q=report.byLayer[name]??=[w,h,0,0]
 for(const v of [T,Q]){
  v[0]=Math.min(v[0],x0);v[1]=Math.min(v[1],y0)
  v[2]=Math.max(v[2],x1);v[3]=Math.max(v[3],y1)
 }
 report.count++
 const mark=why=>{
   if(!report.examples)report.examples=[]
   if(report.examples.length<6)report.examples.push([window.frameKey,why,name,[x0,y0,x1,y1].map(Math.round)])
 }
 if(x0<b.l-.1||x1>b.r+.1||y0<b.t-.1||y1>b.b+.1)mark('edge')
 const type=['title','heading','subhead','figure','unit','subtitle','note','label'].includes(name)
 if(window.frameKey){
  for(const [o,l,t,r,d,ot] of boxes){
   if((ot||type)&&Math.min(x1,r)>Math.max(x0,l)+.5&&Math.min(y1,d)>Math.max(y0,t)+.5){
     report.overlap=(report.overlap||0)+1;mark('overlaps '+o)
   }
  }
  boxes.push([name,x0,y0,x1,y1,type])
 }
 if(x0<b.l-.1||x1>b.r+.1||y0<b.t-.1||y1>b.b+.1)report.violations++
}
function rect(c,x,y,w,h,r,fill){
 c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
}
function captionBlocks(sc){
 if(sc.captions?.length)return sc.captions
 const list=[]
 let words=[]
 for(const w of sc.words||[]){
   words.push(w)
   if(w.end){list.push({at:words[0].t,text:words.map(v=>v.word).join(" "),words});words=[]}
 }
 if(words.length)list.push({at:words[0].t,text:words.map(v=>v.word).join(" "),words})
 return list
}
export function subtitle(c,sc,t,project,still=false){
 if(!project.captions||still)return
 const sec=t*sc.duration,blocks=captionBlocks(sc),i=blocks.findLastIndex(q=>sec>=q.at-.025)
 if(i<0)return
 const sel=blocks[i],end=sel.until??blocks[i+1]?.at??sc.captionEnd??sc.duration-.062
 if(sec>=end)return
 const w=c.canvas.width,h=c.canvas.height,p=h>w,u=Math.min(w,h)/1000
 const area=textArea(w,h),txt=sel.text.trim().normalize('NFC').split(/\s+/)
 const words=sel.words??(sc.words||[]).filter(q=>q.t>=sel.at-.052&&q.t<end-.05)
 const ix=txt.length===words.length?Math.max(0,words.findLastIndex(q=>q.t<=sec+.029)):Math.min(txt.length-1,Math.floor(txt.length*sat((sec-sel.at)/Math.max(.1,end-sel.at-.045))))
 const upper=(sel.lane??sc.lane)==='upper'
 const x=(area.l+area.r)/2,y=h*(upper?(p?.23:.147):p?.716:.858)
 const f=p?62:55,g=p?28:23
 c.save();c.font='800 '+f+'px "Segoe UI",Arial,sans-serif';c.textAlign='left';c.textBaseline='middle'
 const spans=txt.map(z=>c.measureText(z).width)
 const total=spans.reduce((a,b)=>a+b)+g*(txt.length-1)
 const k=Math.min(u,(area.r-area.l)/(total+64))
 c.translate(x,y);c.scale(k,k)
 let dx=-total/2
 rect(c,dx-32,-f*.92,total+64,f*1.84,31,'rgba(18,31,31,.89)')
 for(let j=0;j<txt.length;j++){
   if(j===ix)rect(c,dx-9,-f*.662,spans[j]+18,f*1.36,13,sel.color||sc.captionColor||'#92ecd0')
   c.fillStyle=j===ix?'#102e2d':'#fffaf0'
   c.fillText(txt[j],dx,-f*.012)
   dx+=spans[j]+g
 }
 c.restore()
 checkBox(c,'subtitle',x-(total+64)*k/2,y-f*.92*k,x+(total+64)*k/2,y+f*.92*k)
}
export function lettering(c,s,x,y,size,width,fill='#fff',scale=1,dx=0){
 if(!s)return
 const b=textArea(c.canvas.width,c.canvas.height)
 c.save()
 c.font='900 '+size+'px "Segoe UI",Arial';c.textAlign='center';c.textBaseline='alphabetic'
 const m=c.measureText(s),natural=Math.max(m.width,m.actualBoundingBoxRight+m.actualBoundingBoxLeft)
 const k=Math.min(scale,(Math.min(b.r-b.l,width)-2)/(natural+size*.15))
 const half=(natural+size*.15)*k*.5,rise=(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent+size*.15)*k*.5
 const cx=Math.max(b.l+half,Math.min(b.r-half,x+dx))
 const cy=Math.max(b.t+rise,Math.min(b.b-rise,y))
 c.translate(cx,cy);c.scale(k,k);c.fillStyle=fill
 c.shadowColor='rgba(16,24,32,.64)';c.shadowOffsetY=size*.05;c.shadowBlur=size*.09
 c.fillText(s,0,(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
 c.restore()
 checkBox(c,'label',cx-half,cy-rise,cx+half,cy+rise)
}
export function metric(c,sc,t,still){
 if((!sc.label&&!sc.value)||(!still&&sc.metricStillOnly))return
 const sec=(t-sc.cue)*sc.duration
 if(!still&&(sec<0||t>.987))return
 const k=still?1:spring(sec/.38,7,9)
 const w=c.canvas.width,h=c.canvas.height,p=h>w,z=Math.min(w,h)
 const upper=sc.lane==='upper',x=p?.445*w:.755*w
 const y=p?(upper?.716:.239)*h:.429*h
 const lines=[sc.label,sc.value].filter(Boolean),dual=lines.length>1
 const zoom=1+(k-1)*.09
 c.save();c.globalAlpha=still?1:sat(sec*16)*(1-ramp(t,.911,.982))
 c.textAlign='center';c.textBaseline='alphabetic'
 const m=lines.map(s=>{
   const big=s===sc.value
   const font=(big?'900 ':'700 ')+z*(big?.076:.046)+'px "Segoe UI",Arial'
   c.font=font
   const u=c.measureText(s)
   return {font,s,asc:u.actualBoundingBoxAscent,desc:u.actualBoundingBoxDescent,w:u.width,color:big?sc.accent||'#92ecd0':'#fffaf0'}
 })
 const bw=Math.min(z*(p?.702:.55),Math.max(...m.map(u=>u.w))+z*.096)
 const bh=z*(dual?.149:.105),ys=y-bh*.5*zoom
 c.translate(x,y);c.scale(zoom,zoom)
 rect(c,-bw*.5,-bh*.5,bw,bh,z*.026,'rgba(14,40,39,.945)')
 m.forEach((q,i)=>{
   const lineY=dual?z*(i===0?-.037:.024):0
   c.fillStyle=q.color;c.font=q.font;c.fillText(q.s,0,lineY+(q.asc-q.desc)/2,bw-z*.061)
 })
 c.restore()
 checkBox(c,'title',x-bw*.5*zoom,ys,x+bw*.5*zoom,y+bh*.5*zoom)
}

// Sample actual geometry at subframe times. Type and illustrated labels stay sharp.
let buffer,buf
export function expose(ctx,t,d,fps,samples,paint){
 if(samples<=1){paint(t);return}
 const {width:w,height:h}=ctx.canvas
 if(!buffer||w!==buffer.width||h!==buffer.height){
  buffer=document.createElement('canvas');buffer.width=w;buffer.height=h
  buf=buffer.getContext('2d',{alpha:false})
 }
 for(let j=0;j<samples;j++){
  const dt=((j+.5)/samples-.5)*.66/(d*fps)
  paint(sat(t+dt))
  buf.globalAlpha=1/(j+1)
  buf.drawImage(ctx.canvas,0,0)
 }
 ctx.drawImage(buffer,0,0)
}
