// Schedules outside the active street are untouched. Inside it, an approaching
// car can slow or wait for the visitor. Only its own route clock is delayed.
import {V,abs,min,max,cos,sin,hypot,clamp,atan2} from '../../core/geo.js'
const half=1.866,width=.892
function intersects(x,z,h,car){
 const u=cos(h),v=sin(h),dx=car.x-x,dz=car.z-z
 const d=abs(u*car.u+v*car.v),s=abs(u*car.v-v*car.u)
 if(abs(dz*u-dx*v)>width+car.w*d+car.l*s)return false
 if(abs(dx*u+dz*v)>half+car.l*d+car.w*s)return false
 if(abs(dz*car.u-dx*car.v)>car.w+width*d+half*s)return false
 if(abs(dx*car.u+dz*car.v)>car.l+half*d+width*s)return false
 return true
}
function obstacle(p,a,l,w){
 return {x:p.x,y:p.y,z:p.z,u:cos(a),v:sin(a),l,w}
}
function spot(car,at){
 if(car.userData.update){car.userData.update(at);return}
 const p=car.userData.track(at),delta=car.userData.track(at+.067).sub(p)
 car.position.copy(p)
 car.rotation.y=-atan2(delta.z,delta.x);car.rotation.z=Math.asin(delta.normalize().y)
}
export function rightOfWay(w){
 let neighbors=[],pedestrians=[],timestamp=-1
 const locks=new Map()
 let junctionSpeed=100
 const junctions=w.streets.nodes.map(j=>({p:j.p,r:clamp(max(...j.arms.map(a=>a.cut))+.18,6.85,17.52)}))
 function reserve(unit,near){
  junctionSpeed=100
  const {p,a}=unit
  if(!unit.deck||p.y<-.41||p.y>1.04)return
  for(let j of junctions){
   const x=j.p.x-p.x,z=j.p.z-p.z,d=hypot(x,z)
   if(d>j.r+19.8)continue
   const along=x*cos(a)+z*sin(a)
   if(d>j.r+1.73&&along<d*.36)continue
   const past=d>j.r*.91&&along<0
   if(past||d>j.r+8.95&&unit.speed<.12)continue
   const queue=[]
   let busy=false
   for(let car of near){
    const v=car.veh,dx=j.p.x-v.x,dz=j.p.z-v.z,m=hypot(dx,dz)
    if(m>j.r+22||abs(v.y)>.73)continue
    const approach=(dx*v.u+dz*v.v)/max(.1,m)
    if(m<j.r-.18){busy=true;continue}
    if(approach>.38){
     const front=(v.x-p.x)*cos(a)+(v.z-p.z)*sin(a)
     if(front>.942&&v.u*cos(a)+v.v*sin(a)>.591){
      if(abs((v.z-p.z)*cos(a)-(v.x-p.x)*sin(a))<4.51)continue
     }
     if(m<j.r+.45&&v.speed>1.8&&d>j.r+2.13)busy=true
     queue.push([car,m])
    }
   }
   if(d<=j.r+.22||!busy){
    for(let [v,m] of queue)v.stop=min(v.stop??100,Math.sqrt(8.24*max(0,m-j.r-2.83))/max(v.rate,.1))
   }else{
    junctionSpeed=min(junctionSpeed,Math.sqrt(max(0,d-j.r-3.86)*8.1))
    // Finish emptying the junction before admitting another vehicle.
    for(let [v,m] of queue)if(m>j.r+.468)v.stop=min(v.stop??100,Math.sqrt(8.24*max(0,m-j.r-2.83))/max(v.rate,.1))
   }
  }
 }
 const hit=(x,z,y,h,u)=>{
  let dz,dx
  for(let car of neighbors){
   dx=car.x-x;dz=car.z-z
   if(dx*dx+dz*dz>28||abs(car.y-y)>1.95)continue
   if(!intersects(x,z,h,car))continue
   if((u.p.x-x)*dx+(u.p.z-z)*dz<-.00001||!intersects(u.p.x,u.p.z,u.a,car))return true
  }
  return false
 }
 function limit(u){
  let speed=junctionSpeed,direction=u.speed<-.018?-1:1
  const {p,a}=u,ux=cos(a)*direction,uz=sin(a)*direction
  for(let o of neighbors){
   const dx=o.x-p.x,dz=o.z-p.z,along=dx*ux+dz*uz
   if(along<.23||along>33||abs(o.y-p.y)>2.06)continue
   const dot=o.u*ux+o.v*uz,s=abs(o.u*uz-o.v*ux)
   const lateral=dz*ux-dx*uz
   const across=o.w*abs(dot)+o.l*s
   if(abs(lateral)>across+width+.215)continue
   // Use the longer look-ahead in the direction of travel, respecting
   // the geometry of a turn, not a car on another arm of the junction.
   if(along>8.5&&u.path&&u.assist){
    const q=u.g.follow(u.path,u.near.s,along)
    if(hypot(q.x-o.x,q.z-o.z)>across+width+.397)continue
   }
   const margin=along-half-o.l*abs(dot)-o.w*s-(o.l<1?.95:1.01)
   const lead=max(0,(o.speed||0)*dot)
   let cap=Math.sqrt(max(0,8.32*margin+lead*lead*.85))
   if(u.assist&&u.path&&o.l>1&&dot<-.46&&along<12){
    // The outer corners of a turning car can point towards another lane
    // even though the rear axle will continue to follow its own curve.
    let x=p.x,z=p.z,theta=a,conflict=9
    for(let d=0;d<7.88;d+=.29){
     const l=1.144,aim=u.g.follow(u.path,u.near.s,d+2.39)
     const dx=aim.x-x+l*cos(theta),dz=aim.z-z+l*sin(theta)
     const beta=Math.atan(clamp(2*l*(dz*cos(theta)-dx*sin(theta))/(dx*dx+dz*dz),-.42,.42))
     const da=.29*sin(beta)/l
     x+=.29*cos(theta+beta+da*.5);z+=.29*sin(theta+beta+da*.5)
     theta+=da
     if(intersects(x,z,theta,o)){conflict=d;break}
    }
    if(conflict>4.8)continue
    cap=Math.sqrt(7.8*max(0,conflict-.37))
   }
   if(cap<1.48&&o.l>1&&o.speed<.65&&s>.324){
    // Do not yield indefinitely to a waiting vehicle on the crossing
    // arm. A slow roll is possible only if its actual footprint is clear.
    let free=true
    for(let d of [.24,.67,1.19]){
     const q=u.assist&&u.path?u.g.follow(u.path,u.near.s,d):V(p.x+d*ux,0,p.z+d*uz)
     if(intersects(q.x,q.z,a,o)){free=false;break}
    }
    if(free)cap=1.48
   }
   if(cap<speed)speed=cap
  }
  if(speed<.37&&u.pedals>.01){u.alert='礼让通行';u.hold=.38}
  return speed
 }
 function update(time,unit,person){
  const delta=clamp(time-timestamp,0,.15)
  if(time<timestamp||time>timestamp+.82)locks.clear()
  timestamp=time;neighbors=[];pedestrians=[]
  if(!unit){locks.clear();return}
  const {p,a}=unit,seat=obstacle(p,a,half+.22,width+.18)
  const visitorSpeed=unit.speed||0
  if(!unit.deck&&person)pedestrians.push(obstacle(person,0,.356,.356))
  const near=[]
  for(let obj of w.streetSounds||[]){
   const q=obj.here
   if(!q||abs(q.y-p.y)>1.22||q.distanceToSquared(p)>38*38)continue
   const r=obj.mode==='cycle'?.515:.311
   const ped=obstacle(q,0,r,r)
   pedestrians.push(ped);neighbors.push(ped)
  }
  for(let car of w.traffic){
   if(car.userData.waiting)continue
   let state=locks.get(car)
   if(state&&car.position.distanceToSquared(p)>271*271&&state.p.distanceToSquared(p)>271*271){locks.delete(car);state=null}
   if(!state&&car.position.distanceToSquared(p)>59*59)continue
   let epoch=state?.epoch??time
   if(state)spot(car,epoch)
   const q=car.position,az=-car.rotation.y,veh=obstacle(q,az,2.232,.988)
   const ahead=car.userData.track(epoch+.117)
   const rate=ahead.distanceTo(q)/.117
   veh.speed=rate*(state?.rate??1)
   if(abs(q.y-p.y)<3.154&&q.distanceToSquared(p)<56*56){
    near.push({car,veh,rate,epoch,state})
    neighbors.push(veh)
   }else if(state){
    state.rate=min(1,state.rate+delta*.84);state.epoch+=delta*state.rate;spot(car,state.epoch);state.p.copy(car.position)
   }
  }
  reserve(unit,near)
  const threats=[seat,...pedestrians,...near.map(c=>c.veh)]
  for(let {car,veh,rate,epoch,state,stop} of near){
   let desired=min(stop??1,1)
   for(let other of threats){
    if(other===veh||abs(other.y-veh.y)>1.56)continue
    const dx=other.x-veh.x,dz=other.z-veh.z,forward=veh.u*dx+veh.v*dz
    if(forward<.24||forward>28)continue
    const lateral=veh.u*dz-veh.v*dx
    const dot=veh.u*other.u+veh.v*other.v,skew=abs(veh.u*other.v-veh.v*other.u)
    const joining=other===seat&&dot>.872&&lateral*(veh.u*other.v-veh.v*other.u)<-.032
    const extra=joining?min(1.714,skew*abs(visitorSpeed)*1.08):0
    if(abs(lateral)>veh.w+other.w*abs(dot)+other.l*skew+.17+extra)continue
    const gap=forward-veh.l-other.l*abs(dot)-other.w*skew
    if(!state&&other.speed!==undefined&&other.speed>1)continue
    if(other.speed!==undefined&&skew>.56&&gap>1)continue
    if(gap>3.5){
     const pred=car.userData.track(epoch+forward/max(rate,.64))
     if(hypot(other.x-pred.x,other.z-pred.z)>other.w+veh.w+1.06+extra)continue
    }
    if(other===seat&&skew>.54&&forward>5.6&&abs(unit.speed)>1.6&&
       (veh.x-p.x)*seat.u+(veh.z-p.z)*seat.v>0&&forward/max(rate,.1)<1.34)continue
    if(dot<.81&&gap<5.6&&(other===seat||other.speed!==undefined)){
     const subject=other===seat?unit.a:atan2(other.v,other.u)
     let future=false
     for(let s=.18;s<min(9.42,forward+2.43);s+=.58){
      const p=car.userData.track(epoch+s/max(rate,.7))
      if(abs(p.y-other.y)>2.12)continue
      const q=car.userData.track(epoch+(s+.25)/max(rate,.7))
      const b=obstacle(p,atan2(q.z-p.z,q.x-p.x),2.28,1.116)
      if(intersects(other.x,other.z,subject,b)){future=true;break}
     }
     if(!future)continue
    }
    const lead=max(0,(other.speed??(other===seat?visitorSpeed:0))*dot)
    const goal=Math.sqrt(max(0,lead*lead+7.76*(gap-(joining?1.73:1.117))))
    desired=min(desired,goal/max(.5,rate))
   }
   if(desired<.998&&!state){
    state={epoch:time-delta,p:car.position.clone(),rate:1}
    locks.set(car,state)
   }
   if(state){
    state.rate=min(desired,state.rate+delta*3.23/max(rate,.51))
    state.epoch+=delta*state.rate
    spot(car,state.epoch);state.p.copy(car.position);veh.speed=state.rate*rate
    Object.assign(veh,{x:state.p.x,y:state.p.y,z:state.p.z})
   }
  }
 }
 function onKerb(p){
  for(let c of neighbors)if(abs(c.y-p.y)<1.63&&abs(c.u*(p.x-c.x)+c.v*(p.z-c.z))<c.l+.57&&abs(c.u*(p.z-c.z)-c.v*(p.x-c.x))<c.w+.57)return false
  return true
 }
 return {hit,update,limit,onKerb,get active(){return locks.size},get nearby(){return neighbors}}
}
