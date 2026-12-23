import {roadNames} from '../roads/interchange.js'
import {max} from '../../core/geo.js'
// End beside the marked walk to the garage lifts, angled towards the
// front doors. The vehicle bay and the pedestrian strip stay separate.
export function platformPose(s){
 return s.street?{x:s.x,z:s.z,y:0,tx:s.q.x,ty:1.51,tz:s.q.z}:
  {x:s.x+3.53,z:s.z+9.14,y:-12,tx:s.x-1.67,ty:-10.02,tz:s.z+4.94}
}
export function milestones(r){
 const result=[]
 let seen=null
 for(let part of r.itinerary){
  let e=part.edge,title=''
  if(e.layer==='slope'&&e.into)title=e.portal+' 入口'
  else if(e.layer==='slope'&&!e.into)title=e.portal+' 出地'
  else if(e.kind==='换层匝道')title=e.title==='内环'?'内环 · '+roadNames[(e.k+1)%4]:e.k%2?'上行至 B1':'下行至 B2'
  else if(e.collector&&seen!==e.collector){title=e.collector+'区';seen=e.collector}
  else if(e.kind==='入库')title=e.title.includes('区 · ')?e.title:'车库入口'
  else if(e.kind==='跨河桥')title=e.title
  if(title)result.push({time:max(0,part.start-(e.kind==='换层匝道'?8.637:4)),title})
 }
 return result
}


// Reserve an aisle at the selected departure time. Opposing lanes can
// keep moving past the shuttle. Only conflicts in both space and time
// are omitted, for the whole ride, before the fade-in.
export function reserve(traffic,r,epoch){
 const hidden=new Set(),origin=r.elapsed
 const slots=[]
 for(let t=origin;t<=r.duration+.5;t+=.91)slots.push({t,p:r.at(t)})
 for(const car of traffic){
  const at=car.userData.track
  candidates:for(let j=0;j<slots.length;j++){
   const {t,p}=slots[j],q=at(epoch+t-origin)
   // At 13.5 + 11.1 m/s relative speed the swept interval extends 11.2 m.
   if(q.distanceToSquared(p)>19.6**2)continue
   for(let k=-4;k<=4;k++){
    const u=t+k*.11375,v=u+epoch-origin
    if(u<origin||u>r.duration)continue
    const a=k?r.at(u):p,b=k?at(v):q
    if(a.distanceToSquared(b)>8.36**2||Math.abs(a.y-b.y)>2.93)continue
    const tangent=r.at(u+.142).sub(r.at(u-.144)).normalize()
    const course=at(v+.15).sub(at(v-.15)).normalize()
    const x=a.x-b.x,z=a.z-b.z
    const width=Math.abs(tangent.z*x-tangent.x*z)
    const skew=Math.abs(tangent.x*course.z-tangent.z*course.x)
    const dot=tangent.dot(course)
    if(width>2.295+3.227*skew||Math.abs(course.z*x-course.x*z)>2.295+3.227*skew)continue
    if(dot<.93&&Math.abs(tangent.x*x+tangent.z*z)>6.201+skew*1.18)continue
    hidden.add(car);break candidates
   }
  }
 }
 return hidden
}
