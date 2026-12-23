import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
import {campusDeck} from '../walking/upperAccess.js'
import {guard,deck,flight} from '../../world/architecture/deck.js'
import {lift} from '../../world/architecture/architecture.js'
import {makeTrain} from './rail.js'
import {landing,stationDrive} from './quayDoors.js'
import {level,railLevel,centre} from './islandService.js'

const green=0x247b6e,copper=0xc2823c,pearl=0xe8dfc8,rail=0x453e35
export const stops=[{name:'北汀',en:'NORTH CAMPUS',x:-31.74,y:10.2,z:-270},{name:'光穹枢纽',en:'AURORA CENTRAL',x:-31.74,y:10.2,z:-746}]
export const expressRoute=(i,d)=>V(centre,level-.51,stops[i].z+(i===0?-1:1)*d)
export function shuttle(w){
 let X=centre,y=level
 const roadbed=w.chunk('sky','星弦快线 · 跨水轨道',g=>{
  g.box(X,8.92,-508,4.08,1.92,564,pearl,13)
  g.box(X,9.86,-508,3.66,.064,563.6,rail,6)
  for(let s of [-1,1]){
   g.box(X+s*.86,9.949,-508,.15,.13,564,steel,6)
   g.box(X+s*2.06,8.84,-508,.062,.58,564,green,6)
   g.box(X+s*2.06,9.27,-508,.067,.074,564,0xffd683,5)
   g.box(X,10.49,-508+s*281,3.55,1.36,1,rail,6)
  }
  for(let z=-250;z> -790;z-=28){
   let p=V(X,0,z)
   for(let t of [-1,1])g.rod(P(p,0,-2.41,0),P(p,0,8.41,5.78*t),.739,0xc3c7ba,20,8,.44)
   w.block(0,X,z,.89)
  }
 })
 roadbed.position.y=railLevel-9.941
 for(let i=0;i<2;i++){
  let {x,z,name,en}=stops[i],lx=i===0?-24:-18,lz=z+(i===0?5:4)
  w.lifts.push({id:'N'+(i+1),x:lx,z:lz,r:7.11,name:name+'站',levels:[10.2,0],station:true})
  w.block(0,lx,lz,4.1);w.block(10.2,lx,lz,4.1)
  const fence=i===0?30.47:50.77
  w.block(y,-36.794,i===0?z:z-2,.145,fence)
  w.chunk('sky',name+' · 星弦站台',g=>{
   for(let h of [0,y])lift(g,lx,lz,h,'N2',name,en,3.6)
   g.cyl(lx,7.24,lz,3.66,5.41,green,6,24)
   if(i===0){
    if(w.visitor)campusDeck(w,g)
    else deck(w,g,-26.58,y,z,20.92,61,pearl,22)
    g.box(-26.58,.037,z,24,.09,64,0xceb595,22)
    for(let s of [-1,1])guard(g,V(-37,y,z+s*30.47),V(-16.28,y,z+s*30.47))
    guard(g,V(-16.24,y,z-30.22),V(-16.24,y,z+30.22))
    for(let j=-3;j<=3;j++){
     g.cyl(-17.07,5.05,z+j*8.66,.52,10.1,copper,6,11,.371)
     w.block(0,-17.07,z+j*8.66,.56)
    }
    for(let j=-4;j<=4;j++){
     let p=u=>V(-43+26.3*u,14.57+4.73*sin((u+.04)*pi),z+j*7.35)
     g.tube(samples(21,p),.153,green,6,6)
     g.rod(V(-16.7,y,z+j*7.35),p(1),.157,green,6,6)
     if(j<4)g.grid(15,1,(u,t)=>P(p(u),0,0,7.36*t),j%2?0xe6dabd:0x95b3aa,13)
    }
   }
   g.box(-35.87,y+.005,z,.44,.01,58,copper)
   landing(g,z)
   for(let s of [-1,1]){
    guard(g,V(-36.782,y,z+28.022*s),V(-36.782,y,z+fence*s-2*i),green,steel)
    let Z=z+s*17
    g.way({code:'N2',title:stops[1-i].name+'方向',sub:'To '+stops[1-i].en,dir:i?'left':'right',tone:'rail'},-35.47,13.36,Z,4.649,.794,-pi*.5)
    for(let k of [-1,1])g.rod(V(-35.52,y,Z+1.925*k),V(-35.52,13.772,Z+1.925*k),.042,green,6,6)
    if(w.visitor&&!i&&s===-1)continue
    w.instance('sky','bench',-22.71,y,Z,1,-pi*.5)
    w.block(y,-22.71,Z,.42,1.34)
   }
   g.way({title:name+'站',sub:en,code:'N2',station:i?'02':'01',tone:'rail'},lx+3.89,5.75,lz,4.89,.88,-pi*.5)
  })
 }
 // One reversible unit dwells at each end before crossing the channel.
 let at=d=>V(X,railLevel,-270-d)
 let train=makeTrain(w,'sky','星弦快线',0x1c8576,4,at)
 w.shuttle={train,stops,drive:stationDrive(w,train)}
}
