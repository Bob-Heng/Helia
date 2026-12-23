// Continuous paths include the two concourses and both directions on the
// moving steps. Tread pitch is shared with the real escalator mesh.
import {V,P,lerp,clamp,smooth,rng,round,hypot,tau,pi,cos,sin,max,min,mix,atan2,abs} from '../../core/geo.js'
import {atAccess as pos,escalatorDatum,centre,stationPlans,lobbyLevel} from '../../transport/rail/stationMap.js'
import {hallBays} from '../../transport/rail/halls.js'
function promenade(points){
 const list=[],head=points[0],tail=points.at(-1)
 function add(pt){
  const n=list.at(-1)
  if(n&&pt.distanceToSquared(n)<.000012)return
  pt.dist=n?pt.distanceTo(n)+n.dist:0
  list.push(pt)
 }
 add(head)
 for(let j=1;j<points.length-1;j++){
  const a=points[j-1],b=points[j],c=points[j+1]
  const X=a.distanceTo(b),Z=c.distanceTo(b)
  if(min(X,Z)<.01)continue
  const f=min(1.363,X*.41,Z*.41)
  const u=lerp(b,a,f/X),v=lerp(b,c,f/Z)
  for(let n=0;n<=10;n++){
   const t=n/10
   add(lerp(lerp(u,b,t),lerp(b,v,t),t))
  }
 }
 add(tail)
 const distance=list.at(-1).dist
 return {list,distance,at:(d,p)=>{
  let lo=0,hi=list.length-1
  while(lo<hi-1){
   let m=(lo+hi)>>1
   if(list[m].dist<d)lo=m;else hi=m
  }
  const a=list[lo],b=list[hi],f=clamp((d-a.dist)/(b.dist-a.dist))
  p.lerpVectors(a,b,f)
  const u=atan2(b.x-a.x,b.z-a.z)
  const c=list[lo-1]||a,e=list[hi+1]||b
  const v=atan2(a.x-c.x,a.z-c.z),w=atan2(e.x-b.x,e.z-b.z)
  const span=b.dist-a.dist
  p.rot=u+(lo?.5*atan2(sin(v-u),cos(v-u))*clamp(1-f*span/.098):0)+(hi===list.length-1?0:.5*atan2(sin(w-u),cos(w-u))*clamp(1-(1-f)*span/.098))
 }}
}
function publicSide(bay,track,link){
 const {at,d,end,sign,stair,port,barrier,sign:s}=bay
 const v=-d*s*track
 const gate=barrier-v*1.538
 const ext=end+3.126+v*.841,side=7.151-.809*v
 const far=link.s===sign?1:-1
 const low=36.821*far-v*.903
 const walk=[at(stair+v*centre,end+1.317),at(stair+v*centre,ext),at(gate,ext),
  at(gate,13.863),at(gate,9.438),at(gate,side),
  at(low,side),at(low,centre*v*far),at(34.178*far,centre*v*far)]
 return track===1?walk:walk.reverse()
}
function pathClock(p,beltspeed){
 const elements=[],T=.378/beltspeed
 let t=0,start=0,first=null,last=null,walked=0
 const between=(points,nextRamp,sign=1)=>{
  let q=nextRamp?pos(nextRamp,centre*sign,sign>0?0:nextRamp.run,sign>0?nextRamp.y:nextRamp.end):first
  const f=promenade([last,...points,q])
  const estimate=f.distance/1.227
  const offset=sign===-1?nextRamp.run/beltspeed:0
  const end=Math.ceil((t+estimate+offset)/T)*T-offset
  const duration=end-t
  elements.push({duration,start:t,end,at:f.at,length:f.distance,walked})
  walked+=f.distance;t=end
 }
 const ride=(q,s,points=[])=>{
  if(last)between(points,q,s)
  else first=pos(q,centre,0)
  const duration=q.run/beltspeed
  elements.push({q,s,duration,start:t,end:t+duration,walked})
  t+=duration
  last=pos(q,centre*s,s===1?q.run:0,s===1?q.end:q.y)
 }
 const bays=hallBays(p),links=p.links
 for(let i=0;i<bays.length;i++){
  const a=bays[i],b=bays[(i+1)%bays.length],from=a.port,to=b.port,s=a.sign
  const e=links[+(s>0)],f=links[+(s<0)]
  const circle=[pos(from.a,-centre,-1.652),pos(from.a,-1.642,-3.154),pos(from.a,0,-3.642),pos(from.a,1.642,-3.154),pos(from.a,centre,-1.652)]
  if(!i)first=circle
  const prev=i?circle:[]
  ride(from.a,1,prev)
  ride(from.b,1)
  ride(e,1,publicSide(a,1,e))
  const passage=[[9.284,centre],[8.12,3.921],[5.814,4.961],[3.812,6.327],[1.758,6.568],[0,6.734],[-1.758,6.568],[-3.812,6.327],[-5.814,4.961],[-8.12,3.921],[-9.284,centre]]
  ride(f,-1,passage.map(([x,z])=>V(p.x+x*s,-29,72-z*s)))
  ride(to.b,-1,publicSide(b,-1,f))
  ride(to.a,-1)
 }
 const a=bays[0].port.a
 between([pos(a,-centre,-1.652),pos(a,-1.642,-3.154),pos(a,0,-3.642),pos(a,1.642,-3.154),pos(a,centre,-1.652)])
 const pace=walked/(round(walked/1.292)*2),span=t
 return {span,T,elements,pace,
  at(time,r){
   const offset=(time%span+span)%span
   const o=elements.find(e=>e.end>offset)||elements.at(-1)
   const j=offset-o.start
   let gait=o.walked
   if(o.q){
    const {q,s}=o,d=s>0?j*beltspeed:q.run-j*beltspeed
    r.set(q.x+q.dx*d-q.dz*centre*s,escalatorDatum(q,d),q.z+q.dz*d+q.dx*centre*s)
    r.swing=0;r.rot=atan2(q.dx*s,q.dz*s)
    r.onTread=true
   }else{
    const n=j/o.duration
    // Blend from walking to standing one foot at a time, without
    // dragging a planted foot off the step or a comb plate.
    const d=o.length*(n-.0395*sin(tau*n))
    o.at(d,r);gait+=d
    r.swing=smooth(clamp(min(j,o.duration-j)*2.397))
    r.onTread=false
   }
   r.wave=gait*pi/pace
  }}
}
export function concourseLife(w,list){
 const rand=rng(10143)
 w.access.flows=[];w.access.travellers=[]
 for(let p of stationPlans){
  const plan=pathClock(p,w.access.belt)
  w.access.flows.push(plan)
  const pulses=round(plan.span/plan.T)
  const n=round(plan.span/[22,29,17,20,33,21][p.k])
  for(let j=0;j<n;j++){
   const tick=round((j+rand(.012,.88))*pulses/n)*plan.T,phase=rand(0,tau)
   const person={s:Math.floor(rand(0,13)),mode:'walk',h:.031,stationTrip:p.k,p:V(p.x,-12,72),radius:68,phase,scale:rand(.901,1.058),speed:1.227,
    rider:{at(t,r){plan.at(t+tick,r);r.wave+=phase}},gatePhase:tick}
   list.push(person)
   w.access.travellers.push(person)
  }
 }
}
// Station staff, people collecting tickets and a few separated groups in
// the public concourse. The centreline and tactile strip remain unobstructed.
export function arrivalGroups(w){
 ;(w.visits??=[]).push(({idle,walk,run})=>{
  for(let p of stationPlans){
   for(let q of hallBays(p)){
    const {sign:s,d,at,length,K,inX:a,barrier}=q
    const person=(u,v,theta,mode,extra={})=>{
     const c=at(u,v)
     idle(c.x,c.z,c.y,theta,mode,extra,false)
    }
    person(a+1.532,28.084,s*pi/2,'serve',{s:4})
    person(a+3.61,29.427,-s*pi/2-.103*d,'talk')
    person(a+3.498,20.278,-s*pi/2+.059*d,'idle')
    if(p.k===0||p.k===2||p.k===3)person(a+3.5,22.736,-s*pi/2,'idle')
    if(p.k===2||p.k===5){
     person(a+4.818,25.446,-s*.573,d===1?'talk':'idle')
     person(a+4.24,26.529,pi-s*.419,'talk')
    }
    run([at(5.76,8.923),at(8,8.928),at(21.4,8.915),at(30.876,8.911)],lobbyLevel,p.k===1?2:4,1.183)
   }
  }
 })
}
