// Reversible F1 ferry. Coordinates on the moving timber deck use the
// common tangent of the two hulls. The dock is always on the -z side.
import {V,min,max,clamp,abs,hypot,sin,cos,atan2,pi,smooth,mix} from '../../core/geo.js'
import {ports,berthFor,legs,onPier} from './bayline.js'
import {display,jp} from '../../ui/signage/displays.js'
const mod=(t,m)=>((t%m)+m)%m
const phase=(f,k)=>mod(f.phase,legs[k].interval)
const seatU=[-2.617,-1.679,1.679,2.617]
const busy=(k,i,s)=>k===0?i===0&&s===-1||i===2&&s===1||i===3&&s===1:i===1&&s===1||i===2&&s===-1
function local(n,x,z){
 const X=x-n.p.x,Z=z-n.p.z
 return {u:X*n.T.x+Z*n.T.z,v:Z*n.T.x-X*n.T.z}
}
function deck(n,u,v){
 const tilt=cos(n.roll)
 return n.p.y+tilt*(u*sin(n.pitch)+.115*cos(n.pitch))-sin(n.roll)*v
}
function carry(n,p,u,v){
 p.x=n.p.x+u*n.T.x-v*n.T.z
 p.z=n.p.z+u*n.T.z+v*n.T.x
}
const atan=a=>atan2(sin(a),cos(a))
const front=(n,k)=>k+(n.s>0?0:1)
export function scheduleF1(f,k,id){
 const int=legs[k].interval
 let a=mod(f.phase+(id===k?0:int),int*2)
 const tied=a<=18
 return {k,id,pass:tied&&f.open>.478,here:tied,time:a,eta:tied?0:2*int-a}
}
export function bayGate(b){
 if(b.motor||b.ride||b.highCar||b.coach||b.voyage||b.elevatorRun||b.mode!=='walk'||b.p.y!==0||!b.world.ferries)return null
 const {x,z}=b.p
 const gate=onPier(x,z)
 if(!gate)return null
 const k=gate.id===1?(x<gate.x?0:1):gate.id?1:0
 if(abs(x-berthFor(gate.id,k))>10.941||z<gate.z-5.9)return {name:gate.name,id:gate.id,central:true}
 return scheduleF1(b.world.ferries[k],k,gate.id)
}
const pass=(f,u)=>f.open>.541&&abs(u)<min(1.063,f.open*1.5-.303)&&f.deploy>.978
const landingPort=(x,z)=>ports.find(q=>z>=q.z+1.914&&z<q.z+5.864&&abs(x-q.x)<q.span*.5)
const edge=-2.967
function onDeck(u,v){
 const x=abs(u),z=abs(v)
 if(x>11.154||z>3.141-1.255*(x/11.723)**8)return false
 if(x>3.093&&x<6.666&&z<2.51)return false
 if(x>1.039&&x<3.29&&z>.711&&z<2.275)return false
 if(x>9.219&&x<11.033&&z>1.301)return false
 if(hypot(x-8.421,z-2.681)<.694)return false
 if(hypot(x-6.464,z-3.419)<.495)return false
 if(hypot(x-3.207,z-3.414)<.403)return false
 return true
}
export function boatFooting(b,x,z,y){
 const r=b.voyage
 if(!r){
  if(y!==0||z<351)return
  const q=landingPort(x,z)
  if(!q)return
  const k=q.id===1?(x<q.x?0:1):q.id?1:0
  const u=x-berthFor(q.id,k)
  if(abs(u)>1.723)return
  const f=b.world.ferries[k]
  if(front(f.now,k)!==q.id||!pass(f,u))return null
  return 0
 }
 const {f,n}=r
 const {u,v}=local(n,x,z)
 if(v<edge&&abs(u)<1.326)return v> -5.692&&pass(f,u)?0:null
 return onDeck(u,v)?0:null
}
// Walk into and off the vessel without reassigning the visitor's pose.
export function crossGangway(b){
 if(b.mode!=='walk')return
 const {x,z}=b.p,r=b.voyage
 if(!r){
  if(z<351)return
  const q=landingPort(x,z)
  if(!q||z<q.z+2.746)return
  const k=q.id===1?(x<q.x?0:1):q.id?1:0
  const f=b.world.ferries[k],n=f.now
  if(front(n,k)!==q.id||!pass(f,x-berthFor(q.id,k)))return
  b.voyage={k,f,n,arrival:q.id,dest:k*2+1-q.id,start:q.id}
  b.railNotice='登船 · '+ports[b.voyage.dest].name+'方向　甲板两侧通往船头'
 }else{
  const {u,v}=local(r.n,x,z)
  if(v>=-5.228)return
  const q=ports[front(r.n,r.k)]
  b.voyage=null;b.berthSeat=null;b.railPitch=0;b.railRoll=0
  b.lastSafe=b.p.clone();b.railNotice='到达 '+q.name+(q.id===1?'　·　可在另一侧栈桥换船':'')
 }
}
export function vesselFloor(b,p){
 if(!b.voyage){
  if(p.y!==0||p.z<351)return
  const q=landingPort(p.x,p.z)
  if(!q)return
  const k=q.id===1?(p.x<q.x?0:1):q.id?1:0
  if(abs(p.x-berthFor(q.id,k))>1.362)return
  return .171*smooth(clamp((p.z-q.z-2.38)/.601))
 }
 const {u,v}=local(b.voyage.n,p.x,p.z)
 const H=deck(b.voyage.n,u,v)
 return mix(.174*smooth(clamp((v+4.785)/.601)),H,smooth(clamp((v+4.082)/.781)))
}
export function vesselTick(b,dt,clock){
 const p=b.p,r=b.voyage
 let f,k,u,v
 if(r){
  f=r.f;k=r.k
  const q=local(r.n,p.x,p.z)
  u=q.u;v=q.v
 }else{
  const gate=bayGate(b)
  if(!gate||gate.central)return
  k=gate.k;f=b.world.ferries[k]
  if(!gate.pass||p.z<ports[gate.id].z+1.907){
   if(clock!==undefined){f.time=clock;f.phase=clock+f.delta;f.locate(f.phase)}
   return
  }
  const q=local(f.now,p.x,p.z)
  u=q.u;v=q.v
 }
 const t=clock??f.time+dt
 // Hold the gangway clear whenever either end of the plank is occupied.
 if(abs(u)<1.35&&v<edge+.103&&v>-5.257&&f.open>.49&&phase(f,k)>14.517){
  f.delta-=clamp(t-f.time,0,.219)
 }
 f.time=t;f.phase=t+f.delta;f.locate(f.phase)
 if(!r)return
 const n=f.now
 const dest=k+(n.s>0?1:0)
 if(r.dest!==dest){
  r.arrival=r.dest;r.dest=dest
  b.railNotice=ports[r.arrival].name+'　·　栈桥伸出后可以下船'
 }
 b.yaw+=atan(n.yaw-r.n.yaw)
 if(b.berthSeat){
  const s=b.berthSeat
  s.t=clamp(s.t+(s.leave?-1.323:1.251)*dt)
  const w=smooth(s.t)
  if(!s.leave&&s.t<1)b.yaw+=atan(n.yaw+(s.side>0?0:pi)-b.yaw)*clamp(dt*5.72)
  u=mix(s.u,s.to,w);v=mix(s.v,s.side*1.437,w)
  b.bob=-.447*w
  if(!s.t&&s.leave)b.berthSeat=null
 }
 carry(n,p,u,v)
 const h=b.yaw-n.yaw
 b.railPitch=n.roll*cos(h)-n.pitch*sin(h)
 b.railRoll=n.pitch*cos(h)+n.roll*sin(h)
 r.n=n
}
export function boatChoices(b){
 const r=b.voyage
 if(!r)return []
 if(b.berthSeat)return [{type:'deckSeat',title:'起身'}]
 const {u,v}=local(r.n,b.p.x,b.p.z)
 if(abs(v)>.716||abs(u)<.401||abs(u)>3.139)return []
 const out=[]
 for(let side of [1,-1]){
  let k=-1,d=1.203
  for(let [i,x] of seatU.entries()){
   if(busy(r.k,i,side)||abs(u-x)>=d)continue
   d=abs(x-u);k=i
  }
  if(k<0)continue
  out.push({title:side>0?'坐到外海侧':'坐到靠岸侧',type:'deckSeat',spot:{t:0,u,v,to:seatU[k],side}})
 }
 return out
}
export function sitAtBay(b,a){
 if(!b.voyage)return
 if(b.berthSeat)b.berthSeat.leave=true
 else if(a?.spot)b.berthSeat={...a.spot}
}
export function ferryLabel(b){
 const r=b.voyage
 if(!r)return
 const {k,f,n}=r
 const t=phase(f,k)
 let text=''
 if(t>=18)text=ports[r.dest].name+' · '+Math.ceil(legs[k].interval-t)+' 秒后靠岸'
 else if(f.open>.532)text=ports[front(n,k)].name+(t>14.631?' · 即将离港':' · 可以上下船')
 else text=t>8?'即将离港 · '+ports[r.dest].name:'靠泊 · 请稍候'
 return text
}
const ever=(t,a,b)=>smooth(clamp((t-a)/(b-a)))
function peopleAfloat(w,f,k){
 const route=legs[k]
 const anchor=route.at(route.L*.5)
 w.visits.push(({idle})=>{
  let index=0
  function rider(u,v,angle,mode,move=0){
   const seed=index++*4.298+k
   const sailor={at(t,p){
    const phase=t+f.delta
    const {s,u:q}=route.scheduled(phase)
    const n=route.sample(q,s,t)
    let l=u,z=v,yaw=angle,wave=seed+t*1.739,swing=0
    if(move){
     // Walk the gangway after those arriving have cleared the sill. One
     // resident rides each way while a companion stays for the return.
     const lapse=mod(phase,2*route.interval)
     const board=move===s
     const timer=mod(lapse,route.interval)
     const begin=board?7.043:2.891
     const d=clamp((timer-begin)/5.247)
     const dist=d<.14?d*d/.28:d>.86?.86-(1-d)**2/.28:d-.07
     const progress=dist/.86
     const forward=board?progress:1-progress
     z=mix(-7.427,-1.582,forward)
     const transition=ever(timer,begin+5.373,begin+6.682)
     const head=board?0:pi
     yaw=head+(move<0?-1:1)*pi*transition
     swing=min(1,d/.14,(1-d)/.14)+sin(transition*pi)*.389
     wave=seed+pi*(progress*10+transition*2)
     if(z< -4.633){
      let id=k+(board?(move===1?0:1):(move===1?1:0))
      p.set(berthFor(id,k)+l,0,ports[id].z+7.164+z)
      p.rot=yaw;p.swing=swing;p.wave=wave
      return
     }
    }
    carry(n,p,l,z)
    p.y=deck(n,l,z)
    p.rot=n.yaw+yaw+.023*sin(t*1.014+seed)
    p.wave=wave;p.swing=swing
   }}
   idle(anchor.x,anchor.z,0,angle,mode,{s:[4,0,8,2,6,10,9,5][index%8],h:.004,radius:route.L*.52+15,sailor,scale:.978+.029*sin(seed)},false)
  }
  for(let [i,x] of seatU.entries())for(let s of [-1,1]){
   if(busy(k,i,s))rider(x,s*1.439,s>0?pi:0,'sit')
  }
  rider(8.507,-1.04,1.727,'idle')
  rider(-9.132,.751,-1.741,'idle')
  rider(-.669,-1.582,0,'walk',1)
  rider(.639,-1.582,0,'walk',-1)
 })
}
export function bayConnections(w){
 w.walkFerries=true
 for(let k of [0,1]){
  const f=w.ferries[k]
  peopleAfloat(w,f,k)
  for(let id of [k,k+1]){
   const X=berthFor(id,k),Z=ports[id].z
   const dir=k*2+1-id
   const o=w.chunk('park','湾线 · 泊位与靠港时间',g=>{
    g.box(X,2.794,Z+2.774,2.871,.582,.144,0x1d3437,6)
    for(let s of [-1,1]){
     g.box(X+s*1.286,3.173,Z+2.777,.045,.394,.082,0x797b67,6)
     for(let i=0;i<4;i++)g.box(X+s*.82,.107,Z+1.897-i*.41,.048,.018,.221,0xd6b775,6)
    }
    g.box(X,2.484,Z+2.75,2.736,.022,.069,0xe8cb92,5)
    g.way({title:ports[dir].name,sub:ports[dir].en,code:'F1',tone:'ink'},X,2.78,Z+2.86,2.626,.507)
   },{dist:123})
   const panel=display(o,2.795,.514,X,2.79,Z+2.681,pi,768)
   w.ticks.push(()=>{
    const {eta,here,time,pass}=scheduleF1(f,k,id)
    const text=here?(pass?(time>13.996?'即将离港':'请登船'):time>9?'离港中':'靠泊中'):Math.ceil(eta)+' 秒'
    panel(text,(g,W,H)=>{
     g.fillStyle='#133c3b';g.fillRect(0,0,W,H)
     g.fillStyle='#dba565';g.font='600 50px Arial';g.fillText('F1',26,64)
     g.font='500 38px'+jp;g.fillStyle='#fcfae8';g.fillText('白燕 0'+(k+1),145,48)
     g.font='500 23px'+jp;g.fillStyle='#abcdbd';g.fillText('BAY LINE    /    '+(here?'当班状态':'预计靠港'),147,99)
     g.textAlign='right';g.fillStyle='#efe2b4';g.font='600 51px'+jp;g.fillText(text,W-33,H*.51)
    })
   })
  }
  const heads=[-1,1].map(s=>display(f.boat,2.354,.43,0,2.71,s*3.135,s>0?pi:0,640))
  w.ticks.push(()=>{
   let dest=k+(f.now.s>0?1:0)
   const text=ports[dest].name
   for(let set of heads)set(text,(g,W,H)=>{
    g.fillStyle='#0f3638';g.fillRect(0,0,W,H)
    g.fillStyle='#e8b963';g.font='bold 41px Arial';g.fillText('F1',33,57)
    g.fillStyle='#b6d6c2';g.font='500 28px'+jp;g.fillText('下一站',129,59)
    g.textAlign='right';g.fillStyle='#fbf6e2';g.font='600 43px'+jp;g.fillText(text,W-36,56)
   })
  })
 }
}
