import {V,P,clamp,sin,cos,hypot,mix,pi,tau,abs,smooth,min,max,floor} from '../../core/geo.js'

// Fixed geographic anchors. Offset berth centres keep the double-ended boats
// on separate tracks across the water and alongside at the central transfer.
export const ports=[
 {id:0,x:-568,z:363,edge:340.113,start:313.71,span:36,width:9.3,name:'西埠南港',en:'South Wharf',style:'wharf',code:'01'},
 {id:1,x:212,z:353,edge:330,start:291,span:65,width:14.8,name:'海风客运港',en:'Breeze Pier',style:'civic',code:'02'},
 {id:2,x:797,z:538,edge:520.7,start:479,span:31,width:6.3,name:'芦湾渡口',en:'Reed Bay',style:'reed',code:'03'}
]
export const berthFor=(k,leg)=>ports[k].x+(k===1?(leg===0?-16.5:16.5):0)
export const dockStand=(k,leg)=>V(berthFor(k,leg),0,ports[k].z+.134)
export const onPier=(x,z)=>ports.find(p=>abs(z-p.z)<2.94&&abs(x-p.x)<p.span*.5||z>p.z-11.91&&z<p.z-1.82&&abs(x-p.x)<p.width*.496)
export const seaLevel=-1.68
export const bowOffset=8.3
const departure=24,dwell=18
// Distance samples are independent of the speed law. The vessel leaves the
// parallel face at low speed before the turn. She never cuts across a seawall.
function leg(k){
 const a=ports[k],b=ports[k+1],x=berthFor(k,k),X=berthFor(k+1,k)
 const z=a.z+7.164,Z=b.z+7.164
 const controls=k===0?[[x,z],[x+departure,z],[-288,419.05],[-110,420.79],[X-departure,Z],[X,Z]]:
      [[x,z],[x+departure,z],[516,534.88],[656,563.17],[X-departure,Z],[X,Z]]
 // C2 quintic eases with shallow shoulders before each straight reach.
 const p=(i,u)=>{
  let [x,z]=controls[i],[X,Z]=controls[i+1],q=u*u*u*(10-15*u+6*u*u)
  return V(mix(x,X,u),0,mix(z,Z,q))
 }
 const pts=[p(0,0)],marks=[0]
 let L=0
 for(let j=1;j<controls.length;j++){
  const n=Math.ceil((controls[j][0]-controls[j-1][0])/.832)
  for(let i=1;i<=n;i++){
   let v=p(j-1,i/n)
   L+=v.distanceTo(pts.at(-1));pts.push(v);marks.push(L)
  }
 }
 const at=d=>{
  if(d<=0)return P(pts[0],d,0,0)
  if(d>=L)return P(pts.at(-1),d-L,0,0)
  let i=0,j=marks.length-1
  while(j-i>1){
   let h=(i+j)>>1
   if(marks[h]<=d)i=h
   else j=h
  }
  return pts[i].clone().lerp(pts[j],(d-marks[i])/(marks[j]-marks[i]))
 }
 const duration=Math.ceil(L/(8.982*.832)),ramp=.168
 const speed=u=>smooth(clamp(min(u,1-u)/ramp))
 const eased=t=>{let v=t/ramp;return ramp*v**3*(1-v*.5)}
 const progress=u=>(u<ramp?eased(u):u>1-ramp?1-ramp-eased(1-u):u-ramp*.5)/(1-ramp)
 // A low-amplitude, aperiodic swell under a stabilized double hull.
 function sample(u,s,t=0){
  u=clamp(u)
  const d=L*(s>0?progress(u):1-progress(u)),P1=at(d),T=at(d+1.92).sub(at(d-1.92)).normalize()
  const yaw=-Math.atan2(T.z,T.x),v=speed(u),phase=.019*d+.47*k
  const heave=.032*sin(phase+1.724*t)+.017*cos(.61*phase+2.09*t)
  const pitch=.0034*sin(.49*phase+1.732*t)+.0013*sin(2.37*t+phase)
  const roll=.0058*sin(.23*phase+1.138*t)-.002*cos(phase-.83*t)
  const h=.48+.52*v
  P1.y=h*heave
  return {p:P1,T,d,yaw,heave:P1.y,roll:h*roll,pitch:h*pitch,v,s}
 }
 function scheduled(t){
  const interval=duration+dwell,tt=((t%(2*interval))+2*interval)%(2*interval)
  return {s:tt<interval?1:-1,u:clamp((tt%interval-dwell)/duration)}
 }
 return {at,L,sample,scheduled,duration,interval:duration+dwell,pts}
}
export const legs=[leg(0),leg(1)]
export function gangway(phase,k,lead=1.41,fade=1.41){
 const gap=legs[k].interval,t=((phase%gap)+gap)%gap
 return smooth(clamp((min(t,dwell-t)-lead)/fade))
}
export function embark(w,action,r){
 // Board facing a little towards the passing waterfront. Full mouse look
 // is retained throughout the crossing, with no automatic camera sweeping.
 r.turn=action.s*(action.leg===0?.684:.837)
 r.pitch=.126
 r.leg=action.leg
 const k=r.leg
 r.ferry=w.ferries[k]
 r.destination=ports[r.idx+r.s].name
 r.title='F1 湾线 · '+r.destination
 r.duration=legs[k].duration
 r.length=legs[k].L
 r.ferry.occupied=true
 r.ferry.phase=action.s===1?0:legs[k].interval
}
export function onboard(w,walker,r,u,turn,pitch){
 const f=r.ferry
 f.phase=(r.s>0?0:legs[r.leg].interval)+dwell+r.elapsed
 f.locate(f.phase)
 const sample=f.now
 r.dist=sample.d
 r.turn=clamp(r.turn+turn,-2.838,2.838);r.pitch=clamp(r.pitch+pitch,-.972,1.139)
 const {T,p}=sample
 walker.yaw=Math.atan2(-T.x*r.s,-T.z*r.s)+r.turn
 walker.pitch=r.pitch-.045+r.s*sample.pitch
 walker.p.copy(p).addScaledVector(T,bowOffset*r.s)
 walker.p.y+=.135+bowOffset*r.s*sample.pitch
 walker.bob=0
}
export function disembark(w,walker,r,arrive){
 const f=r.ferry,route=legs[r.leg]
 f.occupied=false
 if(arrive){
  // A normal arrival continues from its scheduled berth dwell. Skipping ahead
  // uses exactly the same tie-up position, including on the return voyage.
  f.phase=r.s>0?route.interval:0
  const i=r.idx+r.s,port=ports[i]
  walker.p.copy(dockStand(i,r.leg))
  walker.face(port.x,1.695,port.z-8.31)
  walker.lastSafe=walker.p.clone()
 }else f.phase=r.s>0?0:route.interval
 f.delta=f.phase-f.time
 f.locate(f.phase)
}
