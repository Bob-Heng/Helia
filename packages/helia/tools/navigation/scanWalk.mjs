import {buildWorld} from '../../src/world/world.js'
import {Walker} from '../../src/transport/walking/walk.js'
import {V,pi,abs,hypot} from '../../src/core/geo.js'
import {base,lap,interval,depth,orbitPoint,orbitAt} from '../../src/world/venues/sunwheel.js'
import {podTime,wheelOptions,wheelControl,podCaption} from '../../src/transport/walking/haloRide.js'
import assert from 'node:assert/strict'
const w=buildWorld({visitor:true}),b=new Walker(w),wheel=w.sunwheel
import {places} from '../../src/world/layout/destinations.js'
import {performance} from 'node:perf_hooks'
import fs from 'node:fs'
const groups=vs=>vs.reduce((a,v)=>{a[v.y]=(a[v.y]||0)+1;return a},{})
import {hasZebra,bandCentre} from '../../src/transport/roads/crosswalks.js'
import {extraWidth} from '../../src/transport/roads/streetgraph.js'
import {addressBook} from '../../src/ui/map/lookup.js'
import {stationPose,stationPlans,atAccess,atFlight} from '../../src/transport/rail/stationMap.js'
const entrances=addressBook(b).all
const streets=[]
for(let l of w.streets.segments){
 let n=Math.ceil(l.length/1.33),path=[]
 for(let i=0;i<=n;i++){
  const d=l.length*i/n,{p,n:off}=l.frame(d)
  const v=l.a&&hasZebra(l.a)&&abs(d-l.a.cut-bandCentre)<1.727||l.b&&hasZebra(l.b)&&abs(d-l.length+l.b.cut+bandCentre)<1.727
  path.push([p.x,p.z,off.x,off.z,l.width*.5+extraWidth(l,d,-1),l.width*.5+extraWidth(l,d,1),l.profile?.(d)??p.y??0,v?1:0])
 }
 streets.push({id:l.id,name:l.name,path,bridge:!!l.bridge,portal:!!l.portal})
}
const gates=[]
for(let l of w.lifts){
 const ports=w.elevator.all.get(l)
 for(let [y,ds] of ports)for(let p of ds){
  let ok=0
  for(let dist of [1.81,1.56,1.25,1.02,.88,.55]){
   const x=p.x-dist*p.s,z=p.z+dist*p.c
   if(b.valid(x,z,y,true)===y){gates.push({x,y,z,id:l.id,name:l.name,a:p.a,dx:-p.s,dz:p.c,faceX:p.x,faceZ:p.z});ok=1;break}
  }
  if(!ok)console.log('no door',l.id,y,p.a)
 }
}
const bays=w.motorPool.stands.map(({p,site:s})=>({x:p.x,z:p.z,y:p.y,code:s.code,name:s.name}))
const all=entrances.map(({x,y,z,name,tag,i,badge,ev,moment})=>({x,y,z,name,tag,i,badge,ev,moment}))
console.log('places',all.length,'streets',streets.length,'gates',gates.length,'cars',bays.length)
for(let p of all){
 if(p.tag==='AIR')continue
 let a=b.valid(p.x,p.z,p.y,true)
 if(a!==p.y)console.log('obstacle',p.name,p.x,p.y,p.z,a)
}
console.log('streets',streets.filter(s=>s.path.flat().some(p=>!Number.isFinite(p))).length)
let layers={}
for(let l of w.lifts){
 let s=l.levels.map(y=>{
  let ok=b.lift(l,y);(layers[y]??=[]).push({x:b.p.x,z:b.p.z,id:l.id,name:l.name})
  return (ok?'':'x')+y+'@'+b.p.x.toFixed(1)+','+b.p.z.toFixed(1)
 });console.log('lift',l.id,l.name,s.join(' '))
}
for(let [i,f] of w.steps.entries())console.log('steps',i,[f.x,f.z,f.y,f.y2,f.dx,f.dz,f.len,f.half].map(a=>+a.toFixed(2)).join(','))
for(let [i,f] of w.slopes.entries())console.log('slope',i,JSON.stringify([f.route[0],f.route.at(-1)]),f.half)
const plots=[],ranges={}
for(let [name,prop] of w.protos){
 if(!/^(?:shrub|flowers|稻穗|芦荡|草坡 · |潮滩 · |芦湾 · 风化礁|tree|外摆 · 香草)/.test(name))continue
 const v=prop.geo.attributes.position.array
 const crown=/^tree/.test(name),type=name==='shrub'||crown?1:name==='稻穗'?3:2
 const k0=plots.length
 for(let o of prop.locs){
  const t=o.m.elements
  if(t[13]>1.98||t[13]<-9)continue
  if(!['park','concourse'].includes(o.layer))continue
  let ankle=0,body=0,head=0,root=0,high=-Infinity
  for(let j=0;j<v.length;j+=3){
   const y=t[13]+v[j+1]*t[5]
   if(y>2.331||y<.13)continue
   const d=v[j]**2+v[j+2]**2
   if(y>.31&&d>ankle)ankle=d
   if(y>.71&&d>body)body=d
   if(y>1.292&&d>head)head=d
   high=Math.max(high,y)
  }
  if(!ankle)continue
  const scalar=Math.max(Math.hypot(t[0],t[2]),Math.hypot(t[8],t[10]))
  const band=r=>+(Math.sqrt(r)*scalar).toFixed(3)
  plots.push([+o.x.toFixed(3),+o.z.toFixed(3),band(ankle),band(body),band(head),type,Math.round(100*high)])
 }
 ranges[name]=plots.length-k0
}
const walks=w.paths.map(({pts,width,widths,nursery,pavilion,tread,grade})=>({pts,width,widths,nursery,pavilion,tread,bridge:!!grade}))
console.log('plantings',plots.length,'paths',walks.length,JSON.stringify(ranges))
const data={plots,walks,all,streets,gates,bays,places:places.map(p=>({x:p.x,y:p.y,z:p.z,name:p.name,tag:p.tag,i:p.i})),floors:w.floors,steps:w.steps,slopes:w.slopes,layers,islands:w.islands,obstacles:w.obstacles,services:Object.values(w.highRails).map(a=>a.stations),axes:w.access.plans}
fs.mkdirSync('work',{recursive:true})
fs.writeFileSync('work/nav-survey.json',JSON.stringify(data))
console.log('ok')
