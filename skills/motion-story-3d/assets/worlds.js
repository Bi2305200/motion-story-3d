import * as T from 'three'
// Full-screen ray/sphere intersection in a local offscreen pass. The relief, clouds and colour
// fields are illustrative. Screen-space distances in the diagram are not to physical scale.
const shader=`
uniform float time;
uniform int body;
varying vec2 point;
float hash(vec2 p){
 vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
 vec2 i=floor(p),d=fract(p);d=d*d*(3.-2.*d);
 return mix(mix(hash(i),hash(i+vec2(1,0)),d.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),d.x),d.y);
}
float fb(vec2 p){
 float n=.0,a=.51;mat2 rot=mat2(.8,.6,-.6,.8);
 for(int i=0;i<6;i++){n+=a*noise(p);p=rot*p*2.07+4.8;a*=.497;}
 return n;
}
float crater(vec2 p){
 vec2 ii=floor(p),a=fract(p);
 float v=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
  vec2 id=vec2(float(i),float(j)),g=ii+id;
  vec2 d=a-id-.17-.66*vec2(hash(g),hash(g+9.03));
  float r=.047+.216*pow(hash(g+8.5),2.);
  float q=length(d)/r;
  float k=1.-smoothstep(.79,1.26,q);
  v+=k*(.36*(.5-smoothstep(-.54,.72,(d.y-d.x)/r))-.089)+.218*exp(-pow(abs(q-.985)*10.,2.));
 }
 return v;
}
void main(){
 vec2 q=point*1.017;float r=length(q);
 float a=1.-smoothstep(1.-fwidth(r),1.+fwidth(r),r);
 if(a<.002)discard;
 vec3 p=vec3(q,sqrt(max(0.,1.-dot(q,q))));
 float spin=time*(body==1?.119:.027);
 mat2 az=mat2(cos(spin),-sin(spin),sin(spin),cos(spin));
 vec3 u=p;u.xz=az*u.xz;
 vec2 xy=vec2(atan(u.x,u.z),asin(u.y))*.858;
 float rim=pow(1.-p.z,2.);
 vec3 col;
 if(body==0){
  vec3 l=normalize(vec3(-.48,.43,.81));
  float illum=dot(p,l);
  float m=fb(xy*2.23+1.6);
  float basins=smoothstep(.45,.526,fb(xy*3.07+3.78)+.19*(m-.5));
  float pebbles=crater(xy*3.66+4.36)+.65*crater(xy*12.3)+.4*crater(xy*43.7);
  float alb=.871-.26*basins+.236*(fb(xy*23.)-.47)+.19*(fb(xy*157.)-.4)+pebbles;
  col=mix(vec3(.079,.14,.263),vec3(1.16,1.025,.793)*alb*1.10,pow(max(illum,0.),.394));
  col+=rim*vec3(.3,.23,.12)*max(illum+.17,0.);
  col+=vec3(.12,.09,.06)*smoothstep(.4,1.,illum);
 }else{
  vec3 light=normalize(vec3(.89,.39,.32));float d=dot(p,light);
  vec2 z=xy*vec2(2.4,2.4)+vec2(8.1,5.7);
  float land=fb(z*1.48+fb(z*4.4)*.46)+.085*(fb(z*11.)-.5);
  float li=smoothstep(.493,.515,land);
  vec3 mat=mix(vec3(.013,.205,.47)+.29*vec3(.0,.51,.68)*smoothstep(.43,.525,land),mix(vec3(.047,.331,.29),vec3(.685,.54,.24),smoothstep(.521,.678,land)),li);
  float n=fb(z*3.08+vec2(time*.064,0.));
  float clouds=smoothstep(.51,.71,fb(z*6.06+.73*n+3.24))*.74+smoothstep(.55,.71,n)*.37;
  mat=mix(mat,vec3(.91,.952,1.),clamp(clouds,0.,1.));
  col=mat*(.06+max(0.,d)*1.19)+vec3(.008,.018,.063);
  col+=vec3(.95,.57,.22)*pow(noise(z*146.),14.)*(1.-smoothstep(-.37,.15,d))*li;
  col+=vec3(.19,.62,1.04)*rim*1.3*(.81+d*.45)+vec3(.21,.23,.32)*pow(max(dot(p,normalize(light+vec3(0,0,1))),0.),24.);
 }
 gl_FragColor=vec4(col,a);
}
`
let pack
export function globe(c,body,x,y,r,sec){
 if(!pack){
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'})
  const cam=new T.Camera(),scene=new T.Scene()
  const mat=new T.ShaderMaterial({transparent:true,uniforms:{body:{value:0},time:{value:0}},vertexShader:'varying vec2 point;void main(){ point=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:shader})
  scene.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
  pack={renderer,cam,scene,mat}
 }
 const {renderer,cam,scene,mat}=pack
 const size=Math.min(1024,Math.max(320,Math.ceil(c.canvas.width*.64/128)*128))
 if(renderer.domElement.width!==size)renderer.setSize(size,size,false)
 mat.uniforms.time.value=sec
 mat.uniforms.body.value=body
 renderer.render(scene,cam)
 const dim=r*1.017
 c.drawImage(renderer.domElement,x-dim,y-dim,dim*2,dim*2)
}
let astro
export function saturn(C,gl,t,W,H){
 if(astro&&(astro.W!==W||astro.H!==H)){astro.shader.dispose();astro.sc.children[0].geometry.dispose();astro=null}
 if(!astro){
 const shader=new T.ShaderMaterial({
  uniforms:{sec:{value:0}},
  vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   uniform float sec;
   float hsh(vec2 p){
    vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);
   }
   float n(vec2 p){
    vec2 i=floor(p),d=fract(p);d=d*d*(3.-2.*d);
    return mix(mix(hsh(i),hsh(i+vec2(1,0)),d.x),mix(hsh(i+vec2(0,1)),hsh(i+vec2(1,1)),d.x),d.y);
   }
   float fb(vec2 p){return n(p)*.56+n(p*2.05)*.25+n(p*4.15)*.125+n(p*8.2)*.0625;}
   float ring(float r){
    float v=.33+.48*n(vec2(39.*r,.2))+.33*n(vec2(75.*r,.1))+.084*sin(r*103.);
    v*=smoothstep(1.18,1.49,r)*(1.-smoothstep(2.14,2.21,r));
    v*=1.-.93*exp(-pow(abs((r-1.86)*26.),4.));
    v*=1.-.69*exp(-pow(abs((r-2.09)*123.),2.));
    v+=.23*exp(-pow(abs((r-2.238)*180.),2.));
    return clamp(v,0.,1.);
   }
   void main(){
    vec2 uv=gl_FragCoord.xy/vec2(${W}.0,${H}.0);
    vec2 v=(uv-vec2(${W<H?".445,.501":".5,.517"}))*vec2(${W<H?"1.,1.7777778":"2.78,1.56"});
    vec3 col=vec3(.014,.031,.088);
    float gal=fb(uv*vec2(4.,8.)+vec2(.1*sec,3.3));
    col+=vec3(.07,.18,.275)*gal*exp(-pow((v.y-.5*v.x)*2.9,2.));
    col+=vec3(.18,.074,.09)*fb(uv*12.+4.)*exp(-pow((v.y-.56*v.x+.31)*5.,2.));
    for(int i=0;i<3;i++){
     vec2 f=v*(31.+31.*float(i))+vec2(sec*.043*(float(i)+1.),0.);
     vec2 k=floor(f);float b=hsh(k);
     vec2 pt=fract(f)-vec2(hsh(k+12.),hsh(k+99.))*.78-.11;
     if(b>.839)col+=vec3(.9,.91,1.)*pow(b,9.)*exp(-dot(pt,pt)*(1424.+620.*float(i)))*(.85+.15*sin(b*417.+sec*3.));
    }
    float a=.34+.145*sin(sec*.92-.54);
    mat2 rot=mat2(cos(a),-sin(a),sin(a),cos(a));
    vec2 q=rot*v*(7.04-.63*smoothstep(0.,3.3,sec));
    vec3 ray=normalize(vec3(q,-9.)),ro=vec3(0.,0.,9.);
    vec3 axis=normalize(vec3(0.,1.,.24+.135*sin(.89*sec)));
    vec3 light=normalize(vec3(-.98,.48,.33));
    float b=dot(ro,ray),d=b*b-80.;
    float ds=d>0.?-b-sqrt(d):200.;
    float dr=-dot(ro,axis)/dot(ray,axis);
    vec3 p=ro+ds*ray;
    float rim=abs(length(q)-1.);
    col+=vec3(.44,.32,.17)*exp(-rim*7.2)*clamp(-q.x+.48*q.y,0.,1.);
    if(d>0.){
     vec3 nor=normalize(p);
     float lat=dot(nor,axis);
     float angle=atan(nor.x,nor.z)+sec*.36;
     float stripes=lat+.016*fb(vec2(angle*3.,lat*24.));
     float cloud=fb(vec2(angle*1.32,stripes*49.));
     vec3 surf=mix(vec3(.64,.376,.185),vec3(1.,.923,.719),.42+.5*sin(stripes*15.+.75)+.21*cloud);
     surf+=.16*cloud+.055*sin(104.*stripes);
     float nl=dot(nor,light);
     float sky=pow(1.-max(dot(nor,-ray),0.),3.);
     float sh=-dot(p,axis)/dot(light,axis);
     float shade=sh>0.?1.-.69*ring(length(p+light*sh)):1.;
     col=surf*(.037+pow(max(nl,0.),.56)*shade)+vec3(.03,.061,.137)*(.65-nl*.48)+sky*vec3(.44,.29,.15)*(.75+nl);
    }
    if(dr<ds&&dr>0.){
     vec3 j=ro+dr*ray;
     float rr=length(j),r=ring(rr);
     float vis=dot(j,light)<0.?smoothstep(.89,1.04,length(cross(j,light))):1.;
     vec3 tint=mix(vec3(.4,.32,.28),vec3(1.,.914,.744),.45+.45*sin(rr*15.));
     col=mix(col,(vec3(.15,.18,.23)+tint*(.88+.15*sin(rr*97.))*vis),r);
    }
    col+=.027*(hsh(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(col,1.);
   }`
 })
 astro={W,H,shader,sc:new T.Scene(),cam:new T.Camera()}
 astro.sc.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
 }
 astro.shader.uniforms.sec.value=t
 gl.render(astro.sc,astro.cam);C.drawImage(gl.domElement,0,0)

}
