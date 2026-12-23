import {grade,sampleImage} from './quality.js'
import {depthDeclaration} from './pixelDepth.js'
import {festivalWear,stageColour} from '../people/appearance/festivalWear.js'
import {styleFringe} from '../people/appearance/parting.js'
import {earpiece,slideAlongArm} from '../people/animation/spectacles.js'
import {bankFrame} from '../people/animation/cycling.js'
import {contactFloor} from '../transport/walking/paving.js'
import {opticalParts,wearsPanto} from '../people/appearance/panto.js'
import {swatch,fabric} from '../people/appearance/dye.js'
import {sections,fallWeights,drape} from '../people/appearance/groom.js'
import {guideStep,nearSkyRoom} from '../people/crowd/life.js'
import {features,expression} from '../people/appearance/expression.js'
import {tumbler,drink,portable,wardrobeItems,watchFit,gripShape,fitCarry,restBind,secondary} from '../people/animation/carry.js'
import * as T from 'three'
import {V,clamp,pi,cos,sin,abs,min,max} from '../core/geo.js'
import {lighting} from './nocturne.js'
import {artDepartment} from '../world/commerce/dressing.js'
import {performer,distribute,fitBoot} from '../people/animation/pose.js'
// These dictionaries are inlined by tools/build.mjs. The visitor can enter without a file server.
const archive=__HELIA_LIBRARY__
const rigRows=12,rigWidth=68+sections*4
function unpack(b){
 const src=atob(b),bytes=new Uint8Array(src.length)
 for(let i=0;i<bytes.length;i++)bytes[i]=src.charCodeAt(i)
 return new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
const fresh=v=>({value:v})
function variant(name){return name==='jacaranda_tree'||name==='tree_small_02'}
function mark(x,z){return Math.round(x*100)*1e6+Math.round(z*100)}

const vertex=`
${depthDeclaration.vertex}
#ifdef RIGGED
attribute vec3 gripP,gripN,eyelids,speech;
varying vec3 tissue;
varying float costume;
attribute vec4 react,crease;
attribute vec4 jointIndex;
attribute vec4 jointWeight;
uniform highp sampler2D joints;
uniform int startRow;
mat4 joint(float i){
 int row=startRow+gl_InstanceID;
 int x=int(i)*4+(i>=16.?2:0);
 return mat4(texelFetch(joints,ivec2(x,row),0),texelFetch(joints,ivec2(x+1,row),0),texelFetch(joints,ivec2(x+2,row),0),texelFetch(joints,ivec2(x+3,row),0));
}
#endif
varying vec2 tx;
varying vec3 point,face;
varying float variety;
varying vec3 swatchTint;
void main(){
 mat4 m=modelMatrix*instanceMatrix;
 vec4 p=vec4(position,1.);
 vec3 n=normal;
 swatchTint=vec3(1.);
 #ifdef RIGGED
 tissue=position;
 mat4 bone=joint(jointIndex.x)*jointWeight.x+joint(jointIndex.y)*jointWeight.y+joint(jointIndex.z)*jointWeight.z+joint(jointIndex.w)*jointWeight.w;
 #ifdef USE_INSTANCING_COLOR
 if(instanceColor.g<.5&&(p.x>0.||instanceColor.g<0.)){p.xyz+=gripP;n+=gripN;}
 #endif
 vec4 cues=texelFetch(joints,ivec2(64,startRow+gl_InstanceID),0);
 vec4 gesture=texelFetch(joints,ivec2(65,startRow+gl_InstanceID),0);
 vec4 tailoring=texelFetch(joints,ivec2(textureSize(joints,0).x-1,startRow+gl_InstanceID),0);
 swatchTint=tailoring.xyz;
 costume=texelFetch(joints,ivec2(textureSize(joints,0).x-2,startRow+gl_InstanceID),0).z;
 if(p.x<0.)cues.x+=tailoring.w*(1.-cues.x);
 float look=gesture.x;
 float bend=crease.w<.5?gesture.y:crease.w<1.5?gesture.z:gesture.w;
 #ifdef USE_INSTANCING_COLOR
 if(instanceColor.g<.5&&crease.w<.5||instanceColor.g<0.&&crease.w<1.5)bend=0.;
 #endif
 if(crease.w>1.125&&crease.w<1.5){
  bend+=texelFetch(joints,ivec2(textureSize(joints,0).x-2,startRow+gl_InstanceID),0).y;
 }
 p.xyz+=crease.xyz*bend;
 if(crease.w>2.5){
  float L=texelFetch(joints,ivec2(textureSize(joints,0).x-2,startRow+gl_InstanceID),0).x;
  mat2 lift=mat2(cos(L),-sin(L),sin(L),cos(L));
  vec2 ear=vec2(${earpiece.join(',')});
  p.yz=ear+lift*(p.yz-ear);
  p.z+=${slideAlongArm}*L;
  n.yz=lift*n.yz;
 }
 if(react.w<-.5){
  #ifdef USE_INSTANCING_COLOR
  if(instanceColor.b<.82)p.xyz+=instanceColor.b<.2?react.xyz:instanceColor.b<.52?speech:eyelids;
  #endif
 }else{
  p.xyz+=cues.x*eyelids+cues.y*speech+cues.z*react.xyz;
  p.xy+=react.w*vec2(cues.w,-look)*.0118;
 }
 if(react.w>=-.5)n.y+=eyelids.y*41.0*cues.x;
 p=bone*p;
 n=mat3(bone)*n;
 #endif
 point=(m*p).xyz;
 face=normalize(mat3(m)*n);
 tx=uv;
 #ifdef USE_INSTANCING_COLOR
 variety=instanceColor.r;
 #else
 variety=.5;
 #endif
 gl_Position=projectionMatrix*(viewMatrix*vec4(point,1.));
 #ifdef USE_LOGARITHMIC_DEPTH_BUFFER
 vFragDepth=1.+gl_Position.w;
 vIsPerspective=float(projectionMatrix[2][3]==-1.);
 #endif
}`
const fragment=`
${depthDeclaration.fragment}
${lighting}
uniform vec3 sun;
uniform float dusk,night,nearby;
uniform highp sampler2DShadow farSun, localSun;
uniform mat4 localVP,shadowVP;
uniform highp sampler2D albedo,micro,roughnessAO;
uniform vec3 baseTint;
#ifdef RIGGED
varying vec3 tissue;
varying float costume;
uniform vec3 eyes;
uniform float cornea,filament,roundLens;
float fleck(vec3 p){
 vec3 q=fract(p*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yxz+33.33);
 return fract((q.x+q.y)*q.z);
}
float grainRest(vec3 p){
 vec3 a=floor(p),d=fract(p);
 d=d*d*(3.-2.*d);
 float lo=mix(mix(fleck(a),fleck(a+vec3(1.,0.,0.)),d.x),
    mix(fleck(a+vec3(0.,1.,0.)),fleck(a+vec3(1.,1.,0.)),d.x),d.y);
 a.z+=1.;
 float hi=mix(mix(fleck(a),fleck(a+vec3(1.,0.,0.)),d.x),
    mix(fleck(a+vec3(0.,1.,0.)),fleck(a+vec3(1.,1.,0.)),d.x),d.y);
 return mix(lo,hi,d.z)-.5;
}
#endif
uniform float clock;
uniform float dye,strand,clothShade,saturation,glaze,foliage,skin,alphaMask,hasMap,hasBump,hasPack;
varying vec2 tx;
varying vec3 point,face;
varying float variety;
varying vec3 swatchTint;
float visibility(vec3 p,vec3 n){
 float light=1.;
 vec3 q=(localVP*vec4(p+n*.068,1.)).xyz*.5+.5;
 if(nearby>.5 && max(abs(q.x-.5),abs(q.y-.5))<.495){
  q.z-=.000087;
  light=.5*texture(localSun,q)+.25*texture(localSun,q+vec3(.00033,.00046,0.))+.25*texture(localSun,q-vec3(.00033,.00046,0.));
 }else{
 q=(shadowVP*vec4(p+.28*n,1.)).xyz*.5+.5;
 q.z-=.000215;
 light=texture(farSun,q);
 }
 return light;
}
void main(){
 vec4 c=hasMap>.5?texture2D(albedo,tx):vec4(baseTint,1.);
 if(c.a<alphaMask)discard;
 vec3 n=normalize(face);
 vec3 V=normalize(cameraPosition-point);
 if(dot(n,V)<0.)n=-n;
 vec3 original=n;
 if(hasBump>.5){
  vec3 bump=texture2D(micro,tx).xyz*2.-1.;
  vec3 X=dFdx(point),Y=dFdy(point);
  vec2 A=dFdx(tx),B=dFdy(tx);
  vec3 T=cross(Y,n),L=cross(n,X);
  vec3 txu=T*A.x+L*B.x,txv=T*A.y+L*B.y;
  float f=inversesqrt(max(1.e-14,max(dot(txu,txu),dot(txv,txv))));
  n=normalize(n+.59*f*(txu*bump.x+txv*bump.y));
 }
 if(dye>.01){
  vec3 linearRGB=c.rgb*c.rgb;
  float value=max(linearRGB.r,max(linearRGB.g,linearRGB.b));
  vec3 wool=mix(vec3(value),linearRGB,saturation)*clothShade;
  vec3 pigment=min(wool,vec3(1.))*mix(vec3(1.),swatchTint,dye);
  if(clothShade>5.){
   // Dark worsted jacket, light shirt and the small silk knot share an atlas.
   vec3 silk=1.08*mix(vec3(value),linearRGB,.719)*vec3(1.,.9958,.98908);
   pigment=mix(pigment,silk,smoothstep(.071,.238,value));
  }
  c.rgb=sqrt(pigment);
 }
 #ifdef RIGGED
 if(costume>.1&&abs(strand)>.32){
  float fibre=dot(c.rgb,vec3(.25,.62,.13));
  vec3 base=costume<1.5?vec3(.384,.93,.81):costume<2.5?vec3(.986,.437,.303):costume<3.5?vec3(.861,.776,.994):vec3(.24,.486,.806);
  float sheen=smoothstep(.08,.84,fibre);
  vec3 tint=base*(.296+.731*sheen)+vec3(.17,.147,.175)*sheen*sheen;
  c.rgb=mix(c.rgb,tint,.914);
 }else
 #endif
 if(strand>.99)c.rgb*=mix(vec3(.293,.206,.18),vec3(.731,.649,.583),variety);
 else if(strand>.4)c.rgb*=vec3(.901,.874,.841);
 vec3 r=hasPack>.5?texture2D(roughnessAO,tx).rgb:vec3(1.,.62,.0);
 float up=.5+.5*n.y;
 float under=1.-smoothstep(-5.26,-.72,point.y);
 float lit=point.y<-5.6?1.:visibility(point,original);
 float front=dot(n,sun),t=max(.0,front);
 float bright=lit*mix(t,.22+.56*abs(front),foliage);
 vec3 indirect=vec3(.424,.46,.508)+up*vec3(.201,.26,.311);
 vec3 ambient=indirect+bright*vec3(.622,.518,.377);
 ambient=mix(ambient,indirect*vec3(.907,.834,.864)+bright*vec3(.86,.475,.28),dusk);
 ambient=mix(ambient,indirect*vec3(.366,.492,.645)+vec3(.084,.077,.044),night);
 vec3 gallery=vec3(.83,.795,.734)*(.944+.25*up)+vec3(.144,.154,.145)*abs(cos(.3927*point.x));
 gallery+=.095*pow(max(.0,n.y),2.);
 ambient=mix(ambient,gallery,under);
 float city=exp(-max(0.,point.y-3.5)*.45);
 ambient+=city*night*vec3(.13,.078,.039)*(.7+.31*up);
 if(dusk>.01&&point.y>88.29&&point.y<104.77)ambient+=terrace(point,n)*(.217*dusk+.785*night);
 if(dusk>0.&&point.y<28.)ambient+=spill(point,n)*(.168*dusk+.827*night)*(1.-under);
 bool fair=abs(point.x-230.)<20.06&&abs(point.z-18.5)<21.52&&point.y>-5.07&&point.y<29.94;
 bool prism=abs(point.x+144.)<50.14&&abs(point.z+16.75)<26.919&&point.y>-9.56&&point.y<31.51;
 if(fair||prism){
  vec3 shop=vec3(.765,.741,.727)*(.791+.319*up);
  ambient=max(ambient,shop);
  if(fair&&point.y>=18.){
   vec2 a=point.xz-vec2(228.81,4.13);
   float glow=1.-smoothstep(7.,23.,length(a));
   float q=a.x+3.92*sin(.473*clock+.218*a.y)+.133*(point.y-18.);
   float j=a.x-4.33*cos(.261*clock+.088*a.y)-.234*(point.y-18.);
   vec3 spot=vec3(.727,.209,.314)*exp(-.279*q*q)+vec3(.16,.628,.943)*exp(-.292*j*j);
   ambient+=glow*(spot*.507+vec3(.257,.107,.179)*max(-n.z,0.));
   if(point.z<7.58){
    float soft=clamp(dot(n,normalize(vec3(.37,.833,.64))),0.,1.);
    ambient+=vec3(.741,.554,.419)*soft;
    ambient+=vec3(.243,.272,.622)*max(0.,-.46*n.x-.82*n.z);
   }
  }
 }
 c.rgb*=ambient*(.576+.424*r.r);
 float spec=glaze+.28*r.b;
 vec3 R=reflect(-V,n);
 float highlight=pow(max(.0,dot(R,sun)),mix(85.,19.,r.g));
 c.rgb+=vec3(1.,.918,.745)*(.16+spec*.61)*highlight*lit*(1.-night);
 c.rgb+=pow(max(.0,1.-dot(V,n)),3.5)*(.03+spec*.25)*(.48+.41*up);
 c.rgb+=skin*(1.-t)*vec3(.042,.015,.006)*(1.-night*.61);
 c.rgb+=foliage*vec3(.046,.068,.024)*lit*(1.-night);
 c.rgb=(c.rgb-.47)*1.066+.474;
 float alpha=1.;
 #ifdef RIGGED
 if(roundLens>.5){
  if(tx.y>.666){
   // Thin, graduated reading lenses. The albedo's upper UV island
   // carries a continuous tint, separate from the opaque rim below.
   float rim=pow(max(.0,1.-dot(V,n)),3.);
   alpha=clamp(.057+.176*c.a+.376*rim,0.,1.);
   c.rgb=mix(c.rgb,vec3(.777,.91,.975),.084*up+.45*rim);
  }else c.rgb*=vec3(.78,.68,.61);
 }
 if(filament>.01){
  // Keep each lash and the sparse ends of both eyebrows. No new atlas.
  alpha=clamp((c.a-.025)*1.144,0.,filament);
  c.rgb=mix(c.rgb,vec3(.149,.095,.069)*ambient,.53);
 }
 if(skin>.5||cornea>.5){
  // This small area light is tied to the viewing direction. The highlight
  // must travel across the cornea as the passenger turns away.
  vec3 sheet=normalize(V+.477*vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1])
                   -.45*vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]));
  float sheen=max(0.,dot(R,sheet));
  if(cornea>.5){
   c.rgb+=vec3(.913,.941,.936)*(.696*pow(sheen,74.)+.064*pow(sheen,9.));
  }else{
   float nearFace=1.-smoothstep(2.6,6.9,distance(cameraPosition,point));
   if(nearFace>.01){
    vec3 mm=(vec3(abs(tissue.x),tissue.yz)-eyes)*1000.;
    float nose=exp(-dot(mm.xy*vec2(.066,.08)+vec2(eyes.x*66.,2.64),mm.xy*vec2(.066,.08)+vec2(eyes.x*66.,2.64)));
    vec2 xy=(mm.xy-vec2(11.,-29.))/19.;
    float cheeks=exp(-dot(xy,xy));
    float orbit=exp(-dot(mm.xy*vec2(.056,.091),mm.xy*vec2(.056,.091)));
    float live=nearFace*smoothstep(-17.,4.,mm.z);
    float heat=.592*cheeks+.467*nose+.154*orbit;
    float grain=.053*grainRest(198.*tissue);
    c.rgb*=vec3(1.)+nearFace*grain-live*(heat*vec3(.017,.072,.061)+.054*orbit);
    c.rgb+=.032*pow(sheen,8.)*live*(.23+.75*nose+.54*cheeks);
   }
  }
 }
 #endif
 #include <logdepthbuf_fragment>
 gl_FragColor=vec4(clamp(c.rgb,0.,1.),alpha);
}`
function library(archive,common,profile){
 const cache=new Map(),materials=new Map(),wait=[]
 const texture=(file,actor)=>{
  if(!file)return null
  if(cache.has(file))return cache.get(file)
  const tex=new T.Texture()
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4
  if(!archive.images[file])throw Error('Asset missing '+file)
  wait.push(async()=>{
   const im=new Image()
   im.src='data:image/webp;base64,'+archive.images[file]
   await im.decode()
   tex.image=await sampleImage(im,actor?profile.actorMap:profile.propMap)
   tex.needsUpdate=true
  })
  cache.set(file,tex)
  return tex
 }
 const floats=new Float32Array(rigWidth*4*rigRows*archive.actors.length)
 const palette=new T.DataTexture(floats,rigWidth,rigRows*archive.actors.length,T.RGBAFormat,T.FloatType)
 function material(desc,id=-1,key=''){
  const rigged=id>=0,name=rigged?desc.part:desc.name,file=rigged?desc.file:desc.rgb
  const code=[id,name,file,key,desc.normal,desc.arm].join('|')
  if(materials.has(code))return materials.get(code)
  let leaf=!rigged&&/leaves|fern|grass|shrub|periwinkle|anthurium|gazania/.test(name)
  const fringe=rigged&&/^eye(brow|lash)/.test(name)
  const roundLens=name==='toigo_round_glasses_leopard'
  let mask=desc.alpha||(rigged&&!['skin','low-poly'].includes(name))
  const cloth=rigged&&fabric(name),[clothShade,saturation,dye]=cloth||[1,1,0]
  const uniforms={}
  for(let k of ['illumination','sun','dusk','night','nearby','localSun','farSun','shadowVP','localVP','clock'])uniforms[k]=common[k]
  const data={albedo:texture(file,rigged),micro:texture(desc.normal,rigged),roughnessAO:texture(desc.arm,rigged),
   baseTint:new T.Vector3(...(desc.factor||[1,1,1])),
   dye,strand:name==='bob02'?1:/^(long01|ponytail01|short03)$/.test(name)?.5:/^(short0[1-4]|braid01|bob01|afro01)$/.test(name)?-1:0,clothShade,saturation,skin:name==='skin'?1:0,glaze:desc.metal||(/eye|glass/.test(name)?.62:.1),foliage:leaf?1:0,alphaMask:roundLens?0:fringe?.037:mask?.35:0,
   hasMap:file?1:0,hasBump:desc.normal?1:0,hasPack:desc.arm?1:0}
  if(rigged)Object.assign(data,{joints:palette,startRow:id*rigRows,
   eyes:new T.Vector3(),roundLens:+roundLens,cornea:+(name==='low-poly'),filament:fringe?name.startsWith('eyebrow')?.933:.983:0})
  for(let k in data)uniforms[k]=fresh(data[k])
  const m=new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,defines:rigged?{RIGGED:1}:{},side:T.DoubleSide})
  if(fringe||roundLens){m.depthWrite=false;m.transparent=true;m.forceSinglePass=true}
  materials.set(code,m)
  return m
 }
 return {material,palette,floats,wait,cache}
}
function read(buffer,type,offset,length){return new type(buffer,offset,length)}
function geoBind(g,k,data,n,normalized=false){g.setAttribute(k,new T.BufferAttribute(data,n,normalized))}
function actorGeometry(actor,bytes){
 const g=new T.BufferGeometry(),N=actor.vertices
 let view=(type,key,n)=>read(bytes,type,actor.offset+actor[key],n)
 geoBind(g,'position',view(Float32Array,'verts',3*N).slice(),3)
 geoBind(g,'normal',view(Int8Array,'normal',3*N).slice(),3,true)
 geoBind(g,'uv',Float32Array.from(view(Int16Array,'tex',2*N),x=>x/16384),2)
 const ids=view(Uint8Array,'ids',4*N).slice(),wt=Float32Array.from(view(Uint8Array,'strength',4*N))
 styleFringe(actor,g.attributes.position.array,g.attributes.normal.array)
 fitBoot(actor,g.attributes.position.array,view(Uint16Array,'tri',actor.indices),ids,wt)
 fallWeights(actor,g.attributes.position.array,view(Uint16Array,'tri',actor.indices),ids,wt)
 geoBind(g,'jointIndex',ids,4)
 for(let j=0;j<wt.length;j+=4){
  let s=wt[j]+wt[j+1]+wt[j+2]+wt[j+3]
  if(!s){wt[j]=1;continue}
  for(let k=0;k<4;k++)wt[j+k]/=s
 }
 geoBind(g,'jointWeight',wt,4)
 const {position,normal,jointIndex}=g.attributes
 const shape=gripShape(actor,position.array,jointIndex.array,normal.array)
 const wraps=[false,true,'ginkgo'].map(b=>tumbler(actor,position.array,jointIndex.array,b))
 const other=tumbler(actor,position.array,jointIndex.array,'ginkgo',-1)
 const movement=secondary(actor,position.array,jointIndex.array),crease=new Float32Array(N*4)
 for(let [n,id] of movement.i.entries()){
  for(let c=0;c<3;c++)crease[id*4+c]=movement.v[n*3+c]
  crease[4*id+3]=movement.channel[n]
 }
 if(actor.id==='designer'){
  for(const id of movement.pointer)crease[4*id+3]=1.25
  const frames=actor.groups.find(x=>x.part.startsWith('spamrakuen_tbm_glasses'))
  const tri=view(Uint16Array,'tri',actor.indices)
  for(let k=frames.first;k<frames.first+frames.count;k++)crease.set([0,0,0,3],4*tri[k])
 }
 geoBind(g,'crease',crease,4)
 restBind(actor,position.array,jointIndex.array,normal.array)
 const fx=features(actor,position.array,view(Uint16Array,'tri',actor.indices))
 const bounds=new T.Box3(),dot=new T.Vector3()
 for(let k=0;k<fx.i.length;k++)if(fx.eye[k]&&position.getX(fx.i[k])>0)
  bounds.expandByPoint(dot.fromBufferAttribute(position,fx.i[k]))
 g.userData.eyes=bounds.getCenter(dot).clone()
 const eyelids=new Float32Array(3*N),speech=new Float32Array(3*N),react=new Float32Array(4*N)
 for(let j=0;j<fx.i.length;j++){
  let id=fx.i[j]
  for(let k=0;k<3;k++){
   eyelids[id*3+k]=fx.lid[j*3+k];speech[id*3+k]=fx.jaw[j*3+k];react[id*4+k]=fx.smile[j*3+k]
  }
  react[id*4+3]=fx.eye[j]
 }
 geoBind(g,'eyelids',eyelids,3);geoBind(g,'speech',speech,3);geoBind(g,'react',react,4)
 const dp=new Float32Array(3*N),dn=new Float32Array(3*N)
 for(let [j,id] of shape.i.entries())for(let k=0;k<3;k++){
  dp[3*id+k]=shape.v[3*j+k]-position.array[3*id+k]
  dn[3*id+k]=shape.n[3*j+k]-normal.getComponent(id,k)
 }
 // Negative grip flags close the other hand too, for the moving bicycles.
 for(let [j,id] of other.i.entries())for(let k=0;k<3;k++)dp[3*id+k]=other.v[3*j+k]-position.array[3*id+k]
 // The face channels are disjoint from the palm. Reuse the three
 // vectors for different wrap radii, staying within 16 attributes.
 for(let [jacket,cup] of wraps.entries()){
  for(let [j,id] of cup.i.entries()){
   react[id*4+3]=-1
   for(let k=0;k<3;k++){
    const dx=cup.v[3*j+k]-position.array[3*id+k]-dp[3*id+k]
    if(jacket===2)eyelids[3*id+k]=dx
    else if(jacket===1)speech[3*id+k]=dx
    else react[4*id+k]=dx
   }
  }
 }
 geoBind(g,'gripP',dp,3);geoBind(g,'gripN',dn,3)
 g.setIndex(new T.BufferAttribute(view(Uint16Array,'tri',actor.indices),1))
 actor.groups.forEach(({first,count},j)=>g.addGroup(first,count,j))
 return g
}
function kitGeometry(item,buffer){
 const g=new T.BufferGeometry(),n=item.parts.reduce((s,row)=>s+row.n,0)
 const pos=new Float32Array(n*3),norm=new Int16Array(n*3),uv=new Float32Array(n*2)
 const index=new Uint32Array(item.parts.reduce((s,row)=>s+row.k,0))
 let k=0,start=0
 for(let p of item.parts){
  let v=read(buffer,Float32Array,p.P,p.n*3)
  for(let j=0;j<v.length;j++)pos[k*3+j]=v[j]-item.center[j%3]
  norm.set(read(buffer,Int16Array,p.N,p.n*3),3*k)
  uv.set(read(buffer,Float32Array,p.UV,p.n*2),2*k)
  let idx=read(buffer,Uint32Array,p.idx,p.k)
  for(let i=0;i<p.k;i++)index[start+i]=idx[i]+k
  g.addGroup(start,p.k,p.m)
  k+=p.n;start+=p.k
 }
 geoBind(g,'position',pos,3);geoBind(g,'normal',norm,3,true);geoBind(g,'uv',uv,2)
 g.setIndex(new T.BufferAttribute(index,1))
 g.computeBoundingSphere()
 return g
}

function inventory(world){
 const detail=artDepartment(world),refs=new Map()
 for(let mesh of world.chunks){
  if(!mesh.isInstancedMesh||!(mesh.name.startsWith('tree')||mesh.name.startsWith('露台座椅 ')||mesh.name==='外摆 · 香草'))continue
  let a=mesh.instanceMatrix.array
  for(let i=0;i<mesh.count;i++){
   let start=i*16,x=a[start+12],z=a[start+14]
   let key=mark(x,z)
   if(!refs.has(key))refs.set(key,[])
   refs.get(key).push({mesh,i,data:a.slice(start,start+16)})
  }
 }
 const cells=new Map(),dim=24,id=(x,z)=>Math.floor(x/dim)+4096*Math.floor(z/dim)
 for(let [name,v,x,y,z,sx,sy,sz,a,R,type] of detail){
  const desc=archive.catalog[name]
  if(!desc)continue
  let k=id(x,z)
  if(!cells.has(k))cells.set(k,[])
  let key=mark(x,z)
  if(type===3){
   // Recover the centre between the two café chairs along local +Z.
   for(let sign of [1,-1]){
    let i=mark(x+sign*.807*sin(a),z+sign*.807*cos(a))
    if(refs.has(i)){key=i;break}
   }
  }
  let center=V(x,y,z),m=new T.Matrix4().makeRotationY(a).scale(V(sx,sy,sz)).setPosition(center)
  let index=v%desc.assets.length,asset=desc.assets[index]
  let tree=variant(name),radius=.5*Math.hypot(asset.size[0]*sx,asset.size[1]*sy,asset.size[2]*sz)
  let d=tree?36:min(35,.8*R)
  let ref=type?(refs.get(key)||[]).find(t=>abs(t.data[13]-y)<.39&&(
   type===2?t.mesh.name.startsWith('tree'):type===3?t.mesh.name.startsWith('露台座椅'):t.mesh.name==='外摆 · 香草')):null
  const sphere=new T.Sphere(center.clone().add(V(0,.48*asset.size[1]*sy,0)),radius+.23)
  cells.get(k).push({name,index,sphere,p:center,m,tree,d,ref,code:name+'#'+index})
 }
 return {cells,id,detail}
}
export async function createDetail(world,view,report){
 const ground=world.walkSurface??=contactFloor(world)
 const profile=view.profile||grade(view.quality)
 if(!profile.people||!archive||!('DecompressionStream' in window))return null
 let {camera,scene,uniforms}=view,group=new T.Group()
 group.name='近景 · 市民与街面'
 const {cells,id,detail}=inventory(world)
 const {material,palette,floats,wait,cache}=library(archive,uniforms,profile)
 function inst(name,geometry,materials,capacity){
  let m=new T.InstancedMesh(geometry,materials,capacity)
  m.name=name;m.count=0;m.frustumCulled=false;m.visible=false
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  group.add(m)
  return m
 }
 let bytes=await unpack(archive.actorData)
 let actors=archive.actors.map((desc,j)=>{
  const mats=desc.groups.map(g=>material(g,j))
  const shape=actorGeometry(desc,bytes)
  for(let mat of mats)mat.uniforms.eyes.value.copy(shape.userData.eyes)
  const body=inst(desc.id,shape,mats,rigRows)
  for(let k=0;k<rigRows;k++)body.setColorAt(k,new T.Color(1,1,1))
  return {body,pose:performer(desc)}
 })
 const clear=new T.MeshBasicMaterial({color:0xc1dded,opacity:.054,transparent:true,depthWrite:false,side:T.DoubleSide})
 clear.forceSinglePass=true
 const loads=new Map(wardrobeItems.map(k=>[k,inst('随身 · '+k,portable(k).geo(),k==='mineral'?clear:world.mats.main,40)])),local=new T.Matrix4()
 const dress=festivalWear(inst,loads,world)
 const assigned=distribute(world.folk)
 for(let [i,o] of world.folk.entries()){
  o.cast=assigned[i]
  o.tone=((i*1831+o.cast*7051)%997)/997
 }
 let batches=new Map()
 const usedNames=new Set(detail.map(row=>row[0]))
 const lib=Object.entries(archive.catalog).filter(([name])=>usedNames.has(name))
 for(let n=0;n<lib.length;n+=3)await Promise.all(lib.slice(n,n+3).map(async ([name,desc])=>{
  let buffer=await unpack(archive.models[name])
  let mats=desc.mats.map(g=>material(g,-1,name))
  for(let i=0;i<desc.assets.length;i++){
   let geometry=kitGeometry(desc.assets[i],buffer)
   let cap=variant(name)?9:160
   let o=inst(name,geometry,mats,cap)
   batches.set(name+'#'+i,{o,cap,tris:geometry.index.count/3})
  }
 }))
 let next=0,finished=0
 await Promise.all(Array.from({length:4},async()=>{
  while(next<wait.length){
   await wait[next++]()
   finished++
   if(report&&finished%12===0)await report(finished/wait.length)
  }
 }))
 if(report)await report(1)
 const matrix=new T.Matrix4(),scale=V(),tint=new T.Color(),face=V()
 const pos=camera.position,cone=new T.Frustum(),tmp=new T.Matrix4()
 let lastPos=V(-1e4,0,0),lastDir=V(),lastQ=0
 let oldHidden=new Set(),newHidden=new Set()
 const choices=[]
 const zero=new T.Matrix4().makeScale(.000011,.000011,.000011)
 function furnishings(settings){
  const q=settings.q
  if(q===lastQ&&lastPos.distanceToSquared(pos)<.148&&lastDir.dot(face)>.9991)return
  lastPos.copy(pos);lastQ=q;lastDir.copy(face)
  choices.length=0
  newHidden.clear()
  for(let {o} of batches.values())o.count=0
  if(settings.propRange&&pos.y<64){
   const k=id(pos.x,pos.z)
   for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){
    let local=cells.get(k+i+4096*j)
    if(!local)continue
    for(let row of local){
     let {p,d,sphere,tree}=row
     if((p.y< -2&&pos.y>3.5)||(p.y>=0&&pos.y< -8.1)||abs(p.y-pos.y)>21.2)continue
     let dist=p.distanceToSquared(pos)
     if(dist>min(settings.propRange,d*q)**2||!cone.intersectsSphere(sphere))continue
     row.distance=dist
     choices.push(row)
    }
   }
  }
  choices.sort((a,b)=>a.distance-b.distance)
  let budget=settings.propFaces,trees=settings.trees
  let count=0,T=0
  for(let row of choices){
   let info=batches.get(row.code)
   if(!info||info.o.count===info.cap)continue
   if(budget<info.tris)continue
   if(row.tree){if(trees<=0||!row.ref)continue;trees--}
   budget-=info.tris
   if(row.ref)newHidden.add(row.ref)
   info.o.setMatrixAt(info.o.count++,row.m)
   T+=info.tris;count++
  }
  for(let entry of oldHidden){
   if(newHidden.has(entry))continue
   let a=entry.mesh.instanceMatrix
   a.array.set(entry.data,entry.i*16);a.needsUpdate=true
  }
  for(let entry of newHidden){
   if(oldHidden.has(entry))continue
   const a=entry.mesh.instanceMatrix
   // Moving the unused proxy out of view leaves the original transform recoverable.
   zero.setPosition(entry.data[12],-4120,entry.data[14])
   entry.mesh.setMatrixAt(entry.i,zero);a.needsUpdate=true
  }
  let old=oldHidden;oldHidden=newHidden;newHidden=old
  for(let {o} of batches.values()){
   o.visible=o.count>0
   if(o.count)o.instanceMatrix.needsUpdate=true
  }
  world.heroProps=count;world.heroTriangles=T
 }
 const pick=[],head=V()
 let previous=[]
 function citizens(queue){
  const settings=view.profile||grade(view.quality)
  for(let {body} of actors){body.count=0;body.visible=false}
  for(let item of loads.values()){item.visible=false;item.count=0}
  for(let t of previous)t.close=false
  pick.length=0
  camera.updateMatrixWorld()
  cone.setFromProjectionMatrix(tmp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  camera.getWorldDirection(face)
  furnishings(settings)
  if(!settings.people||pos.y>59&&!nearSkyRoom(pos)){previous.length=0;world.heroPeople=0;return}
  let dmax=settings.actorRange,budget=settings.people
  const fair=pos.y>18.024&&pos.y<29.5&&Math.abs(pos.x-230)<20.2&&Math.abs(pos.z-18.5)<21.58
  if(fair)budget+=settings.q>1?5:3
  for(let o of queue){
   let p=o.here
   if(fair&&p.y<17.9)continue
   let d=p.distanceToSquared(pos)
   if(d>dmax*dmax||d<.218)continue
   head.copy(p);head.y+=.83*o.scale
   let out=false
   for(let plane of cone.planes)if(plane.distanceToPoint(head)<-1.37){out=true;break}
   if(out)continue
   o.lensDistance=fair&&o.stage?d*.005:d;pick.push(o)
  }
  pick.sort((a,b)=>a.lensDistance-b.lensDistance)
  previous.length=0
  for(let o of pick){
   let {mode,cast,here:p,scale:h}=o,actor=actors[cast],body=actor.body
   if(previous.length>=budget)break
   if(body.count>=rigRows)continue
   o.close=true;previous.push(o)
   const row=(cast*rigRows+body.count)*rigWidth*4
   const y=o.groundY=ground(o,p)
   guideStep(o,p,ground,y)
   let pose=actor.pose(mode,p.wave,p.swing,h,p.stair,o.carry,p.action)
   for(let j=0;j<16;j++)floats.set(pose[j].elements,row+16*j)
   floats.set(expression(p.action,mode),row+256)
   drape(archive.actors[cast],pose,p,floats,row+264)
   floats[row+4*(rigWidth-2)]=p.action.frameTilt||0
   floats[row+4*(rigWidth-2)+1]=p.action.pointR||0
   floats[row+4*(rigWidth-2)+2]=o.mask==null?0:o.mask+1
   floats.set(o.mask==null?swatch(o.walkId):stageColour[o.mask],row+4*(rigWidth-1))
   floats[row+4*rigWidth-1]=p.action.shade||0
   matrix.makeRotationY(p.rot).scale(scale.setScalar(h)).setPosition(p.x,y,p.z)
   if(mode==='cycle')bankFrame(matrix,p.bank,p.tilt)
   if(o.mask!=null)dress(o,pose,matrix)
   if(wearsPanto(o.walkId,cast))for(const key of opticalParts){
    const item=loads.get(key)
    local.multiplyMatrices(matrix,pose[3])
    item.setMatrixAt(item.count++,local)
   }
   if(o.wearable){
    let item=loads.get(o.wearable)
    local.multiplyMatrices(matrix,watchFit(archive.actors[cast],pose,p.action.hour))
    item.setMatrixAt(item.count++,local)
   }
   if(o.carry){
    let item=loads.get(o.carry)
    local.multiplyMatrices(matrix,fitCarry(archive.actors[cast],pose,o.carry,p.wave,p.swing,p.action))
    item.setMatrixAt(item.count++,local)
   }
   const riding=mode==='cycle',rail=!!p.action.strap
   body.setColorAt(body.count,tint.setRGB(o.tone,riding?-1:rail||o.carry?0:1,drink(o.carry)?o.carry==='latte'?0:.4:(riding||rail||o.carry==='ginkgo'||o.carry==='cine')?.7:1))
   body.setMatrixAt(body.count++,matrix)
   body.visible=true
  }
  for(let item of loads.values())if(item.count){item.visible=true;item.instanceMatrix.needsUpdate=true}
  world.heroPeople=previous.length
  for(let {body} of actors)if(body.count){body.instanceMatrix.needsUpdate=true;body.instanceColor.needsUpdate=true}
  if(previous.length)palette.needsUpdate=true
 }
 group.updateMatrixWorld(true);scene.add(group)
 world.closeResidents=citizens
 world.nearby=group
 // Geometry and images stay available for a later upgrade, but the low
 // setting does not need any of their resident GPU copies.
 function release(){
  for(const tex of cache.values())tex.dispose()
  palette.dispose()
  for(const mesh of group.children)mesh.geometry.dispose()
 }
 return {group,batches,actors,composition:detail.length,release}
}