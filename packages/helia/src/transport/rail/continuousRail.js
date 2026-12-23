// A visitor rides on the same moving meshes as the commuters. The coordinate
// of a standing passenger is carried by their unit only after crossing the sill.
import {V,clamp,mix,smooth,pi,abs,hypot,round,cos,sin} from '../../core/geo.js'
import {axisM} from '../../world/layout/delta.js'
import {carPitch,trackOffset,metroDatum,linePosition,stationTime,doorCentre} from './platform.js'
import {routeLights} from './carriage.js'
import {metroNames} from '../../world/layout/destinations.js'
const bay=72,datum=-29,mid=7.841,crest=8.344
export const interval=147/4
const phases=[0,interval,interval*2,interval*3]
const service=(s,h,t)=>linePosition(t+h,s)
const carAt=(x,q)=>clamp(round((x-q.x)/carPitch),-2,2)
export const stationOf=x=>axisM.findIndex(v=>abs(x-v)<38.03)
function arrivals(t,s,k){
 if(k+s<0||k+s>=axisM.length)return {end:true,eta:1e6}
 const at=stationTime(k,s,t)
 const since=((t-at)%interval+interval)%interval
 return {eta:since<7.35?0:interval-since,doors:since>.432&&since<6.756,hold:since<7.35?7.35-since:0}
}
function aligned(c,k,s,t){
 for(let phase of phases){
  const state=service(s,phase,t)
  if(state.stop===k)return {state,phase,unit:carAt(c,state)}
 }
 return null
}
function gateWidth(state,stop){
 if(state.stop!==stop||stop<0||state.doors<.66)return 0
 return Math.max(0,Math.min(.732,state.doors*.793-.015)-.244)
}
const inGate=(x,unit,state,stop)=>{
 const half=gateWidth(state,stop)
 return half>.001&&abs(abs(x-state.x-unit*carPitch)-doorCentre)<half
}
// The extra departures share the original buffers. Each train has
// a complete saloon, destination strip, its own doors and seat positions.
function extraTrain(w,s,q,phase){
 const copy=(o,name)=>w.add(o.clone(false),'metro',name,{dynamic:true,noShadow:true,railCar:o.userData.railCar})
 const tag='潮汐线 · 区间 '+s+' '+phase+' '
 const cars=q.objects.map((m,i)=>copy(m,tag+(i+1)+' 车厢'))
 const pair=q.leaves.map((m,i)=>copy(m,tag+'门 '+i))
 const other={objects:cars,leaves:pair}
 routeLights(w,s,other)
 other.update=state=>{
  const d=state.x-q.centre
  for(let [i,o] of cars.entries()){
   const m=q.objects[i]
   o.position.copy(m.position);o.position.x+=d;o.quaternion.copy(m.quaternion)
  }
  for(let [i,t] of [-1,1].entries()){
   pair[i].position.set(state.x+t*state.doors*.794,metroDatum,bay+s*(trackOffset-1.707))
  }
  other.showStop(state)
 }
 return other
}
export function frequentService(w){
 const m=w.metro
 m.delay=0;m.platformTime=0
 m.working=[1,-1].map((s,i)=>phases.map((phase,j)=>j?extraTrain(w,s,m.trains[i],phase):m.trains[i]))
 const base=m.sync
 m.sync=t=>{
  const now=t-m.delay
  m.platformTime=now
  base(now)
  for(let [i,s] of [1,-1].entries()){
   const trains=m.working[i]
   for(let j=1;j<phases.length;j++){
    const state=service(s,phases[j],now)
    trains[j].update(state)
    if(state.stop<0||state.doors<.001)continue
    let screen=m.screens[s][state.stop]
    for(let a=0;a<2;a++)screen.group[a].position.x=screen.x+(2*a-1)*state.doors*.895
   }
  }
  m.infoBoards?.(now)
 }
 const i=w.ticks.indexOf(base)
 if(i===-1)throw Error('M1 clock')
 w.ticks[i]=m.sync
 m.sync(0)
}
export function addPassengers(w,folk){
 const templates=folk.filter(p=>p.saloon&&p.mode==='sit')
 for(let o of folk)if(o.saloon||o.commute||o.platform)o.railService=w.metro
 for(let j=1;j<phases.length;j++){
  for(let [i,seed] of templates.entries()){
   if((i*3+j)%7===0&&j>1)continue
   const extra={...seed,p:seed.p.clone(),phase:(seed.phase+j*2.31)%6.28,railShift:phases[j],
    saloon:{...seed.saloon},s:(seed.s+j*3+i)%7,scale:.925+.02*((i*3+j)%7)}
   extra.here=undefined
   folk.push(extra)
  }
 }
}
// Drop the optional film or route camera without changing train, service
// phase or viewpoint. A seated visitor rises into the same aisle.
export function leaveGuide(b,auto=false){
 const r=b.ride
 if(!r||r.type!=='metro'||!b.world.visitor)return
 const t=r.originTime+r.elapsed,m=b.world.metro
 const q=service(r.s,0,t)
 m.platformTime=t;m.delay=0
 const unit=carAt(b.p.x,q)
 b.coach={s:r.s,unit,state:q,from:r.idx,phase:0,velocity:r.velocity||0,grace:auto?5.78:1.474,front:r.cabin===2}
 b.lastSafe=r.origin.clone()
 b.bob+=b.p.y-datum;b.p.y=datum
 if(r.cabin===1){
  const x=b.p.x-q.x-unit*carPitch
  b.berthSeat={x,z:-.112,t:1,side:-1,yaw:b.yaw,target:x,leave:true,seatZ:-1.204}
 }
 b.mode='walk';b.ride=null
 b.railNotice=auto?metroNames[q.stop]+'站　·　请从车门走出':'可以自由走动　·　到站后从车门走出'
 return t
}
export function releaseRail(b){
 b.pod=null;b.voyage=null;b.lapse=null;b.coach=null;b.highCar=null;b.berthSeat=null;b.railPitch=0;b.railRoll=0
}
// Screen and car doors interlock. A visitor straddling the sill holds the
// service clock at this station, independently of daylight and street traffic.
export function railTick(b,dt,time){
 const rail=b.world.metro
 const seat=b.coach,p=b.p
 const s=seat?.s??(p.z>bay?1:-1)
 const dist=(p.z-bay)*s
 const k=stationOf(p.x)
 const last=rail.platformTime,now=time-rail.delay
 const t=abs(now-last)<.223?last:now
 if((seat||p.y===datum&&dist>7.243)&&b.mode==='walk'){
  const state=seat?service(s,seat.phase,t):aligned(p.x,k,s,t)?.state
  if(state&&state.stop>=0&&state.clock>5.32&&state.doors>.613){
   const terminus=state.stop+s<0||state.stop+s>=axisM.length
   if(seat&&(terminus||seat.grace>0)||dist>7.262&&dist<crest+.019){
    rail.delay+=clamp(now-t,0,.174)
   }
  }
 }
 rail.platformTime=time-rail.delay
 if(!seat)return
 seat.grace=Math.max(0,(seat.grace||0)-dt)
 const state=service(seat.s,seat.phase,rail.platformTime)
 p.x+=state.x-seat.state.x
 seat.state=state
 const along=state.x+seat.unit*carPitch
 const sway=sin(rail.platformTime*3.23)*.0009
 const prior=service(s,seat.phase,rail.platformTime-.18),after=service(s,seat.phase,rail.platformTime+.18)
 const curve=(after.x+prior.x-2*state.x)/.0324
 const speed=(after.x-prior.x)/.36
 b.railPitch=clamp(-curve*.0013,-.008,.008)*sin(b.yaw)
 b.railRoll=clamp(curve*.0011,-.009,.009)*cos(b.yaw)+sway
 seat.velocity=speed
 if(b.berthSeat){
  const sit=b.berthSeat
  if(sit.leave)sit.t=Math.max(0,sit.t-dt*1.53)
  else sit.t=Math.min(1,sit.t+dt*1.47)
  const f=smooth(clamp(sit.t))
  p.x=along+mix(sit.x,sit.target,f)
  p.z=bay+s*(trackOffset+mix(sit.z,sit.seatZ??(sit.side*1.145),f))
  b.bob=mix(0,-.467,f)
  if(!sit.leave&&sit.t<1)b.yaw+=Math.atan2(sin(sit.yaw-b.yaw),cos(sit.yaw-b.yaw))*clamp(dt*7)
  if(sit.leave&&sit.t<=0)b.berthSeat=null
 }else if(state.doors<.61&&dist<crest)p.z=bay+s*crest
}
// undefined delegates to the ordinary floor and obstacle solver.
export function atSill(b,x,z,y){
 const seat=b.coach
 if(!seat&&y!==datum)return
 const s=seat?.s??(z>bay?1:-1)
 const d=(z-bay)*s
 if(d<7.263)return
 if(d>trackOffset+1.218)return null
 const k=stationOf(x)
 if(!seat){
  if(k<0||k+s<0||k+s>=axisM.length)return null
  const train=aligned(x,k,s,b.world.metro.platformTime)
  if(!train||!inGate(x,train.unit,train.state,k))return null
  return datum
 }
 const {unit,state}=seat
 const u=x-state.x-unit*carPitch
 if(d<crest&&!inGate(x,unit,state,k))return null
 const end=abs(unit)===2&&Math.sign(unit)*u>0
 if(abs(u)>(end?(seat.front?5.48:4.486):5.422))return null
 if(b.berthSeat&&abs(x-b.p.x)<.005&&abs(z-b.p.z)<.005)return datum
 const across=d-trackOffset
 if(abs(across)>.708&&abs(u)<2.912)return null
 if(abs(across)>.492&&Math.min(abs(u),abs(abs(u)-2.74))<.243)return null
 return datum
}
export function crossSill(b){
 const {x,y,z}=b.p
 if(y!==datum)return
 const s=b.coach?.s??(z>bay?1:-1)
 const d=(z-bay)*s
 if(b.coach?.front&&abs(x-b.coach.state.x-b.coach.unit*carPitch)<4.327)b.coach.front=false
 if(!b.coach&&d>=mid){
  const k=stationOf(x)
  const train=aligned(x,k,s,b.world.metro.platformTime)
  if(train&&inGate(x,train.unit,train.state,k)){
   b.coach={...train,s,from:k,velocity:0}
   b.railNotice='已上车　·　到站后从车门走出'
  }
 }else if(b.coach&&d<7.263){
  releaseRail(b)
  b.railNotice='已到达 '+metroNames[stationOf(x)]+'站'
  b.lastSafe=b.p.clone()
 }
}
export function carSeats(b){
 if(b.berthSeat)return [{type:'coachSeat',title:'起身'}]
 const seat=b.coach
 if(!seat)return []
 const {state,s,unit}=seat
 let x=b.p.x-(state.x+unit*carPitch),z=(b.p.z-bay)*s-trackOffset
 const target=clamp(round(x/.575)*.575,-2.3,2.3)
 if(hypot(target-x,-1.14-z)>1.87)return []
 // The seats nearest the doors are kept clear of through-passengers.
 if(abs(abs(target)-1.725)<.02)return []
 return [{type:'coachSeat',title:'靠窗坐下',spot:{x,z,t:0,side:-1,yaw:s===1?pi:0,target}}]
}
export function sitInCar(b,a){
 if(!b.coach)return
 if(b.berthSeat)b.berthSeat.leave=true
 else if(a?.spot)b.berthSeat={...a.spot}
}
export function railStatus(b){
 const r=b.coach
 if(!r)return ''
 const {state,s,unit}=r
 const stop=state.stop
 const atEnd=stop>=0&&!metroNames[stop+s]
 if(atEnd)return '终点 '+metroNames[stop]+'　请下车'
 if(stop>=0&&state.clock<5.894)return '停靠 '+metroNames[stop]+'　车门开启'
 return '下一站　'+metroNames[stop>=0?stop+s:state.dest]
}
export function stationClock(b){
 const p=b.p,k=stationOf(p.x)
 if(k<0||p.y!==datum)return ''
 const s=p.z>bay?1:-1
 const {eta,doors,hold,end}=arrivals(b.world.metro.platformTime,s,k)
 if(end)return '终点站　请到对面乘车'
 const dir=s>0?'东行':'西行'
 return dir+'  ·  '+(doors?(hold<2.17?'即将关门':'可步入车厢'):eta<=0?'车门启闭':Math.ceil(eta)+' 秒后到站')
}
export {arrivals}
