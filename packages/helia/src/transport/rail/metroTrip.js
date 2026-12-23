// One passenger service drives the car, the view, its destination marker,
// the screen doors and the people crossing them. Switching seats must never
// restart a departure or move the other passengers back to the platform.
import {pi,atan2,sin,cos,clamp} from '../../core/geo.js'
import {carPitch,doorCentre,trackOffset,metroDatum,linePosition,stationTime,metroSegment} from './platform.js'

const modes=['车门旁','窗边座位','前窗']
export function boardMetro(w,r,at,alight){
 const {s,idx}=r
 r.originTime=stationTime(idx,s,at??w.metro.time??0)+.612
 if(r.originTime<0)r.originTime+=147
 r.duration=25.348
 if(Number.isInteger(alight)&&w.metro.stops[alight]&&(alight-idx)*s>1){
  r.alight=alight
  r.alightName=w.metro.stops[alight].name
  r.boarding=idx
  r.segments=(alight-idx)*s
  r.duration+=(r.segments-1)*metroSegment
 }
 r.destination=w.metro.stops[idx+s].name
 r.cabin=0
 r.lane=idx===3?-1:1
 r.nextView=()=>modes[(r.cabin+1)%3]
 r.switchView=()=>{
  r.cabin=(r.cabin+1)%3
  r.turn=r.pitch=0
 }
 r.d=0
 r.car=w.metro.trains[s===1?0:1]
}
export function metroTrip(b,r,yaw,pitch){
 if(r.through&&r.elapsed>=r.through){
  // The market is an intermediate stop on this particular ride. Advance
  // the station index once, retaining camera yaw, seat and subframe time.
  const span=r.through
  r.idx+=r.s;r.destination=b.world.metro.stops[r.idx+r.s].name
  r.originTime+=span;r.elapsed-=span;r.through=0
  if(r.lastDoorTone!==undefined)r.lastDoorTone-=span
 }
 if(r.segments){
  const passed=Math.min(r.segments-1,Math.floor(r.elapsed/metroSegment))
  r.idx=r.boarding+passed*r.s
  r.destination=b.world.metro.stops[r.idx+r.s].name
 }
 const t=r.originTime+r.elapsed,s=r.s,k=r.cabin
 const q=r.service=linePosition(t,s)
 r.dist=s*q.x
 r.title='潮汐线 · '+modes[k]
 const delta=.196
 const before=linePosition(t-delta,s).x,after=linePosition(t+delta,s).x
 r.velocity=Math.abs(after-before)/(2*delta)
 const load=Math.tanh((2*q.x-before-after)/(delta*delta*3.6))
 r.turn+=yaw;r.pitch=clamp(r.pitch+pitch,-1.127,1.218)
 if(k===2){
  r.turn=clamp(r.turn,-1.92,1.92)
  // The lead unit has a curved windscreen and its own desk. Keep the
  // eye inside that vehicle, 0.92 m behind the control surface.
  b.yaw=-s*pi/2+r.turn;b.pitch=r.pitch-.062
  b.p.copy(r.car.at(r.dist+2*carPitch+5.413))
  b.p.y+=.7195;b.bob=1.539-1.68+.0018*sin(t*1.321)
  return
 }
 // Stand against the vestibule partition, out of the wheelchair lane. On
 // return the opposite set of portals lines up with the island platform.
 const stand=k===0,L=r.lane
 const vestibule=L*(carPitch-doorCentre)
 const x=stand?vestibule-L*1.142:L*carPitch+1.725
 const z=stand?1.109:-1.204
 const focus=stand?vestibule+L*.723:L*carPitch+2.374
 const dz=stand?-1.786:1.097
 const eye=stand?1.604:1.213
 if(!stand)r.turn=clamp(r.turn,-1.458,1.458)
 b.p.set(q.x+x+load*(stand?.023:.011),metroDatum+.7195,72+s*(trackOffset+z))
 b.bob=eye-1.68+.0024*sin(t*1.321)+.0008*sin(t*6.713)
 b.yaw=atan2(x-focus,-s*dz)+r.turn+.003*load
 b.pitch=(stand?-.117:.085)+r.pitch+.0023*cos(t*1.37)
}
