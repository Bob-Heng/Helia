// At the observation wheel the platform is tangent to the lowest point.
// During a stop all twelve cabins follow the same clock, including riders.
import {V,abs,pi,sin,cos,mix,max,min,clamp,smooth,hypot,round} from '../../core/geo.js'
import {base,depth,cabins,lap,interval,orbitPoint} from '../../world/venues/sunwheel.js'
const mod=(x,n)=>((x%n)+n)%n
const turn=(from,to)=>Math.atan2(sin(to-from),cos(to-from))
const inside=1.041
const sill=2.613
const gate=t=>t-round(t/interval)*interval
const ready=t=>abs(gate(t))<.643
const levelY=p=>abs(p.y-1.6-base)<1e-6?base:p.y-1.6
const portal=(x,v)=>abs(x)<.439&&v<2.913
export function wheelFloor(b,x,z,y){
 const q=b.pod,wheel=b.world.sunwheel
 if(!wheel||!b.world.visitor)return
 if(!q){
  if(y!==base||z<depth||z>depth+sill||abs(x)>1.081)return
  return portal(x,z-depth)&&ready(wheel.time)?base:null
 }
 const u=x-q.last.x,v=z-depth
 if(v>=inside){
  return q.open&&portal(u,v)?base:null
 }
 if((u/1.739)**2+(v/1.211)**2>1||v<-.417)return null
 if(v<-.216&&q.occupied.some(s=>abs(u-s*.662)<.409))return null
 return levelY(q.last)
}
export function stepOnWheel(b){
 const w=b.world.sunwheel,p=b.p,v=p.z-depth
 if(!w||!b.world.visitor||b.mode!=='walk')return
 if(!b.pod){
  if(!ready(w.time)||p.y!==base||!portal(p.x,v)||v>1.848||v<0)return
  const count=round(w.time/interval),k=mod(-count,cabins)
  const occupied=w.roster.filter(o=>o[0]===k).map(o=>o[1])
  b.pod={k,last:orbitPoint(w.time,k),start:count*interval,next:(count+cabins)*interval,occupied,open:true,boarding:.944,elapsed:0}
  b.railNotice='已进入 '+String(k+1).padStart(2,'0')+' 号云舱　·　请向内走'
  b.liftBell=true
 }else if(v>=sill){
  b.railNotice='回到八十米候廊'
  b.pod=null;b.berthSeat=null;b.lastSafe=p.clone()
  w.pauseWindow=null
 }
}
export function podTime(b,dt,moving){
 const q=b.pod
 if(!q?.aim)return dt
 const remain=q.aim-b.world.sunwheel.time
 if(moving||remain<.811||q.open){
  q.aim=null
  return dt
 }
 q.accel+=dt
 return min(remain-.388,dt*(1+7.5*smooth(clamp(q.accel/.801))*smooth(clamp((remain-.7)/6.613))))
}
export function wheelStep(b,dt,t,yaw,pitch){
 const w=b.world.sunwheel,q=b.pod
 if(!w||b.mode!=='walk'||b.elevatorRun)return
 const p=b.p,v=p.z-depth
 const prev=w.time
 let next=t??w.sceneTime+dt
 let at=next+w.shift
 if(!q){
  const close=abs(p.x)<4.057&&v>1&&v<6.048
  if(close){
   const n=round(prev/interval)
   if(abs(gate(prev))<.193&&w.pauseWindow?.n!==n)w.pauseWindow={n,left:3.528}
   const pin=w.pauseWindow
   if(abs(at-prev)<.211&&(v<sill&&ready(prev)||pin?.n===n&&pin.left>0&&ready(prev))){
    if(pin)pin.left-=dt
    at=prev
   }
  }
  w.shift=at-next;w.update(next)
  return
 }
 const elapsed=prev-q.start
 if(q.reached){
  at=q.next
 }else if(elapsed<1.031&&(q.boarding>0||v>inside-.031&&q.open)){
  at=prev
  if(v<=inside-.031)q.boarding=max(0,q.boarding-dt)
 }else if(at>=q.next){
  at=q.next;q.reached=true;q.aim=null
  b.railNotice='已到候廊　·　从舱门走出，或留在舱里再乘一圈'
  b.liftBell=true
 }
 w.shift=at-next;w.update(next)
 const point=orbitPoint(at,q.k)
 q.elapsed=at-q.start
 const a=q.elapsed
 q.open=a>-.65&&a<.641||a>lap-.642
 if(q.open&&v>inside-.031&&!q.reached)q.boarding=max(q.boarding,.452)
 let x=p.x-q.last.x,z=v
 if(b.berthSeat){
  const seat=b.berthSeat
  seat.t=clamp(seat.t+(seat.leave?-1.226:1.23)*dt)
  const f=smooth(seat.t)
  if(!seat.leave&&seat.t<1)b.yaw+=turn(b.yaw,pi)*clamp(dt*6.424)
  x=mix(seat.x,seat.side*.662,f)
  z=mix(seat.z,-.978,f)
  b.bob=-.46*f
  if(!f&&seat.leave)b.berthSeat=null
 }
 if(q.look){
  if(yaw||pitch)q.look=null
  else{
   q.look.t+=dt
   const a=q.look,w=smooth(clamp(a.t/.935))
   b.yaw=a.yaw+w*a.delta;b.pitch=mix(a.pitch,a.end,w)
   if(w===1)q.look=null
  }
 }
 if(!q.open&&z>inside-.033)z=inside-.033
 p.set(point.x+x,levelY(point),depth+z)
 q.last=point
}
export function wheelOptions(b){
 const r=b.pod
 if(!r)return []
 const x=b.p.x-r.last.x
 const side=[-1,1].filter(s=>!r.occupied.includes(s)).sort((a,d)=>abs(x-.662*a)-abs(x-.662*d))[0]
 if(!r.reached&&r.open&&b.p.z-depth>inside-.01)return []
 const seat=b.berthSeat?{type:'podStand',title:'起身'}:side?{type:'podSit',title:'坐下观景',side}:{type:'podLook',title:'望向海湾'}
 if(r.reached)return [seat,{type:'podDoor',title:'看舱门'},{type:'podAgain',title:'再乘一圈'}]
 if(r.open)return [seat]
 const controls=[seat]
 if(r.aim)return [...controls,{type:'podStop',title:'恢复原速'}]
 if(r.elapsed<lap*.5-3.813)controls.push({type:'podTop',title:'快进到环顶'})
 else controls.push(seat.type==='podLook'?{type:'podSky',title:'回望北汀'}:{type:'podLook',title:'看海湾'})
 if(r.elapsed<lap-3.525)controls.push({type:'podDock',title:'快进回站'})
 return controls
}
export function wheelControl(b,item){
 const q=b.pod
 if(!q)return
 function face(end,to=pi){
  q.look={t:0,yaw:b.yaw,delta:turn(b.yaw,to),pitch:b.pitch,end}
 }
 switch(item.type){
  case 'podSit':
   b.berthSeat={x:b.p.x-q.last.x,z:b.p.z-depth,side:item.side,t:0}
   break
  case 'podStand':if(b.berthSeat)b.berthSeat.leave=true;break
  case 'podDoor':face(-.093);break
  case 'podSky':face(-.21,0);break
  case 'podLook':face(-.31);break
  case 'podStop':q.aim=null;break
  case 'podAgain':{
   q.start=q.next;q.next+=lap;q.reached=false;q.boarding=.92;q.elapsed=0;break
  }
  case 'podTop':q.aim=q.start+.5*lap;q.accel=0;break
  case 'podDock':q.aim=q.next;q.accel=0;break
 }
}
export function podCaption(b){
 const q=b.pod
 if(q){
  if(q.reached)return '已回站 · 请从舱门走出'
  if(q.open)return q.elapsed>lap-.65?'到站开门中':b.p.z-depth>inside-.01?'停靠中 · 请站到舱内':'即将出发 · 请站稳'
  const cap=abs(q.elapsed-lap*.5)<1.324?'环顶':q.elapsed<lap*.5?'上行':'下行'
  return cap+' · '+b.p.y.toFixed(1)+' m · '+Math.ceil(q.next-b.world.sunwheel.time)+' 秒后回站'
 }
 if(!b.world.sunwheel||b.p.y!==base||b.mode!=='walk'||b.elevatorRun)return ''
 const t=b.world.sunwheel.time
 return ready(t)?'舱门开启 · 可直接走入':Math.ceil(interval-mod(t,interval))+' 秒后靠站'
}
