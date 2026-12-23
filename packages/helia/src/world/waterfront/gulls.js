// Herring gulls. Metres, +X starboard, −Z beak. One rig of five shared
// meshes per bird, including a separate hand beyond each carpal joint.
import {V,P,cos,sin,tau,atan2,hypot,pi,clamp,smooth} from '../../core/geo.js'
const white=0xf6f5ef,lead=0xb1bfc6,grey=0xc6cfd3,fog=0xe6e7e2,tip=0x282e34,bill=0xebad45
// Rings share vertices at the seam and end in single cap vertices. This also
// avoids the pinching a latitude/longitude sphere can show at small scales.
function ellipsoid(g,x,y,z,rx,ry,rz,col,n=9,m=6){
 const rings=[]
 for(let k=0;k<=m;k++){
  const t=pi*k/m,a=sin(t)
  rings.push([z-rz*cos(t),y,rx*a,ry*a])
 }
 spindle(g,x,rings,n,col)
}
function spindle(g,x,rings,n,paint){
 const base=g.k.length,last=rings.length-1
 const index=(i,j)=>i===0?base:i===last?base+1+(last-1)*n:base+1+n*(i-1)+(j+n)%n
 const point=(i,j)=>{
  const [z,y,a,b]=rings[i],f=j*tau/n
  return V(x+a*cos(f),y+b*sin(f),z)
 }
 for(let k=0;k<rings.length;k++){
  const cap=k===0||k===last
  for(let j=0;j<(cap?1:n);j++){
   let normal=cap?V(0,0,k===0?-1:1):point(k,j+1).sub(point(k,j-1)).cross(point(k+1,j).sub(point(k-1,j))).normalize()
   let c=typeof paint==='function'?paint(sin(j*tau/n),k):paint
   g.point(point(k,j),normal,c)
  }
  if(k){
   for(let j=0;j<n;j++){
    let a=index(k-1,j),b=index(k-1,j+1),c=index(k,j),d=index(k,j+1)
    if(k>1)g.i.push(a,b,c)
    if(k<last)g.i.push(c,b,d)
   }
  }
 }
}
function head(g){
 const egg=(...args)=>ellipsoid(g,...args)
 spindle(g,0,[
  [-.268,.066,0,0],[-.262,.065,.021,.023],[-.238,.069,.041,.04],[-.203,.069,.049,.051],
  [-.172,.061,.049,.055],[-.145,.041,.051,.056],[-.119,.023,.061,.062],[-.081,.009,.071,.074],
  [-.031,.004,.081,.083],[.026,.006,.084,.088],[.081,.009,.076,.077],[.134,.019,.064,.056],
  [.19,.027,.041,.037],[.236,.035,.025,.02],[.255,.032,0,0]
 ],18,(d,j)=>j>=8&&d>.33?lead:j>=7&&d>.61?grey:white)
 g.rod(V(0,.063,-.238),V(0,.059,-.326),.018,bill,0,8,.009)
 g.rod(V(0,.064,-.317),V(0,.049,-.335),.011,0xe4982e,0,7,.0025)
 for(let s of [-1,1]){
  egg(s*.0463,.079,-.213,.0041,.009,.0086,0xdeb154,8,5)
  egg(s*.048,.079,-.215,.003,.0067,.0061,tip,8,5)
  g.rod(V(.024*s,-.029,.099),V(.036*s,-.042,.226),.009,0xc38c6d,0,6,.005)
 }
 // Eleven fanned rectrices, slightly rolled about the tail.
 for(let j=-5;j<=5;j++){
  const f=j*.165
  feather(g,V(.024*f,.031,.094),V(.116*f,.056-.033*f*f,.352-.032*f*f),.029,j%2?white:fog)
 }
}
function feather(g,root,end,r,tone){
 const d=end.clone().sub(root)
 const p=V(-d.z,0,d.x).normalize()
 g.grid(2,5,(u,v)=>{
  const bow=sin(v*pi)
  const edge=(u*2-1)*r*(.112+.984*Math.sqrt(bow))*(1.097-.32*v)
  return P(root,d.x*v+p.x*edge,d.y*v+.0098*bow+(.5-Math.abs(u-.5))*.004,d.z*v+p.z*edge)
 },tone)
}
function upper(g,s){
 // The solid leading edge passes behind the mantle on the upstroke.
 g.grid(12,9,(u,v)=>{
  const a=u*tau
  return V(s*(.356*v-.029),.004+.023*sin(pi*v)-.015*cos(a)*(.69+.31*sin(pi*v)),
   .019+.041*v-.058*sin(pi*v)+(.102-.018*v)*sin(a))
 },(u,v)=>cos(u*tau)<0?lead:fog,0,true)
 for(let j=0;j<13;j++){
  const x=j*.0248
  feather(g,V(s*x,.018*sin(9*x),.009+.052*x),V(s*(x-.019),-.015-.023*x,.242-.19*x),.028,j%3?grey:0xd5dce0)
 }
}
function hand(g,s){
 ellipsoid(g,0,0,.004,.054,.019,.082,lead,12,9)
 g.grid(10,9,(u,v)=>{
  const a=u*tau
  return V(s*(-.036+v*.317),.003-.009*(1-.74*v)*cos(a)-.032*v*v,
   .044*v+.089*v*v+.073*(1-.827*v)*sin(a))
 },(u,v)=>v>.791?tip:cos(tau*u)>0?fog:lead,0,true)
 for(let j=0;j<11;j++){
  const x=.026*j
  const root=V(s*x,-.024*(x/.26)**2,.021+.229*x*x)
  const end=V(s*(.046+j*.0397-.00038*j*j),-.038-.0039*j,.168-.0054*j+.00131*j*j)
  feather(g,root,end,.033,j<4?grey:j===4?0x8998a4:tip)
  if(j===8||j===9)feather(g,root.clone().lerp(end,.622).add(V(0,.0018,0)),root.clone().lerp(end,.838).add(V(0,.0018,0)),.019,fog)
  if(j>3)feather(g,root.clone().lerp(end,.936).add(V(0,.001,0)),P(end,s*.0047,.0012,.0026),.011,white)
  feather(g,P(root,0,.003,0),P(root.clone().lerp(end,.568),0,.005,0),.032,lead)
 }
}

// The outer birds fly a slightly longer arc. Phase is absolute, so entering
// through any film frame gives the same turn, roll and wing positions.
export const sweeps=[
 // Centre, radii, angular speed, phase at frame zero, along-path separation,
 // altitude, lateral offset, relative scale and phase of each individual.
 [74,150,535,115,91,.123,-.186,[
  [.079,1.92,-4.1,1.048,.46],
  [.026,-1.6,6.82,.981,1.92],
  [-.011,3.42,-.82,1.008,3.61],
  [-.074,-1.41,-7.6,.957,2.57],
  [-.149,1.12,3.86,1.014,5.97]
 ]],
 [-48,36,451,150,87,-.092,3.985,[
  [-.142,-2.22,1.93,1.014,.673],[-.076,1.44,-5.37,.971,2.889],[-.021,-1.255,7.21,.932,3.4],
  [.069,1.94,-1.882,.928,.232],[.123,-2.81,2.36,.939,4.737],[.286,1.42,-3.211,1.031,5.77]
 ]],
 [-672,23,477,126,74,.108,3.541,[
  [.191,.552,1.79,.956,.293],[.116,-3.543,-4.715,.963,2.612],[.028,1.27,4.73,1.044,3.517],
  [-.048,-.717,-3.59,.967,5.119],[-.136,1.84,2.749,1.07,4.879]
 ]]
]
function avian(w,index,source,build,name){
 const title='港湾 · 银鸥 '+(index+1)+' '+name
 const options={dynamic:true,noShadow:true}
 return source?w.add(source.clone(false),'offshore',title,options):w.chunk('offshore',title,build,options)
}
export function gulls(w){
 const flock=[]
 for(let [cx,y,cz,rx,rz,speed,start,group] of sweeps){
  for(let [along,h,across,size,phase] of group){
   const id=flock.length,ref=flock[0]
   const bird=avian(w,id,ref?.bird,head,'躯干')
   bird.scale.setScalar(size)
   const wings=[]
   for(let s of [-1,1]){
    const side=s>0?'右':'左'
    const upperWing=avian(w,id,ref?.wings[wings.length].inner,g=>upper(g,s),side+'肱')
    const handWing=avian(w,id,ref?.wings[wings.length].outer,g=>hand(g,s),side+'掌')
    bird.add(upperWing);upperWing.add(handWing)
    upperWing.position.set(.025*s,.032,-.016)
    handWing.position.set(.302*s,0,.039)
    wings.push({inner:upperWing,outer:handWing,s})
   }
   const a=rx+across,b=rz+across
   function soar(t){
    const u=t-3.8
    const angle=start+along+u*speed+.0057*sin(.694*t+phase)
    const A=cos(angle),B=sin(angle)
    const vx=-speed*a*B,vz=speed*b*A
    const wind=cos(.391*t+.323*phase)
    const sweep=cos(.692*t+phase)
    const level=y+h+3.71*wind+.79*sin(.618*t+phase)
    const vy=-1.451*sin(.391*t+.323*phase)+.489*cos(.618*t+phase)
    const air=hypot(vx,vz)
    const bank=atan2(a*b*speed*speed*speed,air*9.81)
    // A soft transition into a short pulse of flapping, then a long glide.
    const effort=smooth(clamp((cos((1.475+.063*phase)*t+phase)+.48*sweep+.094)*1.32))
    const beat=(3.179-.433*(size-1)+.049*sin(phase))*tau*t+phase+.138*wind
    const lift=sin(beat),upstroke=cos(beat)
    const reach=sin(beat+.115*sin(beat))
    bird.position.set(cx+a*A,level-.014*effort*lift,cz+b*B)
    bird.rotation.set(atan2(vy,air)+.037-.019*effort*upstroke,atan2(-vx,-vz),-bank+.048*sweep,'YXZ')
    const root=.142+.055*wind+effort*(.098+.58*reach)
    const wrist=-.225+.044*wind+effort*(-.53*upstroke-.059+.087*lift)
    for(let {inner,outer,s} of wings){
     const correction=.056*sweep
     inner.rotation.set(.051*effort*upstroke,-s*(.029+.068*effort*upstroke),s*root+correction,'ZXY')
     outer.rotation.set(-.023-.157*effort*upstroke,-s*(.083+.283*effort*(upstroke+1)*.5),s*wrist-correction,'ZXY')
    }
   }
   soar(0)
   flock.push({bird,wings,soar})
  }
 }
 w.gulls=flock
 w.ticks.push(t=>{for(let bird of flock)bird.soar(t)})
}
