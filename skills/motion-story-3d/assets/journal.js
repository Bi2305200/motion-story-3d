import {blend as mix,ramp,spring,smooth,subtitle,checkBox} from './motion.js'
import {globe,saturn} from './worlds.js'
const {sin,cos,PI:pi,abs,floor}=Math,TAU=pi*2,clamp=x=>Math.max(0,Math.min(1,x))
const modes=new Set(['bridge','window','ridge','diagram','angles','orbit','moon','return','end','saturn','meter'])
export const isFeature=sc=>modes.has(sc?.prop)
const paper='#fff3cc',gold='#ffc47d',ice='#95eccf',ink='#0d1f3c'
let C,W,H,scale,dx,dy
const rand=(seed,j=0)=>{const a=sin(seed*127.1+j*311.7)*45151.36;return a-floor(a)}
function box(x,y,w,h,color,r=0){
 C.fillStyle=color
 if(r){C.beginPath();C.roundRect(x,y,w,h,r);C.fill()}else C.fillRect(x,y,w,h)
}
function outline(x,y,w,h,color,r,width){
 C.beginPath();C.roundRect(x,y,w,h,r);C.lineWidth=width;C.strokeStyle=color;C.stroke()
}
function disc(x,y,r,col){
 C.fillStyle=col;C.beginPath();C.arc(x,y,Math.max(.01,r),0,TAU);C.fill()
}
function halo(x,y,r,color){
 const g=C.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 disc(x,y,r,g)
}
function poly(pts,col){
 C.fillStyle=col;C.beginPath();C.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)C.lineTo(...pts[j]);C.closePath();C.fill()
}
function line(a,b,x,y,col,width=3){
 C.beginPath();C.moveTo(a,b);C.lineTo(x,y);C.lineWidth=width;C.strokeStyle=col;C.stroke()
}
function gradient(stops,start=0,end=1920){
 const g=C.createLinearGradient(0,start,0,end)
 for(let [u,v] of stops)g.addColorStop(u,v)
 return g
}
function star(x,y,r,col,a=0){
 C.save();C.translate(x,y);C.rotate(a)
 C.fillStyle=col;C.beginPath();C.moveTo(0,-r)
 for(let i=0;i<4;i++){C.quadraticCurveTo(0,0,r,0);C.rotate(pi/2)}
 C.closePath();C.fill();C.restore()
}
function zone(name,l,top,r,b){
 if(C.globalAlpha<.32)return
 checkBox(C,name,l*scale+dx,top*scale+dy,r*scale+dx,b*scale+dy)
}
function text(s,x,y,font,col,max=729,family='Segoe UI',weight='800',layer='heading'){
 if(!s)return
 C.font=weight+' '+font+'px "'+family+'",sans-serif'
 C.textBaseline='alphabetic';C.textAlign='center'
 const m=C.measureText(s),k=Math.min(1,max/m.width)
 const half=Math.max(m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.width/2)*k
 zone(layer,x-half,y-m.actualBoundingBoxAscent,x+half,y+m.actualBoundingBoxDescent)
 C.fillStyle=col;C.fillText(s,x,y,max)
}
let grain
function finish(){
 if(!grain){
  grain=document.createElement('canvas');grain.width=grain.height=384
  const ctx=grain.getContext('2d'),im=ctx.createImageData(384,384)
  let r=1931
  for(let i=0;i<im.data.length;i+=4){r=(r*16807)%2147483647;const v=r%256;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}
  ctx.putImageData(im,0,0)
 }
 C.save();C.globalAlpha*=.037;C.fillStyle=C.createPattern(grain,'repeat');C.fillRect(-1010,0,3200,1920);C.restore()
 const v=C.createRadialGradient(481,913,313,497,855,1101);v.addColorStop(0,'#02042300');v.addColorStop(1,'#02052378')
 box(-1010,0,3200,1920,v)
}
function stars(t,bottom=795,drift=0){
 for(let i=0;i<740;i++){
  const x=rand(i,7)*3072-1024-drift*(1+rand(i,2)),y=rand(i,31)*bottom
  if((x*scale+dx)<-12||x*scale+dx>W+12)continue
  const r=rand(i,5),a=clamp(.61+.13*sin(t*1.6+i)+.17*cos(i-t))
  C.save();C.globalAlpha*=a
  if(i%29)disc(x,y,r*r*1.98+.52,i%5?'#f7f2d6':'#abd6ff')
  else star(x,y,4+8*r,rand(i,1)>.5?gold:paper,.24*sin(t*.8+i))
  C.restore()
 }
}
function moon(x,y,r,s,light=true){
 if(light){
   halo(x,y,r*2.68,'#ffc78c37')
   halo(x,y,r*1.62,'#ffd49864')
 }
 globe(C,0,x,y,r,s)
}
function pine(x,y,r,col,glint=false){
 box(x-r*.019,y-.40*r,.038*r,.42*r,col)
 for(let j=0;j<5;j++){
  const z=.175+j*.152,m=(.078+j*.031)*r
  poly([[x,y-r+z*r-.256*r],[x-m,y-r+z*r+.041*r],[x-m*.22,y-r+z*r],[x+m*.91,y-r+z*r+.022*r]],col)
  if(glint)poly([[x,y-r+z*r-.255*r],[x-m,y-r+z*r+.04*r],[x-m*.65,y-r+z*r-.006*r]],'#9fa3b232')
 }
}
function mountain(x,y,r,c,l){
 const pts=[[0,.15],[.08,.23],[.17,.287],[.235,.391],[.289,.35],[.38,.536],[.411,.51],[.512,.655],[.536,.668],[.65,.454],[.705,.477],[.91,.237],[1,.17],[1,0],[0,0]]
 const pt=([a,b])=>[x+(a-.5)*r,y-b*r*.72]
 poly(pts.map(pt),c)
 poly([[.28,.25],[.512,.655],[.536,.668],[.601,.544],[.54,.615],[.528,.561],[.501,.585],[.45,.467],[.457,.513]].map(pt),l)
 poly([[.536,.668],[.639,.365],[.701,.278],[.915,.16],[.927,0],[.527,0],[.577,.341]].map(pt),'#12215539')
 poly([[.27,.34],[.38,.536],[.411,.51],[.373,.49],[.355,.432],[.349,.471]].map(pt),l)
}
function scenery(t,speed,mode,rise=0){
 const day=mode==='end'
 const base=day?['#111431','#393666','#a45f85','#f49872','#ffb879']:['#061324','#10274c','#434e85','#b5728e','#ffa677']
 const sky=gradient([[0,base[0]],[.235,base[1]],[.385,base[2]],[.506,base[3]],[.585,base[4]],[.83,'#162740'],[1,'#081a32']])
 box(-1040,0,3200,1920,sky)
 stars(t,933,t*.57)
 const mx=mode==='bridge'?473:mode==='end'?474:mode==='return'?490:596
 const my=(mode==='bridge'?764:mode==='end'?692:mode==='return'?696:614)+rise
 const r=(mode==='bridge'?132:mode==='end'?166:mode==='return'?166:120)
 moon(mx,my,r,t);zone('moon',mx-r,my-r,mx+r,my+r)
 for(let i=0;i<17;i++){
  let x=-1020+rand(i,22)*3410-11*t
  const y=786+rand(i,5)*214
  C.save();C.translate(x,y);C.scale(1,.075)
  halo(0,0,154+141*rand(i,28),'#ffeac348');C.restore()
 }
 const off=speed*.041
 for(let j=-2;j<4;j++)mountain(j*768-off,1207,791,'#614e78','#e7a18e')
 for(let j=-2;j<3;j++)mountain(514+1126*j-off*1.68,1249,mode==="bridge"?820:919,'#394477','#e4b9bb')
 for(let k=0;k<3;k++){
  const h=k===0?1018:k===1?1106:1217
  const amp=k===0?37:58
  const ridge=x=>{x+=speed*(.146+.092*k);return h+amp*(Math.sin(x*.0063+k*4.53)+.41*sin(x*.015+2.94*k)+.13*cos(x*.051))}
  const pts=[]
  for(let i=-1024;i<2210;i+=9)pts.push([i,ridge(i)])
  const col=['#393967','#202e52','#14253f'][k]
  poly([...pts,[2200,1940],[-1020,1940]],col)
  const shift=speed*(.146+.092*k),step=41
  for(let j=floor((-1040+shift)/step);j<(2170+shift)/step;j++){
   const x=j*step-shift
   if(x*scale+dx<-90||x*scale+dx>W+90)continue
   const q=ridge(x)
   if(k<2&&rand(j,8)>.73){
    box(x,q-16,33,26,col);poly([[x-5,q-16],[x+12,q-31],[x+39,q-16]],col)
    for(let b=0;b<3;b++)if(rand(j,6+b)>.3)box(x+5+b*9,q-11,5,7,'#ffcb81')
   }else pine(x,q+13,36+rand(j,k)*(36+21*k),col)
  }
 }
}
function train(xx,yy,z,t,angle){
 const dark='#121830',rr=(x,y,w,h,r,c)=>box(x,y,w,h,c,r)
 C.save();C.translate(xx,yy+.78*sin(t*26));C.scale(z,z)
 C.fillStyle='transparent'
 for(let i=0;i<29;i++){
  const v=((i/29+t*.486)%1)
  const x=-47-v*483, y=-144-208*v-9*cos(v*25+t*.31)
  disc(x,y,10+v*52,'rgba(255,226,186,'+(.348*(1-v))+')')
 }

 for(let i=0;i<8;i++){
  const x=-475-246*i
  rr(x,-112,230,98,11,'#662535')
  rr(x-7,-125,244,20,10,dark);rr(x,-33,230,17,3,dark)
  line(x,-43,x+230,-43,'#f59b50',5)
  for(let k=0;k<6;k++){
   const u=x+14+35*k
   rr(u,-96,24,42,5,'#ffca7a')
   rr(u,-96,24,7,2,'#e7634a')
   if(k%2===1)disc(u+14,-66,9,'#672e38')
  }
  for(let u of [x+42,x+188])disc(u,-10,20,dark)
 }
 rr(-244,-22,273,15,6,dark)
 rr(-223,-151,103,113,6,'#aa3e32')
 rr(-235,-163,124,22,11,dark)
 rr(-206,-131,67,49,7,'#ffd26b')
 rr(-179,-132,8,50,0,'#b33325')
 rr(-123,-107,133,82,12,dark)
 rr(-106,-100,91,10,5,'#5e3d46')
 rr(-65,-140,28,65,2,dark)
 poly([[-77,-149],[-24,-149],[-38,-116],[-62,-116]],dark)
 rr(-98,-127,21,25,7,dark)
 rr(-229,-49,245,16,3,'#db6234')
 for(let x of [-184,-118,-46]){
   disc(x,-21,32,'#12192c');disc(x,-21,24,'#9d4439');disc(x,-21,15,dark);for(let z=0;z<6;z++){const a=angle+z*pi/3;line(x,-21,x+22*cos(a),-21+22*sin(a),"#d69c5a",2.8)}disc(x,-21,6,"#ffb954")
 }
 const b=angle
 line(-184+11*cos(b),-21+11*sin(b),-46+11*cos(b),-21+11*sin(b),'#efa656',8)
 poly([[14,-84],[341,-132],[362,17],[14,-59]],'rgba(255,223,136,.28)')
 halo(13,-70,99,"#ffbb46e0");disc(10,-71,12,'#fff6b6');C.restore()

}
function bridge(s,sc,u,t,end,still){
 const speed=249*t
 scenery(t,speed,sc.prop)
 const lineY=1171
 for(let j=-6;j<=11;j++){
  const x=263*j-speed%263
  C.fillStyle='#121a35';C.beginPath();C.moveTo(x,lineY);C.lineTo(x+264,lineY);C.lineTo(x+264,1950)
  C.lineTo(x+238,1950);C.lineTo(x+238,1423);C.arc(x+131,1423,107,0,pi,true);C.lineTo(x+25,1950);C.lineTo(x,1950);C.closePath();C.fill()
  C.strokeStyle='#894d5e';C.lineWidth=7;C.beginPath();C.arc(x+131,1423,119,pi,TAU);C.stroke()
  for(let z=0;z<7;z++){line(x+z*39,lineY,x+z*39,lineY-39,'#151a33',4)}
 }
 box(-1110,lineY,3240,38,'#0b132b');line(-1200,1181,2160,1181,'#d29972',4)
 line(-1210,lineY-39,2160,lineY-39,'#141831',5)
 const x=end?479+312*smooth(u):481+224*smooth(u)
 const z=end?.996:1.27
 train(x,lineY-11*z,z,t,(speed+x)/(31*z))
 zone('engine',x-236*z,lineY-175*z,x+31*z,lineY)
 for(let j=-6;j<=11;j++){
   const x=263*j-speed%263
   box(x-28,1348,56,15,'#252341',3)
   disc(x,1363,4,'#f2b265');halo(x,1363,39,'#f98d324d')
   box(x-24,1190,48,9,'#533846',4)
 }
 for(let n=-5;n<20;n++){
  const j=n+floor(t*2.52),x=n*157-(t*2.52%1)*157
  pine(x,1931,190+rand(j)*379,'#091225')
 }
 box(-1010,1488,3100,501,gradient([[0,'#080d2500'],[1,'#080c1b']],1488,1920))
 if(sc.heading){
  const v=still?1:ramp(s,0,.43)
  C.save()
  C.shadowBlur=11;C.shadowColor='#0c183fac';C.shadowOffsetY=6
  C.font='bold 102px "Constantia",sans-serif'
  const m1=C.measureText(sc.heading)
  C.font='bold italic 119px "Constantia",sans-serif'
  const m2=C.measureText(sc.subhead||'')
  const needsFit=m2.actualBoundingBoxDescent>6||m2.actualBoundingBoxAscent+m1.actualBoundingBoxDescent>109||m1.actualBoundingBoxAscent>102
  if(needsFit){
   const a=m1.actualBoundingBoxAscent,b=m1.actualBoundingBoxDescent,d=m2.actualBoundingBoxAscent,e=m2.actualBoundingBoxDescent
   const k=Math.min(1,200/(a+b+d+e+13)),y=498+8*(1-v)-k*(a+b+d+e+13)/2
   text(sc.heading,480,y+k*a,102*k,paper,719,'Constantia','bold')
   text(sc.subhead,480,y+k*(a+b+13+d),119*k,gold,737,'Constantia','bold italic','subhead')
  }else{
   text(sc.heading,480,472+23*(1-v),102,paper,719,'Constantia','bold')
   text(sc.subhead,480,590+27*(1-v),119,gold,737,'Constantia','bold italic','subhead')
  }
  C.restore()
  star(145,507,10+8*v,paper,t*.9);star(823,477,14+7*v,gold,-t*.57)
 }
 if(end){
   const b=ramp(u,.12,.44)
   C.save();C.globalAlpha*=b
   for(let i of [-1,1])line(475+i*51,429,475+i*(51+88*b),429,gold,2.8)
   star(475,429,20,paper,.5*sin(s))
   C.restore()
   if(!still)box(-1080,0,3320,1920,'rgba(5,13,32,'+ramp(u,.912,1)*.96+')')
 }
}
function foreground(t,fast){
 const k=fast?1:.53
 for(let j=0;j<2;j++){
   let off=t*(j?982:580)*k,step=j?704:331
   let i=floor(off/step)
   for(let n=-5;n<=9;n++){
     const a=rand(n+i,j+92),x=n*step-off%step
     if(x*scale+dx<-200||x*scale+dx>W+200)continue
     const ht=j?357+254*a:248+a*147
     pine(x,1279+39*a,ht,j?'#0d213a':'#18294a',true)
   }
 }
}
function interior(sec,sc,u,t){
 const ridge=sc.prop==='ridge',home=sc.prop==='return'
 const travel=home?t*.78:t
 const shift=home?.32*ramp(u,.66,1):0
 const near=home?1.66-.66*ramp(u,.035,.63):ridge?1.19+.216*smooth(u):1.00+.19*smooth(u)
 const z=near
 // Push towards the glass only. The hills keep their angular motion through the cut.
 scenery(travel,travel*285,sc.prop)
 foreground(travel,true)
 C.save()
 C.translate(474,829);C.scale(z,z);C.translate(-474,-829)
 const top=302
 const frame=gradient([[0,'#18223b'],[.3,'#633037'],[.76,'#451f2b'],[1,'#171c31']])
 C.beginPath();C.rect(-1100,-380,3400,3000);C.roundRect(24,top,944,1025,181);C.fillStyle=frame;C.fill('evenodd')
 outline(24,top,944,1025,'#181b30',181,53)
 outline(24,top,944,1025,'#c37452',181,14)
 outline(24,top,944,1025,'#ffcf83',181,6)
 outline(2,280,988,1069,'#944031',207,6)
 for(let i of [-1,1])for(let j=0;j<3;j++){
   let x=491+i*(544+31*j)
   box(x,32,15,1420,j%2?'#191c2a':'#95503e',5)
 }
 for(let i=0;i<6;i++){
   const x=93+160*i
   disc(x,242,11,'#0e1a29');disc(x-2,239,7,'#c88656')
 }
 C.save();C.beginPath();C.roundRect(37,top+10,918,1000,169);C.clip()
 poly([[172,305],[232,305],[-80,1215],[-108,1188]],'#ffefcc12')
 poly([[263,305],[399,305],[80,1206],[9,1206]],'#ffefcc0a')
 const light=C.createLinearGradient(50,324,149,645)
 light.addColorStop(0,'#f6af6650');light.addColorStop(1,'#f7a54f00');box(22,top,948,492,light)
 C.restore()
 box(-1290,1264,3500,59,'#160f21');box(-1129,1267,3400,9,'#d79660')
 box(-1201,1502,3488,434,gradient([[0,'#c17a58'],[.11,'#633433'],[1,'#160f24']],1502,1890))
 for(let i=0;i<6;i++)line(-1100,1530+82*i,2093,1530+82*i,'#361f2c',4)
 C.save();C.translate(245,1594);C.rotate(-.176)
 box(-222,-91,480,195,'#371c28',14);box(-221,-96,480,170,'#ddae70',14)
 box(-221,-96,47,170,'#b74936',10)
 for(let i=0;i<7;i++)disc(137,-92+i*26,6,'#472e31')
 for(let i=0;i<17;i++)box(166+i*4,-53,1+i%3,75,'#543127')
 line(-137,18,95,18,'#a46e3e',3);line(-137,41,-15,41,'#a46e3e',3)
 star(-75,-33,23,'#984034');C.restore()
 C.save();C.translate(798,1558);C.rotate(.014*sin(t*12))
 C.fillStyle='#210e21a3';C.beginPath();C.ellipse(33,33,164,39,0,0,TAU);C.fill()
 C.strokeStyle='#da813e';C.lineWidth=29;C.beginPath();C.arc(103,-61,58,-2.13,2.28);C.stroke()
 box(-119,-143,230,167,gradient([[0,'#fac073'],[.39,'#e28849'],[1,'#bc542c']],-143,25),49)
 C.fillStyle='#ffe7af';C.beginPath();C.ellipse(-4,-137,115,35,0,0,TAU);C.fill()
 C.fillStyle='#4c2426';C.beginPath();C.ellipse(-5,-133,98,24,0,0,TAU);C.fill()
 star(-21,-54,25,paper)
 for(let j=0;j<3;j++){
  C.strokeStyle='#ffe9b560';C.lineWidth=6;C.beginPath()
  for(let i=0;i<42;i++)C.lineTo(-60+j*49+10*sin(t*3+i*.22+j),-158-i*2.25)
  C.stroke()
 }
 C.restore();C.restore()
 if(home&&sc.heading){
   C.save();C.globalAlpha*=ramp(u,.13,.29)*(1-ramp(u,.7,.88))
   text(sc.heading,475,469,70,paper,702,'Constantia','bold')
   C.restore()
 }
}
function drawing(u,s,sc){
 const far=sc.prop==='angles'
 box(-1020,0,3180,1920,gradient([[0,'#111934'],[.56,'#112d46'],[1,'#091326']]))
 for(let x=-975;x<2120;x+=63)line(x,0,x,1920,'#92e7dd11',2)
 for(let y=22;y<2000;y+=63)line(-1050,y,2400,y,'#aff8ee10',2)
 const X=476,track=1175,yl=far?642:912,m=far?ice:gold
 const v=far?1-ramp(u,.12,.801):ramp(u,.108,.747)
 const gap=212,dx=X-gap+gap*2*v
 const faint=far?'#ffd89133':'#94dabc7a'
 halo(X,yl,429,far?'#51dcf926':'#ffb85b1f')
 // The same baseline and two sight lines. Angles are computed from the actual coordinates.
 const theta=Math.atan2(gap,track-yl),swing=Math.atan2(dx-X,track-yl),anchor=far?X+gap:X-gap
 C.beginPath();C.moveTo(X,yl);C.lineTo(anchor,track);C.lineTo(dx,track);C.closePath();C.fillStyle=far?'#90ffe625':'#ffa55324';C.fill()
 C.setLineDash([12,10]);line(anchor,track,X,yl,m,4);C.setLineDash([])
 line(dx,track,X,yl,m,6)
 C.strokeStyle=m;C.lineWidth=7;C.beginPath();C.arc(X,yl,122,pi*.5-swing,pi*.5+(far?-theta:theta),far);C.stroke()
 disc(dx,track,16,paper)
 const yy=119
 const xArc=X+yy*sin(swing),yArc=yl+yy*cos(swing)
 halo(xArc,yArc,37,far?'#98ffda61':'#ffcf7c75')
 disc(xArc,yArc,9,paper)
 for(let j=0;j<19;j++)box(117+j*40,track-25,9,52,'#5d7082',3)
 for(let j of [-1,1])line(115,track+j*15,844,track+j*15,'#c6d7d9',5)
 if(far){
  mountain(X+29,689,329,'#4a89a1','#ceecef')
  mountain(X-39,697,235,'#3f7381','#bde0e5')
  line(304,694,658,694,'#7ba69d',2)
 }else{
  pine(X,yl+6,194,'#45c0aa',true);pine(X-66,yl+8,97,'#379886');pine(X+62,yl+9,109,'#47ae99')
  line(354,yl+10,607,yl+10,'#bbced0',2)
 }
 disc(X,yl,9,paper)
 C.save();C.translate(dx,track)
 box(-94,-31,188,64,'#17253b',29)
 box(-88,-30,178,55,'#ea8351',22)
 box(-71,-24,121,44,'#ffd49c',14)
 for(let k=0;k<3;k++)box(-55+29*k,-13,20,20,'#cd754a',4)
 box(56,-18,22,31,'#214868',8)
 C.restore()
 zone('train',dx-95,track-35,dx+95,track+36)
 zone('landmark',309,yl-(far?132:199),660,yl+23)
 for(let j of [-1,1]){
   const xx=X+j*gap
   line(xx,1210,xx,1238,'#fedb9c',3)
   disc(xx,1240,7,gold)
 }
 line(X-gap,1240,X+gap,1240,gold,3)
 text(sc.heading,X,484,83,paper,710,'Constantia','bold')
 if(sc.note)text(sc.note,X,far?963:636,49,m,700,'Segoe UI','700','note')
}
function cosmos(u,s,t,sc){
 box(-1050,0,3200,1920,gradient([[0,'#080e25'],[.58,'#07172d'],[1,'#0d0e23']]))
 halo(279,1172,850,'#23508178');halo(1003,504,700,'#58478472')
 stars(t,1908,s*6)
 if(sc.prop==='orbit'){
  const intro=ramp(u,0,.4),end=ramp(u,.839,1)
  const mx=474+intro*147-end*126,my=795-intro*112+end*10
  const mr=222-119*intro+66*end
  const ex=329-612*end-674*(1-intro),ey=1066-32*(1-intro)-43*end,er=173+28*(1-intro)
  halo(ex,ey,er*1.9,'#308fee58')
  globe(C,1,ex,ey,er,t)
  if(intro>.99&&end<.095)zone('earth',ex-er,ey-er,ex+er,ey+er)
  moon(mx,my,mr,t);zone('moon',mx-mr,my-mr,mx+mr,my+mr)
  C.save();C.globalAlpha*=ramp(u,.2,.433)*(1-ramp(u,.81,.931))
  const r=ramp(u,.28,.566)
  const x=ex+er*.72,y=ey-er*.92,x2=mx-mr*.33,y2=my+mr*1.21
  C.setLineDash([10,11]);C.lineDashOffset=-s*29;line(x,y,mix(x,x2,r),mix(y,y2,r),gold,4.4);C.setLineDash([])
  for(let p of [0,r]){disc(mix(x,x2,p),mix(y,y2,p),8,gold)}
  for(let i=0;i<3;i++){
   const b=(s*.686+i/3)%1
   if(b<r)disc(mix(x,x2,b),mix(y,y2,b),6,paper)
  }
  text(sc.heading,475,429,47,paper,720,'Segoe UI','600')
  text(sc.distance,475,534,100,gold,700,'Segoe UI','800','figure')
  C.restore()
 }else{
  const r=186+81*smooth(u)
  moon(480,895,r,t); zone('moon',480-r,895-r,480+r,895+r)
  text(sc.heading||sc.label,480,510,94,paper,700,'Constantia','bold')
 }
}
function gauge(u,sc,t){
 const navy='#162743',red='#e63f25',warm='#fff6da'
 box(-1020,0,3180,1920,gradient([[0,'#dccba3'],[.17,'#fbeac4'],[.73,'#ffeec9'],[1,'#cdb48f']]))
 for(let i=-32;i<32;i++){
   line(-1100,64*i,2200,64*i,'#9c712626',2)
   line(i*64,0,i*64,1920,'#9c712626',2)
 }
 const p=ramp(u,.08,.74)
 text(sc.heading||sc.label,480,507,79,navy,714)
 const X=480,Y=906
 const frac=p*sc.number/sc.maximum
 disc(X+7,Y+16,306,navy);disc(X,Y,306,navy);disc(X,Y,298,'#fff8ea')
 for(let i=0;i<60;i++){
  const a=i*TAU/60-pi/2
  const q=i%5?273:262
  line(X+q*cos(a),Y+q*sin(a),X+286*cos(a),Y+286*sin(a),navy,i%5?2:5)
 }
 const angle=frac*TAU-pi/2
 for(let [a,col] of [[pi*1.5,'#e7d6b0'],[angle,red]]){
  C.lineWidth=52;C.strokeStyle=col;C.beginPath();C.arc(X,Y,222,-pi/2,a);C.stroke()
 }
 disc(X+222*cos(angle),Y+222*sin(angle),18,navy)
 const digits=String(sc.number).split('.')[1]?.length||0
 text((sc.number*p).toLocaleString('vi-VN',{maximumFractionDigits:digits}),X,Y+20,142,navy,344,'Segoe UI','900','figure')
 text(sc.unit,X,Y+102,53,navy,286,'Segoe UI','700','unit')
 star(783,619,37,red,t);star(166,1144,45,red,-t)
}
function paint(ctx,gl,project,i,u,still){
 C=ctx;W=C.canvas.width;H=C.canvas.height
 scale=W<H?W/1080:H/1470;dx=W<H?0:W/2-480*scale;dy=W<H?0:H/2-921*scale
 const sc=project.scenes[i],s=u*sc.duration,t=sc.start+s
 C.save();C.translate(dx,dy);C.scale(scale,scale)
 if(sc.prop==='bridge'||sc.prop==='end')bridge(s,sc,u,t,sc.prop==='end',still)
 else if(['window','ridge','return'].includes(sc.prop))interior(s,sc,u,t)
 else if(['diagram','angles'].includes(sc.prop))drawing(u,s,sc)
 else if(sc.prop==='meter')gauge(u,sc,t)
 else if(sc.prop==='saturn'){
   C.save();C.resetTransform();saturn(C,gl,s,W,H);C.restore()
   text(sc.heading||sc.label,480,498,121,paper,716,'Constantia','italic')
 }else cosmos(u,s,t,sc)
 finish()
 C.restore()
}
let cached
export function renderFeature(c,gl,project,i,u,still){
 const sc=project.scenes[i],prev=project.scenes[i-1],local=u*sc.duration
 const cross=!still&&isFeature(prev)&&sc.cut==='dissolve'&&local<.29
 if(cross){
  if(!cached||cached.idx!==i||cached.canvas.width!==c.canvas.width||cached.canvas.height!==c.canvas.height){
   const canvas=document.createElement('canvas');canvas.width=c.canvas.width;canvas.height=c.canvas.height
   cached={idx:i,canvas}
   const tmp=window.ignoreBoxes;window.ignoreBoxes=true
   try{paint(canvas.getContext('2d'),gl,project,i-1,1,false)}finally{window.ignoreBoxes=tmp}
  }
 }
 paint(c,gl,project,i,u,still)
 if(!c.getTransform().isIdentity)throw Error("Kiểm tra cặp save/restore khi dựng cảnh "+i)
 if(cross){c.save();c.globalAlpha=1-ramp(local,0,.29);c.drawImage(cached.canvas,0,0);c.restore()}
 subtitle(c,sc,u,project,still)
}
