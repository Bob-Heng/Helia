// Engineering coordinates. All levels are measured from the square at each
// entrance. U points right as you descend, V points down the flight in plan.
import {axisM} from '../../world/layout/delta.js'
import {V,clamp,mix,min,max,abs,atan2,pi} from '../../core/geo.js'
export const lobbyLevel=-18.4,platformLevel=-29,streetLevel=-5
const sites=[
 [[-20.7,-1,'A','北坞'],[20.7,1,'B','船台路']],
 [[33.5,-1,'A','西湾社区']],
 [[-33.5,-1,'A','四季广场'],[32.25,1,'B','虹桥水庭']],
 [[-32.25,1,'A','图书馆'],[33.5,1,'B','东庭']],
 [[-33.5,-1,'A','望海住区']],
 [[-24.52,1,'A','会展平台'],[24.52,-1,'B','滨海展厅']]
]
export const halfSpan=2.898,centre=1.983
export const stepDetail=[
 {run:10.732,flat:.76,ease:.56,n:2,m:15,rest:1.621},
 {run:28.42,flat:1.24,ease:1.818,n:5,m:16,rest:1.542},
 {run:22.76,flat:1.21,ease:1.808,n:4,m:16,rest:1.534}
]
const construct=(k,i,key,x,z,dx,dz,s)=>{
 const y=[0,streetLevel,lobbyLevel][i],end=[streetLevel,lobbyLevel,platformLevel][i]
 const q={k,i,key,x,z,dx,dz,y,end,s,angle:atan2(dz,dx),...stepDetail[i]}
 q.ex=x+dx*q.run;q.ez=z+dz*q.run
 q.stride=(q.run-q.rest*(q.n-1))/(q.n*q.m)
 q.depth=y-end;q.rise=q.depth/(q.n*q.m)
 q.pitch=q.depth/(q.run-q.flat*2-q.ease)
 const reach=halfSpan+.461
 q.x0=min(q.ex,x)-reach;q.x1=max(q.ex,x)+reach;q.z0=min(q.ez,z)-reach;q.z1=max(q.ez,z)+reach
 return q
}
export const stationPlans=axisM.map((x,k)=>{
 const outer=k===0||k===5
 const portals=sites[k].map(([offset,s,key,title])=>{
  const X=x+offset
  const high=72+(outer?(k===0?9.862:8.818):18.892)*s
  // The east inbound tunnel roof crosses the original B flight on a
  // diagonal. Continue level over its full width before dropping to H.
  const low=72-(outer?(k===0?5.43:key==='B'?12.642:6.282):8.16)*s
  return {k,key,title,x:X,offset,s,high,low,outer,
   a:construct(k,0,key,X,high,0,-s,s),b:construct(k,1,key,X,low,0,-s,s)}
 })
 const links=[-1,1].map((s,j)=>construct(k,2,j?'东':'西',x+33.284*s,72,-s,0,s))
 return {k,x,outer,portals,links,junctions:[...portals.flatMap(p=>[p.a,p.b]),...links]}
})
export const accessBanks=stationPlans.flatMap(d=>d.junctions)
export const metroMouths=stationPlans.flatMap(d=>d.portals)
export const bayAt=(x,z,dx=0,dz=0)=>metroMouths.find(p=>abs(x-p.x)<dx+3.51&&abs(z-72)<dz+10)
export function siteAt(x,z,pad=.2){
 for(let p of metroMouths){
  if(abs(p.x-x)>3.63+pad)continue
  if((p.high-z)*p.s>11.284+pad||(p.high-z)*p.s< -3.344-pad)continue
  return p
 }
}
export const atAccess=(b,u,v,y=b.y)=>V(b.x+b.dx*v-b.dz*u,y,b.z+b.dz*v+b.dx*u)
export const along=(q,x,z)=>q.dx*(x-q.x)+q.dz*(z-q.z)
export const across=(q,x,z)=>q.dx*(z-q.z)-q.dz*(x-q.x)
export function stairDatum(b,d){
 const v=clamp(d,0,b.run),length=b.run/b.n-(1-1/b.n)*b.rest
 const section=min(b.n-1,Math.floor(v/(length+b.rest)))
 const d0=section*(length+b.rest)
 return v>=b.run?b.end:b.y-b.rise*b.m*(section+clamp((v-d0)/length))
}
export function escalatorDatum(b,d){
 if(d<=b.flat)return b.y
 if(d>=b.run-b.flat)return b.end
 const r=d-b.flat,v=b.run-d-b.flat,dist=b.run-b.flat*2
 const h=r<b.ease?r*r/(2*b.ease):v<b.ease?dist-b.ease-v*v/(2*b.ease):r-b.ease*.5
 return b.y-h*b.pitch
}
export function lane(u,q){
 const a=abs(u)
 if(a<=.996)return 0
 if(q?.stepsOnly)return null
 if(a>=1.396&&a<=2.543)return u>0?1:-1
 return null
}
// Smallest shared grid that holds all landings in this cell. Inclines for
// trains, buildings and cars can overlap in plan at different elevations.
export function indexFlights(access,shops){
 access.shops=shops
 const grid=access.index=new Map()
 for(const q of [...accessBanks,...access.upper,...shops]){
  for(let x=Math.floor(q.x0/24);x<=Math.floor(q.x1/24);x++)
   for(let z=Math.floor(q.z0/24);z<=Math.floor(q.z1/24);z++){
    const key=x+128*z
    if(!grid.has(key))grid.set(key,[])
    grid.get(key).push(q)
   }
 }
}
function flightsAt(world,x,z,y){
 const index=world.access.index
 if(index)return index.get(Math.floor(x/24)+128*Math.floor(z/24))
 return y<=.05&&z>=24&&z<=120&&!(z>110&&abs(x+71.22)<4)?accessBanks:world.access.upper
}
export function atFlight(world,x,z,y,pad=0){
 if(!world.access||y< -29.02||y>32.045)return
 const banks=flightsAt(world,x,z,y)
 if(!banks)return
 for(let q of banks){
  if(x<q.x0||x>q.x1||z<q.z0||z>q.z1||y>q.y+.06||y<q.end-.06)continue
  const u=across(q,x,z),v=along(q,x,z),track=lane(u,q)
  if(track===null||v< -pad||v>q.run+pad)continue
  const h=track===0?stairDatum(q,v):escalatorDatum(q,v)
  if(abs(h-y)<.43)return {q,u,v,h,track}
 }
}
export function stationFooting(world,x,z,y){
 if(!world.access||y< -29.01||y>32.01)return
 const banks=flightsAt(world,x,z,y)
 if(!banks)return
 for(let q of banks){
  if(x<q.x0||x>q.x1||z<q.z0||z>q.z1||y>q.y+.025||y<q.end-.025)continue
  const v=along(q,x,z),u=across(q,x,z)
  if(abs(u)>(q.stepsOnly?1.216:halfSpan)+.218||v<-.385||v>q.run+.385)continue
  // At a shared landing the flight arriving from above and the one
  // departing below share the same footprint. Keep the near end of each.
  if(q.above&&y===q.y&&v>q.run*.5||q.below&&y===q.end&&v<q.run*.5)continue
  if(q.i===1&&y===q.end&&abs(z-72)<10.39)continue
  const stair=stairDatum(q,v),travel=escalatorDatum(q,v),track=lane(u,q)
  const h=track===0?stair:travel
  if(track!==null&&abs(h-y)<.312)return h
  // At platform level one can pass under the high portion of the stair.
  // The bottom metres have a sealed equipment cupboard below the incline.
  if(y===q.end&&v<q.run-.02){
   if((q.i===2||q.upper||q.under)&&min(stair,travel)-y>3.075)continue
   if(v>=0)return null
  }
  if(v<-.16&&abs(y-q.y)<.06||v>q.run+.155&&abs(y-q.end)<.06)continue
  if(y===q.y&&v>=0)return null
  if(track===null&&v>=-.14&&v<=q.run+.14)return null
  if(y<q.y&&y>q.end)return null
 }
}
export function rideStep(b,dt){
 const p=b.p,w=b.world
 if(!w.access||b.mode!=='walk'||b.coach)return
 const f=atFlight(w,p.x,p.z,p.y,.005)
 if(!f)return
 if(f.track!==0){
  const v=dt*f.track*w.access.belt
  const last=(f.track>0?f.q.run-f.v:f.v)<abs(v)
  b.move(f.q.dx*v,f.q.dz*v)
  if(last)b.walkOff={q:f.q,s:f.track,ttl:.614}
 }
 return f
}
export function walkOff(b,dt,input){
 const r=b.walkOff
 if(!r)return
 if(input||r.ttl<=0||b.mode!=='walk'){b.walkOff=null;return}
 const v=dt*r.s*1.39*clamp(r.ttl/.24)
 b.move(r.q.dx*v,r.q.dz*v);r.ttl-=dt
}

// Stable starting points for the walking guide. Once selected these use
// exactly the same movement and proximity checks as the rest of the city.
export function stationPose(k,entrance='A',deck='G'){
 const plan=stationPlans[k]
 const p=plan?.portals.find(o=>o.key===entrance)
 if(!p)return null
 const pose=(a,b,code)=>({x:a.x,y:a.y,z:a.z,tx:b.x,ty:b.y,tz:b.z,tag:code,entrance})
 if(deck==='G')return pose(atAccess(p.a,0,-6.451),atAccess(p.a,0,.121,1.62),'G')
 if(deck==='M'){
  const z=(p.a.ez+p.b.z)/2
  return pose(V(p.x,-5,z),atAccess(p.b,0,1.93,-4.048),'M')
 }
 if(deck==='H'){
  const X=p.x-Math.sign(p.offset)*8.386
  return pose(V(X,lobbyLevel,72-p.s*21.966),V(X,lobbyLevel+1.81,72-p.s*10.731),'B2')
 }
 return null
}
