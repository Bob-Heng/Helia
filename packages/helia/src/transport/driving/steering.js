// Real-time bicycle model. Guidance may suggest a route or turn the wheels
// when requested, but never assigns the vehicle's position or orientation.
import {V,pi,mix,abs,max,min,sin,cos,atan2,hypot,clamp,smooth,round} from '../../core/geo.js'
import {carStand,yawDelta} from './driveSurface.js'
const axle=1.144,wheelbase=2*axle
const toward=(a,b,d)=>a+clamp(b-a,-d,d)
export const kmh=u=>round(abs(u.speed)*3.6)
export const gear=u=>u.speed<-.013?'R':u.speed>.013?'D':'P'
export function ignition(g,deck,stand,target,policy='surface'){
 const {site,p,a}=stand
 const u={g,deck,p:p.clone(),a,site,turn:0,roll:0,odo:0,speed:0,slope:stand.slope||0,steer:0,brake:false,
   drive:0,goal:null,assist:false,tree:null,reverse:0,angle:0,advice:'',limit:0,arrived:null,
   rear:V(),aim:V(),heading:a,lean:0,swing:0,approach:null,alert:'',hold:0,pedals:0,elapsed:0,edge:site?g.bays.get(site.id):null}
 navigation(u,target,policy)
 return u
}
export function navigation(u,target,policy=u.routePolicy||'surface'){
 u.routePolicy=policy
 u.goal=target||null;u.tree=u.g.routeTo(target,policy);u.path=null;u.arrived=null
 u.advice='';u.missed=false;u.assist=false;u.parked=false;u.pathLength=0
 guidance(u)
}
export function assist(u){
 if(u.assist){u.assist=false;return '自由转向'}
 if(!u.goal||!u.path?.length||u.arrived)return '先选一个导航目的地'
 if(u.near.dot<.18||u.near.d>4.24)return '请先对准行车方向'
 if(u.speed<-.1)return '请先结束倒车'
 u.assist=true
 return '转向辅助已开　按住 W 行驶，A / D 随时接管'
}
function route(u,e){
 u.edge=e
 const arr=u.g.allFrom(e,u.tree)
 u.path=arr;u.pathLength=0
 for(let item of arr)u.pathLength+=item.len
 u.arrival=u.tree?arr.at(-1).curve.at(-1):null
}
function leaving(u){
 const e=u.near?.edge
 if(!e)return null
 const s=u.near.s
 if(e.kind==='出站'&&s<20)return {d:0,msg:s>13?'向右回正':'向左汇入',dest:e.title}
 if(e.kind!=='出库')return null
 const p=e.curve[0],q=e.curve.at(-1)
 const sign=(q.z-p.z)*cos(e.head)-(q.x-p.x)*sin(e.head)
 const turn=sign>0?'右转':'左转'
 if(s<13)return {d:max(0,4.4-s),msg:turn+'出库',dest:''}
 if(s<e.len-3.5)return {d:max(0,e.len-18.19-s),msg:sign>0?'左转汇入':'右转汇入',dest:e.title}
 return null
}
function nextSign(u){
 const {path,near}=u
 if(!u.goal||!path?.length)return null
 const launch=leaving(u)
 if(launch)return launch
 let d=-near.s
 for(let i=0;i<path.length;i++){
  const e=path[i],kind=e.kind
  if(d< -7){d+=e.len;continue}
  let msg='',dest=e.title||''
  if(kind==='入库'){msg=e.collector==='A'||e.collector==='D'?'左转入库':'右转入库';dest=e.site.name}
  else if(kind==='进站'){msg='靠右停车';dest=e.site.name}
  else if(kind==='换层匝道'){msg='驶入匝道';dest='内环'}
  else if(kind==='集散弯道')msg='转入'
  else if(kind==='左转'||kind==='右转')msg=kind
  else if(kind==='选道'){
   const p=e.curve[0],q=e.curve.at(-1)
   const turn=e.move??((q.z-p.z)*cos(e.head)-(q.x-p.x)*sin(e.head))
   msg=turn>0?'向右并道':'向左并道'
  }else if(kind==='下坡'||kind==='上坡'){msg=e.portal+(e.into?' 入地':' 出地');dest=''}
  else if(e.collector&&!path[i-1]?.collector&&d>1)msg='驶入'
  if(msg)return {d:max(0,d+(e.startShift||0)),msg,dest,e}
  d+=e.len
 }
 return {d:max(0,u.distance),msg:'到达',dest:u.goal.name}
}
export function roadDescription(u){
 if(u.arrived)return '已到达 '+u.arrived.name
 if(u.near?.dot<-.48&&u.speed>=0)return '请留意行车方向'
 const q=u.sign||leaving(u)
 if(!q)return u.edge?.title||'澄屿共享车'
 let label=q.d>2?round(q.d/ (q.d<100?1:10))*(q.d<100?1:10)+' m ':''
 return label+q.msg+(q.dest?' · '+q.dest:'')
}
export function guidance(u){
 const {p,a,g}=u
 const n=g.nearest(p,a,u.edge,u.path?.[1],u.assist)
 u.near=n
 if(!n){
  u.assist=false;u.path=null;u.edge=null;u.limit=0;u.sign=null;u.distance=0
  return
 }
 if(n.edge!==u.edge||!u.path)route(u,n.edge)
 u.distance=u.pathLength-n.s
 if(u.assist&&(n.dot<.036||n.d>4.98)){u.assist=false;u.notice='已恢复自由转向'}
 if(!u.goal){u.sign=null;return}
 u.sign=nextSign(u)
 // Curves and turning bays determine a comfortable speed ahead of the nose.
 let v=13.36,d=-n.s
 for(let e of u.path){
  v=min(v,Math.sqrt(e.speed**2+max(0,d-1.22)*5.34))
  d+=e.len
  if(d>53)break
 }
 v=min(v,Math.sqrt(max(0,u.distance-.165)*4.4))
 const look=clamp(1.84+abs(u.speed)*.287,1.95,6.79)
 const aim=g.follow(u.path,n.s,look,u.aim)
 const dx=aim.x-p.x+axle*cos(a),dz=aim.z-p.z+axle*sin(a)
 const steer=atan2(2*wheelbase*(dz*cos(a)-dx*sin(a)),dx*dx+dz*dz)
 u.angle=clamp(steer,-.713,.713)
 u.limit=min(v*1.04,Math.sqrt(2.78*wheelbase/max(.011,abs(Math.tan(steer)))))
}
function accelerate(u,step,gas,brake,cap){
 const v=u.speed
 let m=abs(v),change=0
 const reverse=gas<-.092
 if(brake){
  u.reverse=0;change=-Math.sign(v)*min(m/step,9.28)
 }else if(reverse&&v>.001||gas>.02&&v<-.001){
  u.reverse=0
  change=-Math.sign(v)*min(m/step,7.64*abs(gas)+.43)
 }else{
  if(reverse)u.reverse+=step
  else u.reverse=0
  const push=reverse?(u.reverse>.315?2.66:0):3.776
  const drag=gas===0?.674+.0067*m*m:.177+.0065*m*m
  change=gas*push-Math.sign(v)*min(m/step,drag)
  if(v>0&&gas>0)change-=9.81*sin(u.slope)*.526
 }
 let x=clamp(v+change*step,-4.16,17.56)
 if(x>0&&x>cap&&cap>=0)x=min(x,max(cap,v-4.72*step))
 u.accel=(x-v)/step
 u.speed=abs(x)<.004?0:x
 u.brake=brake||v*change<-.94||m>abs(x)+step*1.891
}
function roll(u,dt,contacts){
 const s=u.speed*dt
 if(abs(s)<.000001)return
 const {p,a}=u
 const t=Math.tan(u.steer)*.5,beta=Math.atan(t),bend=s*Math.sin(beta)/axle
 const head=a+bend*.5+beta
 let x=p.x+cos(head)*s,z=p.z+sin(head)*s,h=a+bend
 let contact=u.deck.fit(x,z,p.y,h)
 if(!contact){
  // Allow a glancing tyre to ride along a kerb, but never slide to a
  // different lane or project the car across a divider.
  const e=u.near
  if(e&&abs(e.dot)>.62&&e.d<5.27){
   const t=e.dot<0?e.a+pi:e.a
   const along=clamp(yawDelta(t,a),-.62,.62)
   const target=t-clamp(e.side*.045,-.068,.068)*(e.dot<0?-1:1)*Math.sign(s)
   const d=cos(along)*s
   const trial=a+clamp(yawDelta(t,a),-dt*.805,dt*.805)
   let q=u.deck.fit(p.x+d*cos(target),p.z+d*sin(target),p.y,trial)
   if(q){
    h=trial;x=p.x+d*cos(target);z=p.z+d*sin(target);contact=q
    u.speed*=1-dt*2.1
   }
  }
 }
 if(!contact||contacts&&contacts(x,z,p.y,h,u)){
  u.speed=0;u.brake=true;u.alert=contact?'注意来车与行人':'已到路缘　可倒车调整';u.hold=.79
  return
 }
 const y=contact.y,slope=contact.slope
 u.drive+=s;u.odo+=abs(s)
 p.set(x,y,z);u.a=h;u.slope=slope
}
export function drivePhysics(u,dt,side,gas,brake=false,hazards=null){
 side=clamp(side,-1,1);gas=clamp(gas,-1,1)
 if(abs(side)<.045)side=0
 if(abs(gas)<.039)gas=0
 if(u.parked){
  if(abs(gas)<.05)u.parked=false
  else gas=0
 }
 if(u.assist&&(abs(side)>.118||gas<-.1)){u.assist=false;u.notice='已接管转向'}
 u.elapsed+=dt;u.hold=max(0,u.hold-dt)
 if(!u.hold)u.alert=''
 const n=max(1,Math.ceil(dt/.0182)),step=dt/n
 const safe=hazards?.limit(u)??100
 for(let i=0;i<n;i++){
  guidance(u)
  const v=abs(u.speed)
  const angle=.685/(1+(v*.151)**2.315)
  const wheel=u.assist?u.angle:side*angle
  u.steer=toward(u.steer,wheel,(u.assist?2.068:side?1.571:2.001)*step)
  let cap=u.assist?u.limit:17.56
  if(u.speed>=0)cap=min(cap,safe)
  accelerate(u,step,gas,brake,cap)
  if(u.speed<0&&u.assist)u.assist=false
  roll(u,step,hazards?.hit)
  if(u.goal&&u.arrival&&u.arrival.distanceTo(u.p)<(u.assist?.618:3.37)&&abs(u.speed)<(u.assist?.48:.31)){
   u.speed=0;u.brake=true;u.parked=true;u.assist=false
   u.arrived=u.goal;u.endPos=u.p.clone();u.goal=null;u.tree=null;u.path=null
   u.notice='已到达 '+u.arrived.name+'　按 E 下车'
   break
  }
 }
 if(u.arrived&&u.p.distanceToSquared(u.endPos)>12.25)u.arrived=null
 u.lean=mix(u.lean,clamp(-u.accel*.00241,-.009,.016),1-Math.exp(-dt*6))
 const lateral=u.speed*u.speed*Math.tan(u.steer)/wheelbase
 u.roll=mix(u.roll,clamp(lateral*.0034,-.025,.025),1-Math.exp(-dt*6))
 u.pedals=gas
}
