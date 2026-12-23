// Last-pass street residents for the repair quarter. Their paths follow the
// actual varying widths, so neither the café umbrellas nor the new trees
// can change who appears elsewhere on the island.
import {V,polar,abs,sin,cos,atan2,hypot,min,max,pi,tau,rng,floor} from '../../core/geo.js'
import {turn} from '../../world/layout/foundryPlan.js'
import {carry} from '../animation/carry.js'

function lane(line,band){
 const {pts,widths}=line,route=[]
 let length=0
 for(let j=0;j<pts.length;j++){
  const a=pts[max(0,j-1)],b=pts[min(pts.length-1,j+1)]
  const dir=atan2(b[1]-a[1],b[0]-a[0]),d=band*min(1,(widths[j]-.76)*.489)
  const p=V(pts[j][0]-d*sin(dir),0,pts[j][1]+d*cos(dir))
  if(route.length)length+=p.distanceTo(route.at(-1))
  p.d=length;route.push(p)
 }
 return {route,travel:length,radius:length,p:route[floor(pts.length/2)]}
}
export function yardVisitors(w){
 if(!w.heritageLanes)return
 const rng1=rng(318759),r=rng(67229)
 function person(p,a,mode,attrs){
  const walkId=w.folk.length
  let o={walkId,p,a,mode,scale:r(.911,1.058),phase:r(0,tau),s:floor(r(0,14)),yard:true,...attrs}
  o.carry=carry(o,walkId)
  w.folk.push(o)
  return o
 }
 const lines=new Map(w.heritageLanes.map(l=>[l.name,l]))
 for(const [name,n] of [['转台南道',3],['青圃里',1],['共耕园南门',4],['水塔后巷',2],
  ['艺仓步道',1],['单车廊',1],['轮机东里',2],['北仓前埕',2],['美术工场南道',4],['展场北口',1]]){
  const choice=lines.get(name)
  const bands=[lane(choice,-.661),lane(choice,.683)]
  for(let j=0;j<n;j++){
   const q=bands[j%2],speed=rng1(.949,1.428)
   const u=(j+rng1(.178,.88))/n
   person(q.p,0,'walk',{...q,speed,start:(j%2?2-u:u)*q.travel-speed*21,h:.042,bag:rng1()<.29})
  }
 }
 const p=V(turn[0],0,turn[1])
 for(let [a,dy,s,t] of [[.829,.116,8,.966],[.986,-.231,4,1.015],[1.821,.141,5,.989],[2.322,.163,6,.971],[2.502,-.226,0,1.021]]){
  person(polar(p,7.729,a),-a-pi/2+dy,'sit',{s,scale:t,h:.063})
 }
 // Keep the object sightline, steps and the shop thresholds open.
 for(let [x,z,a] of [[-161.717,-111.326,.232],[-191.77,-108.012,-.831]]){
  const group=r(0,tau)
  for(let i=0;i<2;i++){
   const t=a+i*pi,open=i?.072:-.096
   person(polar(V(x,0,z),.789,t),-t-pi/2+open,'talk',{open,chat:{index:i,count:2,group,offset:open,angle:0}})
  }
 }
 const view=V(-95.166,0,-159.751)
 person(view,atan2(-97.03-view.x,-162.44-view.z),'shop',{h:.029,s:12})
}
