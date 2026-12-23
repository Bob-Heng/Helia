import {routeLights} from './carriage.js'
import {screenLine,rollingDoors,carPitch,trackOffset,metroDatum,linePosition} from './platform.js'
import {metroFloor,waiting} from './transitArt.js'
import {axisM,terminals} from '../../world/layout/delta.js'
import {V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import {nodes,axis} from '../../world/layout/plan.js'
import {lift} from '../../world/architecture/architecture.js'

import {viaduct} from './guideway.js'
import {unit,bogey} from './rollingstock.js'
export function makeTrain(w,layer,key,c,length,at,direction=1){
 let objects=[],trucks=[]
 const pivots=key.startsWith('海环线 ')
 for(let i=0;i<length;i++){
  let obj=w.chunk(layer,key,g=>unit(g,c,i===0,i===length-1,key,i,false,direction),{dynamic:true,railCar:true})
  objects.push(obj)
  if(pivots)for(let j of [-1,1]){
   const tag=key+' · '+(i+1)+(j<0?' 后':' 前')+'转向架'
   trucks.push(w.chunk(layer,tag,g=>bogey(g,0),{dynamic:true}))
  }
 }
 const update=d=>{
  for(let i=0;i<length;i++){
   const k=d-carPitch*i
   let p=at(k),q=at(k+1)
   if(pivots){
    // Each truck turns on its own pin. Place its axles on the track chord,
    // then interpolate between both pin centres to locate the car body.
    for(let j=0;j<2;j++){
     const bogie=trucks[i*2+j],d=k+(j*2-1)*3.53
     const a=at(d-.826),b=at(d+.826)
     bogie.position.lerpVectors(a,b,.5)
     bogie.rotation.y=-Math.atan2(b.z-a.z,b.x-a.x)
    }
    q=trucks[2*i+1].position;p=lerp(trucks[2*i].position,q,.5)
   }
   let obj=objects[i];obj.position.copy(p);obj.rotation.y=-Math.atan2(q.z-p.z,q.x-p.x);obj.rotation.z=Math.atan2(q.y-p.y,hypot(q.z-p.z,q.x-p.x))
  }
 }
 return {at,update,objects,trucks}
}
export function railLine(floorY=31.81){
 let a=202,b=76,r=53,ll=pi*r/2,half=2*a+2*b+2*ll
 function at(d){
  let u=((d+130)%(2*half)+2*half)%(2*half),s=u<half?1:-1
  if(u>=half)u-=half
  if(u<=2*a)return V(s*(u-a),floorY,s*(b+r))
  u-=2*a
  if(u<=ll)return V(s*(a+sin(u/r)*r),floorY,s*(b+cos(u/r)*r))
  u-=ll
  if(u<=2*b)return V(s*(a+r),floorY,s*(b-u))
  u-=2*b
  return V(s*(a+cos(u/r)*r),floorY,s*(-b-sin(u/r)*r))
 }
 return {at,half}
}
function skyRail(w){
 const line=railLine(w.visitor?32-.7195:31.81)
 w.skyRail=line
 const {at,half}=line
 const pts=samples(288,t=>at(t*half*2))
 w.chunk('sky','海环线 · 高架轨道',g=>{
  g.strip(pts,3.76,steel,6,0,-.19)
  g.strip(pts,2.54,shell,0,0,-1.68)
  for(let s of [-1,1]){
   const rail=pts.map((p,i)=>{
    let d=at(i*half/144+.4).sub(p).normalize()
    return P(p,-s*d.z*1.82,-.16,s*d.x*1.82)
   })
   g.grid(288,1,(u,v,i)=>lerp(rail[i],P(pts[i],0,-2.05,0),v),white,0,true)
   g.tube(rail,.24,white,0,6,true)
   g.tube(rail.map(p=>P(p,0,-.36,0)),.11,brass,6,5,true)
   g.strip(pts,.185,deep,6,s*.79,-.095)
  }
  for(let j=0;j<36;j++){
   let p=at(half*2/36*j+12)
   if(abs(p.x)<28||abs(abs(p.x)-144)<8)continue
   let f=V(p.x,0,p.z)
   if(w.obstacles.some(q=>q.y===0&&q.r>3&&hypot(q.x-p.x,q.z-p.z)<q.r+1))continue
   let d=at(half*2/36*j+13).sub(p)
   g.rod(f,P(f,0,20,0),1.29,white,0,12,.77)
   g.cyl(p.x,.66,p.z,1.47,1.3,teal,0,14)
   w.block(0,p.x,p.z,1.38)
   for(let s of [-1,1])g.tube(samples(10,t=>P(f,d.x*7*s*t**2,19+11.44*t,d.z*7*s*t**2)),t=>.7-.2*t,white,0,8)
  }
 })
 viaduct(w,line)
 line.stations=[]
 for(let s of [-1,1]){
  let x=-72*s,z=121*s,xl=x-9*s
  const name=s>0?'海环南站':'海环北站'
  w.lifts.push({x:xl,z,id:s>0?'S':'N',name,levels:[32,18,0],r:7.25,station:true})
  line.stations.push({x,z,s,name})
  w.rect(32,x,z,52,11.41);w.rect(18,x-5*s,z,15,11.41)
  for(let y of [0,18,32])w.block(y,xl,z,w.visitor&&y===32?3.984:4.1)
  for(let i=w.obstacles.length-1;i>=0;i--){
   let q=w.obstacles[i]
   if(q.y===0&&q.r<.65&&hypot(q.x-xl,q.z-z)<4)w.obstacles.splice(i,1)
  }
  w.chunk('sky',name,g=>{
   g.cyl(xl,16,z,3.72,32,teal,1,32)
   for(let i=0;i<8;i++){
    let p=polar(V(xl,16,z),3.79,i*pi/4)
    g.cyl(p.x,p.y,p.z,.166,32,white,0,7)
   }
   for(let y of [0,18,32])lift(g,xl,z,y,'S',name,'SOLAR LOOP',3.35)
   g.box(x-5*s,17.48,z,15,1,11.65,white)
   g.box(x,31.39,z,53,1.18,12,cream,3)
   g.box(x,31.97,z,53,.06,12,0xe5daba,3)
   g.box(x,32.02,z+s*4.93,53,.04,.41,brass,6)
   for(let i=-25;i<=25;i+=2)g.box(x+i,32.018,z+s*5.62,1.2,.03,.18,white,5)
   for(let k of [-1,1]){
    g.box(x+k*26,32.65,z,.13,1.33,11.9,white)
    g.box(x+k*26,33.37,z,.15,.125,11.9,brass,6)
   }
   for(let h of [32.37,32.85,33.25]){
    if(w.visitor){
     for(let [a,b] of [[46,86.657],[92.867,98]])g.box(-s*(a+b)*.5,h,z-s*5.91,b-a,.106,.106,teal,6)
    }else g.box(x,h,z-s*5.91,52,.106,.106,teal,6)
   }
   for(let i=-24;i<=24;i+=8){
    let p=V(w.visitor&&i===-16*s?-93.227*s:x+i,32,z-s*5.62)
    g.tube(samples(12,t=>P(p,0,6.8*t,s*t**3*7)),.25,white,0,8)
    g.rod(P(p,0,4.89,0),P(p,0,5.14,s*16),.13,white,0,7)
   }
   g.grid(24,8,(u,t)=>V(x-26+52*u,37.62+.21*cos(u*6*pi)+1.05*sin(t*pi),z+s*(-6.6+16*t)),0x237277,7)
   for(let i of [-1,1]){
    g.box(x,37.16,z+s*(2+i*8),52,.19,.26,white)
    let xx=x+i*18
    const plate={title:name,sub:s>0?'South Station':'North Station',code:'S',station:s>0?'01':'02',tone:'rail'}
    g.way(plate,xx,35.8,z,3.89,.771,i*pi/2,plate)
    for(let u of [-1,1])g.rod(V(xx,36.17,z+u*1.28),V(xx,38.59,z+u*1.28),.021,steel,6)
   }
   for(let j of [2,7,15]){
    w.instance('sky','bench',x+s*j,32,z-s*3,1,s>0?0:pi)
    w.block(32,x+s*j,z-s*3,1.29,.44)
   }
  })
 }
 line.trains=(w.visitor?[0,1,2,3]:[0,1]).map(i=>makeTrain(w,'sky','海环线 '+(i+1),[0xef913a,teal,0x327586,0xac6748][i],4,at))
 if(!w.visitor)w.ticks.push(t=>line.trains.forEach((m,i)=>m.update((t*16+i*half+37)%(2*half))))
}
function metro(w){
 let stops=[terminals[0],...nodes.slice(8,12),terminals[1]]
 w.metro={stops,screens:{1:[],'-1':[]}}
 w.template('站台 · 防滑引导',g=>{
  g.box(0,.002,0,.744,.006,.352,0xd8a644,22)
  for(let j=-5;j<=5;j++)for(let k=-2;k<=2;k++){
   let x=j*.064,z=k*.064
   g.cyl(x,.007,z,.021,.005,0xedbc5a,6,7,.016)
  }
 })
 for(let [k,{x,z,name,en,id,code}] of stops.entries()){
  w.block(-29,x,z,5.83);w.rect(-29,x,z,76,15.33)
  w.chunk('metro',code+' · '+name+'站',g=>{
   g.box(x,-29.286,z,76,.57,16,metroFloor(k),k===3||k===5?23:3)
   lift(g,x,z,-29,'M1',name,en)
   for(let s of [-1,1]){
    g.box(x,-28.997,z+s*7.27,76,.012,.41,brass,6)
    for(let j=-49;j<=49;j++)w.instance('metro','站台 · 防滑引导',x+j*.756,-29,z+s*6.798,1,0,{dist:29})
    screenLine(w,g,x,z,k,s)
    for(let i of [-1,1]){
     g.box(x+10.09*i,-27.25,z+s*12.15,3.624,.962,.18,0x475250,6)
     g.sign('@M'+k+(s>0?'S':'N'),x+10.09*i,-27.25,z+s*12.049,3.57,.905,s>0?pi:0)
     for(let j=-18;j<=18;j++){
      const X=x+18.39*i+.963*j
      g.box(X,-27.08,z+12.676*s,.038,5.67,.084,0x294449,6)
      if(j%3===0)g.box(X,-27.47,z+12.579*s,.072,3.74,.092,0xfbeac1,5)
     }
    }

    g.box(x+s*37.89,-28.36,z,.23,1.33,15.92,teal)
    const term=s>0?k===5:k===0,station=String(k+1).padStart(2,'0')
    const line={code:'M1',tone:'rail',title:term?'终点站':s>0?'东洲会展方向':'西埠船坞方向',
     sub:term?'Terminus':s>0?'To Expo Quay':'To Dry Dock',dir:term?undefined:'left'}
    for(let j of [-1,1]){
     let X=x+j*16,face=s>0?pi:0
     // Looking towards the opposite side of the island, the lift is behind each sign.
     g.way(line,X,-25.86,z+s*4.974,4.09,.711,face,
      {icon:'lift',dir:j*s>0?'left':'right',tone:'exit',title:'出口',sub:'Exit',code:'G'})
     g.way({title:name,sub:en,code:'M1',station,tone:'chalk'},x+j*19,-26.76,z+s*12.173,4.61,.927,face)
     g.way({title:name,sub:en,code:'M1',station,tone:'rail'},x+j*21,-27.24,z+s*.996,3.207,.667,s>0?0:pi,null,false)
     g.cyl(x+j*21,-26.67,z,.76,4.74,white,0,12,.95)
     w.block(-29,x+j*21,z,1.1)
    }
    waiting(w,x,z,k,s)
   }
  })
 }
 w.chunk('metro','滨湾地铁 · 潮汐线',g=>{
  g.box(0,-30.58,72,1540,.81,28,0x3b5054,13)
  for(let s of [-1,1]){
   let z=72+s*trackOffset
   g.box(0,-27.3,72+s*13,1540,6,.52,0x58706e,13)
   g.box(0,-27.6,72+s*12.67,1538,.55,.24,0xe8994a)
   g.box(0,-25.2,72+s*12.69,1538,.13,.22,0xffdfac,5)
   for(let i of [-1,1])g.box(0,-29.822,z+i*.784,1539,.18,.143,steel,6)
   for(let j=-765;j<765;j+=2.5)g.box(j,-30.042,z,.31,.26,3,concreteColor)
   g.box(768.976*s,-27,72,1.826,6.7,26,deep,15)
  }
  // One partition between the two tracks. Stop inside the end cap.
  const ends=[-807.41,...axisM,807.41]
  for(let i=1;i<ends.length;i++){
   const a=ends[i-1]+38,b=ends[i]-38
   g.box((a+b)*.5,-27.1,72,b-a,6,15.77,0x35474c,13)
  }
 })
 w.chunk('metro','地铁站 · 穹顶',g=>{
  g.box(0,-23.72,72,1540,.74,28,0x294544,15)
  const limits=[-808,...axisM,808]
  for(let i=1;i<limits.length;i++){
   const a=limits[i-1]+38,b=limits[i]-38,x=(a+b)*.5
   for(let s of [-1,1])for(let h of [1.77,6.1,10.6]){
    g.box(x,-24.59,72+s*h,b-a,.181,.213,0xffe8b8,5)
    g.box(x,-24.4,72+s*h,b-a,.268,.349,steel,6)
   }
   for(let d=a+2.31;d<b;d+=6)g.box(d,-24.307,72,.196,.431,26,cream)
  }
 },{cover:true})
 w.metro.trains=[1,-1].map(s=>{
  let c=s>0?0xe08829:teal
  let train=makeTrain(w,'metro','潮汐线列车',c,5,d=>V(d*s,metroDatum,72+s*trackOffset),s)
  rollingDoors(w,s,train,c)
  routeLights(w,s,train)
  return train
 })
 w.metro.sync=t=>{
  w.metro.time=t
  for(let i=0;i<2;i++){
   const s=i===0?1:-1
   let q=linePosition(t,s)
   w.metro.trains[i].update(q.x*s+2*carPitch,q.doors,q.stop)
   w.metro.trains[i].showStop(q)
  }
 }
 w.ticks.push(w.metro.sync)
}
const concreteColor=0x394541
export function rail(w){skyRail(w);metro(w)}
