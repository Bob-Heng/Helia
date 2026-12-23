// Signed stations, metres. Each arterial is one way. +u follows traffic,
// +v is to the driver's right. The 4 straight carriageways and the inner
// turn lanes are different routes, even where they share the same slab.
import {V,mix,abs,max,min,pi,cos,sin,samples,clamp,smooth} from '../../core/geo.js'
import {nodes,carNodes} from '../../world/layout/plan.js'
import {zoneText,followingZones,outerGroup,pairOf} from './roadKey.js'

export const roads=[-144,144],reach=64,offset=5.4,R=reach-offset
export const outer=194,returnAt=320,exchange=68,apron=40
export const levels=k=>k%2?-20:-12
export const ends=k=>k%2?271:390
export const sideLane=-10.8,innerLane=139.6
export const roadNames=['研究院路','会展东路','镜湾路','北汀西路']
export const sides=['东行','南行','西行','北行']
export const cuts=[-returnAt,-outer,-exchange,exchange,outer,returnAt]
export const strokes=[offset,-offset,offset,offset,-offset,offset]
export const direction=[[1,0],[0,1],[-1,0],[0,-1]]
export function locate(k,u,v=0,y=levels(k)){
 const [x,z]=direction[k],r=144-v
 return V(x*u+z*r,y,z*u-x*r)
}
export function station(k,p){const [x,z]=direction[k];return x*p.x+z*p.z}
export function crossfall(k,p){const [x,z]=direction[k];return 144+x*p.z-z*p.x}
export function alignment(k,a,b,v=0,n=Math.ceil(b-a)){
 return samples(max(1,n),t=>{
  const u=mix(a,b,t)
  return locate(k,u,typeof v==='function'?v(u,t):v)
 })
}
// A constant gradient over the middle of the climb, tangent to both levels.
export function grade(distance,length,ease){
 const a=clamp(distance,0,length),d=min(length/2,ease),run=length-d
 if(a<d)return .5*a*a/(d*run)
 if(a>length-d)return 1-.5*(length-a)**2/(d*run)
 return (a-.5*d)/run
}
const arcLength=pi*R/2,advance=144-reach-exchange
export const rampLength=arcLength+2*advance,ringLeg=2*exchange+rampLength
export function bend(k,f,shift=0){
 const R=reach-offset-shift,arcLength=pi*R/2,rampLength=arcLength+2*advance
 const d=clamp(f)*rampLength
 const a=clamp((d-advance)/arcLength)*pi/2
 const u=144-reach+R*sin(a)+min(0,d-advance)
 const v=reach-R*cos(a)+max(0,d-advance-arcLength)
 return locate(k,u,v,mix(levels(k),levels((k+1)%4),grade(d,rampLength,14)))
}
export function roadPath(shift=0){
 const rampLength=pi*(reach-offset-shift)/2+2*advance,ringLeg=2*exchange+rampLength
 const L=4*ringLeg
 function at(m){
  const d=(m%L+L)%L,k=Math.floor(d/ringLeg),x=d-k*ringLeg
  return x<2*exchange?locate(k,x-exchange,offset+shift):bend(k,(x-2*exchange)/rampLength,shift)
 }
 return {at,L,step:ringLeg}
}
// The north and south local circuits serve the B/C tower rows separately.
// A through driver is never forced into a garage throat or to reverse.
export function collectorTurn(k,end,f,shift=0){
 const radius=.5*(innerLane-offset-shift),a=pi*(end===1?f:1-f)
 return locate(k,end*(returnAt+radius*sin(a)),offset+shift+radius*(1-cos(a)))
}
export function serviceLine(k,inside,u,v=0){
 if(inside)return locate(k,-u,innerLane-v)
 const split=clamp((abs(u)-144)/(outer-144))
 return locate(k,u,mix(sideLane,-offset,smooth(split))+v)
}
export function garageEntry({x,z}){
 const k=z<0?0:2,inside=abs(z)<144,sign=inside?1:-1
 const u=x*(k===0?1:-1)*(inside?-1:1)
 return {k,inside,u,sign}
}
// Public parking lists follow the direction of travel inside each district.
export function destinationOrder(a,b){
 if(a.street||b.street)return a.code.localeCompare(b.code)
 return a.code[0].localeCompare(b.code[0])||garageEntry(a).u-garageEntry(b).u
}
export const gateU=9.47,gateRun=21.9,garageDepth=14.65
export function approach(site,leaving){
 const {k,inside,sign,u}=garageEntry(site)
 const q=leaving?1:-1,r=gateRun-gateU
 const centre=inside?innerLane-72:72+sideLane
 const fn=(a,d)=>serviceLine(k,inside,u+a*q,sign*d)
 let p=samples(30,t=>fn(gateRun-r*sin(pi*t/2),r*(1-cos(pi*t/2))))
 p.push(...samples(30,t=>fn(gateU,mix(r,centre-garageDepth,t))).slice(1))
 return leaving?p.reverse():p
}
export function switchLane(k,a,b,v0,v1,common){
 return alignment(k,a,b,(u,t)=>{
  if(v0===v1)return v0
  if(common){
   // First clear the ring's outward lane change, then admit joining
   // traffic in a second window. The two centre lines never cross.
   const m=v0>v1?-62:10
   return mix(v0,v1,smooth(clamp((u-m)/52)))
  }
  return v0*smooth(clamp(1-(u-a)/apron))+v1*smooth(clamp(1-(b-u)/apron))
 })
}
// Continuous speed curves with acceleration and braking distance accounted for at every join.
export function vehiclePath(edges,rolling=false){
 let pts=[],parts=[],speeds=[],m=[0],clock=[0],length=0,time=0
 for(let edge of edges){
  const {curve,speed}=edge
  parts.push([pts.length,edge])
  for(let p of curve){
   if(pts.length){
    let delta=p.distanceTo(pts.at(-1))
    if(delta<.03){speeds[speeds.length-1]=min(speeds.at(-1),speed);continue}
    length+=delta;m.push(length)
   }
   pts.push(p);speeds.push(speed)
  }
 }
 let last=pts.length-1
 if(rolling)speeds[0]=speeds[last]=min(speeds[0],speeds[last])
 else speeds[0]=speeds[last]=.2
 for(let j=1;j<=last;j++)speeds[j]=min(speeds[j],Math.sqrt(speeds[j-1]**2+4.2*(m[j]-m[j-1])))
 for(let j=last;j>0;j--)speeds[j-1]=min(speeds[j-1],Math.sqrt(speeds[j]**2+5.4*(m[j]-m[j-1])))
 for(let j=1;j<=last;j++){
  time+=2*(m[j]-m[j-1])/(speeds[j]+speeds[j-1]);clock.push(time)
 }
 function interpolate(t,chainage){
  let a=0,b=last
  while(b>a+1){
   let k=(a+b)>>>1
   if(clock[k]<=t)a=k
   else b=k
  }
  let f=clamp((t-clock[a])/(clock[b]-clock[a]))
  let v=(2*speeds[a]*f+(speeds[b]-speeds[a])*f*f)/(speeds[a]+speeds[b])
  return chainage?mix(m[a],m[b],v):pts[a].clone().lerp(pts[b],v)
 }
 const at=t=>interpolate(t,false),metresAt=t=>interpolate(t,true)
 const itinerary=parts.map(([j,e])=>({start:clock[max(0,j-1)],kind:e.kind,title:e.title,layer:e.layer,edge:e}))
 const segment=t=>itinerary.findLast(entry=>entry.start<=t)||itinerary[0]
 return {at,metresAt,pts,L:time,length,edges,clock,m,itinerary,segment}
}


// Existing left through lane remains at v=0. Widen to the inside of the
// block, preserving the glazed gallery, approach shafts and A/D portals.
// The two 3.50 m lanes extend to the surface in both directions of travel.
export const laneWidth=3.5,ringOffset=offset+laneWidth
export const ringRamp=rampLength-pi*laneWidth/2
export const isExchange=u=>abs(u)===exchange
export function roadway(k){
 const e=ends(k)
 const stops=k%2?[-e,-exchange,exchange,e]:[-e,-returnAt,-returnAt+apron,-outer-apron,-outer,-exchange,exchange,outer,outer+apron,returnAt-apron,returnAt,e]
 const arms=u=>isExchange(u)||abs(u)===returnAt?ringOffset:abs(u)===outer?-offset:0
 const sections=stops.slice(1).map((b,j)=>{
  const a=stops[j],shared=a===-exchange
  const v0=arms(a),v1=arms(b)
  const leave=shared||a===-returnAt||a===outer
  const enter=shared||b===-outer||b===returnAt
  const branch=shared?ringOffset:leave?v0:enter?v1:0
  const branchSide=Math.sign(branch)
  const extent=i=>shared?offset:!branch?0:offset*smooth(clamp(1-(leave?i:b-a-i)/apron))
  const expand=(i,s)=>(s===1?laneWidth:0)+(s===branchSide?extent(i):0)
  return {a,b,shared,leave,enter,branch,branchSide,expand}
 })
 return {stops,arms,sections}
}
function dualCarriageway(network,k){
 const {node,connect}=network
 const title=roadNames[k],plan=roadway(k)
 function lane(u,v,desc){return node(locate(k,u,v),title+' '+desc+' '+u)}
 const junctions=plan.stops.map(u=>{
  const v=plan.arms(u)
  return {u,main:lane(u,0,'左'),right:lane(u,laneWidth,'右'),v,side:v?lane(u,v,isExchange(u)?'内环':'分道'):null}
 })
 for(const [i,{a,b,shared,enter,leave,branch,branchSide}] of plan.sections.entries()){
  const start=junctions[i],end=junctions[i+1]
  const straight=(from,to,v,role='arterial')=>{
   connect(from,to,alignment(k,a,b,v),11.1,'主路',{k,title:role==='ring'?'内环':title,role,lane:v})
  }
  function shift(from,to,l,r,lo,hi,role,caption){
   const lane=u=>mix(l,r,smooth(clamp((u-lo)/(hi-lo))))
   const e=connect(from,to,alignment(k,a,b,lane),8.32,'选道',{k,role,title:caption,move:Math.sign(r-l),lo,hi})
   e.startShift=lo-a
   // Prefer the earlier of two equally long lane changes in either search direction.
   if(role==='arterial')e.cost+=(a+ends(k))*.00001
  }
  straight(start.main,end.main,0)
  straight(start.right,end.right,laneWidth)
  if(shared){
   straight(start.side,end.side,ringOffset,'ring')
   shift(start.side,end.right,ringOffset,laneWidth,-62,-10,'ring',title)
   shift(start.right,end.side,laneWidth,ringOffset,10,62,'ring','内环')
  }else if(enter||leave){
   const near=branchSide<0?'main':'right',v=branchSide<0?0:laneWidth
   const zone=zoneText(branchSide<0?[outerGroup(k)]:pairOf(k))
   if(enter)shift(start[near],end.side,v,branch,a,b,'link',zone)
   if(leave)shift(start.side,end[near],branch,v,a,b,'link',zoneText(followingZones(k,branchSide>0,false)))
  }else{
   // Lane changes finish before the first gore. No double weave from
   // the far through lane directly across a ring entrance or a garage join.
   const len=min(57,b-a-4)
   const low=a+(b-a-len)*.5
   shift(start.main,end.right,0,laneWidth,low,low+len,'arterial',title)
   shift(start.right,end.main,laneWidth,0,low,low+len,'arterial',title)
  }
 }
 return junctions
}
function singleCarriageway(network,k){
 const {node,connect}=network
 const title=roadNames[k]+' · '+sides[k],name=u=>title+' '+u
 const along=(i,j,curve,speed=11.1,kind='主路')=>connect(i,j,curve,speed,kind,{k,title})
 const points=k%2?[-ends(k),-exchange,exchange,ends(k)]:[-ends(k),...cuts,ends(k)]
 const split=k%2?[0,offset,offset,0]:[0,...strokes,0]
 const stations=points.map((u,j)=>({
  u,main:node(locate(k,u),name(u)),side:split[j]?node(locate(k,u,split[j]),name(u)+' 分道'):null,v:split[j]
 }))
 for(let j=1;j<stations.length;j++){
  const a=stations[j-1],b=stations[j],both=a.u===-exchange
  const from=both||a.u===-returnAt||a.u===outer
  const to=both||b.u===-outer||b.u===returnAt
  for(const p of from?[0,1]:[0])for(const q of to?[0,1]:[0]){
   const v0=p?a.v:0,v1=q?b.v:0
   const route=switchLane(k,a.u,b.u,v0,v1,both)
   along(p?a.side:a.main,q?b.side:b.main,route,v0===v1?11.1:8.32,v0===v1?'主路':'选道')
  }
 }
 return stations
}

// The atlas and the cutaway share one directional trace per carriageway.
// The survey runs street-first, so reverse the exit traces.
const mapLines=new WeakMap()
export function roadAxes({network,streets}){
 if(!network?.underEdges)return []
 const cached=mapLines.get(network)
 if(cached&&cached.streets===streets)return cached.lines
 const lines=network.underEdges.filter(e=>e.kind!=='选道'&&e.kind!=='入库'&&e.kind!=='出库'&&
  !(network.wide&&e.role==='arterial'))
 if(network.wide){
  for(let k=0;k<4;k++){
   const u=ends(k)
   lines.push({role:'arterial',axis:true,k,len:u*2,curve:alignment(k,-u,u,laneWidth/2,u)})
  }
  for(const l of streets?.portals||[]){
   const a=l.a.cut,b=l.length
   const curve=l.samples(l.into?a:b,l.into?b:a,1.9)
   lines.push({role:'link',axis:true,portal:l.id,k:l.k,len:b-a,curve})
  }
 }
 mapLines.set(network,{lines,streets})
 return lines
}

export function carNetwork(wide=false){
 const shift=wide?laneWidth:0
 const vertices=[],origins={},arrivals={},edges=[],junctions=[],incoming=[],outgoing=[]
 const network={wide,vertices,origins,arrivals,edges,junctions,incoming,outgoing,
  stops:[],parking:carNodes.map(id=>nodes[id]),node,connect,route,shortest}
 function node(p,name=''){
  const a={p,name,id:vertices.length,edges:[],in:[]}
  vertices.push(a)
  return a
 }
 function connect(a,b,curve,speed,kind,extra={}){
  if(a.p.distanceTo(curve[0])>.001||b.p.distanceTo(curve.at(-1))>.001)throw Error('Discontinuous road '+a.name+' → '+b.name+' '+kind)
  let len=0
  for(let j=1;j<curve.length;j++)len+=curve[j].distanceTo(curve[j-1])
  if(!Number.isFinite(len)||len<.01)throw Error('Road length '+kind)
  const e={id:edges.length,a,b,kind,curve,speed,cost:len/speed,len,layer:'tunnel',...extra}
  a.edges.push(e);b.in.push(e);edges.push(e)
  return e
 }
 function shortest(start,end,allowed=null){
  if(!start||!end)throw Error('Missing origin or destination')
  const open=new Set([start]),dist=new Map([[start,0]]),prev=new Map()
  while(open.size){
   let p=null
   for(let a of open)if(!p||dist.get(a)<dist.get(p))p=a
   open.delete(p)
   if(p===end){
    const route=[]
    while(p!==start){
     const e=prev.get(p)
     route.push(e);p=e.a
    }
    return route.reverse()
   }
   for(const e of p.edges){
    if(allowed&&!allowed(e))continue
    const d=dist.get(p)+e.cost
    if(d>=(dist.get(e.b)??Infinity))continue
    open.add(e.b);dist.set(e.b,d);prev.set(e.b,e)
   }
  }
  throw Error('No vehicle route '+start.name+' → '+end.name)
 }
 function route(from,to,policy='surface'){
  // Exit previews select the physical turn, even when two different exits
  // lead to the same downstream stop. No shortcuts via another ramp.
  if(wide&&policy?.outlet){
   const gate=network.streetMap.portals.find(l=>l.id===policy.outlet&&!l.into)
   const turn=edges[policy.branch]
   if(!gate||!turn?.joint)throw Error('Missing exit branch')
   const path=shortest(origins[from],turn.a,e=>e.layer==='surface'?!e.coast:
    e.k===gate.k&&(e.portal?e.into||e.kind!=='选道':e.role==='arterial'))
   const onward=shortest(turn.b,arrivals[to],e=>e.layer==='surface'&&!e.coast)
   return vehiclePath([...path,turn,...onward])
  }
  // A gate preview must honour the selected entrance even when a faster
  // one is available. Join a real approach to the recommended entry lane.
  if(wide&&policy?.gate){
   const gate=network.streetMap.portals.find(l=>l.id===policy.gate&&l.into)
   const bay=network.parking.find(n=>n.id===to)
   if(!gate||!bay||typeof from!=='string')throw Error('Missing parking approach')
   const left=gate.k%2===0&&bay.code[0]===outerGroup(gate.k)
   const join=left?gate.a.out:gate.a.outR
   const approach=shortest(origins[from],join,e=>e.layer==='surface'&&!e.coast)
   const route=shortest(join,arrivals[to],e=>e.layer!=='surface')
   return vehiclePath([...approach,...route])
  }
  const garage=typeof from==='number'&&typeof to==='number'
  const ground=wide&&typeof from==='string'&&typeof to==='string'
  const choose=garage?e=>e.layer==='tunnel':
   ground&&policy==='surface'?e=>e.layer==='surface':
   ground&&policy==='portal'?e=>!e.coast:null
  return vehiclePath(shortest(origins[from],arrivals[to],choose))
 }
 const arcs=[]
 for(let k=0;k<4;k++){
  const stations=wide?dualCarriageway(network,k):singleCarriageway(network,k)
  incoming[k]=stations[0].main;outgoing[k]=stations.at(-1).main
  junctions.push(stations)
  const at=u=>stations.find(o=>o.u===u).side
  arcs[k]=[at(-exchange),at(exchange)]
  if(k%2)continue
  for(let inside of [false,true]){
   const end=inside?returnAt:outer,line=u=>serviceLine(k,inside,u)
   const row=inside?(k?'C':'B'):(k?'D':'A')
   const local=(a,b,v,speed=7.3,kind='集散道')=>connect(a,b,v,speed,kind,{k,title:wide?row+'区':row+' 区 · 车库联络道',collector:row,role:'link'})
   let before=inside?node(line(-end),row+' 区入口'):at(-end)
   let finish=inside?node(line(end),row+' 区出口'):at(end)
   if(inside){
    local(at(end),before,samples(152,t=>collectorTurn(k,1,t,shift)),9.6,'集散弯道')
    local(finish,at(-end),samples(152,t=>collectorTurn(k,-1,t,shift)),9.6,'集散弯道')
   }
   const garages=network.parking.filter(n=>n.code.startsWith(row)).sort((a,b)=>garageEntry(a).u-garageEntry(b).u)
   let last=-end
   const pavement=(u,after)=>{
    local(before,after,samples(Math.ceil(u-last),t=>line(mix(last,u,t))))
    before=after;last=u
   }
   for(const [i,n] of garages.entries()){
    const u=garageEntry(n).u
    const inn=approach(n,false),out=approach(n,true)
    const exit=node(inn[0],n.name+' 分流'),merge=node(out.at(-1),n.name+' 汇入')
    pavement(u-gateRun,exit);pavement(u+gateRun,merge)
    origins[n.id]=node(out[0],n.name+' 出发');arrivals[n.id]=node(inn.at(-1),n.name+' 到达')
    const entry=local(exit,arrivals[n.id],inn,3.85,'入库')
    if(wide)entry.title=row+'区 · '+n.name
    const leaving=local(origins[n.id],merge,out,3.85,'出库')
    if(wide)leaving.title=zoneText(followingZones(k,inside,i+1<garages.length))
   }
   pavement(end,finish)
  }
 }
 for(let k=0;k<4;k++)connect(arcs[k][1],arcs[(k+1)%4][0],samples(128,t=>bend(k,t,shift)),9.66,'换层匝道',{k,role:'ring',title:wide?'内环':roadNames[k]+' → '+roadNames[(k+1)%4]})
 network.underEdges=edges.slice()
 return network
}
