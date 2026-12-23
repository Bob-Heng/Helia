import {trainCut} from './railShots.mjs'
import {stationTime} from '../transport/rail/platform.js'
import cut from '../../content/cinema/edit.json' with {type:'json'}
import {frameAt} from './frames.mjs'
import {timeline} from './timeline.mjs'
import {places} from '../world/layout/destinations.js'

export const views=timeline(cut)
// Reuse the photographed lens position when possible. At gallery voids and stair landings,
// put the visitor on the nearest accessible part of that floor instead of inside the railing.
const floors=[null,0,null,0,null,null,10.2,10.2,10.2,null,0,0,-5,-29,-9.5,9.5,null,0,null,null,null,null,null,0,null]
export function arriveByFilm(b,number,n=0){
 if(!Number.isInteger(number)||number<1||number>views.length)return null
 const j=number-1,q=views[j],p=places[q.visit-1],f=floors[j]
 const {c,t,frame}=frameAt(cut[j],n)
 const [x,y,z,tx,ty,tz]=c
 b.go(p)
 if(f==null){
  b.mode='fly';b.p.set(x,y-1.68,z)
  if(p.tag!=='AIR')b.airHome=p.i
  b.face(tx,ty,tz)
 }else{
  // The lens ascends inside the multistorey atrium. Find the closest
  // allowed balcony instead of dropping the visitor through the void.
  let near=b.free(x,z,f,8)
  if(number===15||number===16){
   const score=v=>v?Math.hypot(v.x-x,v.z-z,(v.y+1.68-y)*.841):Infinity
   for(let h of [-14,-9.5,-5,0,5,9.5,14,18,22.5]){
    if(Math.abs(y-h-1.68)>6.28)continue
    let v=b.free(x,z,h,7.66)
    if(v&&score(v)<score(near))near=v
   }
  }
  if(near){
   b.p.copy(near)
   b.mode='walk';b.lastSafe=near.clone()
   b.face(tx,Math.min(ty,b.p.y+24),tz)
  }
 }
 return {...q,t,frame,lens:c[6]}
}

// The film looks across the eastbound platform at Canopy Market. Find
// exactly that service between West Bay and the next stop.
export function carAtFrame(b,take){
 if(take?.id!=='14')return false
 const idx=1,s=1,stop=b.world.metro.stops[idx]
 const start=b.free(stop.x+12,76,-29)
 if(!start)return false
 b.p.copy(start);b.lastSafe=start.clone();b.face(stop.x,-27.26,72)
 b.startRide({type:'metro',idx,s,at:take.t})
 const r=b.ride
 const dt=take.t-r.originTime
 if(dt<0||dt>=r.duration){b.stopRide();return false}
 r.switchView()
 b.advance(dt)
 return true
}

// A cut can take the viewer to the other side of the glass without
// restarting the station clock. Before the train reaches the market, keep
// the same car attached for the next leg so the whole boarding can play.
export function trainAtFrame(b,n,inside=false){
 const shot=trainCut(n)
 if(!shot)return null
 const {key,t,c}=shot
 const view={
  '32':[-85.419,76.236,-86.451,-27.411,80.486,38.36],
  '33':[-66.58,75.689,-63.532,-27.605,80.411,38.42],
  '35':[-60.529,76.842,-63.572,-27.294,81.482,35.78]
 }[key]??[c[0],c[2]+(key==='36'?.448:0),c[3],c[4],c[5],c[6]]
 const [x,z,tx,ty,tz,lens]=view
 const start=b.free(x,z,-29,4)
 if(!start)return null
 b.p.copy(start);b.lastSafe=b.p.clone();b.bob=0;b.mode='walk'
 b.face(tx,ty,tz)
 if(inside){
  const change=stationTime(2,1,t)+.612
  const idx=t<change?1:2
  b.startRide({type:'metro',idx,s:1,at:t})
  const r=b.ride
  if(idx===1)r.through=change-r.originTime
  if(key==='32')r.switchView()
  b.advance(t-r.originTime)
 }
 return {...shot,lens,hold:1.87,light:0,inside}
}
