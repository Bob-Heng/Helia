import * as T from 'three'
import {V,Batch,rng,abs,sin,cos,atan2,min,max,pi,floor,clamp} from '../../core/geo.js'
import {fleet,wheel,electric,motorist} from './ev.js'
import {vehiclePath} from '../roads/interchange.js'
import {spanServices,bankTimes} from '../../generated/coastRuns.js'
import {visitorRuns} from '../../generated/visitorRuns.js'
import {services} from './streetRuns.js'

const palette=[0xc5c5bb,0x476965,0x6a707a,0xdac39a,0x51858b,0x1f465a,0xcb7338,0x327775,0xb6c3bb,0x894841,0x388087,0xd8e4e5,0x414b5b,0x66826e,0xd6a441,0xe4ded1,0x7b9cab,0x606251]
function models(w){
 const rolling=new Map()
 return palette.map((paint,i)=>{
  const id=(i*3+floor(i/5))%5
  const [L,track,axle,r]=fleet[id]
  const body=new Batch(w);electric(body,id,paint,true);motorist(body,id,i)
  let tires=[]
  for(let sign of [-1,1]){
   const key=id+sign*20
   if(!rolling.has(key)){
    const batch=new Batch(w)
    wheel(batch,0,0,r,sign,id)
    rolling.set(key,batch.geo().translate(0,-r,0))
   }
   for(let s of [-1,1])tires.push({geometry:rolling.get(key),p:V(s*axle,r,sign*track),front:s>0})
  }
  const g=new Batch(w)
  const patch=(x,y,z,l,r,k)=>g.quad(V(x-l,y,z-r),V(x-l,y,z+r),V(x+l,y,z+r),V(x+l,y,z-r),0xffffff,k)
  patch(0,.038,0,L*1.29,1.347,37)
  for(let sign of [-1,1])patch(L+2.75,.052,sign*.791,4.82,1.75,38)
  return {body:body.geo(),id,shadow:g.geo(),tires,axle,r}
 })
}
function sampler(path,network){
 const edges=path.map(i=>network.edges[i])
 if(edges.some((e,j)=>!e||e.b!==edges[(j+1)%edges.length].a))throw Error('Changed street service '+path.join('/'))
 const ride=vehiclePath(edges,true)
 return ride
}
function newCar(w,kit,ride,lap,phase,index){
 const {id,body,tires,shadow,axle,r}=kit,L=ride.L
 const speed=L/lap
 const u=t=>(t+phase+lap)%lap*speed
 const track=t=>ride.at(u(t))
 const car=w.add(new T.Mesh(body,w.material('main')),'park','街区电动汽车 '+index,{vehicle:true,street:true,dynamic:true,through:true,noShadow:true,dist:243,track})
 car.userData.streets=new Set(ride.edges.map(e=>e.street).filter(Boolean))
 car.rotation.order='YXZ'
 const rims=tires.map(({geometry,p,front})=>{
  let o=new T.Mesh(geometry,w.material('main'))
  o.position.copy(p);o.rotation.order='YXZ'
  car.add(o)
  return o
 })
 const contact=new T.Mesh(shadow,w.material('shade'))
 car.add(contact)
 car.userData.update=t=>{
  const at=u(t),p=ride.at(at)
  let velocity=track(t+.094).sub(track(t-.094)),heading=atan2(velocity.z,velocity.x)
  car.position.copy(p)
  car.rotation.y=-heading;car.rotation.z=Math.asin(velocity.clone().normalize().y)
  car.userData.layer=p.y<-.139?'roads':'park'
  car.userData.portal=p.y<0&&p.y> -6.2
  if(!w.cinema&&w.viewer&&w.viewer.distanceToSquared(p)>73000)return
  const prev=track(t-.387),next=track(t+.387)
  const left=atan2(p.z-prev.z,p.x-prev.x),right=atan2(next.z-p.z,next.x-p.x)
  const arc=atan2(sin(left-right),cos(left-right))/max(.53,prev.distanceTo(next)*.5)
  const steer=clamp(Math.atan(2*axle*arc),-.575,.575)
  const s=ride.metresAt(at)+ride.length*floor((t+phase)/lap)
  for(let i=0;i<rims.length;i++){
   let o=rims[i]
   o.rotation.y=tires[i].front?steer:0
   o.rotation.z=-s/r
  }
 }
 return car
}
export function cityTraffic(w){
 const kits=models(w),rand=rng(43946),cars=[]
 const trips=w.network.wide?services.map(([lap,,times],i)=>[lap,visitorRuns[i],bankTimes.get(i)||times]).concat(spanServices):services
 for(let [lap,ids,times] of trips){
  const route=sampler(ids,w.network)
  for(let offset of times){
   const car=newCar(w,kits[floor(rand()*kits.length)],route,lap,offset,cars.length+1)
   w.traffic.push(car);cars.push(car)
  }
 }
 const tick=t=>{for(let car of cars)car.userData.update(t)}
 tick(0)
 w.ticks.push(tick)
 w.cityCars=cars
}
