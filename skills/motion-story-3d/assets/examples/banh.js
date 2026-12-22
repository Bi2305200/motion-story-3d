import {smooth,blend,ramp,spring,expose,subtitle,metric,lettering} from './motion.js'
import * as T from 'three'
import {RoundedBoxGeometry} from './round.js'
const pi=Math.PI,sin=Math.sin,cos=Math.cos
function sat(t){return Math.min(1,Math.max(0,t))}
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

const cocoa=0x47211a, teal=0x095952, coral=0xdd4928, ivory=0xffedad
const step=(x,a,b)=>ease((x-a)/(b-a)),lerp=(x,a,b,A,B)=>mix(A,B,step(x,a,b))
function face(g,x,y,z,w,h,paint,W=1024){
 const map=texture(W,Math.round(W*h/w),paint)
 const a=mesh(g,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,roughness:.48}),x,y,z,false)
 a.rotation.x=-pi/2;return a
}
function type(c,s,x,y,h,col,w,serif=false){
 c.fillStyle=col;c.font=serif?'bold italic '+h+'px Georgia':'900 '+h+'px "Segoe UI",Arial'
 c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y,w)
}
function rr(c,x,y,w,h,r,col){
 c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function line(c,x,y,X,Y,col,width=5){
 c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
}
function dot(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,pi*2);c.fill()}
function shop(g){
 const surface=texture(1024,1024,(c,w,h)=>{
   c.fillStyle='#228678';c.fillRect(0,0,w,h)
   for(let j=0;j<4;j++)for(let k=0;k<4;k++){
    rr(c,k*256+2,j*256+2,252,252,9,['#4ca18f','#4b9d8a','#50a18e','#479c8d'][(k+3*j)%4])
    line(c,k*256+9,j*256+5,(k+1)*256-9,j*256+5,'#84bba1',2)
   }
   for(let s=0;s<20000;s++)dot(c,rand()*w,rand()*h,.6+rand()*2,rand()>.45?'#c1f7d31a':'#04402b14')
 })
 surface.wrapS=surface.wrapT=T.RepeatWrapping;surface.repeat.set(6,6)
 const floor=mesh(g,new T.PlaneGeometry(32,32),new T.MeshStandardMaterial({map:surface,roughness:.68}),0,-.008,0,false)
 floor.rotation.x=-pi/2
 const cloth=texture(1024,1024,(c,w,h)=>{
  c.fillStyle='#ffe9bf';c.fillRect(0,0,w,h);c.fillStyle='#d7462890'
  for(let i=0;i<16;i+=2){c.fillRect(0,i*64,w,64);c.fillRect(i*64,0,64,w)}
  for(let i=0;i<1024;i+=3){c.fillStyle='#74341615';c.fillRect(0,i,w,.66);c.fillRect(i,0,.6,w)}
  for(let i=0;i<1024;i+=18)line(c,i,15,i+10,15,'#fff0c5',4)
 })
 const nap=mesh(g,new T.PlaneGeometry(4.75,5.74),new T.MeshStandardMaterial({map:cloth}),-3.27,.014,.72,false)
 nap.rotation.order='YXZ';nap.rotation.set(-pi/2,-.41,0)
 const nap2=nap.clone();nap2.position.set(3.82,.02,-3.48);nap2.rotation.y=.64;g.add(nap2)
 const mug=group(g,2.674,.016,-2.046);mug.rotation.y=.78
 cyl(mug,0,.051,0,1.115,.102,cream,.905);ring(mug,0,.11,0,1.033,.025,coral,true)
 cyl(mug,0,.518,0,.739,.817,cream,.512);ring(mug,0,.926,0,.71,.044,cream,true)
 ring(mug,.745,.569,0,.265,.073,cream);cyl(mug,0,.929,0,.673,.019,cocoa)
 face(mug,0,.944,0,1.315,1.315,(c,w,h)=>{
  c.fillStyle='#8d4821';c.fillRect(0,0,w,h)
  for(let i=0;i<1200;i++){const a=rand()*2*pi,r=.49-rand()*.08;dot(c,w*(.5+r*cos(a)),h*(.5+r*sin(a)),rand()*8,'#ffdf9a88')}
  for(let i=0;i<11;i++){
   c.beginPath();c.moveTo(512,888-27*i);c.bezierCurveTo(-220+68*i,404,370,90+26*i,512,335+18*i);c.bezierCurveTo(654,90+26*i,1244-68*i,404,512,888-27*i)
   c.fillStyle=i%2?'#ac5927':'#ffe1a5';c.fill()
  }
  c.globalCompositeOperation='destination-in';dot(c,512,512,512,'#fff')
 }).material.transparent=true
 shade(mug,0,0,1.26,1.25,.012)
 for(let i=0;i<2;i++){const f=pot(g,i===0?-2.83:6.74,i===0?-2.93:1.72,i===0?1.21:1.375);f.rotation.y=i*1.48}
 const spoon=group(g,-2.13,.115,.83);spoon.rotation.y=-.22
 ball(spoon,0,.039,-.743,.25,.058,.373,gold)
 box(spoon,0,0,.128,.109,.062,1.29,gold,.029)
 ball(spoon,0,0,.882,.104,.036,.427,gold)
 shade(spoon,0,0,.32,1.54,-.077)
 for(let i=0;i<42;i++){
  const x=(rand()>.45?1:-1)*(1.49+rand()*1.21),z=(rand()-.5)*5.8,r=.024+rand()*.064
  const crumb=mesh(g,geo('crumb',()=>new T.DodecahedronGeometry(1)),[bean,0xc26b21,0xd98d39][i%3],x,r+.02,z);crumb.scale.set(r,r*.9,r*1.2)
 }
}
let dough
function biscuit(g,x,y,z,r,idx){
 const p=group(g,x,y,z)
 if(!dough){
  const map=texture(512,512,(c,w,h)=>{
    let grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#ffbf64');grad.addColorStop(.245,'#ffb354');grad.addColorStop(.39,'#dd8339');grad.addColorStop(.53,'#aa521e');grad.addColorStop(.8,'#af5c20');c.fillStyle=grad;c.fillRect(0,0,w,h)
    for(let j=0;j<29000;j++){
       const u=rand()*w,v=rand()*h,s=rand()
       dot(c,u,v,.8+rand()*2.4,s<.23?'#80350439':s<.74?'#ffdd8d3e':'#a14b1022')
    }
  })
  dough=new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:.094,roughness:.86})
 }
 const biscuitGeo=geo('biscuit',()=>{
   const prof=[[.001,-.158],[.82,-.149],[.936,-.127],[.994,-.064],[.992,.036],[.958,.11],[.865,.151],[.67,.178],[.35,.203],[.001,.204]]
   const geo=new T.LatheGeometry(prof.map(e=>new T.Vector2(...e)),74)
   const v=geo.attributes.position
   for(let k=0;k<v.count;k++){
    const x=v.getX(k),z=v.getZ(k),w=Math.atan2(x,z)
    const f=1+.014*cos(w*17)+.012*sin(w*9)+.013*sin(w*7)
    v.setXYZ(k,x*f,v.getY(k)+.017*cos(8*w)*Math.hypot(x,z),z*f)
   }
   geo.computeVertexNormals()
   return geo
 })
 mesh(p,biscuitGeo,dough,0,0,0)
 const rim=ring(p,0,-.073,0,.956,.038,0xb45919,true)
 for(let j=0;j<15;j++){
   const a=j*2.399+idx+rand()*.37,d=Math.sqrt((j+.24)/15)*.865,sz=.064+rand()*.088
   const chip=mesh(p,geo('chip',()=>new T.DodecahedronGeometry(1,1)),j%5===2?0x5c2819:0x37180e,cos(a)*d,.18-.05*d,sin(a)*d)
   chip.rotation.set(rand()*.63,a,rand()*.25)
   chip.scale.set(sz,sz*.7,sz*1.167)
 }
 for(let j=0;j<12;j++){
   const a=rand()*pi*2,d=.3+rand()*.58
   const q=mesh(p,geo('crumble',()=>new T.IcosahedronGeometry(1,0)),j%2?0xcb7a27:0xffbf5e,cos(a)*d,.169,sin(a)*d)
   q.scale.set(.057,.033,.044);q.rotation.y=a
 }
 p.scale.setScalar(r);p.rotation.y=idx*.926
 return p
}
function pack(g){
 const a=group(g),tray=group(a)
 const L=4.62,w=2.12
 box(tray,0,.19,0,w,.367,L,0x952d1b,.094)
 box(tray,0,.378,0,w+.01,.071,L+.01,gold,.033)
 box(tray,0,.426,0,w-.096,.043,L-.114,0x672b1d,.021)
 box(tray,0,.465,0,.032,.081,L-.2,gold,.013)
 const goods=[]
 for(let j=0;j<10;j++){
   const x=(j%2-.5)*.94,z=(Math.floor(j/2)-2)*.884
   const s=group(a,x,.467,z)
   cyl(s,0,.012,0,.432,.036,0x361e13)
   ring(s,0,.026,0,.431,.011,0xf4ad41,true)
   const part=biscuit(a,x,.587,z,.409,j)
   goods.push({s,part,x,z})
 }
 const cover=group(a,0,.780,0)
 box(cover,0,0,0,2.178,.252,4.719,coral,.076)
 box(cover,0,.126,0,2.106,.033,4.643,gold,.015)
 face(cover,0,.145,0,2.055,4.593,(c,W,H)=>{
   c.fillStyle='#b22a1a';c.fillRect(0,0,W,H)
   for(let i=0;i<30;i++){
    const p=(i/30)*2*pi
    c.fillStyle='#ed5530';c.beginPath();c.moveTo(512,H*.49);c.lineTo(512+2000*cos(p),H*.49+2000*sin(p));c.lineTo(512+2000*cos(p+.11),H*.49+2000*sin(p+.11));c.fill()
   }
   c.beginPath();c.roundRect(38,38,W-76,H-76,96);c.strokeStyle='#ffd77e';c.lineWidth=11;c.stroke()
   c.beginPath();c.roundRect(64,65,W-128,H-130,84);c.lineWidth=3;c.stroke()
   for(const j of [-1,1])for(let i=0;i<8;i++)dot(c,512+j*(260+23*i),1836+70*Math.sin(pi*i/7),9,'#ffda86')
   type(c,'LÒ BÁNH',512,225,72,'#ffe6a2',600)
   type(c,'BÁNH',512,462,225,'#632518',828)
   type(c,'BÁNH',512,445,225,'#fff2c9',828)
   type(c,'QUY',512,710,220,'#632518',752)
   type(c,'QUY',512,694,220,'#fff2c9',752)
   dot(c,512,1278,404,'#ffe1a3')
   dot(c,512,1278,377,'#0b6259')
   type(c,'Bơ & sô cô la',512,1790,97,'#fff0bf',766,true)
   rr(c,137,1931,750,221,53,'#ffda76');type(c,'36.000 đ',512,2028,155,'#572412',680)
 })
 biscuit(cover,.02,.258,.264,.655,12)

 return {a,cover,goods,tray}
}
let world,gl,camera,C,W,H,tall,project,stage,back,lamps,actors
const canvas=document.getElementById('out')
window.initStage=(width,height,data)=>{
 W=width;H=height;tall=W<H;project=data;canvas.width=W;canvas.height=H;C=canvas.getContext('2d',{alpha:false})
 if(!gl){
 gl=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
 gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap
 world=new T.Scene();world.background=null
 camera=new T.PerspectiveCamera(31,1,.1,80)
 world.add(new T.HemisphereLight(0xe4f2ff,0xf6bc8d,1.03))
 const sun=new T.DirectionalLight(0xffebce,2.68);sun.position.set(-4.4,6.8,3.72)
 sun.target.position.set(2.13,0,0);world.add(sun.target);sun.position.x+=2.13;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.006;sun.shadow.bias=-.00006
 Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:25})
 world.add(sun)
 const rim=new T.DirectionalLight(0xffdeb2,1.55);rim.position.set(2,3,-4);world.add(rim)
 const key=new T.DirectionalLight(0xf1ffff,.455);key.position.set(3,2,4.2);world.add(key)
 stage=group(world);back=group(world);shop(back);build()
 const ground=mesh(stage,geo('ground',()=>new T.PlaneGeometry(35,16)),new T.ShadowMaterial({opacity:.375}),0,0,0,false);ground.rotation.x=-pi/2
 }
 gl.setSize(W,H,false);rt.setSize(W,H);camera.aspect=W/H;camera.fov=tall?36.7:31;camera.updateProjectionMatrix()
}
function plate(g,x,z,r,i){
 const q=group(g,x,.042,z)
 cyl(q,0,.087,0,r,.171,cream,r*.85)
 ring(q,0,.183,0,r*.959,.05,cream,true)
 ring(q,0,.188,0,r*.863,.019,teal,true)
 ring(q,0,.185,0,r*.912,.013,gold,true)
 const part=biscuit(q,0,.175+.158*r*.71,0,r*.713,i)
 shade(q,0,0,r*.825,r*.836,.18)
 return {q,part}
}
function bill(g,top,amt,subtitle,w,h,bg,fg){
 const p=group(g)
 box(p,0,0,0,w,.108,h,0xe7b47a,.043)
 face(p,0,.056,0,w-.04,h-.04,(c,W,H)=>{
  c.fillStyle=bg;c.fillRect(0,0,W,H)
  type(c,top,W*.5,H*.16,H*.162,fg,W*.86)
  c.setLineDash([25,14]);line(c,W*.085,H*.306,W*.915,H*.306,fg,4);c.setLineDash([])
  type(c,amt,W*.5,H*.546,H*.355,fg,W*.87)
  type(c,subtitle,W*.5,H*.821,H*.152,fg,W*.8)
 })
 return p
}

let tin,plates=[],lens,rt,glass,crumbs=[],badge,props
const px=4.94,rx=3.49,dz=-.195
function build(){
 tin=pack(stage)
 const baked=group(stage,0,0,0)
 for(let j=0;j<2;j++){
  const q=plate(baked,0,0,.612,3+j)
  if(j)q.part.visible=false
  const tag=bill(baked,j?'HỘP MỚI':'HỘP CŨ',j?'4.500 đ':'3.600 đ','MỖI CHIẾC',1.278,.798,j?'#ffcd58':'#fff4d5','#103c38')
  plates.push({...q,tag})
 }
 badge=bill(baked,'GIÁ MỖI CHIẾC','36.000 ÷ 8','ĐỒNG',1.475,.807,'#ffedc3','#183833')
 const paper=group(back,4.37,.039,.3)
 const nap=face(paper,0,0,0,4.58,3.89,(c,w,h)=>{
   c.fillStyle='#f1d6a0';c.fillRect(0,0,w,h)
   for(let j=0;j<42000;j++){c.fillStyle=rand()>.5?'#fffbdd40':'#63381715';c.fillRect(rand()*w,rand()*h,rand()*4,.6)}
   for(let j of [28,38,w-28,w-38])line(c,j,0,j,h,'#cf5a37',4)
   for(let j=0;j<10;j++)line(c,0,8+j*4,w,8+j*4,'#ecb883',1)
 })
 paper.rotation.y=.181
 const pin=group(back,-2.044,.298,3.656)
 pin.rotation.y=-.86
 cyl(pin,0,0,0,.298,2.28,0xd2935a).rotation.x=pi/2
 for(const side of [-1,1]){
  cyl(pin,0,0,side*1.28,.121,.38,0x693821).rotation.x=pi/2
  ball(pin,0,0,side*1.57,.165,.166,.388,0xbf6037)
  for(let n=0;n<3;n++)ring(pin,0,0,side*(1.025-n*.065),.299,.011,0x97532c)
 }
 const fork=group(back,4.37,.13,2.273)
 fork.rotation.y=1.896
 box(fork,0,0,.391,.106,.068,1.432,0x793421,.03)
 ball(fork,0,.044,-.38,.133,.037,.186,gold)
 for(let k=0;k<4;k++)box(fork,(k-1.5)*.068,.051,-.63,.027,.04,.42,gold,.013)
 box(fork,0,.003,.899,.114,.076,.139,brass,.024)
 ring(fork,0,0,1.112,.047,.01,gold)
 const sugar=group(back,5.69,.05,-2.16)
 cyl(sugar,0,.21,0,.51,.408,0xb73321,.489)
 ring(sugar,0,.421,0,.494,.035,cream,true)
 cyl(sugar,0,.415,0,.46,.017,0x402318)
 for(let i=0;i<110;i++){
  const w=rand()*pi*2,r=.414*Math.sqrt(rand())
  const a=mesh(sugar,geo('chip',()=>new T.DodecahedronGeometry(1,1)),i%3?bean:0x321712,cos(w)*r,.57-.208*r+rand()*.033,sin(w)*r)
  a.rotation.set(rand(),w,rand());a.scale.setScalar(.046+rand()*.055)
 }
 for(let j=0;j<64;j++){
  let x=rand()*3.712+2.497,z=rand()*3.8-1.82
  if(x>2.64&&x<5.67&&z>-1.04&&z<1.37)continue
  const c=mesh(back,geo('crumb',()=>new T.DodecahedronGeometry(1)),[0x7d4315,0xdb9d52,bean][j%3],x,.074,z)
  c.scale.setScalar(.013+rand()*.035)
 }
 for(let i=0;i<32;i++){
   const o=mesh(stage,geo('crumb',()=>new T.DodecahedronGeometry(1)),i%4===0?bean:0xffb75f,0,0,0)
   crumbs.push({o,r:rand(),w:rand()*2*pi,m:.009+rand()*.025})
 }
 lens=group(stage)
 ring(lens,0,0,0,.476,.029,gold,true)
 ring(lens,0,0,0,.444,.014,dark,true)
 const grip=group(lens);grip.rotation.y=.927
 box(grip,0,0,.538,.086,.085,.166,gold,.03)
 box(grip,0,0,.842,.153,.117,.56,dark,.056)
 for(let z of [.584,1.081])box(grip,0,0,z,.154,.125,.051,brass,.02)
 rt=new T.WebGLRenderTarget(2,2,{depthBuffer:true})
 const m=new T.ShaderMaterial({
 uniforms:{sceneMap:{value:rt.texture},origin:{value:new T.Vector2()},resolution:{value:new T.Vector2()}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'uniform sampler2D sceneMap;uniform vec2 resolution;uniform vec2 origin;varying vec2 v;void main(){vec2 q=v*2.-1.;float r=dot(q,q);vec2 uv=gl_FragCoord.xy/resolution;vec2 xy=origin+(uv-origin)*(.67+.148*r);vec3 col=texture2D(sceneMap,xy).rgb;float streak=pow(max(0.,1.-abs(q.x+q.y*.49+.54)),12.);col+=vec3(.237,.278,.30)*(streak*.59+pow(r,13.)*.7);gl_FragColor=vec4(col,1.);\n#include <colorspace_fragment>\n}'
 })
 glass=mesh(lens,new T.CircleGeometry(.444,80),m,0,0,0,false);glass.rotation.x=-pi/2
}
function pose(s){
 const {a,cover,goods,tray}=tin
 const v=ramp(s,2.37,3.24),h=ramp(s,9.18,9.67)
 const transfer=ramp(s,9.845,10.883)
 const pan=ramp(s,9.87,10.92)
 const comparing=ramp(s,13.57,14.52)
 const detail=ramp(s,17.36,18.18)
 const take=ramp(s,18.08,18.77)
 const reveal=ramp(s,1.22,2.24)
 const b=spring((s-9.16)/.73,6.81,10.43)
 const start=ramp(s,-.33,.93)
 const zoom=ramp(s,4.38,5.26)-ramp(s,5.69,6.77)
 const glance=ramp(s,7.62,8.58)-ramp(s,9.19,9.75)
 const flip=ramp(s,11.855,12.634)
 const end=ramp(s,19.56,20.21)
 a.rotation.y=.083*(1-reveal)-.029*sin(s*1.58)
 a.position.z=-.14*zoom
 a.position.x=-.45*(ramp(s,4.56,5.26)-ramp(s,5.825,6.40))
 cover.visible=v<.998
 cover.position.set(-4.28*v*v,.78+1.91*sin(pi*v*.91),.416*v)
 cover.rotation.set(-.31*sin(pi*v),-.398*v,1.21*v*v)
 tray.scale.z=1-.192*b
 goods.forEach(({s:seat,part,x,z},j)=>{
   const u=ramp(s,8.57+.19*(j-8),9.325+.19*(j-8))
   seat.position.z=z+.442*b
   const delay=Math.floor(j/2)*.102
   const wave=sin(pi*sat((s-3.055-delay)/.338))
   part.position.set(x,.567+.129*wave+(j===5?1.724*(ramp(s,4.56,5.36)-ramp(s,5.877,6.516)):0),seat.position.z)
   part.rotation.z=wave*.144*(j%2?1:-1)
   if(j>=8){
    seat.scale.setScalar(Math.max(.0005,1-h));seat.visible=h<.994
    part.visible=u<.998;part.position.x+=Math.sign(x)*(3.77*u*u+.24*u)
    part.position.z+=1.038*u-.3*sin(u*pi)
    part.position.y+=4.85*u*(1-u)
    part.rotation.z+=Math.sign(x)*5.29*u;part.rotation.y=.926*j+.88*u
   }
   if(j===5){
    const pos=new T.Vector3(px,.327,dz).sub(a.position).applyAxisAngle(new T.Vector3(0,1,0),-a.rotation.y)
    const up=sat((s-9.793)/1.091)
    part.position.lerp(pos,transfer)
    const display=ramp(s,4.56,5.298)-ramp(s,5.863,6.417)
    part.position.x+=1.102*display
    part.position.z+=1.023*display
    part.rotation.x=display*.327
    part.rotation.z+=.175*display
    part.position.y+=5.72*up*(1-up)+.064*sin(pi*sat((s-10.884)/.186))
    part.rotation.z+=.29*(ramp(s,4.56,5.36)-ramp(s,5.877,6.516))-transfer*2*pi
    part.rotation.y=j*.926+transfer*1.476-.79*display
   }
 })
 for(let j=0;j<2;j++){
  const {q,tag}=plates[j]
  const k=j===0?ramp(s,13.724,14.582):ramp(s,10.083,10.622)
  const pos=j?px:rx
  q.position.set(pos+(j?1.35:-2.7)*(1-k),.086+.091*sin(pi*k),dz-.624*(1-k))
  q.rotation.y=(1-k)*.9
  q.visible=k>0
  const r=j?flip:ramp(s,13.933,14.705)
  tag.visible=r>0
  const exit=ramp(s,17.213,17.688)
  tag.position.set(pos+(j?0:-2.11)*(1-r)+(j?-.062:.062)*comparing+exit*(j?2.5:-2.5),.129+.335*sin(pi*r),.969+(j?0:.196)*(1-r)-.21*exit)
  tag.scale.setScalar(1-.34*exit)
  tag.rotation.set(j?-pi*(1-r):.262*(1-r),j?-.056:.044,0)
 }
 const issue=ramp(s,11.115,11.535)
 badge.position.set(px+2.84*(1-issue),.127+.335*sin(pi*flip),.969-.134*(1-issue))
 badge.rotation.set(pi*flip,-.07-.076*(1-issue),0)
 badge.visible=s>11.115&&flip<.5
 plates[1].tag.visible=flip>=.5
 lens.visible=s>17.858
 lens.position.set(px+1.83*(1-take)-.016,.671+.334*(1-take),dz+.389*(1-take)+.069)
 lens.rotation.y=-.18+.185*take
 lens.rotation.z=.267*(1-take)
 for(let j=0;j<crumbs.length;j++){
  const {o,r,w,m}=crumbs[j],base=j<16?8.684:10.869
  const u=(s-base-r*.095)/(.34+.29*r)
  o.visible=u>0&&u<1
  if(!o.visible)continue
  const dist=.33+u*(.5+r)
  o.position.set((j<16?0:px)+cos(w)*dist,(j<16?.559:.273)+4*u*(1-u)*(.2+.54*r),(j<16?1.767:dz)+sin(w)*dist)
  o.rotation.x=j+u*7;o.rotation.y=w+u*8;o.scale.setScalar(m*(1-ramp(u,.66,1)))
 }

 const A=(at,len)=>ramp(s,at,at+len)
 const dolly=A(.895,.69)-A(1.68,.88)
 const arc=A(2.32,1.394),sweep=A(5.924,1.43)
 const heading=mix(-.457,-.068,start)+.221*arc-.254*sweep-.18*glance
 const beforeAz=heading+.047*sin(s*1.27)
 const yaw=mix(beforeAz,.21-.339*A(10.54,1.86)+.127*comparing+.33*detail+.236*end,pan)
 const high=.755+.252*start-.183*dolly+.225*arc-.047*sweep-.313*zoom-.075*glance
 const pitch=mix(high,1.033+.337*A(10.53,1.075)-.133*comparing+.134*detail-.466*end,pan)
 const follow=pan*.848+transfer*.152
 let tx=px*follow-(px-rx)*.5*comparing*(1-detail)+.016*comparing*(1-detail)
 let tz=mix(1.212*(1-start)+.542*dolly+.071+.654*glance+.18*sin(s*1.71)+.337*zoom,dz+.686*A(10.78,.82)-.69*detail,pan)
 let ty=mix(.73+.278*(1-start)+.456*sin(transfer*pi),.265+.093*detail,follow)
 const dist1=11.87+4.652*start-1.364*dolly-.280*arc+.247*sin(1.8*s)-1.51*zoom-.342*glance-5.842*(1-ramp(s,-.176,.637))
 const focusIn=ramp(s,15.01,15.76)-ramp(s,16.02,16.61)
 const dist2=4.83+2.683*A(10.653,.827)+2.98*comparing-.132*focusIn-6.30*detail-.449*end
 const roll=mix(.033*sin(s*1.678)-.103*dolly+.19*sin(pi*v),-.036+.033*comparing+.02*detail,pan)-.203*sin(pi*pan)+.087*sin(pi*detail)
 const dist=(mix(dist1,dist2,pan)+.68*sin(pi*pan))*(tall?1.105+.465*(1-start)+.043*comparing:1)
 const target=new T.Vector3(tx,ty,tz)
 camera.position.set(tx+sin(yaw)*dist*cos(pitch),ty+dist*sin(pitch),tz+cos(yaw)*dist*cos(pitch))
 camera.lookAt(target);camera.rotateZ(roll)
 if(tall){
  let vo=.048+.004*zoom+.009*glance+.009*comparing-.014*detail+.012*(A(10.86,.325)-A(11.406,.575))
  camera.setViewOffset(W,H,W*(.055+.002*comparing),H*vo,W,H)
 }else camera.clearViewOffset()
}
function paint(s){
 pose(s)
 stage.visible=false;back.visible=true;gl.render(world,camera)
 C.fillStyle='#328172';C.fillRect(0,0,W,H)
 const radius=Math.min(W,H)*(.005+.008*(1-ramp(s,0,.68))+.004*ramp(s,17.55,18.38))
 C.save()
 C.filter='blur('+radius+'px)';C.drawImage(gl.domElement,-radius*2,-radius*2,W+radius*4,H+radius*4);C.restore()
 stage.visible=true;back.visible=false
 if(lens.visible){
  glass.visible=false;gl.setRenderTarget(rt);gl.render(world,camera);gl.setRenderTarget(null)
  glass.visible=true
  const p=lens.getWorldPosition(new T.Vector3()).project(camera)
  glass.material.uniforms.origin.value.set(.5+p.x*.5,.5+p.y*.5)
  glass.material.uniforms.resolution.value.set(W,H)
 }
 gl.render(world,camera)
 C.drawImage(gl.domElement,0,0)
}
function finish(s,i,t,still){
 const d=W/H
 const g=C.createRadialGradient(W*.432,H*.37,W*.148,W*.49,H*.393,H*.625)
 g.addColorStop(0,'rgba(85,38,5,0)');g.addColorStop(.54,'rgba(38,16,3,.089)');g.addColorStop(1,'rgba(11,26,24,.36)')
 C.fillStyle=g;C.fillRect(0,0,W,H)
 const glow=C.createLinearGradient(0,H*.28,W*.955,H*.82)
 glow.addColorStop(0,'rgba(255,211,154,.106)');glow.addColorStop(.484,'rgba(255,188,106,0)');glow.addColorStop(1,'rgba(2,33,48,.153)')
 C.fillStyle=glow;C.fillRect(0,0,W,H)
 // A light, angled window shadow falls over the outer counter, not the text.
 C.save();C.translate(W*.5,H*.5);C.rotate(-.456+.034*sin(.52*s))
 let shade=C.createLinearGradient(0,-H*.21,0,H*.41)
 shade.addColorStop(0,'rgba(15,34,37,0)');shade.addColorStop(.355,'rgba(15,31,35,0)')
 shade.addColorStop(.458,'rgba(11,30,36,.11)');shade.addColorStop(.56,'rgba(15,31,35,0)')
 shade.addColorStop(.883,'rgba(15,31,35,0)');shade.addColorStop(1,'rgba(9,26,27,.28)')
 C.fillStyle=shade;C.fillRect(-W,-H,2*W,2*H);C.restore()
 function glint(node,open,close,angle,span,sz){
   if(s<open||s>close)return
   const u=(s-open)/(close-open)
   const pos=node.getWorldPosition(new T.Vector3()).project(camera)
   const r=Math.min(W,H)*sz
   C.save()
   C.translate((1+pos.x)*W*.5,(1-pos.y)*H*.5)
   C.lineCap='round'
   for(let j=-1;j<=1;j++){
    const base=angle+span*j
    const t=sat(u*1.16-.071*(j+1))
    const a=r*(1.01+.39*ramp(t,.24,.86))
    const b=a+r*(j===0?.53:.355)*sin(pi*ramp(t,0,.97))
    if(t>=.97||t<=0)continue
    C.beginPath();C.moveTo(cos(base)*a,sin(base)*a);C.lineTo(cos(base)*b,sin(base)*b)
    C.strokeStyle='#392113';C.lineWidth=r*.141;C.stroke()
    C.strokeStyle='#ffda56';C.lineWidth=r*.087;C.stroke()
   }
   C.restore()
 }
 glint(tin.goods[5].part,5.009,5.977,-1.19,.48,.11)
 glint(plates[1].q,10.845,11.48,-.82,.43,.206)
 glint(plates[1].tag,16.06,16.97,-.39,.492,.13)
 glint(lens,18.725,19.72,-2.21,.316,.307)
 const cap=project.scenes[i]
 subtitle(C,cap,t,project,still)
}
const at=[0,2.5666666667,6.6666666667,10.133333333,13.9,17.533333333,20.13333333]
window.drawShot=(i,t,still)=>{
 const s=mix(at[i],at[i+1],t)
 const fast=[[0,.78],[2.42,3.28],[8.72,9.4],[9.8,11.49],[11.92,12.62],[13.73,14.69],[17.25,18.72]].some(([a,b])=>s>=a&&s<=b)
 expose(C,t,at[i+1]-at[i],project.fps,still||!fast||Math.min(W,H)<680?1:3,f=>paint(mix(at[i],at[i+1],f)))
 finish(s,i,t,still)
 return still?canvas.toDataURL('image/png'):canvas.toDataURL('image/jpeg',.963)
}
