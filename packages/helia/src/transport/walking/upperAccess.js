import {slot} from '../../core/carve.js'
import {galleryHalls} from './loopLandings.js'
// The upper stations use the same mechanical steps as M1. These flights
// have their own apertures and open sides facing the city.
import {V,P,pi,abs,sin,cos,min,max,mix,clamp,atan2,samples} from '../../core/geo.js'
import {frame,stepAndRail,travelBeds,stairFlight} from './access.js'
import {guard} from '../../world/architecture/deck.js'
import {atAccess,halfSpan,stairDatum,escalatorDatum,along,across} from '../rail/stationMap.js'
function flight(name,line,key,x,z,dx,dz,y,end,run,n,m,rest,flat,ease,k=1){
 const q={name,line,key,x,z,dx,dz,y,end,run,n,m,rest,flat,ease,k,i:3,upper:true,angle:atan2(dz,dx)}
 q.ex=x+dx*run;q.ez=z+dz*run
 q.stride=(run-rest*(n-1))/(n*m);q.depth=y-end;q.rise=q.depth/(n*m)
 q.pitch=q.depth/(run-flat*2-ease)
 const reach=halfSpan+.461
 q.x0=min(x,q.ex)-reach;q.x1=max(x,q.ex)+reach;q.z0=min(z,q.ez)-reach;q.z1=max(z,q.ez)+reach
 return q
}
export const northern=[
 flight('北汀站','N2','北口',-25.24,-273.07,0,-1,10.2,0,22.57,4,15,1.542,1.196,1.834),
 flight('光穹枢纽站','N2','东口',57.64,-746,1,0,10.2,0,25.662,5,12,1.842,1.887,2.059,4)
]
// Solar Loop. X points towards the lift bank, Z towards the railway.
// The two folded pairs land on opposite sides of the existing public
// gallery so that a passenger can enter from either the street or a shop.
export const loopFlights=[1,-1].flatMap(s=>{
 const name=s>0?'海环南站':'海环北站',k=s>0?5:3
 const specs=[
  ['站台口',89.74,115.416,-1,32,25,16.247,3,14,1.694,1.181,1.398],
  ['云径口',65.28,99.169,1,25,18,16.247,3,14,1.694,1.181,1.398],
  ['外廊',89.74,115.416,1,18,9,20.512,4,14,1.506,1.314,1.649],
  ['花园口',71.22,135.928,-1,9,0,20.512,4,14,1.506,1.314,1.649]
 ]
 return specs.map(([key,x,z,d,...a])=>flight(name,'S',key,-s*x,s*z,0,s*d,...a,k))
})
export const upperFlights=[...northern,...loopFlights]
const cream=0xe5d7b9,leaf=0x386252,gold=0xb27a44,warm=0xffe1ab,carbon=0x243c3c
const size=3.148
export function campusDeck(w,g){
 const b=northern[0]
 const {p,box}=frame(b)
 const x0=-37.04,x1=-16.12,z0=-300.5,z1=-239.5
 const a=b.x-size,d=b.x+size
 // Four pieces form the slab. The opening cuts both the visible girders
 // and the pedestrian surface.
 const slab=(x,X,z,Z)=>{
  const c=(x+X)*.5,m=(z+Z)*.5,l=X-x,r=Z-z
  w.rect(b.y,c,m,l,r)
  g.box(c,b.y-.185,m,l,.37,r,cream,22)
  g.box(c,b.y-.396,m,l,.102,r,carbon,6)
  g.box(c,b.y-.456,m,l,.036,r,0x74503b,4)
 }
 slab(x0,a,z0,z1);slab(d,x1,z0,z1)
 slab(a,d,b.z,z1);slab(a,d,z0,b.ez)
 for(let s of [-1,1]){
  const u=s*(size+.081)
  box(g,u,b.run*.5,-.352,.202,b.run+.1,.706,leaf)
  // Allow circulation at both ends of the platform, behind the guard.
  box(g,u,b.run*.5,.556,.092,b.run+.14,1.088,0x98c3b4,25)
  for(let h of [.104,.989,1.193])box(g,u,b.run*.5,h,.103,b.run+.148,.062,h>1?gold:carbon)
  for(let j=0;j<=14;j++)box(g,u,b.run*j/14,.609,.071,.073,1.171,gold)
 }
 guard(g,p(-size-.06,b.run+.062),p(size+.06,b.run+.062),gold,carbon)
 for(let s of [-1,1]){
  w.block(10.2,b.x+s*(size+.08),(b.z+b.ez)*.5,.047,b.run*.5-.077)
 }
 w.block(10.2,b.x,b.ez-.061,size+.063,.059)
 // Restrict the landings only at the real parapet.
 for(let s of [-1,1])w.block(10.2,b.x,-270+s*30.438,10.478,.039)
 w.block(10.2,-16.26,-270,.04,30.443)
 for(let s of [-1,1]){
  const u=s*(size+.089)
  for(let v of [.898,10.311,b.run-1.411]){
   const q=p(u,v)
   g.cyl(q.x,4.891,q.z,.211,9.78,leaf,6,12,.156)
   g.cyl(q.x,.331,q.z,.283,.662,carbon,6,12,.247)
   w.block(0,q.x,q.z,.25)
  }
 }
}
export function hubEast(w,g){
 const b=northern[1],{p,box}=frame(b)
 for(let s of [-1,1]){
  const width=s<0?5.98:4.972
  guard(g,p(s*(size-.151),0),p(s*width,0),leaf,gold)
  w.block(10.2,b.x,b.z+s*(width+3)*.5,.072,(width-3)*.5)
 }
 // The road-facing landing doubles as a shallow portico.
 box(g,0,b.run+1.73,-b.depth-.041,8.513,4.272,.123,0xc5bba8,23)
 for(let j=-3;j<=3;j++)box(g,j*1.084,b.run+1.73,-b.depth+.026,.018,4.277,.012,gold)
}
function entrance(w,g,b){
 const {p,box,way}=frame(b)
 const hub=b===northern[1]
 const tint=hub?0x274e57:leaf
 const y=-b.depth,h=4.286,ht=b.run+.769
 const shade=(u,t)=>p((u-.5)*7.325,b.run-2.711+6.163*t,y+h-.45*t+.124*cos(2*pi*(u-.5)))
 for(let j of [-1,1]){
  for(let v of [.295,2.912]){
   let a=p(j*3.386,b.run+v,y)
   g.rod(a,P(a,0,h-.33,0),.121,tint,6,9)
   g.rod(P(a,0,h-1.39,0),P(a,hub?-1.42:0,h-.391,hub?0:1.42),.063,gold,6,8)
   w.block(b.end,a.x,a.z,.127)
  }
  let u=(1+j)*.5
  g.tube(samples(10,t=>shade(u,t)),.079,tint,6,7)
 }
 for(let j=0;j<15;j++){
  g.grid(3,2,(u,t)=>shade((u+j)/15,t),j%4===2?0x859f88:tint,j%4===2?6:7)
  g.rod(shade(j/15,0),shade(j/15,1),.034,gold,6,7)
 }
 for(let t of [0,.27,.768,1])g.tube(samples(24,u=>shade(u,t)),.068,cream,6,7)
 box(g,0,ht+1.6,y+3.172,4.324,.123,.834,carbon)
 way(g,{title:b.name,sub:hub?'Aurora Central':'North Campus',code:'N2',tone:'rail'},0,ht+1.681,y+3.17,4.24,.772,true)
 box(g,0,ht+1.659,y+2.727,4.273,.056,.033,warm,5)
 for(let s of [-1,1])box(g,s*1.834,ht+1.6,y+3.763,.038,.051,.771,gold)
 for(let s of [-1,1])for(let n of [0,1,2]){
  const u=s*(1.56+.187*n)
  box(g,u,b.run+.884,y+.053,.091,.43,.029,gold)
 }
 if(!hub){
  box(g,0,ht+.774,y+.038,8.01,4.766,.071,0xd3c3a4,22)
  for(let u of [-.661,0,.661])box(g,u,b.run+2.386,y+.077,.044,4.158,.011,gold)
 }
 const away={title:b.key+'  ·  出站',sub:'Way out',code:b.line,tone:'lift'}
 box(g,0,-.604,3.13,3.861,.117,.746,tint)
 way(g,away,0,-.671,3.13,3.822,.696)
 for(let s of [-1,1]){
  const u=s*2.966
  box(g,u,-.584,1.712,.082,.094,3.421,tint)
  box(g,u*.783,-.582,3.294,1.427,.09,.094,tint)
  const q=p(u,-.584)
  w.block(b.y,q.x,q.z,.055)
 }
}
// Replant the tree next to the campus stair outside the moving envelope.
function clearCampus(w){
 for(let o of w.trees){
  if(abs(o.x+17.29)>.25||abs(o.z+280.61)>.35)continue
  const test=t=>abs(t.x-o.x)<.02&&abs(t.z-o.z)<.02
  const x=-11.111,z=-291.008
  for(let t of w.protos.get('tree'+o.variant).locs)if(test(t)){
   t.x=x;t.z=z;t.m.elements[12]=x;t.m.elements[14]=z
  }
  for(let t of w.obstacles)if(t.y===0&&test(t)){t.x=x;t.z=z}
  o.x=x;o.z=z
 }
}
export function upperStations(w){
 clearCampus(w)
 const access=w.access
 for(let b of upperFlights){
  access.inlets.push(slot((b.x+b.ex)/2,(b.y+b.end)*.5,(b.z+b.ez)/2,6.54,b.depth+.339,b.run+.298,b.angle-pi*.5))
 }
 access.upper=upperFlights
 for(let s of [1,-1])galleryHalls(w,s)
 for(let b of upperFlights)w.chunk('sky',b.name+' · '+b.key+' 连续进站',g=>{
  stairFlight(g,b);stepAndRail(g,b)
  if(b.line==='N2')entrance(w,g,b)
 },{dist:281})
 travelBeds(w,upperFlights)
 const normal=access.view
 access.view=(pos,t,section)=>{
  normal(pos,t,section)
  if(section||pos.y<-.52||pos.y>47.4)return
  for(let {b,update} of access.above){
   if(pos.x>b.x0-121&&pos.x<b.x1+121&&pos.z>b.z0-121&&pos.z<b.z1+121)update(t)
  }
 }
}

// Realign the few walking lanes below the return of an elevated stair.
// Keep the two walking directions apart and preserve each gait and phase.
export function approachLanes(w){
 const fitted=new Map()
 for(const actor of w.folk){
  const old=actor.route
  if(!old||actor.mode!=='walk'||actor.stairs||actor.circuit||actor.platform)continue
  if(!fitted.has(old)){
   let route=old
   for(let q of upperFlights){
    if(q.end!==0||q.dx!==0)continue
    const hit=route.filter(p=>abs(p.x-q.ex)<3.847&&abs(p.y)<.01&&abs(p.z-q.ez)<7.898)
    if(!hit.length)continue
    const sign=hit.reduce((s,p)=>s+p.x-q.ex,0)>0?1:-1
    const dest=q.ex+sign*(q.line==='S'?4.68:4.99)
    route=route.map(p=>{
     const v=(p.z-q.ez)*q.dz
     const a=clamp((v+14.29)/6.87)*clamp((8.86-v)/6.12)*clamp((8.284-abs(p.x-q.ex))/3.716)
     const h=a*a*(3-2*a)
     return Object.assign(p.clone(),{x:mix(p.x,dest,h),deck:p.deck})
    })
   }
   // A few paths used to terminate on the sill of a lift. Where a
   // new stair occupies those last metres, turn at the forecourt instead.
   for(let q of w.access.shops||[]){
    if(q.key!=='首层门廊'||abs(route.at(-1).x-q.ex)>20||abs(route.at(-1).z-q.ez)>20)continue
    let stop=route.findIndex(p=>{
     if(p.y!==q.y&&p.y!==q.end||abs(across(q,p.x,p.z))>4.032)return false
     const v=along(q,p.x,p.z)
     return v>(p.y===q.y?-1.036:2.544)&&v<q.run+.85
    })
    if(stop<4||stop<route.length-24)continue
    route=route.slice(0,stop).map(p=>Object.assign(p.clone(),{deck:p.deck}))
   }
   if(route!==old){
    let len=0
    for(let i=0;i<route.length;i++){
     if(i)len+=route[i].distanceTo(route[i-1])
     route[i].d=len
    }
   }
   fitted.set(old,route)
  }
  const route=fitted.get(old)
  if(route===old)continue
  actor.route=route
  const t=route.at(-1).d
  actor.start*=t/actor.travel;actor.travel=t
  actor.radius=t;actor.p=route[Math.floor(route.length*.5)]
 }
}
