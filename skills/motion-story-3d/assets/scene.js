import {renderFeature,isFeature} from './journal.js'
import * as T from 'three'
import {beginFrame,smooth,blend,ramp,spring,expose,subtitle,metric,lettering} from './motion.js'
import {RoundedBoxGeometry} from './round.js'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
const cut=x=>Math.min(1,Math.max(0,x)),mix=(a,b,t)=>a+(b-a)*t
const ease=t=>(t=cut(t),t*t*(3-2*t)),out=t=>1-(1-cut(t))**3
const cream=0xfff2d4, aqua=0x177875, dark=0x123638, amber=0xf0a036, rust=0xcc542b, wood=0x995539, brass=0xda9335, bean=0x46261b
const pool=new Map(),geos=new Map()
let seed=13
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
function geo(key,make){if(!geos.has(key))geos.set(key,make());return geos.get(key)}
function mat(col,metal=0,rough=.63){
 if(col?.isMaterial)return col
 const key=[col,metal,rough].join()
 if(!pool.has(key))pool.set(key,new T.MeshStandardMaterial({color:col,metalness:metal,roughness:rough}))
 return pool.get(key)
}
const gold=mat(brass,.35,.26)
function group(g,x=0,y=0,z=0){const a=new T.Group();a.position.set(x,y,z);g.add(a);return a}
function mesh(g,geo,m,x,y,z,cast=true){
 const a=new T.Mesh(geo,mat(m));a.position.set(x,y,z);a.castShadow=cast;a.receiveShadow=true;g.add(a);return a
}
function box(g,x,y,z,w,h,d,c,r=0){
 return mesh(g,geo(['b',w,h,d,r].join(),()=>r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d)),c,x,y,z)
}
function cyl(g,x,y,z,r,h,c,bot=r){
 return mesh(g,geo(['c',r,h,bot].join(),()=>new T.CylinderGeometry(r,bot,h,48)),c,x,y,z)
}
function ball(g,x,y,z,w,h,d,c){
 const a=mesh(g,geo('s',()=>new T.SphereGeometry(1,32,20)),c,x,y,z);a.scale.set(w,h,d);return a
}
function ring(g,x,y,z,r,th,c,flat=false){
 const a=mesh(g,geo(['r',r,th].join(),()=>new T.TorusGeometry(r,th,10,54)),c,x,y,z);if(flat)a.rotation.x=pi/2;return a
}
function tube(g,pts,r,m){
 const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)))
 return mesh(g,new T.TubeGeometry(path,22,r,8,false),m,0,0,0)
}
function texture(w,h,paint){
 const ca=document.createElement('canvas');ca.width=w;ca.height=h;paint(ca.getContext('2d'),w,h)
 const map=new T.CanvasTexture(ca);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return map
}
function ink(g,str,x,y,z,w,h,col='#183c3b',bg=null){
 const key=JSON.stringify([str,w,h,col,bg])
 if(!pool.has(key)){
 const map=texture(768,Math.ceil(768*h/w),(c,W,H)=>{
   if(bg){c.fillStyle=bg;c.fillRect(0,0,W,H)}
   const f=Math.min(H*.76,W*.74)
   c.font='900 '+f+'px "Segoe UI", Arial';c.fillStyle=col;c.textAlign='center';c.textBaseline='middle'
   c.fillText(str,W/2,H*.485,W*.94)
 })
 pool.set(key,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 }
 return mesh(g,geo(['p',w,h].join(),()=>new T.PlaneGeometry(w,h)),pool.get(key),x,y,z,false)
}
function shade(g,x,z,w,d,y=.014){
 if(!pool.has('ao')){
 const map=texture(128,128,c=>{let r=c.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(49,19,5,.72)');r.addColorStop(.55,'rgba(49,19,5,.3)');r.addColorStop(1,'rgba(49,19,5,0)');c.fillStyle=r;c.fillRect(0,0,128,128)})
 pool.set('ao',new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 }
 const s=mesh(g,geo('ao',()=>new T.PlaneGeometry(2,2)),pool.get('ao'),x,y,z,false);s.rotation.x=-pi/2;s.scale.set(w,d,1)
}
function leaf(g,x,y,z,sz,angle,col){
 const p=group(g,x,y,z);p.rotation.z=angle
 ball(p,0,sz*.34,0,sz*.17,sz*.39,sz*.07,col)
 tube(p,[[0,0,.006],[0,sz*.3,sz*.07],[0,sz*.61,sz*.04]],.009,0x98b96d)
 return p
}
function pot(g,x,z,s){
 const a=group(g,x,0,z);a.scale.setScalar(s)
 cyl(a,0,.34,0,.42,.63,rust,.29);cyl(a,0,.64,0,.47,.14,0xe38050)
 cyl(a,0,.721,0,.42,.02,bean);shade(a,0,0,.78,.5)
 for(let i=0;i<11;i++){
   const q=group(a,0,.7,0);q.rotation.y=i*2.4
   leaf(q,0,0,0,1.25+rand()*.84,.2+i*.085,[0x327952,0x579650,0x2a5940][i%3])
 }
 return a
}
function studio(g){
 box(g,0,-.16,0,40,.31,18,0xd0b797)
 box(g,0,3.5,-4.4,40,10,.2,({harbour:0x839eb7,ginger:0xe3a267,jade:0x8cafaa,berry:0x9e7893}[project.palette]||0x8cafaa))
 for(let j=-2;j<=2;j++){
   const x=j*7
   box(g,x+1.72,2.7,-4.13,2.75,5.4,.23,0xd5e5d4,.112)
   ball(g,x+1.72,5.37,-4.13,1.37,1.37,.115,0xd5e5d4)
   box(g,x+1.72,1.14,-3.9,3.12,.16,.61,0xc58253,.058)
   for(let m=0;m<5;m++){
    const h=[1,.84,1.32,.99,.9][m]
    box(g,x+.85+m*.263,1.22+h*.5,-3.83,.249,h,.386,[aqua,amber,cream,rust,dark][m],.024)
    box(g,x+.85+m*.263,1.445,-3.632,.228,.042,.02,cream)
   }
   pot(g,x+2.612,-3.71,.565).position.y=1.22
   box(g,x-1.76,2.56,-4.08,2.62,3.28,.125,wood,.055)
   box(g,x-1.76,2.56,-3.986,2.426,3.09,.052,cream)
   cyl(g,x-1.62,2.787,-3.913,.814,.053,rust).rotation.x=pi/2
   box(g,x-1.749,1.68,-3.874,2.43,.836,.032,aqua)
   pot(g,x-2.277,-2.583,1.027)
 }
}
function room(g){
 const grain=texture(1024,512,(c,w,h)=>{
   c.fillStyle='#c3895d';c.fillRect(0,0,w,h)
   for(let i=0;i<3700;i++){
     const x=rand()*w,y=rand()*h,l=rand()*600
     c.strokeStyle=rand()>.5?'rgba(77,29,6,0.075)':'rgba(255,219,144,0.1)';c.lineWidth=.35+rand()
     c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y+rand()*7-3,x+l,y);c.stroke()
   }
 })
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(4,1.4)
 const oak=new T.MeshStandardMaterial({map:grain,roughness:.52})
 box(g,0,-.25,0,39,.49,12,oak,.1)
 box(g,0,3,-4.6,38,10,.1,({harbour:0x313e5b,ginger:0x825234,jade:0x386562,berry:0x63334d}[project.palette]||0x386562))
 const tile=texture(256,128,(c,W,H)=>{
 c.fillStyle='#77a69a';c.fillRect(0,0,W,H);c.fillStyle='#407e78';c.beginPath();c.roundRect(2,2,252,124,7);c.fill();c.strokeStyle='#558e86';c.lineWidth=2;c.stroke()
 })
 tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(44,6)
 box(g,0,1.2,-4.43,38,2.5,.12,new T.MeshStandardMaterial({map:tile}))
 box(g,0,2.48,-4.33,38,.1,.18,gold)
 for(let i=-2;i<=2;i++){
 const x=i*7
 const sky=new T.MeshBasicMaterial({color:0xffdfad})
 box(g,x-2.45,2.7,-4.1,2.39,4.8,.12,sky)
 for(const t of [-1,0,1])box(g,x-2.45+t*1.22,2.7,-3.99,.1,4.9,.19,cream)
 for(const t of [0,1,2])box(g,x-2.45,.38+t*1.77,-3.99,2.56,.104,.19,cream)
 box(g,x-2.45,.34,-3.9,2.83,.15,.6,wood,.035)
 box(g,x+1.24,2.52,-3.99,4.4,.17,.72,wood,.04)
 for(let j=0;j<5;j++){
 const u=x-.33+j*.72,h=[.68,.9,.58,.74,.63][j]
 cyl(g,u,2.61+h*.5,-3.92,.28,h,[cream,0xe38453,cream,0x274445,amber][j])
 cyl(g,u,2.65+h,-3.92,.293,.1,wood);ball(g,u,2.74+h,-3.92,.07,.07,.07,gold)
 box(g,u,2.61+h*.5,-3.64,.29,.18,.01,0xffe1ae,.01)
 }
 box(g,x+.3,1.02,-3.73,1.26,2.02,.17,0x9c5838,.23).rotation.z=.085
 box(g,x+.21,1.02,-3.62,1.19,1.97,.1,0xbc7c4b,.21).rotation.z=.085
 for(let j=0;j<3;j++){
 const sx=x+1.56+j*.74
 cyl(g,sx,1.91,-3.96,.19,.41,[0xeeb650,cream,0xef8157][j],.225)
 ring(g,sx+.215,1.92,-3.95,.129,.038,[0xeeb650,cream,0xef8157][j])
 cyl(g,sx,2.29,-3.96,.016,.38,gold)
 }
 pot(g,x-2.25,-2.74,.98)
 for(let j=0;j<3;j++){
  const aa=group(g,x+2.64,.103+j*.199,-2.87)
  cyl(aa,0,.1,0,.49,.26,[cream,aqua,cream][j],.31)
  ring(aa,0,.232,0,.49,.02,gold,true)
 }
 const p=group(g,x-1.32,3.63,-2.52)
 cyl(p,0,1.4,0,.023,2.8,dark);cyl(p,0,.18,0,.113,.44,brass)
 cyl(p,0,-.15,0,.19,.4,0xf3a533,.48);ring(p,0,-.35,0,.48,.023,cream,true)
 ball(p,0,-.34,0,.14,.14,.14,new T.MeshBasicMaterial({color:0xffefbd}))
 }
}
function coin(g,x,y,z,r=.255){
 const a=group(g,x,y,z)
 cyl(a,0,0,0,r,.082,gold).rotation.x=pi/2
 ring(a,0,0,.043,r*.82,.014,0xffde75)
 cyl(a,0,0,.043,r*.74,.016,0xffbd38).rotation.x=pi/2
 ink(a,'₫',0,.003,.055,r*1.13,r*1.28,'#9b5009')
 return a
}
function beans(g){
 for(let j=0;j<14;j++){
   const u=(j<6?-1:1)*(1.03+rand()*.52),v=.26+rand()*.62
   const p=group(g,u,.054,v);p.rotation.y=rand()*pi
   ball(p,-.032,0,0,.044,.038,.113,bean);ball(p,.032,0,0,.044,.037,.112,0x62311e);shade(g,u,v,.136,.112)
 }
}
function cup(g,sc,b){
 const a=group(g)
 shade(g,0,0,1.07,.74);beans(g)
 if(!b){
  cyl(a,0,1.05,0,.835,2.06,cream,.606)
  cyl(a,0,1.11,0,.799,.93,aqua,.701)
  ring(a,0,.067,0,.605,.028,0xc9b69a,true)
  cyl(a,0,2.1,0,.908,.138,dark)
  cyl(a,0,2.232,0,.81,.17,0x225352,.88)
  ring(a,0,2.31,0,.767,.037,dark,true)
  box(a,0,2.327,.605,.37,.04,.078,bean,.019)
  cyl(a,0,1.14,.779,.38,.068,cream).rotation.x=pi/2
  for(const x of [-1,1]){
   const o=ball(a,x*.064,1.17,.819,.064,.173,.026,bean);o.rotation.z=-.49;o.position.y-=x*.032
  }
  ink(a,sc.tag||'CÀ PHÊ',0,.953,.843,.486,.105)
  return t=>{a.position.y=.55*(1-out(t/.18));a.rotation.y=-.49+.72*out(t*1.28);a.rotation.z=.07*sin(22*t)*(1-ease(t*3))}
 }
 cyl(a,0,.069,0,1.18,.114,cream,1.034);ring(a,0,.132,0,1.104,.025,aqua,true)
 cyl(a,0,.739,0,.802,1.21,mat(0xf6b041,.05,.28),.61)
 ring(a,0,1.34,0,.793,.045,cream,true)
 ring(a,.855,.824,0,.366,.106,0xf6b041)
 ink(a,sc.tag||'CÀ PHÊ',0,.8,.803,1,.205,'#552c17')
 const coffee=cyl(a,0,1.347,0,.756,.018,bean)
 const pitcher=group(a,-.975,2.373,.02)
 cyl(pitcher,0,0,0,.39,.794,aqua,.54)
 cyl(pitcher,0,.411,0,.41,.07,dark);ball(pitcher,0,.5,0,.113,.11,.113,gold)
 tube(pitcher,[[.38,-.19,0],[.585,-.11,0],[.74,.228,0],[.96,.34,0]],.075,aqua)
 ring(pitcher,-.51,.052,0,.27,.065,dark)
 const stream=cyl(a,0,1.84,0,.034,1,0x753418)
 const ripples=[0,1,2].map(()=>ring(a,0,1.36,0,.5,.016,0xc5895d,true))
 return t=>{
  const f=ease((t-.06)/.17)-ease((t-.62)/.18)
  pitcher.rotation.z=-.64*f;pitcher.position.y=2.425+(1-f)*.21
  const p=new T.Vector3(.96,.34,0).applyEuler(pitcher.rotation).add(pitcher.position)
  stream.position.set(p.x,(p.y+coffee.position.y)/2,p.z);stream.scale.set(f,p.y-1.31,f)
  stream.visible=f>.26;pitcher.position.x=-.975-1.07*ease((t-.73)/.24);pitcher.position.y+=1.85*ease((t-.73)/.24)
  ripples.forEach((r,j)=>{const k=(t*3+j/3)%1;r.visible=f>.3;r.scale.setScalar(1.35*k+.07)})
 }
}
function bank(g,sc){
 const a=group(g,0,0,0);a.rotation.y=1.011
 const pink=mat(0xf58b7c,.01,.33)
 shade(g,0,0,1.58,.88)
 ball(a,0,1,0,1.23,.873,.844,pink)
 for(let x of [-.68,.68])for(let z of [-.37,.37])cyl(a,x,.29,z,.196,.547,pink,.16)
 for(let j of [-1,1]){
  ball(a,-.635,1.58,j*.462,.334,.426,.162,pink).rotation.z=.32
  ball(a,-.679,1.655,j*.544,.207,.262,.103,0xc15251)
  ball(a,-1.088,1.213,j*.366,.088,.117,.088,dark)
  ball(a,-1.139,1.257,j*.402,.025,.032,.03,cream)
 }
 cyl(a,-1.205,.913,0,.327,.236,0xf67873).rotation.z=pi/2
 for(const z of [-.124,.124])ball(a,-1.32,.917,z,.027,.096,.054,0x8d3437)
 tube(a,[[1.15,1,0],[1.46,1.24,0],[1.34,1.38,0],[1.24,1.239,0],[1.51,1.23,0]],.046,pink)
 box(a,.06,1.866,0,.624,.036,.14,0x672c2d,.016)
 const sign=group(g,.22,.212,1.199);sign.rotation.y=.12
 box(sign,0,0,0,1.302,.4,.134,dark,.051)
 ink(sign,sc.tag||'QUỸ',0,0,.071,1.09,.217,'#fff2cd')
 const tokens=[0,1,2].map(()=>coin(g,.061,2.37,.02,.296))
 return t=>{
 let jump=0
 tokens.forEach((k,j)=>{
 const u=(t-.035-.24*j)/.265
 k.visible=u>=0&&u<1.1;k.position.y=3.36-1.819*u*u;k.rotation.y=1.011-.91*sin(pi*u)
 jump+=Math.exp(-(((u-1)*6)**2))
 })
 a.scale.set(1+jump*.023,1-jump*.062,1+jump*.023)
 }
}

function trip(g,sc){
 shade(g,0,0,1.74,.72)
 const a=group(g,-.22,0,-.18);a.rotation.y=.135
 box(a,0,.916,0,2.52,1.67,.81,mat(aqua,.12,.33),.207)
 box(a,0,.915,.415,2.29,1.48,.05,0x216768,.07)
 for(const j of [-1,1]){
  box(a,j*.849,.913,0,.169,1.688,.903,0x8b4724,.075)
  box(a,j*.849,1.11,.459,.211,.265,.06,gold,.024)
  box(a,j*.849,1.103,.493,.126,.145,.026,0xba7645,.016)
  box(a,j*.785,.116,0,.384,.153,.53,dark,.055)
 }
 tube(a,[[-.39,1.764,0],[-.344,2.013,0],[0,2.049,0],[.344,2.013,0],[.39,1.764,0]],.067,bean)
 for(const j of [-1,1])box(a,j*.395,1.755,0,.225,.09,.287,gold,.023)
 const tag=group(a,0,.956,.458);tag.rotation.z=.09
 box(tag,0,0,0,1.329,.608,.061,0xffedbf,.029)
 ink(tag,sc.tag||'LÊN ĐƯỜNG',0,0,.035,1.205,.33,'#143d3a')
 const stacks=[]
 for(let j=0;j<3;j++){
   let p=group(g,.328+j*.48,0,.86-.2*j)
   for(let i=0;i<4+j*3;i++)cyl(p,0,.051+i*.096,0,.267,.091,gold)
   stacks.push(p)
 }
 const flight=group(g,0,2.5,0)
 ball(flight,0,0,0,.729,.113,.113,cream)
 box(flight,-.088,.032,0,.221,.05,1.371,cream,.021).rotation.y=.16
 box(flight,-.561,.099,0,.171,.288,.051,rust,.021).rotation.z=.35
 for(let i=-2;i<4;i++)ball(flight,i*.098,.041,.107,.022,.022,.01,dark)
 return t=>{
   stacks.forEach((s,j)=>s.scale.y=.001+out((t-j*.127)/.42))
   flight.position.x=-2.205+3.64*t;flight.position.y=2.252+.386*sin(t*2.7)
   flight.rotation.set(.43,.11,.16*sin(5*t));a.rotation.y=.05+.231*t
 }
}
function other(g,sc){
 const k=sc.prop
 shade(g,0,0,1.3,.7)
 if(k==='clock'){
  const p=group(g,0,1.271,0)
  cyl(p,0,0,0,1.147,.516,rust).rotation.x=pi/2
  cyl(p,0,0,.275,1.048,.048,cream).rotation.x=pi/2
  for(let i=0;i<12;i++){const a=group(p);a.rotation.z=i*pi/6;box(a,0,.892,.31,.052,.146,.021,dark)}
  const h=group(p),m=group(p);box(h,0,.293,.37,.098,.69,.085,dark,.04);box(m,0,.319,.457,.059,.907,.038,rust,.018);ball(p,0,0,.5,.096,.096,.051,brass)
  for(const j of [-1,1])box(p,j*.584,-1.102,0,.116,.339,.223,brass,.03).rotation.z=j*.37
  return t=>{h.rotation.z=-1.026-t*.74;m.rotation.z=-t*8.88}
 }
 if(k==='plant'){
   const a=pot(g,0,0,1.15)
   return t=>{a.children.slice(4).forEach((p,j)=>p.scale.setScalar(.014+.98*out((t-.045*j)/.55)));a.rotation.y=.2+t*.31}
 }
 if(k==='phone'){
   const p=group(g,0,1.43,0);box(p,0,0,0,1.484,2.796,.204,dark,.101)
   box(p,0,0,.109,1.362,2.63,.024,0xe1f1df,.011)
   box(p,0,1.211,.129,.486,.105,.031,dark,.012)
   const notes=[]
   for(let i=0;i<3;i++){
    const q=group(p,i%2?.087:-.085,.698-i*.656,.176)
    box(q,0,0,0,1.081,.505,.073,i%2?amber:aqua,.036)
    if(i===1&&sc.tag)ink(q,sc.tag,0,0,.04,.97,.26)
    else for(let j=0;j<2;j++)box(q,-.066*j,.064-j*.128,.041,.81-j*.131,.037,.008,cream)
    notes.push(q)
   }
   return t=>{p.rotation.y=-.471+out(t)*.669;notes.forEach((v,j)=>v.scale.setScalar(.001+out((t-j*.225)/.25)))}
 }
 if(k==='chart'){
   const vals=sc.values||[.45,.71,.58,1],max=Math.max(...vals,.001)
   if(vals.some(x=>!Number.isFinite(x)||x<0)||!vals.length)throw Error('values cần dãy số không âm')
   const bars=vals.map((v,i)=>{
     let p=group(g,2.88*((i+.5)/vals.length-.5),0,0)
     const h=2.3*v/max
     if(v>0)box(p,0,h/2,0,2.16/vals.length,h,.704,i===vals.length-1?amber:aqua,.038)
     if(sc.values)ink(p,String(v),0,h+.16,0,2.64/vals.length,.29,'#fff8dc','#183b39')
     return p
   })
   return t=>bars.forEach((p,j)=>p.scale.y=.003+.997*out((t-.44*j/bars.length)/.414))
 }
 if(k==='idea'){
  const light=new T.MeshStandardMaterial({color:0xffc453,emissive:0xffa32c})
  ball(g,0,1.673,0,.789,.821,.789,light);cyl(g,0,.94,0,.562,.557,light,.341)
  for(let j=0;j<5;j++)cyl(g,0,.137+j*.115,0,.27+j*.031,.1,j%2?gold:dark)
  const beams=[]
  for(let i=-2;i<=2;i++){let p=group(g,0,1.663,0);p.rotation.z=i*.696;box(p,0,1.146,0,.115,.388,.138,gold,.055);beams.push(p)}
  return t=>{let f=out((t-.2)*4);light.emissiveIntensity=.1+.85*f;beams.forEach(s=>s.scale.setScalar(.001+f*(1+.085*sin(t*9))))}
 }
 if(k!=='card')throw Error('Đạo cụ chưa được định nghĩa: '+k)
 const a=group(g,0,1.233,0)
 box(a,0,0,0,2.851,2.437,.247,wood,.116)
 box(a,0,0,.125,2.666,2.252,.05,cream,.023)
 ring(a,0,.943,.198,.108,.024,gold)
 const parts=(sc.tag||sc.text.split(' ').slice(0,9).join(' ')).split(' '),rows=[]
 for(const word of parts){if(rows.length&&rows.at(-1).length+word.length<15)rows[rows.length-1]+=' '+word;else rows.push(word)}
 const dy=Math.min(.392,1.68/rows.length)
 rows.forEach((line,i)=>ink(a,line,0,(rows.length-1)*dy/2-i*dy,.157,2.27,dy))
 return t=>{a.rotation.y=.39*(1-out(t*1.5))-.071*t}
}
let world,gl,camera,C,W,H,tall,project,stage,back,lamps,actors
function actor(i){
 if(actors.has(i))return actors.get(i)
 const sc=project.scenes[i]
 seed=13+i
 const a=group(stage)
 shade(a,0,0,2.06,1.74,.006)
 cyl(a,0,.047,0,1.69,.092,0x99522e)
 cyl(a,0,.123,0,1.735,.081,0xd79550)
 cyl(a,0,.173,0,1.707,.034,0xf4d598)
 ring(a,0,.193,0,1.612,.012,0xb77344,true)
 const p=group(a,0,.2,0)
 const kind=sc.prop
 const fn=kind==='takeaway'||kind==='brew'?cup(p,sc,kind==='brew'):kind==='trip'?trip(p,sc):kind==='bank'?bank(p,sc):other(p,sc)
 const result={a,fn}
 actors.set(i,result)
 return result
}
const canvas=document.getElementById('out')
window.initStage=(width,height,data)=>{
 W=width;H=height;tall=W<H;project=data;canvas.width=W;canvas.height=H;C=canvas.getContext('2d',{alpha:false})
 if(!gl){
 gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
 world=new T.Scene();world.background=null
 camera=new T.PerspectiveCamera(31,1,.1,80)
 world.add(new T.HemisphereLight(0xfff3e5,0xffdbb6,1.37))
 const sun=new T.DirectionalLight(0xffe4be,2.4);sun.position.set(-4.2,7,4.4)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.014;sun.shadow.bias=-.00018
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:25})
 world.add(sun)
 const rim=new T.DirectionalLight(0xa7ebff,1.68);rim.position.set(2,3,-4);world.add(rim)
 const key=new T.DirectionalLight(0xffebda,.54);key.position.set(3,2,4.2);world.add(key)
 stage=group(world);back=group(world);if(project.set==='cafe'||(!project.set&&project.scenes.some(s=>['brew','takeaway'].includes(s.prop))))room(back);else studio(back);actors=new Map()
 const ground=mesh(stage,geo('ground',()=>new T.PlaneGeometry(35,16)),new T.ShadowMaterial({opacity:.215}),0,0,0,false);ground.rotation.x=-pi/2
 }
 gl.setSize(W,H,false);camera.aspect=W/H;camera.fov=tall?36.7:31;camera.updateProjectionMatrix()
}
function paint(i,t,still){
 const sc=project.scenes[i],d=sc.duration
 const edge=Math.min(.275,d*.37)
 let shift=0
 if(!still&&i>0&&!isFeature(project.scenes[i-1])&&sc.cut==='track'&&t*d<edge)shift=smooth(.5+t*d/(edge*2))-1
 if(!still&&i+1<project.scenes.length&&!isFeature(project.scenes[i+1])&&project.scenes[i+1].cut==="track"&&(1-t)*d<edge)shift=smooth(.5-(1-t)*d/(edge*2))
 for(const {a} of actors.values())a.visible=false
 for(let j=Math.max(0,i-1);j<=Math.min(project.scenes.length-1,i+1);j++){
   if(isFeature(project.scenes[j]))continue
   const gap=j-i-shift
   const dx=gap*(tall?4.22+2.78*smooth((Math.abs(gap)-.47)/.5):7)
   if(Math.abs(dx)>6.93)continue
   const {a,fn}=actor(j)
   a.visible=true;a.position.x=dx;fn(j===i?t:j<i?1:0)
 }
 back.position.x=-shift*7
 const f=.1*t+.67*smooth(t)+.23*ramp(t,0,.4)
 const aim=tall?0:1.03,angles=[.268,-.205,.226,-.153]
 const cameraAngle=(j,k)=>{
   let z=project.scenes[j].move,side=angles[(j+project.variation)%4]
   if(z==='arc')return side*(1.11-2.04*k)
   if(z==='rise')return side*(.44+.31*k)
   if(z==='pull')return side*(.44+.89*k)
   return side*(1.31-k)
 }
 const heightAt=(j,k)=>(tall?.23:.17)+(project.scenes[j].prop==='brew'?.155:.02)+(project.scenes[j].move==='rise'?.154*k:.098*(1-k))
 const next=i+Math.sign(shift),otherT=shift<0?1:0
 const ang=mix(cameraAngle(i,f),cameraAngle(next,otherT),Math.abs(shift))
 const elev=mix(heightAt(i,f),heightAt(next,otherT),Math.abs(shift))
 const trend=(j,z)=>project.scenes[j].move==='pull'?1-z:z
 const travel=mix(trend(i,f),trend(next,otherT),Math.abs(shift))
 const has=j=>project.scenes[j].label||project.scenes[j].value?1:0
 const reserve=mix(has(i),has(next),Math.abs(shift))
 const dist=(tall?14.2+reserve*1.74:9.33)*(1.048-.097*travel+.056*Math.sin(Math.PI*Math.abs(shift)))
 const targetY=tall?1.42:1.384
 camera.position.set(aim+sin(ang)*dist*cos(elev),targetY+dist*sin(elev),cos(ang)*dist*cos(elev))
 camera.lookAt(aim,targetY,0)
 if(tall)camera.setViewOffset(W,H,W*.055,H*(.05-.025*reserve),W,H)
 else camera.clearViewOffset()
 stage.visible=false;back.visible=true;gl.render(world,camera)
 C.fillStyle='#ffedc4';C.fillRect(0,0,W,H);C.save()
 const radius=Math.min(W,H)*.006
 C.filter='blur('+radius+'px)';C.drawImage(gl.domElement,-radius*3,-radius*3,W+radius*6,H+radius*6);C.restore()
 stage.visible=true;back.visible=false;gl.render(world,camera);C.drawImage(gl.domElement,0,0)
}
window.drawShot=(i,t,still)=>{
 const sc=project.scenes[i],d=sc.duration
 beginFrame(i,t)
 if(isFeature(sc)){
   renderFeature(C,gl,project,i,t,still)
   return still?canvas.toDataURL('image/png'):canvas.toDataURL('image/jpeg',.968)
 }
 const fast=Math.min(t,1-t)*d<.248
 expose(C,t,d,project.fps,still||Math.min(W,H)<660||!fast?1:3,u=>paint(i,u,still))
 metric(C,sc,t,still)
 subtitle(C,sc,t,project,still)
 return still?canvas.toDataURL('image/png'):canvas.toDataURL('image/jpeg',.966)
}
