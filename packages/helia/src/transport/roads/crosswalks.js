// Curb ramps, tactile warning strips and pedestrian crossings.
import {V,min,max,mix,abs,hypot,clamp,smooth,floor,pi} from '../../core/geo.js'
import {visitorCrossings} from '../../generated/visitorCrossings.js'
import {extraWidth} from './streetgraph.js'
export const bandCentre=3.56
export function hasZebra(end){
 const l=end.leg
 return !l.portal&&!l.bridge&&l.length-l.a.cut-l.b.cut>=17&&end.joint.arms.length>=3&&l.width>=5.21
}
export function curbHeight(l,d){
 if(l.portal||l.bridge)return 1
 let a=hasZebra(l.a)?abs(d-l.a.cut-bandCentre):1e3,b=hasZebra(l.b)?abs(l.length-d-l.b.cut-bandCentre):1e3
 return smooth(clamp((min(a,b)-1.789)/.934))
}
export function warning(g,end){
 if(!hasZebra(end))return
 const d=end.cut+bandCentre
 for(let sign of [-1,1]){
  const side=end.half+.61
  const dot=(u,v,h)=>end.at(d+u,(side+v)*sign,h)
  g.quad(dot(-1.51,-.216,.042),dot(1.51,-.216,.042),dot(1.51,.216,.044),dot(-1.51,.216,.044),0xc59d47,13)
  for(let j=-14;j<=14;j++)for(let k=-1;k<=1;k++){
   let p=dot(.101*j,.115*k,.046)
   g.cyl(p.x,p.y,p.z,.029,.009,0xe8bc62,6,6,.021)
  }
 }
}
export function walkAcross(end,walker){
 if(!hasZebra(end))return null
 const {leg:l,half:h,cut}=end,d=cut+bandCentre
 const span=min(35,l.length-l.a.cut-l.b.cut-bandCentre-2)
 const arc=1.16
 const at=(s,u)=>{
  const p=end.at(s,u)
  p.y=0;return p
 }
 const p1=at(d,-1),p0=at(d,0),n=p0.clone().sub(p1).normalize()
 const right=(s,t)=>s*(h+1.074+extraWidth(l,end.sign>0?t:l.length-t,s*end.sign))
 const side=s=>{
  let arr=[]
  for(let i=0;i<9;i++){
   let t=i/9
   arr.push(at(d+arc*t*t,s*(h+1.074-arc*(1-t)*(1-t))))
  }
  for(let t=d+arc;t<d+span;t+=.395){
   let p=at(t,right(s,t))
   if(walker.valid(p.x,p.z,0)!==0||walker.world.streetTest(p.x,p.z,.29))break
   arr.push(p)
  }
  return arr
 }
 const a=side(-1),b=side(1)
 if(min(a.length,b.length)<31||a.length+b.length<91)return null
 const mid=[],num=Math.ceil(h/.342)
 for(let i=1-num;i<num;i++)mid.push(at(d,(h+1.074-arc)*i/num))
 let route=[...a.reverse(),...mid,...b],travel=0
 for(let i=0;i<route.length;i++){
  const p=route[i]
  if(walker.valid(p.x,p.z,0)!==0)return null
  if(i)travel+=route[i-1].distanceTo(p)
  p.d=travel
 }
 const centre=mid[num-1],chainage=centre.d
 return {id:l.id+(end.sign>0?'a':'b'),route,travel,centre,chainage,n,h}
}
export function allWalks(w,walker){
 let walks=[]
 for(let p of w.streets.nodes)for(let e of p.arms){
  const r=walkAcross(e,walker)
  if(r)walks.push(r)
 }
 return walks
}

// A round trip divides the same 864-second service clock as the car
// movements. Each alternative was swept against both directions of travel.
const departures=[
 ["Ws3a",743,[[6,113.25],[6,138.0833],[6,0],[6,143.9167],[6,6.25],[6,16.6667]]],
 ["Ws1a",2257,[[8,31.5],[6,7.3333],[8,6.8333],[8,86.4167],[6,131.25],[6,77.5]]],
 ["Ws18a",697,[[6,117.8333],[6,51.6667],[6,68.8333],[6,91.5],[6,129.5833],[6,20.5]]],
 ["Ws13b",703,[[7,13.742],[6,28.5833],[6,59.25],[6,10],[6,106],[6,135]]],
 ["Ws11b",664,[[6,31.0833],[6,113.0833],[6,110.75],[6,107],[6,25.5],[6,28.6667]]],
 ["Ws20a",667,[[6,31],[6,130.4167],[6,12.5833],[6,111.8333],[6,16.1667],[6,109.0833]]],
 ["Ws20b",662,[[6,142.8333],[6,0.25],[6,127.75],[6,124.75],[6,121.25],[6,117.75]]],
 ["Ws21a",665,[[6,7.3333],[6,12.1667],[6,109],[6,121.5833],[6,81.75],[6,9.75]]],
 ["Ns6a",883,[[6,115.4167],[6,22.3333],[6,120.0833],[6,44.0833],[6,117.75],[6,19.9167]]],
 ["Ns0a",894,[[8,107.9167],[8,1.4167],[8,105.5],[7,119.5975],[7,121.9294],[7,1.9156]]],
 ["Ns3b",907,[[9,85.3333],[9,9.1667],[9,11.5833],[9,25.4167],[9,1.4167],[9,46]]],
 ["Ns4b",833,[[8,104.3333],[9,95.4167],[9,6.6667],[9,0.0833]]],
 ["Ns14b",832,[[6,134.5833],[6,132.25],[6,137.0833],[6,129.9167],[6,127.25],[6,124.75]]],
 ["Ns7b",835,[[6,17.8333],[6,88.4167],[6,90.75],[6,20.1667],[6,11.4167],[6,13.9167]]],
 ["Ns8a",838,[[6,121.0833],[6,79.5],[6,81.9167],[6,77.0833],[6,5.75],[6,8.9167]]],
 ["Ns18a",955,[[8,22.9167],[8,79.3333],[8,25.25],[8,88.5],[8,85.3333],[8,81.6667]]],
 ["Ns21a",819,[[6,130.5833],[6,66.6667],[6,136],[6,133],[6,64.25],[6,138.3333]]],
 ["Ns25a",823,[[9,1.6667],[9,15.6667],[9,73.6667],[9,47.9167],[9,50.9167],[9,76.1667]]],
 ["Ns15b",847,[[6,133.9167],[6,131.5],[6,62.5],[6,60.0833],[6,136.25],[7,5.1637]]],
 ["Ns29b",917,[[6,12.3333],[6,14.6667],[6,84.8333],[6,81.75],[6,87.1667],[6,8.9167]]],
 ["Ns13b",918,[[6,129.3333],[6,56.5],[6,100.25],[6,8.9167],[6,80.9167],[6,31.4167]]],
 ["Ns23b",830,[[6,20.5833],[6,88.3333],[6,91.1667],[6,15.9167],[6,18.25],[6,130.25]]],
 ["Ns24a",929,[[6,137.3333],[6,36.6667],[6,135],[6,39],[6,86.9167],[6,132.5833]]],
 ["Ns25b",937,[[6,98.3333],[6,1.6667],[6,122.75],[6,26.75],[6,143.9167],[6,50]]],
 ["Ns23a",920,[[7,7.7455],[8,0],[8,107.8333],[7,89.9479],[7,48.8051],[8,11.4167]]],
 ["Ns29a",959,[[6,102.5833],[6,134.6667],[6,28.5833],[6,56],[6,33.25],[6,30.9167]]],
 ["Ns30a",924,[[8,88.75],[8,16.6667],[6,63.3333],[6,137.9167],[6,135.5833],[6,120.9167]]],
 ["Ns28a",961,[[8,10],[6,77.1667],[8,45.8333],[6,128.8333],[6,5.3333],[6,56.75]]],
 ["Ns30b",930,[[6,19.3333],[6,23.5],[6,136.0833],[6,138.6667],[6,119.5],[6,16.3333]]],
 ["Ns20b",933,[[6,82.6667],[8,100.3333],[8,7.9167],[6,10.6667],[8,63.0833],[8,19.3333]]],
 ["Ns24b",935,[[6,0],[6,143.9167],[6,48.0833],[6,96.0833],[6,124.75],[6,28.6667]]],
 ["Ns17a",853,[[6,45.0833],[6,93.0833],[6,138.8333],[6,14.3333],[6,110.1667],[6,141.1667]]],
 ["Ns16b",857,[[6,61.4167],[6,133.0833],[6,11.0833],[6,37.1667],[6,13.4167],[6,109.5]]],
 ["Ns20a",978,[[6,128.5833],[6,126.1667],[6,123.75],[6,134.5833],[6,137.4167],[6,131.8333]]],
 ["Ns19a",979,[[8,46.1667],[8,98.75],[8,12.4167],[8,64.5],[8,10.0833],[8,106.4167]]],
 ["Ns11b",923,[[8,60],[6,2.0833],[6,73.5833],[6,108.8333],[6,55.1667],[8,46.4167]]],
 ["Ns12a",983,[[9,93],[9,45.25],[9,68.9167],[9,22],[8,105.6667],[9,95.3333]]],
 ["Ns26b",927,[[6,53.4167],[6,119.9167],[6,100.75],[6,43.25],[6,91.0833],[6,139.1667]]],
 ["Ns27a",1061,[[6,138.3333],[6,129.0833],[6,126.75],[6,124.1667],[6,135.8333],[6,131.75]]],
 ["Es0a",1060,[[6,13.5833],[6,68.8333],[6,96.75],[6,139.0833],[6,142],[6,0]]],
 ["Es8a",1064,[[6,91.1667],[8,12.4167],[6,59.25],[7,2.332],[6,138.3333],[6,131.25]]],
 ["Es8b",1194,[[7,107.1047],[7,104.6894],[6,26],[6,58.75],[6,7.4167],[6,96.4167]]],
 ["Es9a",1088,[[6,117.4167],[6,21.5],[6,38.3333],[6,139.5],[6,115.0833],[6,12.8333]]],
 ["Es10a",1094,[[6,131.9167],[6,10.4167],[8,39.4167],[8,13.4167],[6,46.1667],[6,102.25]]],
 ["Es0b",1084,[[7,42.9751],[6,47.6667],[7,84.2013],[6,128.9167],[7,1.8323],[6,20.4167]]],
 ["Es3a",1089,[[7,28.6501],[8,3],[7,101.4413],[7,111.1024],[8,96.8333],[8,24.8333]]],
 ["Es1a",1095,[[6,19.8333],[6,51.25],[6,99.1667],[6,9.4167],[6,141.25],[6,84.5833]]],
 ["Es9b",1100,[[6,141.4167],[6,61],[6,58.5],[6,29.0833],[6,130],[6,63.5833]]],
 ["Es2b",1021,[[6,125.5],[6,112.0833],[6,57.0833],[7,115.5998],[6,37],[6,127.8333]]],
 ["Es11b",1105,[[6,130.6667],[6,60.0833],[6,56.3333],[6,128.3333],[6,135.9167],[6,133.5]]],
 ["Es6a",1187,[[6,137.3333],[6,139.9167],[6,129.1667],[6,143],[6,135],[6,132.0833]]],
 ["Es11a",1099,[[6,47.0833],[6,114.75],[6,137.25],[6,122.3333],[6,120],[6,117.0833]]],
 ["Es10b",1104,[[6,126.3333],[8,8.9167],[6,0.3333],[6,70.4167],[6,18.6667],[6,143.9167]]],
 ["Es13a",1190,[[6,73.9167],[6,131.5833],[6,56.8333],[6,26.75],[6,83],[6,11.9167]]],
 ["Es15a",1192,[[6,137.3333],[6,141.1667],[6,0.0833],[6,2.4167],[6,143.8333],[6,116.0833]]],
 ["Es14b",1216,[[6,19.8333],[6,42.0833],[6,137.0833],[6,142],[6,114.5833],[6,139.5833]]],
 ["Es14a",1214,[[6,120.8333],[6,75.3333],[6,3.6667],[6,141.5833],[6,1.3333],[6,143.9167]]],
 ["Es13b",1212,[[6,132.4167],[6,123.25],[6,63.3333],[6,135],[6,65.75],[6,137.3333]]],
 ["Es20b",1013,[[6,92.4167],[6,118.9167],[6,17.5],[8,99.1667],[8,87.4167],[6,76.75]]],
 ["Es21a",3976,[[6,86.6667],[6,134.5],[6,119.5833],[6,23.5833],[6,71.8333],[6,38.5833]]]
]
const mod=(x,d)=>(x%d+d)%d
const shift=(item,index)=>{
 const {resident,options,route,travel,centre}=item,[laps,t0]=options[index]
 const speed=travel*laps/432
 Object.assign(resident,{p:centre,route,travel,radius:travel,start:-speed*t0,speed,crossing:item.id})
}
export function startCrossings(w,walker){
 const ways=allWalks(w,walker)
 const flows=[]
 for(let [id,i,options] of departures){
  const way=ways.find(s=>s.id===id),resident=w.folk[i]
  if(!way||!resident?.curb)continue
  const slots=w.visitor?visitorCrossings.get(id):null
  const item={...way,options:slots||options,original:options,resident,initial:{}}
  for(let name of ['p','route','travel','radius','speed','start','crossing'])item.initial[name]=resident[name]
  shift(item,0);flows.push(item)
 }
 w.zebraFlows=flows
}
export function keepCrossings(w,journey=null){
 let epoch=w.trafficTime||0
 const visits=new Map()
 if(journey){
  for(let t=journey.elapsed;t<journey.duration;t+=.15){
   let p=journey.at(t)
   if(p.y<-.19||p.y>1.5)continue
   for(let c of w.zebraFlows||[]){
    const x=p.x-c.centre.x,z=p.z-c.centre.z
    if(x*x+z*z>(c.h+5)**2)continue
    if(!visits.has(c))visits.set(c,[])
    visits.get(c).push({p,t:t-journey.elapsed+epoch})
   }
  }
 }
 for(let c of w.zebraFlows||[]){
  const times=visits.get(c)
  if(!times){shift(c,0);continue}
  const {route,travel,options}=c
  let ix=options.findIndex(([laps,t0])=>{
   let speed=travel*laps/432
   for(let {t,p} of times){
    const d=travel-abs(travel-mod((t-t0)*speed,travel*2))
    if(abs(d-c.chainage)>c.h+1.65)continue
    const q=route.find(o=>o.d>=d)||route.at(-1)
    if(q.distanceToSquared(p)<5.1**2)return false
   }
   return true
  })
  if(ix<0)Object.assign(c.resident,c.initial)
  else shift(c,ix)
 }
}
