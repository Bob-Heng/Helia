// Warm brass and timber lift banks. Fixed landing shoes, door pairs and an
// independently moving passenger car are separate so the door interlock is real.
import * as T from 'three'
import {V,P,pi,sin,cos,abs,min,max,mix,clamp,smooth,hypot,atan2,Batch} from '../../core/geo.js'
import {carve} from '../../core/carve.js'
import {levels} from '../../world/layout/plan.js'
import {display,jp} from '../../ui/signage/displays.js'
const depth=1.263,width=1.096,maxOpen=.918
const steel=0x7b877f,bronze=0xb4935e,letter=0xffe2b1,black=0x213838,ivory=0xe4d8be,oak=0xa07045
const wrap=a=>atan2(sin(a),cos(a))
const planar=(p,u,v,y=p.y)=>V(p.x+p.c*u-p.s*v,y,p.z+p.s*u+p.c*v)
function local(p,q){
 const x=q.x-p.x,z=q.z-p.z
 return {u:x*p.c+z*p.s,v:z*p.c-x*p.s}
}
export const labelAt=(l,y)=>l.directory?.find(t=>t.y===y)||levels.find(t=>t.y===y)||{title:l.name,code:'L'}
function doorSet(w){
 const g=new Batch(w)
 // Symmetric face with a soft satin centre field. A recess receives the open leaf.
 g.box(0,1.224,0,.899,2.435,.052,steel,6)
 for(let s of [-1,1]){
  g.box(s*.439,1.232,.028,.009,2.386,.008,black,6)
  g.box(s*.415,1.232,.028,.007,2.388,.008,bronze,6)
 }
 for(let y of [.114,2.36])g.box(0,y,.027,.852,.121,.009,0x556763,6)
 g.box(0,.201,.028,.848,.012,.01,bronze,6)
 for(let i=0;i<3;i++)g.box(0,.71+i*.016,.031,.786,.004,.003,0xb2b096,6)
 const panel=g.geo(),groups=new Map(),mx=new T.Matrix4()
 for(let q of w.liftPorts){
  let id=q.layer+' '+q.y+' '+(q.opts?.hall||false)+' '+Math.round(q.ox/305)
  if(!groups.has(id))groups.set(id,[])
  groups.get(id).push(q)
 }
 for(let group of groups.values()){
  const q=group[0]
  const inst=new T.InstancedMesh(panel,w.material('main'),group.length*2)
  inst.instanceMatrix.setUsage(T.DynamicDrawUsage)
  w.add(inst,q.layer,'电梯 · 层门',{hall:!!q.opts?.hall,dist:176})
  group.forEach((p,i)=>{
   p.separate=k=>{
    if(k===p.fraction)return
    p.fraction=k
    for(let j=0;j<2;j++){
     const u=(j===0?-1:1)*(.451+k*maxOpen)
     mx.makeRotationY(-p.a);mx.setPosition(planar(p,u,-.081))
     inst.setMatrixAt(i*2+j,mx)
    }
    inst.instanceMatrix.needsUpdate=true
   }
   p.separate(0)
  })
  inst.computeBoundingSphere();inst.boundingSphere.radius+=1.08
 }
}
function carBody(g){
 g.box(0,-.019,0,2.29,.11,2.552,0x3c5050,20)
 g.box(0,.031,0,2.166,.026,2.434,0xb2afa2,23)
 for(let s of [-1,1]){
  g.box(.898*s,.044,0,.014,.004,1.98,bronze,6)
  g.box(0,.044,.99*s,1.805,.004,.014,bronze,6)
 }
 // Cove luminaires, dark slotted air returns and a woven bronze ceiling.
 g.box(0,2.475,0,2.266,.123,2.565,0x334342,6)
 g.box(0,2.41,0,1.901,.061,1.856,0xf2deb7,27)
 for(let i=-6;i<=6;i++)g.box(i*.136,2.346,0,.032,.081,1.854,0x98754f,4)
 for(let s of [-1,1]){
  g.box(0,2.358,s*.938,2.05,.12,.053,bronze,6)
  g.box(s*.959,2.358,0,.053,.13,1.843,bronze,6)
  for(let i=0;i<4;i++)g.box(s*(.979+i*.03),2.384,0,.009,.09,1.835,black,6)
  g.box(s*1.113,1.225,0,.078,2.393,2.527,black,6)
  for(let k=-4;k<=4;k++){
   g.box(s*1.068,1.225,k*.196,.032,2.221,.189,k%2===0?0x9c714c:0xb58454,4)
   if(k%2)g.box(s*1.047,1.206,k*.196-.098,.01,2.171,.009,bronze,6)
  }
  for(let y of [.197,2.281]){
   g.box(s*1.045,y,0,.018,.06,1.882,bronze,6)
   g.box(s*1.039,y+(y>1?-.043:.046),0,.015,.013,1.774,letter,27)
  }
  g.tube([V(1.062*s,.915,-.78),V(.973*s,.915,-.772),V(.941*s,.915,-.725),V(.941*s,.915,.725),V(.973*s,.915,.772),V(1.062*s,.915,.78)],.026,0xb4b3a4,6,12)
  g.box(s*1.044,1.04,0,.012,.009,1.763,letter,27)
  g.box(s*1.048,1.475,0,.02,.499,.233,0x383a34,6)
  for(let k=0;k<5;k++)for(let j=0;j<2;j++){
   let z=j*.087-.043,y=1.317+k*.076
   g.rod(V(1.046*s,y,z),V(1.031*s,y,z),.026,bronze,6,16)
   g.rod(V(1.032*s,y,z),V(1.029*s,y,z),.019,0x323933,6,16)
   g.rod(V(1.03*s,y,z),V(1.027*s,y,z),.007,j===0&&k===1?0x65ffc5:letter,5,8)
  }
  for(let k of [-1,1]){
   g.box(.991*k,1.228,s*1.098,.23,2.35,.107,0x544d3e,6)
   g.box(.901*k,1.181,s*1.033,.039,2.228,.035,0xb29e77,6)
   g.box(.937*k,1.055,s*1.031,.023,1.926,.036,0xffe2ad,27)
  }
  g.box(0,2.233,s*1.108,2.134,.329,.153,0x4b4941,6)
  g.box(0,2.226,s*1.017,1.373,.297,.062,0x182727,6)
  g.box(0,2.061,s*1.051,1.751,.023,.053,letter,27)
  for(let j=0;j<5;j++)g.box(0,.041,s*(1.075+.039*j),1.738,.007,.015,0x4b5152,6)
 }
}
function innerLeaf(g,s){
 g.box(0,1.17,0,.889,2.338,.041,0x84877a,6)
 for(let j of [-1,1]){
  g.box(j*.425,1.114,-s*.025,.016,2.224,.012,bronze,6)
  g.box(j*.441,1.123,-s*.023,.008,2.16,.008,black,6)
 }
 g.box(0,.158,-s*.026,.851,.196,.009,0x455358,6)
 for(let i=0;i<2;i++)g.box(0,.281+i*.018,-s*.026,.826,.008,.009,bronze,6)
 for(let i=0;i<4;i++)g.box(0,1.5+i*.014,-s*.026,.81,.003,.006,0x61655a,6)
}
export function liftsInService(w){
 for(let o of w.chunks)if(o.name==='铺地光影')carve(o.geometry,w.access?.inlets)
 const all=new Map()
 for(let l of w.lifts){
  const stops=new Map()
  for(let y of l.levels){
   let q=l.landings?.find(s=>s.y===y)||l
   let arr=w.liftPorts.filter(p=>p.y===y&&hypot(q.x-p.ox,q.z-p.oz)<.06)
   if(!arr.length)throw new Error(l.id+' 没有 '+y+' 米层门')
   stops.set(y,arr)
  }
  all.set(l,stops)
 }
 doorSet(w)
 const make=(name,fn)=>w.chunk('park','电梯 · '+name,fn,{dynamic:true,liftCar:true,noShadow:true})
 const car=make('轿厢',carBody),leaves=[],boards=[]
 for(let s of [-1,1]){
  boards.push(display(car,1.333,.252,0,2.219,s*.98,s===1?pi:0,640))
  for(let j of [-1,1])leaves.push({m:make('内门',g=>innerLeaf(g,s)),j,s})
 }
 w.elevator={all,car,leaves,boards,active:false,sealed:false}
}
function place(b,r,f=0,k=0){
 const w=b.world,E=w.elevator,{from:q,to=q,l}=r
 const through=l.id==='RG'?-1:1
 const start=planar(q,0,-depth),end=planar(to,0,-depth)
 const a=q.a+f*wrap(to.a+(through<0?pi:0)-q.a)
 const pos=start.lerp(end,f)
 const mid={...pos,a,c:cos(a),s:sin(a)}
 E.active=true;E.sealed=f>0&&f<1;E.landing=f<.5?q:to
 if(E.open&&E.open!==E.landing)E.open.separate(0)
 E.open=E.landing
 E.open.separate(k)
 E.car.position.copy(pos);E.car.rotation.y=-a
 const door=f<.5?1:through
 for(let {m,j,s} of E.leaves){
  m.position.copy(planar(mid,j*(.447+(door===s?k*maxOpen:0)),s*1.104))
  m.rotation.y=-a
 }
 const y=pos.y,up=to.y>=q.y
 const landing=f===1?to.y:f===0?q.y:l.levels.reduce((h,j)=>abs(j-y)<abs(h-y)?j:h,q.y)
 const target=labelAt(l,to.y),here=labelAt(l,landing)
 const symbol=E.sealed?up?'↑':'↓':k>.02?'◄ ►':'●'
 const key=[q.y,to.y,l.id,symbol,here.title,Math.round(y*2)].join('/')
 for(let paint of E.boards)paint(key,(g,W,H)=>{
  g.fillStyle='#102625';g.fillRect(0,0,W,H)
  g.fillStyle='#b9ecd3';g.font='600 48px'+jp;g.fillText(symbol,19,H*.45,56)
  g.fillStyle='#faf0d9';g.font='500 57px'+jp;g.fillText(here.code,85,H*.464,123)
  g.font='20px'+jp;g.fillStyle='#d4c7a7'
  g.fillText((y>.01?'+':'')+(Math.round(y*2)/2)+' m',85,H*.827,142)
  g.fillStyle='#49665a';g.fillRect(228,19,2,H-41)
  g.fillStyle='#faf1dc';g.font='500 36px'+jp;g.fillText(target.title,253,H*.371,360)
  g.font='21px'+jp;g.fillStyle='#b3cfc4'
  g.fillText(E.sealed?(up?'上行   /   Going up':'下行   /   Going down'):f===1?'已到达   /   Arrived':k>.92?'开门   /   Door open':'澄屿   /   HELIA',253,H*.754,353)
 })
 return {...mid,door}
}

function approaches(b,l,y,from){
 const all=b.world.elevator.all.get(l)?.get(y)||[]
 const ranked=[]
 for(let q of all){
  // Never choose the roof edge or the back of an elevated platform as a landing.
  let t
  for(const n of [1.56,1.354,1.173,1.029,.894,.78,.64,.47]){
   let v=planar(q,0,n)
   if(b.valid(v.x,v.z,y,true)===y){t=v;break}
  }
  if(!t)continue
  const {u,v}=local(q,b.p)
  const score=from?l.id==='R'?t.distanceTo({...l.portal(y),y}):abs(wrap(q.a-from.a))-.02*t.distanceTo(q):b.idleCab?.q===q&&v<1.38?-100:t.distanceTo(b.p)
  ranked.push({q,t,u,v,score})
 }
 return ranked.sort((a,b)=>a.score-b.score)
}
function walkPath(b,p,q){
 const h=p.y
 function direct(a,z){
  const n=Math.ceil(a.distanceTo(z)/.16)
  for(let i=1;i<n;i++)if(b.valid(mix(a.x,z.x,i/n),mix(a.z,z.z,i/n),h,true)!==h)return false
  return true
 }
 if(direct(p,q))return [p,q]
 // For a call from beside a curved core, stay in the public lobby while
 // rounding to the nearest clear entrance. Shortest path on a local grid.
 const step=.348,key=(i,j)=>i+j*256
 let list=[{v:p,i:0,j:0}],seen=new Set([0])
 for(let n=0;n<list.length&&n<1630;n++){
  const src=list[n],{v}=src
  if(v.distanceTo(q)<3.71&&direct(v,q)){
   let pts=[q]
   for(let r=src;r;r=r.prev)pts.unshift(r.v)
   let result=[p]
   for(let j=0;j<pts.length-1;){
    let i=pts.length-1
    while(i>j+1&&!direct(pts[j],pts[i]))i--
    result.push(pts[i]);j=i
   }
   return result
  }
  for(let [di,dj] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]]){
   const i=src.i+di,j=src.j+dj,k=key(i,j)
   if(seen.has(k))continue
   const u=V(p.x+i*step,h,p.z+j*step)
   if(b.valid(u.x,u.z,h,true)!==h||!direct(v,u))continue
   seen.add(k);list.push({i,j,v:u,prev:src})
  }
 }
}
export function leaveLift(b){
 const E=b.world.elevator;if(!E)return
 if(E.open)E.open.separate(0)
 E.open=null;E.active=E.sealed=false
 b.idleCab=b.elevatorRun=null
}
export function liftFooting(b,x,z,y){
 const e=b.idleCab
 if(!e||y!==e.q.y)return
 const {u,v}=local(e.q,{x,z})
 if(v>e.end||abs(u)>1.33||v< -2.765)return
 if(v< -2.009||v<.35&&abs(u)>.824)return null
 if(v>e.end-.08&&b.valid(x,z,y,true)===null)return null
 if(v<.32&&v>-.613&&abs(u)>smooth(e.open)*.906-.214)return null
 if(v<-.518&&abs(u)<.713)return y
 if(abs(u)<.644&&v>.149)return y
 if(v<=.155&&abs(u)<=.649&&e.open>.48)return y
 if(v<0)return null
}
function showCab(b,l,q,open,end,linger=0){
 b.idleCab={l,q,open,end,linger}
 place(b,{from:q,l},0,smooth(open))
}
export function lobby(b,dt){
 const E=b.world.elevator
 if(!E)return
 if(b.mode!=='walk'||b.coach||b.highCar||b.voyage||b.pod){if(E.active)leaveLift(b);return}
 let r=b.idleCab
 if(!r){
  const l=b.nearLift();if(!l)return
  for(let q of E.all.get(l)?.get(b.p.y)||[]){
   const {u,v}=local(q,b.p)
   if(v<-.2||v>2.68||abs(u)>1.18)continue
   let entry=approaches(b,l,b.p.y).find(d=>d.q===q)
   if(!entry)continue
   showCab(b,l,q,0,entry.t.distanceTo(q));r=b.idleCab;break
  }
 }
 if(!r)return
 const {u,v}=local(r.q,b.p)
 if(b.p.y!==r.q.y||abs(u)>6||v>6||v< -2.966){leaveLift(b);return}
 r.linger=max(0,r.linger-dt)
 const close=(v>3.28||abs(u)>1.913)&&!r.linger
 const open=clamp(r.open+(close?-1:1)*dt/.866)
 if(close&&open===0)leaveLift(b)
 else if(open!==r.open)showCab(b,r.l,r.q,open,r.end,r.linger)
}
function pathAt(path,u){
 let d=u*path.length
 for(let i=0;i<path.span.length;i++){
  if(d<path.span[i])return path.pts[i].clone().lerp(path.pts[i+1],d/path.span[i])
  d-=path.span[i]
 }
 return path.pts.at(-1)
}
function itinerary(pts){
 const span=pts.slice(1).map((p,j)=>p.distanceTo(pts[j]))
 const length=span.reduce((t,v)=>t+v,0)
 return {pts,span,length}
}
// Trapezoidal speed, sine-shaped acceleration. Stop exactly level with the
// landing, with neither a speed jump nor a last-frame position correction.
export function motionPlan(length){
 const a=2.28,limit=length>110?11.25:length>49?8.64:6.15
 const ramp=min(Math.sqrt(length/a),limit/a),v=a*ramp,cruise=max(0,length/v-ramp),duration=2*ramp+cruise
 const acc=t=>v*(t/2-ramp*sin(pi*t/ramp)/(2*pi))
 return {duration,at:t=>t<=0?0:t>=duration?1:(t<ramp?acc(t):t<=ramp+cruise?v*(t-ramp*.5):length-acc(duration-t))/length}
}
export function requestFloor(b,l,y){
 if(b.elevatorRun||b.mode!=='walk'||b.p.y===y||!l.levels.includes(y))return false
 for(const {q,t,u,v} of approaches(b,l,b.p.y)){
  const dst=approaches(b,l,y,q)[0]
  if(!dst)continue
  const entered=b.idleCab?.q===q&&v<.7
  const inside=entered&&v<-.492
  const pts=entered?[b.p.clone()]:walkPath(b,b.p.clone(),t)
  if(!pts)continue
  const path=itinerary(pts),ramp=motionPlan(planar(q,0,-depth).distanceTo(planar(dst.q,0,-depth)))
  const initial=b.idleCab?.q===q?b.idleCab.open:0
  const wait=entered?0:max(.9*(1-initial),path.length/1.873+.15)
  const autoBoard=itinerary([pts.at(-1),...(inside?[]:[planar(q,0,-.693)]),planar(q,0,-depth-.224)])
  const turn=(l.id==='RG'||inside)?1.181:1.612
  const board=autoBoard.length/1.599+.156,close=wait+board+.113,start=close+.961
  const end=start+ramp.duration,release=end+1.122
  const e=b.elevatorRun={l,from:q,to:dst.q,exit:dst.t,ramp,initial,wait,board,close,start,end,release,turn,time:0,
   path,autoBoard,inside,view:b.yaw,pitch:b.pitch,manual:0,height:0,stage:'候梯',lastA:0,chimed:false}
  b.idleCab=null
  place(b,e,0,smooth(initial))
  return true
 }
 return false
}
function align(a,b,t){return a+wrap(b-a)*smooth(clamp(t))}
export function rideLift(b,dt,yaw,pitch,side,forward){
 const r=b.elevatorRun,{l,from:q,to,wait,board,close,start,end,release,ramp,initial}=r
 const t=r.time=min(release,r.time+dt)
 const f=ramp.at(t-start),exit=t>end,through=l.id==='RG'
 const open=t<close?clamp(initial+t/.88):t<start?clamp(1-(t-close)/.931):clamp((t-end-.114)/.91)
 const c=place(b,r,f,smooth(open))
 const onBoard=t>=wait+board
 if(t<wait){
  b.p.copy(pathAt(r.path,smooth(clamp(t/wait))))
  r.stage='候梯'
 }else if(!onBoard){
  b.p.copy(pathAt(r.autoBoard,smooth(clamp((t-wait)/board))))
  r.stage='进入轿厢'
 }else{
  const v=t-start
  if(!r.walk)r.walk={x:0,z:-.224}
  const step=dt*1.37/max(1,hypot(side,forward))
  const angle=b.yaw+c.a
  r.walk.x=clamp(r.walk.x+(cos(angle)*side-sin(angle)*forward)*step,-.671,.671)
  r.walk.z=clamp(r.walk.z+(-sin(angle)*side-cos(angle)*forward)*step,-.713,.723)
  b.p.copy(planar(c,r.walk.x,r.walk.z))
  r.stage=v<0?'关门':exit?'开门':q.y<to.y?'上行':'下行'
 }
 let target=align(r.view,-q.a,t/max(.64,wait))
 if(r.inside)target=r.view
 const outward=through?-q.a:pi-q.a
 let face=align(target,outward,(t-wait-board*.685)/r.turn)
 r.manual+=yaw;r.height+=pitch
 b.yaw=face+q.a-c.a+r.manual
 b.pitch=clamp(mix(r.pitch,.073,smooth(clamp(t/1.536)))+r.height,-1.47,1.47)
 const walking=!onBoard&&(t>=wait||r.path.length>.18)
 b.bob=mix(b.bob,walking?.014*sin(t*8.632):.0031*sin(t*5.1)*sin(pi*f),1-Math.exp(-dt*12))
 if(exit&&!r.chimed){r.chimed=true;b.liftBell=true}
 if(t>=release){
  b.elevatorRun=null;b.lastSafe=r.exit.clone()
  b.p.y=to.y
  showCab(b,l,to,1,r.exit.distanceTo(to),2.08)
  b.liftNotice='已到达 '+labelAt(l,to.y).title+'　·　向前走出轿厢'
 }
}
