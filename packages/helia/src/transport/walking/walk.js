import {centreName} from '../../world/layout/mallPlan.js'
import {walkingIndex,deckAt} from './pavement.js'
import {wheelFloor,stepOnWheel,wheelStep,wheelOptions} from './haloRide.js'
import {boatFooting,crossGangway,vesselFloor,vesselTick,boatChoices} from '../ferries/waterbus.js'
import {timeControl} from './timeLapse.js'
import {highFooting,highTick,highChoices,throughGate,serviceBy} from '../rail/elevatedLine.js'
import {driveTick,cancelMotor,offerCar,motorActions,carObstacle} from '../driving/selfDrive.js'
import {stationFooting,rideStep,walkOff,atFlight,lobbyLevel} from '../rail/stationMap.js'
import {rideLift,lobby,liftFooting,leaveLift} from './elevators.js'
import {atSill,railTick,crossSill,releaseRail,carSeats,leaveGuide} from '../rail/continuousRail.js'
import {keepCrossings} from '../roads/crosswalks.js'
import {milestones,reserve,platformPose} from '../driving/journey.js'
import {boardMetro,metroTrip} from '../rail/metroTrip.js'
import {enterOrbit,exitOrbit,orbitRide} from '../../world/venues/sunwheel.js'
import {seated,atDesk} from '../../world/venues/journal.js'
import {ports,onPier,embark,onboard,disembark} from '../ferries/bayline.js'
import {jettyHeight} from '../ferries/berths.js'
import {stops,expressRoute} from '../rail/shuttle.js'
import {axisM} from '../../world/layout/delta.js'
import {within} from '../../core/polygon.js'
import {V,P,clamp,mix,pi,tau,sin,cos,atan2,hypot,abs,min,max,floor,round,smooth} from '../../core/geo.js'
import {axis,nodes,wells,levels,pavilions} from '../../world/layout/plan.js'
import {places,districtName} from '../../world/layout/destinations.js'
const eye=1.68,step=.24
export const isVehicle=a=>['halo','ferry','express','metro','sky','road'].includes(a.type)
export const levelName=y=>levels.find(s=>abs(s.y-y)<.1)?.title||(y>0&&y<4?'跨水步桥':y<0&&y>-5?'采光庭阶梯':'连层楼梯')
const inWell=(x,z)=>abs(abs(x)-144)<24.28&&abs(abs(z)-72)<22.2
const stair=(x,z)=>{
 const a=abs(abs(x)-144),b=abs(abs(z)-72)
 return a<=4.92&&b>9.47&&b<22.54
}
function surface(level,x,z,w,index){
 if(x< -417&&level<=0&&level>=-.75){
  const pier=jettyHeight(x,z,level)
  if(pier!==null)return pier
 }
 if(level>=0&&level<14.64&&w.slopes)for(const f of index.slopes(x,z)){
  if(level>=4&&!f.span)continue
  const box=f.box
  if(abs(x-box.x)>box.d||abs(z-box.z)>box.d)continue
  const height=deckAt(f,x,z)
  if(height===null)return null
  if(height!==undefined){
   if(abs(height-level)<.34)return height
   // Never fall back to a ground tile inside a raised span. Its only
   // walkable surface follows the deck from abutment to abutment.
   if(!w.projectDecks&&level===0)return null
  }
 }
 for(let f of index.flights(x,z)){
  if(level<min(f.y,f.y2)-.025||level>max(f.y,f.y2)+.025)continue
  let along=(x-f.x)*f.dx+(z-f.z)*f.dz
  if(along<-.27||along>f.len+.27||abs((x-f.x)*f.dz-(z-f.z)*f.dx)>f.half)continue
  let h=mix(f.y,f.y2,clamp(along/f.len))
  if(abs(level-h)<=.38)return h
 }
 if(level===0&&index.land(x,z).some(s=>within(s,x,z)))return 0
 if(level===0||level===-5||level<0&&level> -5){
  if(stair(x,z))return clamp((abs(abs(z)-72)-10)/12)*5-5
  if(level> -4.99&&level<-.01)return null
 }
 if(level>=-.01&&level<=.001){
  if(inWell(x,z)||x>105&&x<117&&z> -103&&z< -91)return null
  if(hypot(max(abs(x)-260,0),max(abs(z)-260,0))<69.15)return 0
 }
 if(level===-5&&inWell(x,z)&&abs(abs(z)-72)>10&&abs(abs(x)-144)<6.1)return null
 for(let f of index.floors(x,z)){
  if(f.y!==level)continue
  let dx=x-f.x,dz=z-f.z
  if(f.poly?within(f,x,z):f.r?dx*dx+dz*dz<f.r*f.r:abs(dx)<=f.w&&abs(dz)<=f.d)return level
 }
 return null
}
export class Walker{
 constructor(w){
  this.world=w;this.cells=new Map();this.pavement=walkingIndex(w)
  for(let o of w.obstacles){
   let d=o.d||o.r
   for(let x=floor((o.x-o.r-.45)/12);x<=floor((o.x+o.r+.45)/12);x++)
    for(let z=floor((o.z-d-.45)/12);z<=floor((o.z+d+.45)/12);z++){
     let k=x+z*128
     if(!this.cells.has(k))this.cells.set(k,[])
     this.cells.get(k).push(o)
    }
  }
  this.p=V();this.yaw=0;this.pitch=0;this.stride=0;this.bob=0;this.ride=null;this.mode='walk';this.lastSafe=null
  this.go(0)
 }
 valid(x,z,y,base=false,pad=.295){
  if(this.pod||y===80){
   const h=wheelFloor(this,x,z,y)
   if(h!==undefined)return h
  }
  if(this.world.walkFerries&&(this.voyage||y===0&&z>351)){
   const h=boatFooting(this,x,z,y)
   if(h!==undefined)return h
  }
  if(!base&&this.world.motorPool&&carObstacle(this,x,z,y))return null
  if(this.idleCab&&!base){const h=liftFooting(this,x,z,y);if(h!==undefined)return h}
  if(this.world.highRails&&(this.highCar||y===32||y===10.2)){
   const h=highFooting(this,x,z,y)
   if(h!==undefined)return h
  }
  if(this.world.visitor&&y===-29){const gate=atSill(this,x,z,y);if(gate!==undefined)return gate}
  if(this.world.access){
   const h0=stationFooting(this.world,x,z,y);if(h0!==undefined)return h0
  }
  let h=surface(y,x,z,this.world,this.pavement)
  if(h===null||abs(h-y)>.36)return null
  let nearby=this.cells.get(floor(x/12)+128*floor(z/12))
  if(nearby)for(let o of nearby){
   if(abs(o.y-h)>.3)continue
   let dx=abs(x-o.x),dz=abs(z-o.z)
   if(o.poly?within(o,x,z,pad):o.d?dx<o.r+pad&&dz<o.d+pad:dx*dx+dz*dz<(o.r+pad)**2)return null
  }
  return h
 }
 free(x,z,y,range=26){
  let test=(x,z)=>{let h=this.valid(x,z,y);return h===null?null:V(x,h,z)}
  let pos=test(x,z);if(pos)return pos
  for(let r=.42;r<=range;r+=.48)for(let i=0;i<32;i++){
   let a=tau*i/32;pos=test(x+cos(a)*r,z+sin(a)*r);if(pos)return pos
  }
  return null
 }
 face(x,y,z){
  let dx=x-this.p.x,dz=z-this.p.z
  this.yaw=Math.atan2(-dx,-dz);this.pitch=Math.atan2(y-this.p.y-eye,hypot(dx,dz))
 }
 go(i){
  cancelMotor(this)
  this.walkOff=null;leaveLift(this);releaseRail(this)
  if(this.ride)this.stopRide()
  const p=typeof i==='number'?places[i]:i
  if(p.ev&&this.world.motorPool)this.world.motorPool.park=null
  this.airHome=p.tag==='AIR'?({15:0,38:34,45:44,52:46,57:53})[p.i]:undefined
  this.ride=null;this.mode=p.tag==='AIR'?'fly':'walk'
  this.p.copy(this.mode==='fly'?V(p.x,p.y,p.z):this.free(p.x,p.z,p.y)||V(0,0,72))
  this.face(p.tx,p.ty,p.tz);this.bob=0
  if(this.mode==='walk')this.lastSafe=this.p.clone()
 }
 lift(l,y){
  let s=l.station?5.24:y===95?-7.44:7.44
  if(l.portal){
   let q=l.portal(y)
   if(this.valid(q.x,q.z,y)===null)return false
   this.p.set(q.x,y,q.z);this.face(q.tx,y+q.eye,q.tz);this.lastSafe=this.p.clone();this.mode='walk';return true
  }
  if(l.landings){let q=y===0?V(27,0,-15.5):V(6.95,165,-44.5);this.p.copy(q);this.face(q.x,y+(y===0?2:-1.6),q.z+12);this.lastSafe=q.clone();this.mode='walk';return true}
  let pos=this.free(l.x+s,l.z,y,10)
  if(!pos)pos=this.free(l.x-s,l.z,y,10)
  if(!pos)return false
  this.mode='walk';this.p.copy(pos);this.lastSafe=pos.clone()
  let dx=pos.x-l.x,dz=pos.z-l.z
  this.face(pos.x+dx,y+1.86,pos.z+dz);this.bob=0;return true
 }
 fly(){
  if(this.elevatorRun||this.motor)return
  leaveLift(this);releaseRail(this)
  if(this.mode==='ride')this.stopRide()
  if(this.mode==='fly'){
   let {x,z,y}=this.p
   let below=null
   for(let f of [165,95,80,64,32,31.5,28,27,24.8,22.5,18,14,10.2,9.5,6,5,0])if(y>f-.2&&this.valid(x,z,f)!==null){below=V(x,f,z);break}
   below=below||this.free(x,z,0,39)
   if(!below&&this.airHome!==undefined){this.go(this.airHome);return}
   below=below||this.lastSafe||V(-26,0,121)
   this.mode='walk';this.p.copy(below);this.pitch=clamp(this.pitch,-.45,.45)
  }else{
   this.lastSafe=this.p.clone();this.airHome=undefined
   this.mode='fly';this.p.y=max(41,this.p.y+22)
   let {x,z}=this.p
   if(hypot(x,z+36)<54){this.p.set(18,68,49);this.face(0,98,-36)}
   else{
    let tower=nodes.find(n=>hypot(x-n.x,z-n.z)<38)
    if(tower){
     const a=Math.atan2(z-tower.z,x-tower.x)
     this.p.x=tower.x+cos(a)*47;this.p.z=tower.z+sin(a)*47
     this.face(tower.x,this.p.y-8,tower.z)
    }
   }
   this.pitch=-.23
  }
 }
 move(dx,dz){
  let n=max(1,Math.ceil(hypot(dx,dz)/step)),p=this.p
  for(let i=0;i<n;i++){
   let ux=dx/n,uz=dz/n
   // Keep the eye outside a queue or a seated group. Remove the inward
   // part of a step while retaining its tangent so a visitor can pass.
   for(const q of this.world.waitingPeople||[]){
    if(abs(q.y-p.y)>.414)continue
    const x=p.x-q.x,z=p.z-q.z
    const r=hypot(x,z)
    if(r>.834||r<.0001)continue
    const projected=(ux*x+uz*z)/r
    const inward=min(0,projected+max(0,r-.564))
    ux-=inward*x/r;uz-=inward*z/r
   }
   // Sliding against a railing must not move the visitor along a hull
   // merely because the boat or train is turning in world coordinates.
   const T=this.voyage?.n.T,R=this.highCar?.frame
   if(T||R){
    const c=T?T.x:R.c,s=T?T.z:R.s
    const l=c*ux+s*uz,v=c*uz-s*ux
    const advance=(x,z)=>{
     const y=this.valid(x,z,p.y)
     if(y!==null){p.x=x;p.z=z;p.y=y}
    }
    if(abs(l)>1e-9)advance(p.x+l*c,p.z+l*s)
    if(abs(v)>1e-9)advance(p.x-v*s,p.z+v*c)
   }else{
    let x1=p.x+ux,y=this.valid(x1,p.z,p.y)
    if(y!==null){p.x=x1;p.y=y}
    let z1=p.z+uz;y=this.valid(p.x,z1,p.y)
    if(y!==null){p.z=z1;p.y=y}
   }
   if(this.world.visitor&&p.y===-29)crossSill(this)
   else if(this.world.highRails&&(p.y===32||p.y===10.2))throughGate(this)
   else if(this.world.walkFerries&&p.y===0&&(p.z>351||this.voyage))crossGangway(this)
   else if(this.world.visitor&&(this.pod||p.y===80))stepOnWheel(this)
  }
 }
 tick(dt,side,forward,up,fast,yaw,pitch,worldTime,back=false){
  if(this.motor)return driveTick(this,dt,side,forward,up,yaw,pitch,back)
  if(this.mode==='ride')return this.advance(dt,yaw,pitch)
  if(this.world.visitor)railTick(this,dt,worldTime??this.world.metro.platformTime+this.world.metro.delay+dt)
  if(this.world.visitor&&(this.pod||this.p.y===80))wheelStep(this,dt,worldTime,yaw,pitch)
  if(this.world.highRails&&!this.elevatorRun&&(this.highCar||this.p.y===32||this.p.y===10.2)){
   highTick(this,dt,worldTime??((serviceBy(this.world,this.p.y)?.time||0)+dt+(serviceBy(this.world,this.p.y)?.delay||0)))
  }
  if(this.world.walkFerries&&(this.voyage||this.p.y===0&&this.p.z>337))vesselTick(this,dt,worldTime)
  if(this.elevatorRun)return rideLift(this,dt,yaw,pitch,side,forward)
  let flight
  if(this.world.visitor){
   lobby(this,dt)
   this.world.access?.operate(this.p,dt)
   walkOff(this,dt,side||forward)
   flight=rideStep(this,dt)
  }
  let f=this.mode==='fly'
  this.yaw+=yaw;this.pitch=clamp(this.pitch+pitch,-1.54,1.54)
  if(this.berthSeat){
   if(side||forward)this.berthSeat.leave=true
   return
  }
  let speed=(f?(fast?63:23):this.coach||this.highCar||this.voyage||this.pod?(fast?3.85:2.275):fast?9.6:4.36)*dt
  if(flight)speed=min(speed,(flight.track===0?(fast?3.07:2.124):fast?2.41:1.33)*dt)
  let mag=max(1,hypot(side,forward))
  let dx=(cos(this.yaw)*side-sin(this.yaw)*forward)*speed/mag
  let dz=(-sin(this.yaw)*side-cos(this.yaw)*forward)*speed/mag
  if(f){
   this.p.x=clamp(this.p.x+dx,-1350,1350);this.p.z=clamp(this.p.z+dz,-1160,874);this.p.y=clamp(this.p.y+up*speed,1.12,991)
  }else{
   this.move(dx,dz)
   if(abs(dx)+abs(dz)>.001)this.stride+=speed*2.42
  }
  this.bob=mix(this.bob,!f&&(side||forward)?.021*sin(this.stride):0,1-Math.exp(-dt*10))
 }
 support(p=this.p){
  const w=this.world
  if(w.walkFerries&&(this.voyage||p.z>351)){
   const h=vesselFloor(this,p)
   if(h!==undefined)return h
  }
  if(p.y>=0&&p.y<2.7){
   const lane=w.streetTest?.(p.x,p.z,2.25)
   if(lane&&lane.h>0&&abs(lane.h-p.y)<.38){
    const tread=w.walkSurface?.at?.(p,lane.h,p.y+.151)
    return clamp((tread??lane.h)-p.y,0,.295)
   }
  }
  return 0
 }
 look(camera){
  if(this.motor){camera.position.copy(this.motor.cam);camera.rotation.set(this.pitch,this.yaw,this.motor.viewRoll,'YXZ');return}
  camera.position.copy(this.p);camera.position.y+=eye+this.bob+(this.mode==='walk'?this.support():0)
  camera.rotation.set(this.pitch+(this.railPitch||0),this.yaw,this.railRoll||0,'YXZ')
  if(this.ride?.recital)camera.position.y=this.ride.h
  if(this.ride?.desk)atDesk(camera,this.ride)
  if(this.ride?.scope){
   camera.position.copy(this.ride.scope.pivot)
   camera.translateZ(-.496)
  }
 }
 nearLift(){
  if(this.idleCab&&this.idleCab.q.y===this.p.y&&hypot(this.idleCab.q.x-this.p.x,this.idleCab.q.z-this.p.z)<2.56)return this.idleCab.l
  let {x,y,z}=this.p
  return this.world.lifts.find(l=>l.levels.includes(y)&&(l.landings?l.landings.some(p=>p.y===y&&hypot(p.x-x,p.z-z)<8.4):hypot(l.x-x,l.z-z)<=l.r+1.58))
 }
 actions(){
  if(this.motor)return motorActions(this.motor)
  if(this.elevatorRun||atFlight(this.world,this.p.x,this.p.z,this.p.y))return []
  if(this.idleCab&&this.nearLift()===this.idleCab.l&&this.idleCab.open>.12)return [{title:this.idleCab.l.name+' · 选层',type:'lift',l:this.idleCab.l}]
  if(this.coach)return carSeats(this)
  if(this.highCar)return highChoices(this)
  if(this.pod)return wheelOptions(this)
  if(this.voyage)return boatChoices(this)
  if(this.ride?.halo){
   const r=this.ride
   return [{title:'返回候廊',type:'exit'},r.elapsed<r.duration*.5-.03?{title:'直达环顶',type:'apex'}:{title:'回看海湾',type:'bayView'}]
  }
  if(this.ride?.recital)return [{title:'起身',type:'exit'},{title:'从头听',type:'replay'},{title:this.ride.closeup?'回到座位':'近看琴键',type:'keys'}]
  if(this.ride?.desk)return [{title:"起身",type:"exit"},{title:this.ride.read?"抬头看窗外":"翻开手记",type:"read"},...(this.ride.read?[{title:"下一篇",type:"page"}]:[])]
  if(this.ride?.scope)return [{title:'离开观鸟镜',type:'exit'},{title:'切换至 '+this.ride.power[1-this.ride.step]+'×',type:'zoom'},{title:'回到浅滩',type:'aim'}]
  if(this.ride?.type==='metro')return [this.world.visitor?{title:'车厢内行走',type:'leaveGuide'}:{title:'返回起点',type:'exit'},
   {title:'切换至'+this.ride.nextView(),type:'carView'},{title:this.ride.segments?'到'+this.ride.alightName:'直达下一站',type:'arrive'}]
  if(this.ride?.drive)return [{title:'返回起点',type:'exit'},{title:this.ride.landmarks.some(o=>o.time>this.ride.elapsed+1)?'下一节点':'从头乘坐',type:'nextRoad'},{title:'直达终点',type:'arrive'},{title:this.ride.panorama?'车内':'全景',type:'windshield'}]
  if(this.mode==='ride')return [{title:this.ride.drive||this.ride.ferry?'返回起点':'结束乘坐',type:'exit'},...(this.ride.drive||this.ride.ferry?[{title:'直达终点',type:'arrive'}]:[])]
  if(this.mode!=='walk')return []
  let p=this.p,w=this.world,l=this.nearLift(),items=[]
  const ev=offerCar(this)
  if(ev)items.push(ev)
  if(p.y===0){
   let start=w.network?.stops?.find(s=>hypot(p.x-s.x,p.z-s.z)<6.53)
   if(start)items.push({title:'选择乘车路线',type:'dispatch',start})
  }
  if(p.y===95&&w.recital&&hypot(p.x-w.recital.c.x,p.z-w.recital.c.z)<6.42)items.push({title:'听《镜湾夜曲》',type:'recital'})
  if(!w.visitor&&p.y===80&&w.sunwheel&&abs(p.x)<2.13&&p.z< -19.42)items.push({title:'乘日轮云舱',type:'halo'})
  if(p.y===64&&w.desks){
   let a=null,best=Infinity
   for(let desk of w.desks){
    let dx=desk.desk.x-p.x,dz=desk.desk.z-p.z,d=hypot(dx,dz)
    if(d>1.96)continue
    let facing=(-dx*sin(this.yaw)-dz*cos(this.yaw))/max(.01,d)
    if(facing<-.21&&d>.91)continue
    let score=d-.515*facing
    if(score<best){best=score;a=desk}
   }
   if(a)items.push({type:'desk',title:'窗边就座',desk:a})
  }
  const scope=w.scopes?.find(o=>p.y===o.y&&hypot(p.x-o.x,p.z-o.z)<2.18)
  if(scope)items.push({type:'scope',title:'使用观鸟镜',scope})
  if(w.seedBox&&p.y===-5){
   const q=w.seedBox,dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)
   if(d<4.85&&p.x>q.x+.71&&-dx*sin(this.yaw)-dz*cos(this.yaw)>d*.462){
    items.push({type:'seed',amt:0,title:(q.open?'收起种屉':'查看种屉')+' · '+q.title()})
    items.push({type:'seed',amt:1,title:'下一种'})
    items.push({type:'seed',amt:-1,title:'上一种'})
   }
  }
  if(w.swatch&&p.y===0){
   const q=w.swatch,dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)
   if(d<2.92&&dz<-.683&&-dx*sin(this.yaw)-dz*cos(this.yaw)>d*.594){
    items.push({type:'pattern',direction:1,title:'转动花布样册'})
    items.push({type:'pattern',direction:-1,title:'反向转动'})
   }
  }
  if(w.tideGauge&&p.y===0){
   const q=w.tideGauge,dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)
   if(d<3.54&&dz<-.545&&-dx*sin(this.yaw)-dz*cos(this.yaw)>d*.534){
    items.push({type:'tide',title:q.start===null?'演示一次涨落潮':q.hold===null?'暂停验潮仪':'继续演示'})
    if(q.start!==null)items.push({type:'tideReset',title:'返回正常潮时'})
   }
  }
  if(l)items.push({title:l.name+' · 电梯',type:'lift',l})
  if(!l&&p.y===0){
   const q=w.directories?.find(q=>{
    let dx=q.x-p.x,dz=q.z-p.z,d=hypot(dx,dz)
    return d<2.42&&-dx*sin(this.yaw)-dz*cos(this.yaw)>d*.695
   })
   if(q)items.push({type:'directory',title:'查看街区图',q})
  }
  if(p.y===0&&w.ferries&&!w.walkFerries){
   const port=onPier(p.x,p.z)
   if(port)for(let s of [-1,1]){
    const idx=port.id,dest=ports[idx+s]
    if(!dest)continue
    const leg=Math.min(idx,idx+s)
    if(idx===1&&Math.abs(p.x-port.x)>8.164&&(p.x-port.x)*s<0)continue
    items.push({title:'乘渡轮往 '+dest.name,type:'ferry',leg,s,idx})
   }
  }
  if(p.y===10.2&&!w.highRails){
   let idx=stops.findIndex(q=>abs(p.z-q.z)<29.96&&p.x> -37.14&&p.x< -20)
   if(idx!==-1)items.push({title:'乘星弦快线往'+stops[1-idx].name,type:'express',idx})
  }
  if(p.y===32&&!w.highRails)items.push({title:'乘海环线',type:'sky',s:p.z>0?1:-1})
  if(p.y===-29&&!w.visitor){
   let idx=axisM.findIndex(x=>abs(p.x-x)<39)
   if(idx>=0&&idx<axisM.length-1)items.push({title:'乘地铁往 '+w.metro.stops[idx+1].name,type:'metro',idx,s:1})
   if(idx>0)items.push({title:'乘地铁往 '+w.metro.stops[idx-1].name,type:'metro',idx,s:-1})
  }
  if(p.y===-12){
   let start=w.network.parking.find(site=>abs(site.x-p.x)<28&&abs(site.z-p.z)<28)
   if(start)items.push({title:'乘车环游',type:'road',start},{title:'选择目的地',type:'dispatch',start})
  }
  if(p.y===-20&&!l)items.push({title:'双层隧道 · 随车导览',type:'road'})
  return timeControl(this,items)
 }
 startRide(action){
  leaveLift(this);releaseRail(this)
  if(this.world.visitor&&action.type==='metro')this.world.metro.delay=0
  if(!isVehicle(action)&&action.type!=='scope'&&action.type!=='desk'&&action.type!=='recital')throw Error('No vehicle at '+action.type)
  let {type,s=1,idx=0}=action,w=this.world
  this.ride={type,origin:this.p.clone(),duration:0,d:0,s,idx,elapsed:0,turn:0,pitch:0,oldPitch:this.pitch,oldYaw:this.yaw}
  let r=this.ride
  if(type==='recital'){
   r.recital=w.recital;r.recital.camera=r;r.title='镜湾夜曲';r.duration=Infinity;r.closeup=false
   r.audioTime=0;r.serial=0
  }
  else if(type==='halo')enterOrbit(w,r)
  else if(type==='desk'){
   r.desk=action.desk;r.pivot=V();r.pan=-1;r.read=false;r.weight=0;r.duration=Infinity
  }else if(type==='scope'){
   r.scope=action.scope;r.title=r.scope.name+' · 观鸟';r.step=0
   r.power=r.scope.y===0?[10,24]:[18,42];r.duration=Infinity
  }else if(type==='ferry')embark(w,action,r)
  else if(type==='express'){
   w.shuttle.mounted=true
   r.destination=stops[1-idx].name;r.title='星弦快线 · '+r.destination;r.duration=32;r.length=476;r.at=d=>expressRoute(idx,d)
  }else if(type==='metro'){
   boardMetro(w,r,action.at,action.alight)
  }else if(type==='sky'){
   r.title='海环线  ·  '+(s>0?'开往北站':'开往南站')
   r.duration=43;r.d=s>0?0:w.skyRail.half;r.length=w.skyRail.half;r.at=w.skyRail.at
  }else if(action.start){
   const target=action.target||action.start,drive=w.network.route(action.start.id,target.id,action.policy)
   r.title=action.start.name+' → '+(target===action.start?'环线巡游':target.name)
   r.duration=drive.L;r.length=drive.L;r.drive=drive;r.target=target;r.at=drive.at
   r.landmarks=milestones(drive);r.elapsed=clamp(action.at||0,0,drive.L-.1)
   this.reserveRoad(r)
  }else{
   r.title='地下车行环线';r.duration=w.road.L/18;r.length=w.road.L;r.at=w.road.at
   r.d=this.p.y===-20?w.road.step+62:w.road.step*2+65
  }
  this.mode='ride';this.advance(0,0,0)
 }
 reserveRoad(r){
   const w=this.world
   r.hidden=reserve(w.traffic,r,w.trafficTime||0)
   keepCrossings(w,r)
 }
 observe(change){
  const r=this.ride
  if(!r?.scope)return
  if(change==='aim'){r.turn=0;r.pitch=0}
  if(change==='zoom')r.step=1-r.step
  this.advance(0)
 }
 advance(dt,yaw=0,pitch=0){
  let r=this.ride;r.elapsed+=dt
  if(r.type==='metro'){
   if(r.elapsed>=r.duration){
    if(this.world.visitor){
     r.elapsed=r.duration;metroTrip(this,r,yaw,pitch)
     leaveGuide(this,true)
    }else this.stopRide(true)
    return 'arrived'
   }
   return metroTrip(this,r,yaw,pitch)
  }
  if(r.halo){
   if(r.elapsed>=r.duration){r.elapsed=r.duration;orbitRide(this,r,0,0);this.stopRide(true);return 'arrived'}
   return orbitRide(this,r,yaw,pitch)
  }
  if(r.recital){
   const q=r.recital
   const p=r.closeup?q.at(.427,1.364,1.661):q.seat
   const target=r.closeup?q.at(.029,.782,.823):q.at(-.089,1.244,.098)
   this.p.set(p.x,95,p.z);this.bob=0;r.h=r.closeup?p.y:96.222
   r.turn=clamp(r.turn+yaw,r.closeup?-.69:-2.09,r.closeup?.69:2.09)
   r.pitch=clamp(r.pitch+pitch,-.59,.81)
   this.yaw=atan2(p.x-target.x,p.z-target.z)+r.turn
   this.pitch=atan2(target.y-r.h,hypot(p.x-target.x,p.z-target.z))+r.pitch
   return
  }
  if(r.desk)return seated(this,r,dt,yaw,pitch)
  if(r.scope){
   const q=r.scope,k=r.power[r.step]
   r.fov=360/pi*Math.atan(Math.tan(pi*.2)/k)
   r.turn=clamp(r.turn+yaw*1.29/k,-q.angle,q.angle)
   r.pitch=clamp(r.pitch+pitch*1.29/k,-.234,.183)
   this.yaw=q.yaw+r.turn;this.pitch=q.pitch+r.pitch;this.bob=0
   q.focus(this.yaw,this.pitch)
   return
  }
  let u=clamp(r.elapsed/r.duration),a=r.type==='sky'?.075:r.type==='express'?.183:0
  if(r.ferry){
   if(u===1){this.stopRide(true);return 'arrived'}
   onboard(this.world,this,r,u,yaw,pitch)
   return
  }
  let v=a===0?u:(u<a?u*u/(2*a):u>1-a?1-a-(1-u)**2/(2*a):u-a/2)/(1-a)
  let d=r.d+v*r.length
  r.dist=d
  let pos=r.at(d),dir=r.at(d+(r.drive?.32:3)).sub(r.at(d-(r.drive?.15:.3)))
  r.turn=clamp(r.turn+yaw,-1.92,1.92);r.pitch=clamp(r.pitch+pitch,-1.12,1.17)
  this.yaw=Math.atan2(-dir.x,-dir.z)+r.turn
  this.pitch=Math.asin(dir.normalize().y)+r.pitch+(r.type==='sky'?-.09:0)
  this.p.copy(pos);this.p.y+=r.type==='road'?-.41:.51;this.bob=0
  if(u===1){this.stopRide(true);return 'arrived'}
 }
 syncVehicles(){
  for(let [k,cab] of Object.entries(this.world.cabs))cab.userData.active=this.ride?.type===k&&!this.ride.panorama
  for(let vehicle of this.world.traffic)vehicle.userData.waiting=this.ride?.hidden?.has(vehicle)
  if(!this.ride||this.ride.halo||this.ride.ferry||this.ride.scope||this.ride.desk||this.ride.recital)return
  let r=this.ride,w=this.world,d=r.dist
  if(r.type==='metro')return
  let cab=w.cabs[r.type]
  cab.position.copy(this.p);cab.position.y+=eye
  cab.rotation.set(this.pitch-r.pitch,this.yaw-r.turn,0,'YXZ')
  if(r.type==='express'){
   w.shuttle.train.update((r.idx===0?d-8.6:476-d+8.6+36.27))
  }else if(r.type==='sky'){
   w.skyRail.trains[0].update(d-7.97);w.skyRail.trains[1].update(d+w.skyRail.half-7.97)
  }else if(!r.drive){
   let i=0
   for(let obj of w.traffic)if(obj.name.startsWith('环行电动汽车')){
    let l=d+(i+++.52)*w.road.L/16,p=w.road.at(l),dir=w.road.at(l+1).sub(p)
    obj.position.copy(p);obj.rotation.y=-Math.atan2(dir.z,dir.x);obj.rotation.z=Math.asin(dir.normalize().y)
   }
  }
 }
 stopRide(arrive=false){
  cancelMotor(this)
  leaveLift(this);releaseRail(this)
  const r=this.ride;if(!r)return
  if(r.drive)keepCrossings(this.world)
  if(r.halo)exitOrbit(this.world)
  if(r.recital)r.recital.camera=null
  if(r.desk)r.desk.update(r.elapsed,true)
  if(r.scope)r.scope.focus()
  if(r.type==='metro')this.bob=0
  if(r.type==='express')this.world.shuttle.mounted=false
  this.mode='walk';this.p.copy(r.origin);this.yaw=r.oldYaw;this.pitch=r.oldPitch
  if(r.ferry)disembark(this.world,this,r,arrive)
  if(arrive){
   if(r.target){
    const {x,y,z,tx,ty,tz}=platformPose(r.target),p=this.free(x,z,y)
    this.p.copy(p)
    this.face(tx,ty,tz)
    this.lastSafe=p.clone()
   }
   if(r.type==='metro'){
    let x=axisM[r.alight??(r.idx+r.s)]
    this.p.copy(this.free(x+r.lane*12,72+r.s*4,-29));this.face(x,-27.26,72);this.lastSafe=this.p.clone()
   }
   if(r.type==='express'){let p=stops[1-r.idx];this.p.set(p.x,p.y,p.z);this.face(-12,12,p.z+4)}
   if(r.type==='sky'){this.p.copy(this.free(72*r.s,-122*r.s,32));this.face(82*r.s,34,-121*r.s)}
  }
  this.ride=null
 }
 onSpan(){
  const {x,z,y}=this.p
  if(this.mode!=='walk'||y<0||y>14.64)return
  for(const f of this.pavement.slopes(x,z)){
   if(!f.span)continue
   const h=deckAt(f,x,z)
   if(h!=null&&abs(h-y)<.34)return f
  }
 }
 location(){
  if(this.motor?.carriage)return '潮汐交易所 · 立体车库'
  if(this.motor&&(this.p.y===-12||this.p.y===-16.5||this.p.y===-21)){
   const garage=this.world.network.parking.find(o=>abs(o.x-this.p.x)<27.36&&abs(o.z-this.p.z)<27.36)
   if(garage)return garage.name+(garage.id===6?' · 立体车库':' · 车库')
  }
  if(this.motor)return this.motor.arrived?.name||this.motor.edge?.title||this.motor.site?.name||'岛行 03'
  const {x,z,y}=this.p
  if(this.elevatorRun)return this.elevatorRun.l.name+' · 电梯'
  if(this.pod)return '日轮云舱 · '+String(this.pod.k+1).padStart(2,'0')+' 号'
  if((y===9||y===25)&&this.world.access?.upper)return '海环'+(z<0?'北':'南')+'站 · 转向平台'
  if(this.voyage)return '湾线 · 白燕 0'+(this.voyage.k+1)
  if(this.highCar)return this.highCar.line.title+' · 0'+(this.highCar.car+1)+' 车'
  if(this.coach)return '潮汐线 · '+String(3-this.coach.unit*this.coach.s).padStart(2,'0')+' 车'
  if(this.mode==='ride')return this.ride.title
  if(this.mode==='fly')return '自由飞行'
  const span=this.onSpan()
  if(span)return span.name
  const access=atFlight(this.world,x,z,y)
  if(access)return (access.q.name||this.world.metro.stops[access.q.k].name+'站')+' · '+(access.track===0?'楼梯':access.track>0?'下行扶梯':'上行扶梯')
  const shop=centreName(x,y,z)
  if(shop)return shop
  if(this.world.access?.shops){
   if(x>96.904&&x<116.232&&z>-83&&z< -67.8&&y<=-9.5)return '琥珀环庭 · 车库连廊'
   if(y===-5)for(let q of this.world.access.shops){
    if(q.key==='车库门厅'&&abs(q.x-x)<6.31&&abs(q.z-z)<6.42)return q.name+' · 车库门厅'
   }
  }
  if((y===0||y===-5)&&this.world.access)for(let q of this.world.access.plans)for(let p of q.portals){
   if(abs(x-p.x)<5.669&&abs(z-(y===0?p.high:72))<(y===0?8.248:10.29))return this.world.metro.stops[q.k].name+'站 · '+(y===0?p.key+'口':p.outer?'换乘通道':'商街')
  }
  if(y===lobbyLevel&&this.world.access){
   const k=this.world.access.plans.find(q=>abs(q.x-x)<43)?.k
   return (this.world.metro.stops[k]?.name||'潮汐线')+'站 · '+(abs(z-72)>11.13?'站厅':'站厅付费区')
  }
  if(x< -417&&y<0&&y>=-.75)return z<0?'西埠 · 北坞浮桥':'西埠 · 南坞浮桥'
  if(y===0&&abs(x)<300&&abs(z)<285){
   for(const [u,v,name,en,kind] of pavilions){
    if(hypot(x-u,z-v)<(kind==='school'?14.5:10.7))return name
   }
  }
  const actual=districtName(x,z,y)
  if(actual&&(y===-29||y===0||y===6||y===28||y===24.8||y===64||y===95))return actual
  if(y===10.2&&x< -500)return '百草廊 · 西埠'
  if(y===10.2&&x>400)return '东洲会展平台'
  if(y===10.2&&z< -420)return abs(z+746)<57?'光穹枢纽':'北岸空中公园'
  if(y===10.2)return '北汀站'
  if(x>93.8&&x<128.2&&z> -118.2&&z< -80&&y>=-14&&y<34)return '琥珀环庭'
  if(y===-16.5||y===-21)return this.world.visitor?'潮汐交易所 · 车库 '+(y===-16.5?'P2':'P3'):'潮汐车库'
  if(y===6&&x<0&&z>98&&z<191)return '榕屿里 · 空中露台'
  if(y===80)return '日轮塔 · 云舱候廊'
  if(y===165)return '日轮观景台'
  if(y===32)return z>0?'海环南站':'海环北站'
  if(y===-20)return '南北隧道'
  if(y===18){
   const l=this.nearLift()
   if(!l)return '云上花径'
   return l.name+' · 连廊'
  }
  if(y===-5&&x>=101&&x<=117&&z< -73.5&&z> -80)return '北庭支廊'
  if(inWell(x,z)||abs(abs(x)-144)<25&&abs(abs(z)-72)<29)return (x<0?'西':'东')+(z<0?'北':'')+'庭下沉广场'
  let nearest=nodes.reduce((a,n)=>hypot(x-n.x,z-n.z)<hypot(x-a.x,z-a.z)?n:a)
  if(y<=-5)return nearest.name+({[-5]:' · 商街',[-12]:' · 车库',[-29]:'站'}[y]||'')
  if(abs(x)<37){
   if(z>178)return '潮音剧场'
   if(z>12)return '虹桥水庭'
   if(z> -107)return '日轮广场'
   return '北岸花园'
  }
  if(abs(x)>299||abs(z)>302)return '环岛海堤'
  return nearest.name
 }
}