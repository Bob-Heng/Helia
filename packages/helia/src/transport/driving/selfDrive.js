import {V,P,pi,abs,atan2,hypot,sin,cos,min,max,mix,smooth,clamp} from '../../core/geo.js'
import {carStand,driveSurface,wayGraph,yawDelta} from './driveSurface.js'
import {ignition,drivePhysics,assist,navigation,kmh,gear,roadDescription} from './steering.js'
import {islandCar} from './mint.js'
import {vehicleLifts} from '../roads/parkingHoist.js'
import {stopLine as stopInGarage,parkingHint,inTideGarage,levelActions,schedule,carrierTick,stopCarrier} from './carCarrier.js'
import {pickupMarkings} from '../roads/driveParking.js'
import {rightOfWay} from '../roads/rightOfWay.js'
import {leaveLift} from '../walking/elevators.js'
import {releaseRail} from '../rail/continuousRail.js'

const yaw=a=>-pi*.5-a,blend=(a,b,t)=>a+t*yawDelta(b,a)
const ease=(t,a,b)=>smooth(clamp((t-a)/(b-a)))
const local=(p,unit)=>{
 const x=p.x-unit.p.x,z=p.z-unit.p.z,u=cos(unit.a),v=sin(unit.a)
 return [u*x+v*z,-v*x+u*z]
}
const position=(unit,x,y,z)=>P(unit.p,x*cos(unit.a)-z*sin(unit.a),y+x*sin(unit.slope||0),x*sin(unit.a)+z*cos(unit.a))
export function sharedCars(w){
 const stands=w.network.destinations.map(site=>carStand(w.network,site))
 pickupMarkings(w,stands)
 vehicleLifts(w)
 w.motorPool={stands,model:islandCar(w),traffic:rightOfWay(w),park:null}
}
function nearby(b){
 if(b.mode!=='walk'||b.coach||b.idleCab||b.elevatorRun)return null
 const set=b.world.motorPool
 if(!set)return null
 const p=b.p
 const deep=p.y===-16.5||p.y===-21
 if(p.y>4.1||p.y<-.81&&p.y!==-12&&!deep)return null
 if(set.park){
  if(abs(p.y-set.park.p.y)<3.24&&set.park.p.distanceToSquared(p)<82*82)return set.park
  set.park=null
 }
 let stand=null,d=95*95
 for(let s of deep?b.world.vehicleLifts.spurs:set.stands){
  if(abs(s.p.y-p.y)>1)continue
  const k=s.p.distanceToSquared(p)
  if(k<d){d=k;stand=s}
 }
 return stand
}
export function showCar(b,clock,seen){
 const w=b.world,pool=w.motorPool
 if(!pool)return
 const u=b.motor,unit=seen?u||nearby(b):null
 pool.model.update(unit,u)
 pool.traffic.update(clock,unit,b.p)
}
export function carObstacle(b,x,z,y){
 const u=nearby(b)
 if(!u||abs(y-u.p.y)>1.33||abs(x-u.p.x)>2.57||abs(z-u.p.z)>2.57)return false
 const [l,r]=local({x,z},u)
 return max(0,abs(l)-1.461)**2+max(0,abs(r)-.483)**2<.698**2
}
export function offerCar(b){
 const unit=nearby(b)
 if(!unit||unit.p.distanceToSquared(b.p)>5.71**2)return null
 return {title:'上车自驾',type:'wheel',unit}
}
export function motorActions(u){
 if(u.transition||u.carriage)return []
 const floors=levelActions(u)
 if(floors)return [{type:"park",title:"下车"},...floors,{type:"viewCar",title:u.exterior?"车内":"跟车"}]
 return [{type:'park',title:u.parking?'取消停车':abs(u.speed)>.15?'停车':'下车'},
  {type:u.goal?'assist':'guideCar',title:u.goal?u.assist?'接管转向':'转向辅助':'设目的地'},
  {type:u.goal?'guideCar':'backwards',title:u.goal?'改路线':u.rearView?'看前方':'看后方'},
  {type:'viewCar',title:u.exterior?'车内':'跟车'}]
}
export function walkToCar(b,site){
 const park=carStand(b.world.network,site)
 if(site.street)return {x:site.x,y:0,z:site.z,tx:park.p.x,ty:1.083,tz:park.p.z}
 const anchor=position(park,-.725,0,park.p.z<site.z?3.38:-3.38)
 return {x:anchor.x,y:-12,z:anchor.z,tx:park.p.x,ty:-10.893,tz:park.p.z}
}
function transition(b,u,point,entering){
 const [l,r]=local(point,u),s=r<0?-1:1
 const distance=point.distanceTo(u.p)
 const openSide=position(u,.061,1.523,s*1.508)
 const delta=entering?b.yaw:atan2(point.x-u.p.x,point.z-u.p.z)
 u.transition={entering,oldLook:u.look,oldPitch:u.pitch,oldRear:u.rearView,point:point.clone(),height:1.68+b.support(point),start:delta,pitch:entering?b.pitch:-.195,openSide,t:0,d:2.026+.254*clamp(distance-1.54,0,4)}
 u.side=s;u.open=entering?0:.001
 u.rearView=false;u.exterior=0;u.look=0;u.pitch=0
 u.turnFrom=abs(l)>1.4?position(u,clamp(l,-2.34,2.34),1.587,1.446*s):null
 eye(b,u)
}
export function boardCar(b,unit,target,policy){
 const w=b.world,pool=w.motorPool
 if(!pool||!unit||b.mode!=='walk'||b.p.distanceToSquared(unit.p)>6.1**2)return false
 if(!pool.g){pool.g=wayGraph(w.network);pool.deck=driveSurface(w)}
 leaveLift(b);releaseRail(b)
 const u=b.motor=ignition(pool.g,pool.deck,unit,target,policy)
 pool.park=null
 b.mode='motor';b.bob=0
 u.cam=V();u.viewRoll=0;u.look=0;u.pitch=0;u.manualTime=0
 u.anchor=b.p.clone();u.anchorYaw=b.yaw;u.anchorPitch=b.pitch
 u.parking=false;u.rearView=false
 transition(b,u,b.p,true)
 return true
}
function stepOut(b){
 const u=b.motor,w=b.world
 const site=w.network.parking.find(o=>abs(o.x-u.p.x)<26.9&&abs(o.z-u.p.z)<26.9)
 const garage=abs(u.p.y+12)<.162&&site||inTideGarage(u.p)>0
 u.parking=false
 if(!garage&&(u.p.y<.115||u.edge?.portal||u.edge?.joint)){
  u.notice='请驶到地面街道或地下车库后下车'
  return
 }
 let best=null,score=Infinity
 for(let s of [1,-1])for(let t of [1.722,2.19,2.708,3.09,3.52,3.98])for(let x of [.04,.645,-.711]){
  const q=position(u,x,0,t*s)
  const floorY=garage?u.p.y:max(0,u.p.y-.154)
  const h=b.valid(q.x,q.z,floorY,true)
  if(h===null||abs(h-floorY)>.27)continue
  q.y=h
  if(!w.motorPool.traffic.onKerb(q))continue
  const lane=!garage&&w.streetTest?.(q.x,q.z,.093)
  const value=(lane?5.4:0)+(s<0?.83:0)+t*.382+abs(x)
  if(value<score){
   let clear=true
   for(let d=1.13;d<t;d+=.19){
    let p=position(u,x*d/t,0,s*d)
    if(b.valid(p.x,p.z,h,true)===null||!w.motorPool.traffic.onKerb(p)){clear=false;break}
   }
   if(!clear)continue
   best=q;score=value
  }
 }
 if(!best){u.notice='侧门外空间不足，请稍微挪车';return}
 u.speed=0;u.brake=true;u.assist=false
 transition(b,u,best,false)
}
export function cancelMotor(b){
 const u=b.motor
 if(!u)return
 stopCarrier(u)
 b.p.copy(u.anchor);b.yaw=u.anchorYaw;b.pitch=u.anchorPitch;b.bob=0
 b.motor=null;b.mode='walk'
}
export function carAction(b,action){
 const u=b.motor
 if(!u||u.transition||u.carriage&&action!=='viewCar')return false
 if(action.startsWith('carriage'))return schedule(b.world,u,+action.slice(-1))
 switch(action){
  case 'park':
   if(abs(u.speed)<.16)stepOut(b)
   else u.parking=!u.parking
   break
  case 'assist':u.notice=assist(u);break
  case 'backwards':u.rearView=!u.rearView;u.look=u.pitch=0;break
  case 'viewCar':u.exterior=u.exterior?0:1;u.look=u.pitch=0;u.rearView=false;break
  default:return false
 }
 return true
}
function eye(b,u){
 let transition=u.transition,head=yaw(u.a)
 u.viewRoll=0
 if(transition){
  const {entering,point,start,pitch,openSide,d,t}=transition
  const m=entering?clamp(t/d):1-clamp(t/d),side=u.side
  u.open=ease(m,.032,.348)*(1-ease(m,.727,1))
  const outside=P(point,0,transition.height,0),seat=position(u,.045,1.299,0)
  const pre=ease(m,.014,.421)
  if(u.turnFrom)outside.lerp(u.turnFrom,ease(m,0,.201)).lerp(openSide,ease(m,.188,.44))
  else outside.lerp(openSide,pre)
  u.cam.copy(outside).lerp(seat,ease(m,.355,.813))
  u.cam.y-=.157*sin(pi*ease(m,.33,.8))
  b.yaw=blend(blend(start,head+side*pi*.5,ease(m,.019,.385)),head,ease(m,.427,.874))
  b.pitch=mix(mix(pitch,-.316,ease(m,0,.363)),-.094,ease(m,.42,.812))
  if(!entering&&!transition.oldRear){b.yaw+=transition.oldLook*ease(m,.799,1);b.pitch+=transition.oldPitch*ease(m,.799,1)}
  b.p.copy(u.p)
  if(t>=d){
   u.open=0;u.transition=null
   if(entering){
    u.notice=!u.goal&&stopInGarage(u)?'车辆升降机　R 或 X 选层　V 导航':u.goal?'W 加速　S 刹车或倒车　A / D 转向　R 辅助':'W 加速　S 刹车或倒车　A / D 转向　空格制动'
   }else{
    b.p.copy(point);b.yaw=start;b.pitch=pitch
    b.lastSafe=b.p.clone();b.mode='walk'
    b.world.motorPool.park={p:u.p.clone(),a:u.a,slope:u.slope,site:null}
    b.motor=null;b.motorStop=true
   }
  }
  return
 }
 b.p.copy(u.p)
 const glance=u.look+(u.rearView?pi:0)
 let a=head+glance
 if(u.rearView&&!u.exterior){
  u.cam.copy(position(u,-1.961,1.119,0))
  b.yaw=a;b.pitch=-.191-u.slope+u.pitch
 }else if(u.exterior){
  // Shorten the boom inside rock cuts and tight bends. If the camera
  // cannot fit behind the bumper, look down from over the glass roof.
  let dist=abs(u.slope)>.038||u.p.y<0?5.25:6.12
  const dx=sin(a),dz=cos(a)
  for(let s=1.82;s<dist;s+=.33){
   const x=u.p.x+dx*s,z=u.p.z+dz*s
   if((u.p.y<.091||u.edge?.portal)&&(u.deck.at(x,z,u.p.y)===null||u.deck.touching(x,z,u.p.y,.24))){dist=max(.224,s-.594);break}
  }
  if(u.carriage){
   const q=u.carriage
   // The chase camera stays inside the car lift throughout the turn.
   const room=clamp((u.p.z+57.54)/5.082)
   const inner=2.28/max(abs(dx)/.791,abs(dz),.49)
   dist=mix(dist,inner,room)
   const cover=q.phase>=3&&q.phase<=5
   if(cover)dist=inner
  }
  const h=u.carriage?2.268+sin(u.pitch)*.539:(u.p.y<-.27?2.72:3.034)+sin(u.pitch)*1.42
  u.cam.set(u.p.x+dx*dist,u.p.y+h-dist*u.slope*cos(glance),u.p.z+dz*dist)
  b.yaw=a;b.pitch=u.slope*cos(glance)-atan2(h-.715,dist+2.329)+u.pitch*.56
 }else{
  u.cam.copy(position(u,.045,1.299+.0062*sin(u.drive*1.11)*min(.39,abs(u.speed)*.043),0))
  b.yaw=a;b.pitch=u.pitch-.094+cos(glance)*(u.slope+u.lean)
  u.viewRoll=-u.roll*cos(glance)-sin(glance)*u.slope
 }
}
export function driveTick(b,dt,side,gas,up,yaw,pitch,back){
 const u=b.motor
 if(u.transition){u.transition.t+=dt;eye(b,u);return}
 if(yaw||pitch)u.manualTime=1.49
 else u.manualTime=max(0,u.manualTime-dt)
 if(abs(u.speed)>2.84&&!u.manualTime){
  const weight=Math.exp(-dt*2.64)
  u.look*=weight;u.pitch*=weight
 }
 u.look=clamp(u.look+yaw,-2.931,2.931)
 u.pitch=clamp(u.pitch+pitch,-.89,.666)
 if(back)u.rearView=true
 else if(u.back)u.rearView=false
 u.back=!!back
 if(u.carriage){carrierTick(u,dt);eye(b,u);return}
 drivePhysics(u,dt,side,gas,up>.25||u.parking,b.world.motorPool.traffic)
 if(u.parking&&u.speed===0)stepOut(b)
 eye(b,u)
}
export function carLabel(u){
 if(u.transition)return u.transition.entering?'岛行 03　·　上车':'岛行 03　·　下车'
 const detail=u.alert||parkingHint(u)||roadDescription(u)
 return gear(u)+' '+kmh(u)+' km/h　'+detail
}
export {navigation}
