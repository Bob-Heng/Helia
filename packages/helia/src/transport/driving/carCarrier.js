// A slow-speed parking controller. Use the rear axle as the reference for
// the two parking arcs, then sample by travelled distance. This also gives
// the driver wheel movement and a smooth, reversible path from the bay.
import {V,pi,abs,cos,sin,min,max,mix,hypot,clamp,smooth,atan2} from '../../core/geo.js'
import {parkY,parkNames,centres,hoistZ} from '../roads/parkingHoist.js'
import {yawDelta} from './driveSurface.js'
const rear=1.144,turn=Math.PI*.5
const xExit=62.53
function curve(y){
 const points=[]
 let len=0
 function sample(x,z,a,w=0){
  const p=V(x,y,z-72)
  let prev=points.at(-1)
  if(prev){
   const n=p.distanceTo(prev.p)
   if(n<.00001)return
   len+=n
   a=prev.a+yawDelta(a,prev.a)
  }
  points.push({p,a,w,s:len})
 }
 function wheel(x,z,a,r=0){
  sample(x+rear*cos(a),z+rear*sin(a),a,r?Math.atan(2*rear/r):0)
 }
 const line=(fn,n=45)=>{for(let j=0;j<=n;j++)fn(j/n)}
 function trace(s,u){
  const i=min(points.length-2,max(0,find(s)))
  const p=points[i],q=points[i+1],t=clamp((s-p.s)/(q.s-p.s))
  u.a=p.a+t*(q.a-p.a)
  u.p.copy(p.p).lerp(q.p,t)
  let m=min(points.length-1,i+4)
  u.steer=mix(points[max(0,i-4)].w,points[m].w,.5)
 }
 function find(s){
  let i=0,j=points.length-1
  while(j>i+1){let k=(i+j)>>1;if(points[k].s>s)j=k;else i=k}
  return i
 }
 return {points,sample,wheel,line,trace,get len(){return len}}
}
const shaft=hoistZ+72
function depart(index,deck,unit){
 const x=centres[index],L=curve(parkY[deck])
 let out=deck===0&&!unit,r=out?min(4.26,(xExit-x)*.5):4.345
 const z=out?14.188:unit?unit.p.z+72:14.66
 if(unit)r=clamp(19.317-z,3.345,4.345)
 L.line(f=>L.wheel(x,mix(shaft+rear,z+r,f),-turn))
 L.line(f=>{
  const t=turn*f
  L.wheel(x+r*(1-cos(t)),z+r*(1-sin(t)),t-turn,r)
 })
 if(out){
  L.line(f=>L.wheel(mix(x+r,xExit-r,f),z,0))
  L.line(f=>{
   let t=f*turn
   L.wheel(xExit-r+r*sin(t),z+r*(1-cos(t)),t,r)
  })
  L.line(f=>L.wheel(xExit,mix(z+r,23.842-rear,f),turn))
 }else{
  let end=unit?.p.x??72,at=x+r+rear,d=end-at
  L.line(f=>{
   const w=smooth(f),a=unit?yawDelta(unit.a,0):0
   const t=unit?(unit.p.z+72-z):0
   L.sample(mix(at,end,f),z+t*w,a*w+6*f*(1-f)*t/max(.6,d))
  })
 }
 return L
}
function approach(index,deck,unit,reverse,direct){
 const x=centres[index],L=curve(parkY[deck])
 if(direct){
  let into=reverse?-turn:turn
  const start=unit.p.z+72
  L.line(f=>{
   const q=smooth(clamp(f/.716))
   L.sample(mix(unit.p.x,x,q),mix(start,shaft,f),into+(1-q)*yawDelta(unit.a,into))
  },86)
 }else if(reverse){
  const other=depart(index,deck,unit)
  for(let p of other.points.reverse())L.sample(p.p.x,p.p.z+72,p.a,p.w)
 }else{
  let z=clamp(unit.p.z+72,13.58,14.542),r=4.388
  let end=x+r-rear,d=unit.p.x-end,dz=z-(unit.p.z+72)
  if(d<4.89)z=unit.p.z+72
  dz=z-(unit.p.z+72)
  r=clamp(18.92-z,3.379,4.388);end=x+r-rear
  L.line(f=>{
   let w=smooth(f)
   L.sample(mix(unit.p.x,end,f),mix(unit.p.z+72,z,w),pi+(1-w)*yawDelta(unit.a,pi)-6*f*(1-f)*dz/max(.8,d))
  })
  L.line(f=>{
   const t=turn*f
   L.wheel(x+r-r*sin(t),z+r*(1-cos(t)),pi-t,-r)
  })
  L.line(f=>L.wheel(x,mix(z+r,shaft-rear,f),turn))
 }
 return L
}
export function inTideGarage(p){
 return abs(p.x-72)<27.1&&abs(p.z+72)<27.1?parkY.indexOf(p.y):-1
}
export function stopLine(u){
 if(u.goal||u.transition||u.carriage||abs(u.speed)>.278)return null
 const deck=inTideGarage(u.p)
 if(deck<0)return null
 let x=u.p.x,z=u.p.z+72,reverse=cos(u.a)>0
 if(z<12.927||z>16.005)return null
 if(abs(cos(u.a))<.241){
  const index=centres.findIndex(a=>abs(a-x)<.592)
  if(index<0)return null
  return {deck,index,reverse:sin(u.a)<0,direct:true}
 }
 if(x>77.2||abs(sin(u.a))>.264||x<(reverse?59.83:56.98))return null
 return {deck,index:x<(reverse?63.84:60.94)?0:-1,reverse,direct:false}
}
export function levelActions(u){
 const q=stopLine(u)
 if(!q)return null
 const other=[]
 for(let i=0;i<parkY.length;i++)if(q.deck!==i)other.push({type:'carriage'+i,title:'P'+(i+1)+' '+parkNames[i]})
 return other
}
export function parkingHint(u){
 if(u.carriage)return u.carriage.label
 const d=inTideGarage(u.p)
 if(d<0||u.goal)return ''
 if(stopLine(u))return '车辆升降机 · 选层自动对位'
 if(d===0)return ''
 const code='P'+(d+1)
 return code+' '+(u.p.z<-60?'升降机在西南角':'在升降机前停稳选层')
}
const pace=(s,v)=>max(2.71,1.51*s/v)
function setProgress(u,q,sector,t,dir=1){
 const s=smooth(clamp(t))*sector.len,ds=s-q.s
 sector.trace(s,u)
 u.drive+=ds*dir;u.odo+=abs(ds);q.s=s
}
export function schedule(w,u,target){
 const bay=stopLine(u)
 if(!bay||!w.vehicleLifts||target===bay.deck||!parkY.includes(parkY[target]))return false
 const {deck,reverse,direct}=bay
 const index=bay.index>=0?bay.index:target===2||target===0&&deck===2?1:0
 const track=w.vehicleLifts.units[index],prior=track.ready
 const start=approach(index,deck,u,reverse,direct)
 const end=depart(index,target)
 const pick=prior===deck?.237:1.213+abs(prior-deck)*2.444
 const feed=pace(start.len,3.517),release=pace(end.len,3.434)
 const D=abs(deck-target)
 const move=max(reverse?4.19:6.483,D*3.132+1.774)
 const open=1.429,close=1.416
 const steps=[pick,open,feed,close,move,open,release]
 let time=0
 const times=steps.map(d=>time+=d)
 u.speed=0;u.drive=u.drive||0;u.brake=true;u.parking=false;u.assist=false;u.parked=false
 u.rearView=false;u.alert='';u.hold=0;u.lean=0;u.roll=0;u.steer=0;u.pedals=0
 u.arrived=null;u.arrival=null;u.path=null;u.edge=null;u.near=null
 u.carriage={track,prior,index,deck,target,start,end,reverse,times,steps,t:0,s:0,label:'正在呼梯',phase:0}
 u.notice='已启用泊车辅助　自动进厢后升降'
 return true
}
export function carrierTick(u,dt){
 const q=u.carriage
 const {track,deck,target,start,end,reverse,times,steps,prior}=q
 const a=parkY[deck],b=parkY[target]
 u.elapsed+=dt;q.t+=dt
 let i=0
 while(i<6&&q.t>=times[i])i++
 let t=clamp((q.t-(times[i-1]||0))/steps[i])
 const v=smooth(t)
 const act=i===2||i===6
 if(i!==q.phase){q.s=0;q.phase=i}
 u.brake=!act;u.speed=0;u.steer=0
 const code='P'+(target+1)
 const stage=['调厢','开门','入厢','关门',reverse?(b>a?'上升':'下降'):'升降 · 回转','开门','出厢'][i]
 let y=a,r=0,open=0
 if(i===0)y=mix(parkY[prior],a,v)
 if(i===1)open=v
 if(i===2){
  open=1;setProgress(u,q,start,t,reverse?-1:1)
  u.speed=(reverse?-1:1)*6*t*(1-t)*start.len/steps[i]
 }
 if(i===3)open=1-v
 if(i>=3&&i<6){
  const f=i===3?0:i===4?t:1
  y=mix(a,b,smooth(clamp((f-.029)/.942)))
  r=reverse?0:pi*smooth(clamp((f-.085)/.83))
  // On a horizontal turntable only the pallet moves, the tyres remain still.
  u.p.set(track.x,y,hoistZ);u.a=(reverse?-turn:turn)+r
 }
 if(i===5)open=v
 if(i===6){
  y=b
  r=reverse?0:pi
  open=1-smooth(clamp((q.t-times[5]-steps[6]*Math.sqrt(6/end.len)*.75)/1.416))
  setProgress(u,q,end,t)
  u.speed=6*t*(1-t)*end.len/steps[i]
 }
 q.label='P'+(deck+1)+' → '+code+'　'+stage
 q.shutter=open
 track.move(y,r,i<4?deck:target,open,stage,code)
 if(q.t>=times[6]){
  track.rest(target);u.carriage=null;u.site=null
  u.steer=0;u.speed=0;u.brake=true;u.parked=true;u.pedals=0
  u.notice=target?'到达 '+code+'　W 自驾　E 下车　R 返回出库层':'已驶入出库车道　W 继续　V 导航'
 }
}
export function stopCarrier(u){
 if(u?.carriage){
  const q=u.carriage
  q.track.rest(q.phase<4?q.deck:q.target)
  u.carriage=null
 }
}
