// N2 and the Solar Loop. In each car +u points toward the physical head,
// +v toward the station doors. The frame uses both bogies on curved track.
import {V,P,pi,sin,cos,abs,mix,min,max,atan2,hypot,floor,round,clamp,smooth} from '../../core/geo.js'
import {journeyAt,termini,centre,level,halfTrain,thresholds} from './islandService.js'
import {carPitch,doorCentre} from './platform.js'
const mod=(x,p)=>((x%p)+p)%p
const turn=a=>atan2(sin(a),cos(a))
const eased=(t,a,b)=>smooth(clamp((t-a)/(b-a)))
const stopTime=9.224
// Define the speed envelope as a function of chainage. An arriving set
// coasts through both 53 m bends before slowing for a platform stop.
function solarDiagram(L){
 const n=1024,ds=L/n,v=new Float64Array(n+1),times=new Float64Array(n+1)
 const sections=[[274,274+53*pi/2],[426+53*pi/2,426+53*pi]]
 for(let i=0;i<=n;i++){
  const x=i*ds
  const d=min(...sections.map(([l,r])=>max(l-x,x-r,0)))
  v[i]=min(21.042,Math.sqrt(2*1.39*min(x,L-x)),Math.sqrt(9.937**2+2*1.177*d))
  if(i)times[i]=times[i-1]+2*ds/(v[i]+v[i-1])
 }
 const hop=stopTime+times[n]
 function state(t,k){
  let tm=mod(t+k*.5*hop,hop*2),end=tm<hop?0:1
  const time=tm-hop*end,elapsed=max(0,time-stopTime)
  let i=0,j=n
  while(j-i>1){
   const m=(i+j)>>1
   if(times[m]<=elapsed)i=m;else j=m
  }
  const dt=elapsed-times[i],velocity=mix(v[i],v[j],dt/(times[j]-times[i]))
  const x=i*ds+dt*(v[i]+velocity)*.5
  const opening=eased(time,.467,1.58)*eased(time,8.86,7.525)
  return {end,time,velocity,opening,position:end*L+x+halfTrain,id:k}
 }
 return {hop,state}
}
const basis=(x,z,a,side)=>{
 const c=cos(a),s=sin(a)
 return {x,z,a,c,s,side}
}
export function coachFrame(line,q,car){
 if(line.id==='N2')return basis(centre,q.z+(car-1.5)*carPitch,-pi/2,1)
 const d=q.position-car*carPitch,at=line.at
 const a=at(d-3.53-.826).lerp(at(d-3.53+.826),.5)
 const b=at(d+3.53-.826).lerp(at(d+3.53+.826),.5)
 return basis((a.x+b.x)*.5,(a.z+b.z)*.5,atan2(b.z-a.z,b.x-a.x),-1)
}
function relative(f,x,z){
 const u=x-f.x,v=z-f.z
 return {u:u*f.c+v*f.s,v:(v*f.c-u*f.s)*f.side}
}
function carry(f,u,v,p){
 p.x=f.x+f.c*u-f.s*v*f.side
 p.z=f.z+f.s*u+f.c*v*f.side
 return p
}
export function highLines(w){
 const solar=w.skyRail
 const express={id:'N2',title:'星弦快线',names:['北汀','光穹枢纽'],home:level,delay:0,time:0,
  assets:[w.shuttle.train],hop:41,window:7.38,lastOpen:5.921,
  state(t){const q=journeyAt(t);q.id=0;return q}}
 const S={id:'S',title:'海环线',names:['海环南站','海环北站'],home:32,delay:0,time:0,
  assets:solar.trains,at:solar.at,window:stopTime,lastOpen:7.525,...solarDiagram(solar.half)}
 for(let line of [express,S]){
  line.stations=line.names.map((name,k)=>{
   const side=k?-1:1
   const f=line===S?basis(-72*side,129*side,k?pi:0,-1):basis(centre,termini[k],-pi/2,1)
   return {f,name,k}
  })
 }
 return w.highRails={S,N2:express}
}
export function serviceBy(w,y){
 return !w.highRails?null:y===32?w.highRails.S:y===level?w.highRails.N2:null
}
export function nearestStop(w,p,strict=false){
 const line=serviceBy(w,p.y)
 if(!line)return null
 for(let {k,name,f} of line.stations){
  const {u,v}=relative(f,p.x,p.z)
  if(abs(u)>(line.id==='N2'?30.13:26.31)||v<(strict?1.139:-1.533)||v>(line.id==='N2'?19.44:13.867))continue
  const car=clamp(round(1.5-u/carPitch),0,3)
  return {line,k,name,f,u:u-(1.5-car)*carPitch,v,car}
 }
 return null
}
export function arrivalAt(line,k,t=line.time){
 let best=null,eta=Infinity
 for(let id=0;id<line.assets.length;id++){
  const q=line.state(t,id)
  const here=q.end===k&&q.time<line.window
  const next=here?0:line.hop*(q.end===k?2:1)-q.time
  if(next<eta){eta=next;best=q}
 }
 return {eta,q:best}
}
const openAt=(u,s)=>s.opening>.481&&abs(abs(u)-doorCentre)<min(.51,.762*s.opening-.216)
const sill=2.658,inner=1.202
export function highFooting(b,x,z,y){
 const r=b.highCar
 if(!r&&!serviceBy(b.world,y))return
 if(r){
  const {u,v}=relative(r.frame,x,z)
  if(v>inner&&!openAt(u,r.state))return null
  if(v< -1.199||v>3.196)return null
  const end=r.car===0&&u>0||r.car===3&&u<0
  if(abs(u)>(end?4.493:5.365))return null
  if(abs(v)>.647&&abs(u)<2.912)return null
  if(abs(v)>.467&&min(abs(u),abs(abs(u)-2.74))<.26)return null
  return r.line.home
 }
 const near=nearestStop(b.world,{x,y,z})
 if(!near||near.v>sill)return
 const {line,k,u,v}=near
 const {q,eta}=arrivalAt(line,k)
 if(v<.741||eta>.001||!openAt(u,q))return null
 return y
}
export function throughGate(b){
 if(!b.highCar){
  const near=nearestStop(b.world,b.p)
  if(!near||near.v>2.025)return
  const {line,k,u,car}=near
  const {q,eta}=arrivalAt(line,k)
  if(eta>.001||!openAt(u,q))return
  b.highCar={line,id:q.id,from:k,car,frame:coachFrame(line,q,car),state:q}
  b.railNotice='已登上'+line.title+'　·　可在车内走动'
 }else{
  const r=b.highCar
  const {v}=relative(r.frame,b.p.x,b.p.z)
  if(v<sill)return
  b.railNotice='已到达 '+r.line.names[r.state.end]+(r.line.id==='S'?'':'站')
  b.highCar=null;b.berthSeat=null;b.railPitch=b.railRoll=0
  b.lastSafe=b.p.clone()
 }
}
// A traveller caught in the shared threshold holds only that line's clock.
export function highTick(b,dt,time){
 const r=b.highCar,p=b.p
 const line=r?.line||serviceBy(b.world,p.y)
 if(!line||b.mode!=='walk')return
 const at=time-line.delay
 const before=abs(at-line.time)<.223?line.time:at
 let v,s
 if(r){
  const pos=relative(r.frame,p.x,p.z)
  if(!b.berthSeat&&abs(abs(pos.u)-doorCentre)<.63)v=pos.v
  s=r.state
 }
 else{
  const loc=nearestStop(b.world,p)
  if(loc&&loc.v<sill){v=loc.v;s=arrivalAt(line,loc.k,before).q}
 }
 if(v>inner-.066&&v<sill&&s&&s.opening>.462&&s.time>line.lastOpen-.39){
  line.delay+=clamp(at-before,0,.196)
 }
 line.time=time-line.delay
 if(!r)return
 const q=line.state(line.time,r.id),f=coachFrame(line,q,r.car)
 const old=r.frame,{u,v:across}=relative(old,p.x,p.z)
 const bend=turn(f.a-old.a)
 b.yaw-=bend
 if(b.berthSeat){
  const sit=b.berthSeat
  sit.t=clamp(sit.t+(sit.leave?-1.538:1.408)*dt)
  const w=smooth(sit.t)
  const to=sit.side*f.side>0?-f.a:pi-f.a
  if(!sit.leave&&sit.t<1)b.yaw+=turn(to-b.yaw)*clamp(dt*6.65)
  carry(f,mix(sit.u,sit.target,w),mix(sit.v,sit.side*1.147,w),p)
  b.bob=-.466*w
  if(!sit.t&&sit.leave)b.berthSeat=null
 }else carry(f,u,q.opening<.464?min(across,inner):across,p)
 const lean=clamp((q.velocity-r.state.velocity)*.0027/max(dt,.008),-.009,.009)
 const sideway=clamp(bend/max(.01,dt)*q.velocity*.0089,-.023,.023)
 const h=b.yaw+f.a
 b.railRoll=mix(b.railRoll||0,lean*cos(h)+sideway*sin(h),clamp(dt*4.016))
 b.railPitch=mix(b.railPitch||0,lean*sin(h)-sideway*cos(h),clamp(dt*4.016))
 if(q.end!==r.state.end)b.railNotice='到达 '+line.names[q.end]+'　·　可从车门走出'
 r.frame=f;r.state=q
}
export function highStatus(b){
 const r=b.highCar
 if(r){
  const {line,state:q}=r
  const hold=q.time<line.window
  const station=line.names[hold?q.end:1-q.end]
  return {caption:hold?(q.opening>.487?'可下车 · ':'停靠 · ')+station:'下一站 · '+station,
   progress:clamp((q.time-line.window)/(line.hop-line.window))}
 }
 if(b.mode!=='walk'||b.elevatorRun)return
 const loc=nearestStop(b.world,b.p,true)
 if(!loc)return
 const {line,k}=loc,{q,eta}=arrivalAt(line,k)
 let tip=q.opening>.52?(q.time>line.lastOpen-.67?'请留意关门':'请直接进车厢'):eta>.05?Math.ceil(eta)+' 秒后到站':'车门启闭'
 return {caption:'往'+line.names[1-k]+' · '+tip}
}
export function highChoices(b){
 if(b.berthSeat)return [{title:'起身',type:'highSeat'}]
 const r=b.highCar
 if(!r)return []
 const {u,v}=relative(r.frame,b.p.x,b.p.z)
 let best=null,d=2.31
 if(abs(u)>3.495||abs(v)>.825)return []
 for(let side of [-1,1])for(let j=-4;j<=4;j++){
  if(!j||abs(j)===4)continue
  const target=.575*j
  if(r.line.id==='N2'){
   const k=r.car
   if([-1.725,.575,1.725].some((h,i)=>abs(h+target)<.549&&((i+k)%2?1:-1)===side))continue
  }else if(skySeats(r.id,r.car).some(q=>q.side===side&&abs(q.u-target)<.551))continue
  if((v*side<0&&abs(v)>.472)||u*target<-.146)continue
  const range=hypot(u-target,v-1.145*side)
  if(range<d){best={u,v,side,target,t:0};d=range}
 }
 return best?[{type:'highSeat',title:'靠窗坐下',spot:best}]:[]
}
export function sitHigh(b,a){
 if(!b.highCar)return
 if(b.berthSeat)b.berthSeat.leave=true
 else if(a.spot)b.berthSeat={...a.spot}
}
function skySeats(id,k){
 let set=[]
 for(let i=0;i<2+(k+id*2)%3;i++){
  const side=(k+i+id)%2?1:-1
  set.push({u:[-1.725,1.15,.575,-1.15][i],side})
 }
 return set
}
// People use the same local transform as the visitor, including the offset
// between the chord of a carriage and the arc traced by the track.
export function skyRiders(w,idle){
 const line=w.highRails?.S
 if(!line)return
 for(let id=0;id<line.assets.length;id++)for(let k=0;k<4;k++){
  for(let {u,side} of skySeats(id,k)){
   const link={service:line,seat:true,local(o,t,p){
    const q=p.rail=line.state(t,id)
    const f=coachFrame(line,q,k)
    carry(f,u,1.157*side,p)
    p.y=32;p.rot=(side>0?0:pi)-f.a
    p.swing=0;p.wave=o.phase+t*1.793;p.onboard=true
   }}
   idle(0,0,32,0,'sit',{link,radius:348,h:.006,scale:.951+.048*cos(id+k+u)},false)
  }
 }
}
