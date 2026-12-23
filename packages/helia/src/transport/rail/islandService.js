// N2 runs as a four-car reversible set. The station, train, passengers,
// information display and camera all sample one timetable in metres/seconds.
import {clamp,sin,cos,pi,mix,smooth,min,abs} from '../../core/geo.js'
import {carPitch,doorCentre} from './platform.js'
import {strideLength} from '../../people/animation/rhythm.js'

export const level=10.2,railLevel=level-.7195,centre=-39
export const termini=[-270,-746]
export const halfTrain=carPitch*1.5
export const run=termini[0]-termini[1]
export const thresholds=Array.from({length:8},(_,j)=>(Math.floor(j/2)-1.5)*carPitch+(j%2?1:-1)*doorCentre)
const hop=41,still=hop*.18
const mod=(x,p)=>(x%p+p)%p
const ease=(v,a,b)=>smooth(clamp((v-a)/(b-a)))
const gate=(v,a,b,c,d)=>ease(v,a,b)*ease(v,d,c)
export function journeyAt(t){
 const h=mod(t,hop*2),end=h>=hop?1:0,time=h-hop*end
 const p=clamp((time-still)/(hop-still))
 const progress=smooth(p),from=termini[end],to=termini[1-end]
 const z=mix(from,to,progress)
 const velocity=(to-from)*6*p*(1-p)/(hop-still)
 const opening=gate(time,.423,1.516,5.921,7.056)
 return {end,time,z,opening,velocity,position:termini[0]-z+halfTrain}
}
// A gently eased constant walking speed in the door lane. Stand clear of the
// other side of the opening before turning. Each party has its own door.
const duration=4.081,release=1.684,runup=.426
const waiting=-34.416,aboard=-39.368
const speed=(waiting-aboard)/(duration-runup)
function crossing(u){
 const at=clamp(u,0,duration),d=min(at,duration-at)
 const f=d/runup
 const round=d<runup?d*f*f*(1-.5*f):d-.5*runup
 return (at>duration/2?duration-runup-round:round)*speed
}
export function throughPassengers(w,idle){
 if(!w.shuttle)return
 for(let j=0;j<4;j++){
  for(let n=0;n<3;n++){
   const side=(n+j)%2?1:-1
   const z=(j-1.5)*carPitch+[-1.725,.575,1.725][n]
   const link={seat:true,side,z}
   if(w.highRails)link.service=w.highRails.N2
   idle(centre+side*1.185,-508,level,-side*pi/2,'sit',{link,radius:282,h:.004,
    s:[10,2,11,8,6,12,0,1,3,5,2,9][j*3+n],scale:.923+.046*sin(j*3.41+n+1)},false)
  }
 }
 // Every third departure starts the reverse journey. Before it does, the
 // returning commuters can wait on the opposite platform whilst two trains
 // arrive. Independently staged openings keep the paths disjoint.
 for(let [j,cycle] of [0,1,0,2,0,2,1,2].entries()){
  const link={seat:false,start:cycle*82,z:thresholds[j],door:j}
  if(w.highRails)link.service=w.highRails.N2
  idle(waiting,-508,level,-pi*.5,'walk',{link,radius:281,h:.005,speed,
   s:[8,12,1,10,5,2,0,11][j],scale:.92+.033*cos(j*1.293),bag:j===3||j===4},false)
 }
}
export function onShuttle(o,t,p){
 const d=o.link
 if(d.service)t-=d.service.delay
 if(d.local)return d.local(o,t,p)
 const s=journeyAt(t)
 p.rail=s
 if(d.seat){
  p.set(o.p.x,level,s.z+d.z)
  p.rot=o.a;p.swing=0;p.wave=o.phase+1.81*t
  p.onboard=true
  return
 }
 const journey=mod(t-d.start,246),leg=journey>=123?1:0,elapsed=journey-leg*123
 const boarding=elapsed<hop
 const u=elapsed-(boarding?0:hop)-release
 const along=crossing(u),metres=waiting-aboard
 const step=strideLength(o),turnDist=Math.round((metres+1.28)/step)*step-metres
 const x=boarding?waiting-along:aboard+along
 let q=boarding?along:metres+along
 let turn=boarding?-pi*.5:pi*.5
 const aboardNow=x<centre+1.7
 let amount=smooth(clamp(min(u,duration-u)/runup))
 if(boarding){
  const v=ease(u,duration+.048,duration+1.362)
  turn+=pi*v;amount+=.388*sin(pi*v)
  q+=v*turnDist
 }else{
  q+=turnDist
  const v=ease(u,duration+1.294,duration+2.784)
  turn-=pi*v;amount+=.358*sin(pi*v)
  q+=v*turnDist
 }
 p.swing=amount
 p.wave=o.phase+pi*q/step
 p.rot=turn
 p.onboard=aboardNow
 p.set(x,level,(aboardNow?s.z:termini[boarding?leg:1-leg])+d.z)
}
export function shuttleLook(o,p,t){
 const d=o.link,a=p.action,s=p.rail
 if(!p.onboard){
  // Approach is audible first. A glance down the track precedes the
  // movement to the door, and the eyes then settle on its centre.
  const end=p.z< -500?1:0
  const incoming=end!==s.end
  if(incoming){
   const lead=gate(s.time,hop-10.08-.473*sin(a.seed),hop-7.69,hop-3.122,hop-.427)
   const head=gate(s.time,hop-9.92-.473*sin(a.seed),hop-7.488,hop-2.946,hop-.373)
   const point=s.z+(end===1?-1:1)*(halfTrain+6.83)-p.z
   const side=.916*Math.tanh(point/7.87)
   a.gaze=mix(a.gaze,side,head)
   a.turn+=side*.366*head
   a.contactYaw+=side*.125*lead
   a.transfer+=.267*side*head
   a.nod+=.058*head
  }
  return
 }
 const braking=ease(s.time,hop-4.26,hop-.835)*ease(s.time,hop,hop-.143)
 const leaving=gate(s.time,still,still+.983,still+2.681,still+6.79)
 const side=s.end?1:-1
 const sway=side*(.053*braking-.031*leaving)+sin(t*2.87+a.seed)*.009*s.velocity/18
 a.transfer+=sway*5.51
 a.flex+=sway*.416
 a.turn+=sway*.875
 a.nod+=abs(sway)*.59
 if(!d.seat){
  a.gaze+=side*.163*braking
  a.incline+=.047*braking
 }
}
