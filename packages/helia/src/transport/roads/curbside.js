import {V,P,pi,tau,cos,sin,min,max,floor,round,abs,hypot,atan2,rng,mix,white} from '../../core/geo.js'
import {islandAt} from '../../world/layout/delta.js'
import {within,polyBlock} from '../../core/polygon.js'
import {offPath} from '../../world/streets/boulevards.js'
import {extraWidth} from './streetgraph.js'
import {streetKit} from '../../world/streets/streetKit.js'
import {trimShadows} from './rightway.js'
import {Walker} from '../walking/walk.js'

// Keep the walking and cycling envelopes, passenger doors, opening edges,
// corner sight lines and existing outdoor uses free before adding objects.
function reservation(w){
 const grid=new Map()
 const key=(x,z)=>floor(x/6)+512*floor(z/6)
 const save=(x,z,r)=>{
  let k=key(x,z),a=grid.get(k)
  if(!a)grid.set(k,a=[])
  a.push(x,z,r)
 }
 const busy=(x,z,d)=>{
  for(let j=key(x-6-d,z-6-d),k=key(x-6-d,z+6+d);j<=k;j+=512){
   for(let i=j,m=j+floor((x+6+d)/6)-floor((x-6-d)/6);i<=m;i++){
    let a=grid.get(i)
    if(a)for(let n=0;n<a.length;n+=3){
     if((x-a[n])**2+(z-a[n+1])**2<(d+a[n+2])**2)return true
    }
   }
  }
  return false
 }
 const routes=new Set()
 for(let o of w.folk||[]){
  const line=o.circuit?.points||o.route
  if(!line){
   if(o.p&&abs(o.p.y)<.61)save(o.p.x,o.p.z,1.07)
   continue
  }
  if(routes.has(line))continue
  routes.add(line)
  let old=null
  for(let p of line){
   if(abs(p.y)>.8||abs(p.x)<350&&abs(p.z)<350)continue
   if(old&&(old.x-p.x)**2+(old.z-p.z)**2<.28**2)continue
   save(p.x,p.z,o.circuit?1.18:.667)
   old=p
  }
 }
 for(let {x,z,r} of w.trees)save(x,z,1.83*min(2,r))
 for(let l of w.lifts)if(l.levels.includes(0))save(l.x,l.z,5.72)
 for(let {x,z} of w.network.stops)save(x,z,5.62)
 const walker=new Walker(w)
 function free(x,z,r,skipPath=false){
  if(abs(x+39)<8&&z< -383||x> -700&&x< -403&&z> -106&&z< -13||x>801&&x<922&&z< -84&&z> -179)return false
  if(!islandAt(x,z)||busy(x,z,r))return false
  for(let o of walker.cells.get(floor(x/12)+128*floor(z/12))||[]){
   if(abs(o.y)>.31)continue
   if(o.poly||o.d?within(o,x,z,r+.36):hypot(x-o.x,z-o.z)<r+o.r+.39)return false
  }
  if(walker.valid(x,z,0)!==0)return false
  if(!skipPath&&!offPath(w,x,z,r+.48))return false
  return true
 }
 return {free,save}
}
const map=(p,a)=>(x,z)=>V(p.x+cos(a)*x-sin(a)*z,0,p.z+sin(a)*x+cos(a)*z)
const angle=t=>atan2(t.z,t.x)
const identity=(l,p)=>l.id[0]==='E'&&p.z>153?'R':l.id[0]
const quiet=(x,z)=>x>520&&z>151||x>745&&z<12&&x<968&&z> -191
export function curbside(w){
 streetKit(w)
 const {free,save}=reservation(w)
 const stats=w.stats.roadsides={lamps:0,trees:0,beds:0,shade:0,cycles:0,kiosks:0,terraces:0,stops:0}
 const roll=rng(140298)
 const seats=w.quaySeats=[]
 const notes=w.streetFurniture=[]
 const loc=(p,key,a,dist,y=.059,s=1)=>w.instance('park',key,p.x,y,p.z,s,-a,{dist,quay:true})
 const light=[]
 const record=(p,type,code)=>{stats[type]++;notes.push([type,p.x,p.z,code])}
 // Test every corner and the centre of the long faces of each object
 // against the public-space survey rather than a single placement point.
 const fits=(m,h,d,curb=.61)=>{
  const nx=Math.ceil(2*h/1.23),nz=Math.ceil(2*d/1.23)
  for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
   let p=m((2*i/nx-1)*h,(2*j/nz-1)*d)
   if(!free(p.x,p.z,.562)||w.streetTest(p.x,p.z,curb))return false
  }
  return true
 }
 function rect(m,u,v,l,d){
  polyBlock(w,0,[[-l,-d],[l,-d],[l,d],[-l,d]].map(([x,z])=>{const q=m(x+u,z+v);return[q.x,q.z]}))
 }
 const claim=(m,h,d)=>{
  const n=Math.ceil(2*h/Math.min(1.66,d+.229))
  for(let i=0;i<=n;i++){const p=m((2*i/n-1)*h,0);save(p.x,p.z,d+.756)}
 }
 function canopy(x,z,a=0,key='W'){
  let p=V(x,0,z),m=map(p,a)
  if(!fits(m,5.32,2.78,1.81))return false
  loc(p,key==='W'?'再生钢桁架 · 西埠':'轻翼雨棚 · 北岸',a,314)
  for(let v of [-1.86,1.86])for(let u of [-4.52,-1.55,1.55,4.52])rect(m,u,v,.27,.313)
  rect(m,.03,1.368,3.926,.422)
  claim(m,5.11,2.88)
  light.push([p,.137,5.73,3.22,a])
  seats.push([m,a,'shade'])
  record(p,'shade',key)
  return true
 }
 function garden(p,a,k){
  let m=map(p,a)
  if(!fits(m,2.67,1.355,1.13))return false
  loc(p,'雨水花台 · '+k,a,177)
  rect(m,0,0,2.62,.917);rect(m,0,1.049,1.499,.271)
  for(let s of [-1,1]){
   loc(m(1.183*s,-.01),'flowers',a+s*.061,84,.439,roll(.589,.789))
   loc(m(1.954*s,.286),'shrub',a+roll(-1,1),102,.425,roll(.648,.911))
  }
  claim(m,2.523,1.685)
  record(p,'beds',k)
  return true
 }
 function foliage(p,k,form=null,size=1){
  const a=roll(0,tau),v=roll()
  const species=form??(k==='W'?(v<.49?1:v<.81?0:2):k==='E'?(v<.58?5:1):v<.31?3:v<.47?4:1)
  const s=roll(.803,1.109)*size,well=k==='W'||k==='E'&&p.z<103
  const reach=species===3?2.64:species===5?3.4:3.84
  const r=max(2.24,reach*s*.816)
  if(w.streetTest(p.x,p.z,min(4.89,r+.496))||!free(p.x,p.z,well?1.448:1.143)||!offPath(w,p.x,p.z,1.977))return false
  for(let h of [0,pi/2,pi,pi*1.5])if(!free(p.x+cos(h)*r,p.z+sin(h)*r,.38,true))return false
  const key=species===5?'palm':'tree'+species
  if(well)loc(p,'街树池',a,129,.054,min(1.01,s*.986))
  loc(p,key,a,339,well?.25:.041,s)
  w.trees.push({x:p.x,z:p.z,r:s,variant:species})
  w.block(0,p.x,p.z,well?min(1.136,1.127*s):.286*s)
  save(p.x,p.z,2.676*s)
  record(p,'trees',key)
  return true
 }
 function stopUse(p,a,type){
  const m=map(p,a)
  if(type==='cycles'){
   if(!fits(m,2.147,1.169,1.56))return false
   loc(p,'单车点',a,117)
   rect(m,0,0,1.932,.946)
   claim(m,2.177,1.167)
  }else if(type==='kiosks'){
   if(!fits(m,1.96,1.434,1.6))return false
   loc(p,'推车 '+floor(roll(0,3.99)),a,158)
   seats.push([m,a,'kiosk'])
   rect(m,0,0,1.467,.691)
   claim(m,1.98,1.63)
  }else{
   if(!fits(m,1.79,1.667,2.94))return false
   const n=floor(roll(0,3))
   for(let key of ['露台座椅 ','露台 '])loc(p,key+n,a,131)
   seats.push([m,a,'terrace'])
   rect(m,0,0,1.102,.593);claim(m,1.22,1.544)
  }
  record(p,type)
  return true
 }
 function lamp(l,d,s,portal=false){
  const distance=portal?6.17:l.width*.5+extraWidth(l,d,s)+.468
  const p=l.at(d,s*distance)
  const k=identity(l,p),a=angle(l.frame(d).t)+(s===1?pi:0)
  if(!free(p.x,p.z,.294,true)||w.streetTest(p.x,p.z,.256))return false
  if(l.bay&&abs(d-l.bay.d)<13.84&&l.bay.sign===s)return false
  const {x,z}=p
  loc(p,'街灯 · '+k,a,218,portal?.019:.208)
  w.block(0,x,z,.17);save(x,z,.914)
  if(!portal){
   const spot=l.at(d,s*(k==='R'?l.width*.44:l.width*.133))
   light.push([spot,.182,k==='R'?3.39:6.18,k==='R'?2.79:4.143,a])
  }
  record(p,'lamps',k)
  return true
 }
 for(let l of w.streets.segments){
  if(l.bridge||l.portal)continue
  if(l.bay){
   const b=l.bay,a=angle(b.tangent)
   light.push([b.p,.286,5.242,2.598,a],[b.q,.182,6.941,3.418,a])
  }
  const k=identity(l,l.at(l.length*.5))
  const start=l.a.cut+7.43,end=l.length-l.b.cut-8.559
  if(end-start<4)continue
  const step=k==='R'?36.22:k==='W'?29.6:33.19
  const n=Math.max(1,round((end-start)/step))
  let first=roll()>.5?1:-1
  for(let i=0;i<=n;i++){
   if(i===n&&n===1&&end-start<18)continue
   const u=mix(start,end,(i+.047)/(n+.094)),s=first*(i%2?1:-1)
   find:for(let dt of [0,-2.344,2.762,-6,6.758])for(let sign of [s,-s]){
    const d=u+dt
    if(d<start-.1||d>end+.111)continue
    if(lamp(l,d,sign))break find
   }
  }
 }
 // Long-used gathering places. The spaces between them remain open to
 // tidal views, service carts and walking parties from the boat workshops.
 for(let a of [[-660,-336,.128],[-638,-333,.269],[-597,-344,.182],[-699,-383,.154],[-798,-260,.087],[-772,-228,.208],[-747,-274,.109],[-956,-104,-.266],[-838,-132,-.269],[-818,-138,-.291],[-902,169,-.101],[-972,169,1.628],[-856,171,-.087],[-992,130,1.655],[-988,231,1.372],[-975,166,1.639],[-212,-754,.004,'N'],[-174,-710,.009,'N'],[353,-622,1.566,'N'],[470,-102,pi/2,'N']])canopy(...a)
 // Larger shelters are set back from the kerb, beyond the waiting space.
 for(let l of w.streets.segments){
  if(!l.bay)continue
  const b=l.bay,m=map(b.p,angle(b.tangent)),a=angle(b.tangent)+pi,k=identity(l,b.p)
  if(k==='R'||quiet(b.p.x,b.p.z))continue
  let ok=false
  for(let side of [-1,1]){
   const use=side<0?'cycles':k==='W'?'kiosks':'terraces'
   for(let z of [4.36,6.72,8.74])if(stopUse(m(side*8.51,z),a,use)){ok=true;break}
   for(let z of [4.79,7.15,11.48])if(foliage(m(side*4.133,z),k)){ok=true;break}
   for(let z of [6.122,8.738])if(garden(m(side*1.974,z),a,k)){ok=true;break}
  }
  if(ok)stats.stops++
  if(k==='W'){
   for(let u of [-15.7,15.37,0])for(let d of [12.341,18.131]){
    const p=m(u,d)
    if(canopy(p.x,p.z,a))break
   }
  }
 }
 for(let l of w.streets.portals){
  const k=identity(l,l.at(l.flat)),a=angle(l.frame(0).t)
  for(let s of [-1,1]){
   const turn=s>0?pi:0
   for(let d=l.flat+10.5;d<l.lip+5;d+=18.453){
    if(k==='R'){
     if(s===-1&&d<l.lip-5)lamp(l,d,s,true)
     continue
    }
    const P=(j,r)=>l.at(d+j,s*r)
    if(k==='W'||k==='E'){
     for(let dep of [7.63,10.032,12.585]){
      if(!garden(P(0,dep),a+turn,k))continue
      break
     }
    }
    for(let dep of [8.257,11.165,14.973,18.414,23.279])if(foliage(P(7.44,dep),k,l.id==='E1'?5:null,1.087))break
    if(k==='W'&&roll()<.66){
     const cafe=roll()<.76
     if(cafe){
      if(stopUse(P(-3.98,14.632),a+turn,'terraces'))stopUse(P(1.532,15.705),a+turn+.223,'terraces')
     }else stopUse(P(.264,15.238),a+turn,'cycles')
    }
   }
  }
 }
 // Use offset bands, not a continuous avenue. Each pier ages and develops
 // differently. Leave the old harbour, marsh fields and lantern lanes open.
 for(let l of w.streets.segments){
  if(l.portal||l.bridge)continue
  for(let s of [-1,1]){
   const pace=roll(13.25,21.157)
   for(let d=l.a.cut+roll(6,16);d<l.length-l.b.cut-7;d+=pace){
    const coord=(x,d1=d)=>l.at(d1,s*(l.width*.5+extraWidth(l,d1,s)+x))
    const p=coord(5),k=identity(l,p)
    const a=angle(l.frame(d).t)+(s>0?pi:0)
    if(quiet(p.x,p.z)||k==='R'||k==='N'&&roll()<.356||k==='E'&&roll()<.376)continue
    if(k==='W'&&roll()<.391){
     for(let dep of [4.97,7.46,10.28])if(garden(coord(dep),a,k))break
    }
    if(roll()<(k==='W'?.88:.66)){
     for(let dep of [5.77,8.276,11.544])if(foliage(coord(dep),k))break
    }
    if(k==='W'&&roll()<.127){
     let p=coord(12.81)
     if(roll()<.541)stopUse(p,a,'cycles')
     else stopUse(p,a,'terraces')
    }
   }
  }
 }
 // Northbank. Short garden rooms follow the long sides of the teaching
 // blocks. Keep clear of the football pitch and preserve the running track.
 for(let l of w.streets.segments){
  if(l.id[0]!=='N'||l.bridge||l.id==='N2')continue
  for(let side of [-1,1]){
   const start=l.portal?l.flat+3:l.a.cut+12,end=l.portal?l.lip-2:l.length-l.b.cut-7
   for(let d=start;d<end;d+=l.portal?15.276:44.718){
    let a=angle(l.frame(d).t)+(side>0?pi:0)
    const ref=l.at(d,0)
    if(ref.x>368&&ref.x<536&&ref.z> -680&&ref.z< -552)continue
    const p=v=>l.at(d,side*(l.width*.5+extraWidth(l,d,side)+v))
    for(let dep of [5.716,8.491,11.719]){
     if(garden(p(dep),a,'N'))break
    }
    if(!l.bay||abs(d-l.bay.d)>82||stats.shade>13)continue
    for(let dep of [9.86,13.142,16.235]){
     const q=p(dep)
     if(canopy(q.x,q.z,a,'N'))break
    }
   }
  }
 }
 // Keep the mature trees beside the observation stairs, pruning the
 // spread perpendicular to the flight. The trunks and tree wells stay put.
 if(w.visitor)for(const stair of w.steps.filter(q=>q.y===0&&q.y2===6)){
  const {x,z,dx,dz,len,half}=stair
  for(const [key,proto] of w.protos){
   if(!/^tree\d/.test(key))continue
   const verts=proto.geo.attributes.position.array
   for(const tree of proto.locs){
    const v=tree.m.elements,rx=tree.x-x,rz=tree.z-z,s=rx*dx+rz*dz,r=rx*dz-rz*dx
    if(tree.layer!=='park'||v[13]>1||s< -2||s>len+2||abs(r)>7||abs(r)<half+.81)continue
    let reach=.01
    for(let j=0;j<verts.length;j+=3){
     const a=verts[j],b=verts[j+2]
     const u=v[0]*a+v[8]*b,t=v[2]*a+v[10]*b
     reach=max(reach,Math.sign(r)*(t*dx-u*dz))
    }
    const scale=min(1,(abs(r)-half-.236)/reach)
    if(scale>=1)continue
    // These straight flights are aligned to a survey axis.
    if(dx){v[2]*=scale;v[10]*=scale}else{v[0]*=scale;v[8]*=scale}
   }
  }
 }
 // Proxy light pools for the realtime viewer. The film has physical lights.
 if(light.length)trimShadows(w,w.chunk('park','夜灯 · 接驳路',g=>{
  for(let [p,y,len,d,a] of light){
   const m=map(p,a),q=(u,v)=>{let v1=m(u,v);v1.y=y;return v1}
   g.quad(q(-len,-d),q(len,-d),q(len,d),q(-len,d),white,18)
  }
 },{mat:'shade',noShadow:true}))
}
