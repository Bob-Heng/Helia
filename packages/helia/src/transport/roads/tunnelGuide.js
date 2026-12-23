// The driver's vocabulary is the same at the preview, split and confirmation.
// Headings use the road name. Garage links use only zones and the building at the turn.
// Committed exit tunnels carry an exit code. Street names start at daylight.
import {roadNames,ends,offset,exchange,outer,returnAt,apron,gateRun,ringRamp,ringOffset,laneWidth,garageEntry} from './interchange.js'
import {carNodes,nodes} from '../../world/layout/plan.js'
import {groups,onRing,zoneText,outerGroup,returnGroup,pairOf,exitAt,entryChoice,followingZones,inletZones,gatewayArea,exitTurns} from './roadKey.js'

const metres=d=>Math.max(5,5*Math.round(d/5))+' m'
const row=(dir,title,zones=[],d=0,bays=[])=>({dir,title,zones:zoneText(zones),bays:bays.join(' · '),note:d?metres(d):''})
const face=(...lanes)=>({title:lanes[0].title||lanes[0].zones,tone:'road',routes:true,lanes})
const ring=(k,dir='up',d=0)=>row(dir,'内环',onRing(k),d)
const main=(k,dir='up',zones=groups[k],d=0)=>{
 const lane=row(dir,roadNames[k],zones,d)
 if(!zones.length)lane.zones=exitAt(k)+' 出口'
 return lane
}
const parking=(dir,zone,d=0,bays=[])=>row(dir,'',Array.isArray(zone)?zone:[zone],d,bays)
const inZone=c=>carNodes.map(i=>nodes[i]).filter(n=>n.code[0]===c).sort((p,q)=>garageEntry(p).u-garageEntry(q).u)
// The daylight directory is informational, never a pair of lane arrows.
// Read the buildings in the order of their driveways, including the two
// collectors that run against the direction of the adjacent main road.
export const viaRoad=k=>(k+(k%2?3:2))%4
export const entryDirectory=(k,via=false)=>(via?groups[viaRoad(k)]:inletZones(k))
 .map(z=>({zone:z+'区',names:inZone(z).map(n=>n.name)}))
const surface=(k,d)=>{
 const code=exitAt(k)
 return {dir:'up',code,title:gatewayArea(code)+'出口',sub:'Exit',note:metres(d),tone:'road'}
}
function sign(i,board,lateral=0,stage='confirm'){
 return [Math.round(i),board,lateral,stage]
}
export function leaders(k){
 const e=ends(k),boards=[]
 const put=(u,plate,stage,v=laneWidth/2)=>boards.push(sign(e+u,plate,v,stage))
 if(groups[k].length){
  const [inner,outside]=pairOf(k)
  // A and D split to the left upstream. B and C also provide a route
  // back to that split for drivers arriving from the ring.
  const x=-outer-apron,y=returnAt-apron
  for(const u of [-e+35,x-36])put(u,face(parking('nw',outside,x-u),{...main(k,'up',[inner]),via:'内环'}),u===x-36?'outer-choose':'outer-preview')
  put(-outer-6,face(parking('up',outside)),'outer-fork',-offset)
  put(-outer-6,face({...main(k,'up',[inner]),via:'内环'}),'outer-through')
  for(const u of [145,y-39])put(u,face(main(k,'up',[]),parking('ne',pairOf(k),y-u)),u===145?'return-preview':'return-choose')
  put(returnAt-5,face(main(k,'up',[])),'return-through')
  put(returnAt-5,face(parking('up',pairOf(k))),'return-fork',ringOffset)
 }else{
  put(-e+36,face(main(k),ring(k,'ne',e-26)),'overview')
  put(155,face(main(k)),'exit-run')
 }
 // Read these separately from the through carriageway and the circulating
 // lane. Each sign sits over the lane on which that choice is available.
 put(-125,face(main(k),ring(k,'ne',135)),'ring-preview')
 put(-52,face(main(k,'nw'),ring(k)),'ring-leave',ringOffset)
 put(-19,face(main(k),ring(k,'ne',29)),'ring-enter')
 put(54,face(main(k)),'ring-through')
 put(54,face(ring(k)),'ring-fork',ringOffset)
 put(e-19,face(main(k,'up',[])),'outgoing')
 return boards.sort((a,b)=>a[0]-b[0])
}
export function turnSigns(k,count){
 const to=(k+1)%4
 const at=d=>Math.round(d*count/ringRamp)
 const t=at(73),remain=(1-t/count)*ringRamp+exchange-62
 return [sign(at(21),face(ring(k)),0,'ramp-confirm'),
  sign(t,face(main(to,'nw',groups[to],remain),ring(to)),0,'ring-leave-preview')]
}
export function zoneSigns(k,inside){
 const zone=inside?returnGroup(k):outerGroup(k),next=inside?outerGroup(k):returnGroup(k)
 const a=inside?returnAt:outer,all=inZone(zone),branch=inside?'right':'left',early=inside?'ne':'nw'
 const boards=[]
 for(const [i,n] of all.entries()){
  const at=garageEntry(n).u-gateRun
  // If the next driveway is in the same zone, the building distinguishes
  // a straight-ahead movement from turning off here.
  const nextBay=all[i+1]
  const onward=nextBay?parking('up',zone,garageEntry(nextBay).u-gateRun-at+55,[nextBay.name]):parking('up',next)
  boards.push(sign(a+at-55,face(parking(early,zone,55,[n.name]),onward),0,'garage-preview'))
  boards.push(sign(a+at-8,face(parking(branch,zone,0,[n.name])),0,'garage-turn'))
 }
 if(garageEntry(all[0]).u+a>190)boards.push(sign(43,face(parking('up',zone)),0,'collector'))
 boards.push(sign(2*a-37,face(parking(inside?'up':'ne',next)),0,'collector-end'))
 return boards
}
export function loopSigns(k,into,count){
 const [b,a]=pairOf(k)
 return into?
 [sign(count*.22,face(parking('up',pairOf(k))),0,'return-confirm'),
  sign(count*.69,face(parking('up',b),parking('up',a)),0,'return-order')]:
 [sign(count*.28,face(parking('up',a)),0,'collector-confirm'),
  sign(count*.8,face(parking('nw',a)),0,'collector-merge')]
}
// Distance is measured to the beginning of the diverging lane, not
// the garage door. The preview in the road guide uses the same plate.
export function inletPlate(k,left){
 const at=left+ends(k)
 const d=k%2?[0,at+10]:[at-outer-apron,at+returnAt-apron]
 const plate=face(...entryChoice(k).map(({dir,title,zones},i)=>row(dir,title,zones,d[i])))
 if(k%2)plate.lanes[0].caption=gatewayArea(exitAt(k))
 return plate
}
export function exitBoard(l){
 const direction={'左转':'left','直行':'up','右转':'right'}
 return face(...exitTurns(l).map(moves=>{
  const [{turn,branch},other]=moves
  const line=row(direction[turn.kind],turn.title)
  if(other){
   line.secondDir=direction[other.turn.kind]
   line.caption=other.turn.title
  }else if(turn!==branch)line.caption='再'+branch.kind+' · '+branch.title
  return line
 }))
}
export function outletSigns(l,track){
 const {k,into}=l,n=track.length-1
 // Portal lengths vary. Measure to the physical fork or the daylight lip.
 let length=0
 const travel=track.map((p,i)=>{if(i)length+=p.distanceTo(track[i-1]);return length})
 // Advance notice before the lane-change window, confirmation after it.
 // Keep the exit number and island on the preceding signs.
 if(!into&&l.pair){
  const boards=[],at=d=>travel.findIndex(m=>m>=d)
  const count=Math.max(1,Math.ceil((length-270)/176))
  for(let i=0;i<count;i++){
   const j=at(80+i*(length-356)/Math.max(1,count-1))
   boards.push(sign(j,surface(k,length-travel[j]),0,'outlet'))
  }
  for(const d of [196,48])boards.push(sign(at(length-d),exitBoard(l),0,d===196?'exit-preview':'exit-confirm'))
  return boards
 }
 const count=Math.max(2,Math.ceil(length/182)),boards=[]
 for(let i=0;i<count;i++){
  const d=into?44+i*(length-176)/(count-1):86+i*(length-150)/(count-1)
  // Keep a clear approach on the outside of bends. In particular the
  // lane-choice board precedes the start of the lane change on every arm.
  const j=Math.min(n-1,travel.findIndex(f=>f>=d))
  const left=length-travel[j]
  const board=into?inletPlate(k,left):surface(k,left)
  boards.push(sign(j,board,0,into?'inlet':'outlet'))
 }
 if(into){
  // The second pair shares the approach to the ring. Keep the directory
  // between successive lane panels, clear of the final lane change.
  const middle=Math.round((boards[0][0]+boards[1][0])*.5)
  boards.splice(1,0,sign(middle,{title:'后续停车分区',tone:'road',rightLane:true,parkingDirectory:entryDirectory(k,true)},0,'via-index'))
 }
 return boards
}
// Once through the barrier the current garage is behind the driver.
function afterGate(n,merge){
 const {k,inside,u}=garageEntry(n),[b,a]=pairOf(k)
 const zone=inside?b:a
 const next=inZone(zone).find(m=>garageEntry(m).u>u)
 const dir=!merge?'up':inside?'right':'left'
 return face(next?parking(dir,zone,0,[next.name]):parking(dir,followingZones(k,inside,false)))
}
export const garageDeparture=n=>afterGate(n,false)
export const garageMerge=n=>afterGate(n,true)
