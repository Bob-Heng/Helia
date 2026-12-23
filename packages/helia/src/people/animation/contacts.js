// The pelvis moves on the path while the supporting foot stays put. Work
// in local shoe space so that the anatomical ankle roll still takes place.
// sample(dt) returns the root pose in world space dt seconds from now.
import {aisleInterval} from '../../transport/rail/platform.js'
import {V,smooth,sin,cos,abs,hypot,tau,clamp} from '../../core/geo.js'
const fract=x=>x-Math.floor(x)
const fade=(x,a,b)=>smooth(clamp((x-a)/(b-a)))
const limit=(q,a,b)=>q<a?1:a/q+(1-a/q)*fade(q,b,a)
export const footLane=seed=>.078+.0065*cos(seed)
export const supportRatio=run=>run?.372:.506
export const setback=.034
export const shoeWidth=(seed,amount)=>footLane(seed)*amount+(1-amount)*(.124+.012*sin(1.15*seed))
export const ankleZ=(seed,amount,sign,jog=false)=>(jog?-.066:setback)+(1-amount)*sign*.068*cos(seed*3.787)
export function plant(o,p,sample,base=p.y){
 const a=p.action
 if(p.platformStep&&o.commute)return platformContact(o,p,sample,base)
 if(!o.route&&!o.link&&o.stationTrip===undefined||o.stairs||p.stair||p.swing<.14||!(o.speed>0)||
    o.mode!=='walk'&&o.mode!=='jog'){a.contact=null;return}
 const jog=o.mode==='jog',stay=supportRatio(jog),cycle=a.pace*2/o.speed
 const mid=stay/2,scale=o.scale
 const cos0=cos(p.rot),sin0=sin(p.rot),spread=shoeWidth(a.seed,p.swing)
 const shifts=a.steps??=[V(),V()]
 for(let j=0;j<2;j++){
  const v=shifts[j].set(0,0,0),sign=j?-1:1
  v.yaw=0
  let u=fract(p.wave/tau-.25+.5*j)
  if(u>.5+mid)u-=1
  const blend=fade(u,-.235,0)*fade(u,stay+.235,stay)
  if(blend<=0)continue
  const dt=o.island?aisleInterval(o,a.time,(mid-u)*2*a.pace):(mid-u)*cycle
  const target=sample(dt)
  const tx=cos(target.rot),tz=sin(target.rot)
  const lane=shoeWidth(a.seed,target.swing),forward=ankleZ(a.seed,target.swing,sign,jog)
  // Evaluate the centre of the stance interval once in a fixed world frame.
  let x=(target.x-p.x)/scale+tx*sign*lane+tz*forward
  let z=(target.z-p.z)/scale-tz*sign*lane+tx*forward
  let dx=x*cos0-z*sin0-sign*spread
  let dz=x*sin0+z*cos0-p.swing*(stay-2*u)*a.pace/scale-ankleZ(a.seed,p.swing,sign,jog)
  let weight=blend*limit(hypot(dx,dz),.202,.367)
  v.yaw=blend*Math.atan2(tz*cos0-tx*sin0,tx*cos0+tz*sin0)
  v.set(weight*dx,weight*clamp((target.y-base)/scale,-.042,.042),weight*dz)
 }
 a.contact=shifts
}

// Timed footfalls for a boarding, a turn in the doorway, or a short advance
// in the queue. Evaluate the two surrounding supports in a fixed reference
// frame. Even a near-stationary 180 degree turn has a real supporting foot.
function platformContact(o,p,sample,base){
 const b=p.platformStep,a=p.action,scale=o.scale
 const c=cos(p.rot),s=sin(p.rot),steps=a.steps??=[V(),V()]
 for(let j=0;j<2;j++){
  const sign=j?-1:1,v=steps[j].set(0,0,0)
  const u=fract((b.clock+b.first+j)*.5),k=Math.round(b.clock-2*u)
  const blend=fade(u,supportRatio(false),1)
  v.yaw=0;v.lock=true
  for(let m=0;m<2;m++){
   const w=m?blend:1-blend
   if(w<.00000001)continue
   const n=k+2*m,mid=n<=0?0:n>=b.N-1?b.N:n+.5
   const q=sample((mid-b.clock)*b.period)
   // Open the inside foot before the shoulders come round at the last turn.
   const anticipation=b.N===10?(b.first?-1:1)*(n===8?.534:n===7?.011:0):0
   const tx=cos(q.rot+anticipation),tz=sin(q.rot+anticipation)
   const open=b.N===10?(n===8?.046:n===7?.035:0):0
   const width=(shoeWidth(a.seed,q.swing)+open)*sign,forward=ankleZ(a.seed,q.swing,sign)
   const dx=(q.x-p.x)/scale+tx*width+tz*forward
   const dz=(q.z-p.z)/scale-tz*width+tx*forward
   v.x+=w*(dx*c-dz*s);v.z+=w*(dx*s+dz*c);v.y+=w*(q.y-base)/scale
   v.yaw+=w*Math.atan2(tz*c-tx*s,tx*c+tz*s)
  }
 }
 // On a curve a chord between supports would cut across the planted
 // boot. Let the lifted shoe follow the outside of its own knee.
 for(let j=0;j<2;j++){
  const u=fract((b.clock+b.first+j)*.5)
  const duty=supportRatio(false)
  if(u<duty)continue
  const sign=j?-1:1,v=steps[j],other=steps[1-j]
  const gap=sign*(v.x-other.x)
  const w=sin(Math.PI*(u-duty)/(1-duty))**2*fade(abs(v.z-other.z),.921,.146)
  v.x+=sign*w*.5*(.153-gap+Math.hypot(.153-gap,.027))
 }
 a.contact=steps
}
