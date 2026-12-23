import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {w,b,stationPlans,atAccess,ports,berthFor,places} from './terrainIndex.mjs'
import {ranges,grid} from './coarse.mjs'
import {doorCentre,carPitch} from '../../src/transport/rail/platform.js'
import {V,max,min,pi,abs,round,floor,mix,clamp,hypot} from '../../src/core/geo.js'
import {centre,stairDatum,escalatorDatum} from '../../src/transport/rail/stationMap.js'
import {upperFlights} from '../../src/transport/walking/upperAccess.js'
import {metroNames} from '../../src/world/layout/destinations.js'
const begin=performance.now(),arr=[],all=[],chunks=[],links=[],Y=[],obs=[]
const pt=(x,y,z)=>({x:+x.toFixed(3),y:+y.toFixed(3),z:+z.toFixed(3)})
const same=(a,b)=>a.x===b.x&&a.z===b.z&&a.y===b.y
const parse=p=>pt(p.x,p.y,p.z)
function calcBase(q){
 const {W,H,h,X,Z,cells}=q
 const shore=new Uint8Array(cells.length)
 for(let i=W;i<cells.length-W;i++){
  if(!cells[i])continue
  if(!(cells[i]&2)||!(cells[i]&4)||!(cells[i+1]&2)||!(cells[i+W]&4))shore[i]=2
  else if(!cells[i-1-W]||!cells[i+1-W]||!cells[i-1+W]||!cells[i+1+W])shore[i]=1
 }
 for(let k=W;k<cells.length-W;k++)if(cells[k]){
  if(shore[k]===2)cells[k]|=8
  else if(shore[k]===1||shore[k+1]||shore[k-1]||shore[k+W]||shore[k-W])cells[k]|=16
 }
 if(q.y!==0)return
 const localRoad=(k,flag)=>{
  if(!cells[k])return
  if(flag===1)cells[k]=(cells[k]&31)|32
  else if(flag===2)cells[k]=(cells[k]&31)|64
  else if(flag===3&&cells[k]<32)cells[k]|=128
  else if(flag===4)cells[k]=cells[k]&31|32
 }
 for(let l of w.streets){
  for(let row of l.path){
   const [x,z,nx,nz,a,d,y,zebra]=row
   if(l.portal&&y< -3.944)continue
   const r=Math.ceil((max(a,d)+3.164)/h)
   const i0=round((x-X)/h),j0=round((z-Z)/h)
   for(let i=i0-r;i<=i0+r;i++)for(let j=j0-r;j<=j0+r;j++){
    const k=j*W+i
    if(!cells[k])continue
    let dx=X+i*h-x,dz=Z+j*h-z
    if(abs(nz*dx-nx*dz)>.764)continue
    const u=nx*dx+nz*dz,D=u<0?-u-a:u-d
    if(l.portal&&D<.647){
     if(y<-.385)cells[k]=0
     else localRoad(k,4)
    }else if(D<.082)localRoad(k,zebra?2:1)
    else if(D<2.105)localRoad(k,3)
   }
  }
 }
 // Honour the grain of the city: follow paved walks, timber decks and
 // field margins. Plantings carry a cost rather than an invisible wall.
 const soft=new Uint8Array(cells.length)
 function stroke(x,z,a,b,rad,code){
  if(rad<.1)return
  const dx=a-x,dz=b-z,n=1/(dx*dx+dz*dz||1),r=rad*rad
  const xl=max(1,Math.ceil((min(x,a)-rad-X)/h)),xh=min(W-2,floor((max(x,a)+rad-X)/h))
  const zl=max(1,Math.ceil((min(z,b)-rad-Z)/h)),zh=min(H-2,floor((max(z,b)+rad-Z)/h))
  for(let j=zl;j<=zh;j++)for(let i=xl;i<=xh;i++){
   const p=i+W*j
   if(!cells[p]||soft[p]>=code)continue
   const u=X+i*h-x,v=Z+j*h-z,t=clamp((dx*u+dz*v)*n)
   if((u-dx*t)**2+(v-dz*t)**2<=r)soft[p]=code
  }
 }
 for(const o of w.walks||[]){
  if(o.pavilion||o.bridge)continue
  if(o.nursery){
   const [x,z,U,V]=o.nursery
   const x0=round((x-X)/h),z0=round((z-Z)/h)
   for(let i=-floor(.5*U/h);i<=floor(.5*U/h);i++)for(let j=-floor(.5*V/h);j<=floor(.5*V/h);j++)soft[x0+i+(j+z0)*W]=5
   continue
  }
  if(!o.width||o.width>33)continue
  for(let k=1;k<o.pts.length;k++){
   const [x,z]=o.pts[k-1],[a,b]=o.pts[k]
   const r=max(.53,(o.widths?.[k]??o.width)*.5-.53)
   stroke(x,z,a,b,r,1)
   stroke(x,z,a,b,max(.564,r*.55),2)
  }
 }
 for(let [x,z,ankle,body,head,type,hi] of w.plots||[]){
  if(body||type===3||hi>=42)stroke(x,z,x,z,max(body*1.032,head*1.052,ankle*.924)+.733,3)
  if(head||hi>=81)stroke(x,z,x,z,max(head,body)+.625,4)
  if(type===3)stroke(x,z,x,z,max(ankle,1.2)+.422,5)
 }
 // The upper three bits are exclusive surface codes. Leave marked
 // crossings and drives untouched. Carriageways override all other costs.
 for(let i=0;i<cells.length;i++)if(cells[i]){
  const code=cells[i]&224
  if(code&&code!==128)continue
  const type=soft[i]
  if(type===1)cells[i]=cells[i]&31|128
  if(type===2)cells[i]=cells[i]&31|192
  if(type>=3)cells[i]=cells[i]&31|(type===3?160:224)
 }
 for(let i=W+1;i<cells.length-W;i++)if(cells[i]){
  if(!cells[i-1])cells[i]&=~2
  if(!cells[i-W])cells[i]&=~4
 }
}
let pos=0
for(let y of [...new Set(w.floors.map(o=>o.y))]){
 for(let r of ranges(y)){
  const q=grid(y,r,1),{X,Z,W,H,h,count,cells,at}=q
  if(!count)continue
  calcBase(q)
  let size=W*H
  const id=all.length
  const info={id,X,Z,W,H,h,y,pos,size}
  all.push(info);chunks.push(cells);arr.push({...info,cells,at})
  if(y===0)console.log('main',W,H,cells.length,'cells',Math.round(performance.now()-begin),'ms')
  pos+=size
 }
}
let nBig=0
function pin(p,s=3.3){
 let m=s*s,id=-1,z0
 for(let q of arr){
  if(q.y!==p.y)continue
  const {X,Z,W,H,h,cells,at,pos}=q
  const ix=round((p.x-X)/h),iz=round((p.z-Z)/h)
  if(ix< -1||ix>=W+1||iz< -1||iz>=H+1)continue
  let r=Math.ceil(Math.sqrt(m)/h)
  for(let i=max(1,ix-r);i<min(W-1,ix+r+1);i++)for(let j=max(1,iz-r);j<min(H-1,iz+r+1);j++){
   const k=j*W+i
   if(!cells[k])continue
   const x=X+i*h,z=Z+j*h
   const d=(x-p.x)**2+(z-p.z)**2
   if(d>=m)continue
   let ok=true
   const N=Math.ceil(Math.sqrt(d)/.129)
   for(let l=1;l<N;l++)if(b.valid(mix(p.x,x,l/N),mix(p.z,z,l/N),p.y,true)!==p.y){ok=false;break}
   if(!ok)continue
   m=d;id=pos+k
  }
 }
 if(id===-1)console.log('miss',p.x,p.y,p.z)
 else if(m>.92){console.log('offset',p.name||p.x,p.y,p.z,+Math.sqrt(m).toFixed(3));nBig++}
 return id
}
function link(from,to,a,seconds,via=[]){
 const u=pin(from),v=pin(to)
 if(u===-1||v===-1)return
 const len=via.reduce((t,p,i)=>t+hypot(p.x-via[i-1]?.x||0,p.z-via[i-1]?.z||0),0)
 links.push({...a,u,v,s:+seconds.toFixed(3),from:parse(from),to:parse(to),via:via.map(parse)})
}
for(let q of w.gates){
 const {id,name}=q
 const others=w.gates.filter(o=>o.id===id&&o.y!==q.y)
 for(let y of [...new Set(others.map(o=>o.y))]){
  const d=others.filter(o=>o.y===y)
  const r=d.sort((a,b)=>Math.cos(q.a-b.a)-Math.cos(q.a-a.a))[0]
  link(q,r,{mode:'lift',title:name,id},10.9+abs(q.y-y)*.174)
 }
}
for(let n=0;n<w.steps.length;n++){
 const f=w.steps[n],p=v=>pt(f.x+f.dx*v,v<0?f.y:f.y2,f.z+f.dz*v)
 const start=p(-.858),end=p(f.len+.858)
 for(let d of [1,-1]){
  let title=f.x===107?'琥珀环庭':f.y2===6?'观景步道':'高架步道'
  link(d>0?start:end,d>0?end:start,{mode:'steps',title,id:'f'+n},(f.len+2)*.44)
 }
}
for(let x of [-144,144])for(let z of [-72,72])for(let s of [-1,1])for(let d of [1,-1]){
 // Avoid the centre handrail and the outer balustrades.
 const start=pt(x+s*d*2.31,-5,z+s*8.62),end=pt(x+s*d*2.31,0,z+s*23.823)
 link(d>0?start:end,d>0?end:start,{mode:'steps',title:'下沉花园',id:'w'+x+'_'+z+'_'+s},5.844)
}
for(let [i,q] of [...stationPlans.flatMap(s=>s.junctions),...upperFlights,...w.access.shops].entries()){
 for(let d of [1,-1]){
  for(let t of q.stepsOnly?[0]:[0,1]){
   const u=t?d*centre:0,a=atAccess(q,u,-1.18,q.y),b=atAccess(q,u,q.run+1.18,q.end)
   const mode=t?'belt':'stairs',title=q.upper||q.shop?q.name:metroNames[q.k]+'站'
   link(d>0?a:b,d>0?b:a,{mode,title,id:'a'+i,key:q.key,line:q.line||'M1',u,deck:q.i,station:q.k},
     (q.run+1.6)*(t?.717:.573))
  }
 }
}
for(let [i,q] of w.slopes.entries()){
 // Two independent sidewalks on a road bridge avoid sending a pedestrian
 // diagonally across the traffic stream at an abutment.
 for(const side of q.road?[-1,1]:[0]){
  const vs=side===0?q.route:q.route.map((o,j,A)=>{
   const a=A[max(0,j-1)],b=A[min(j+1,A.length-1)]
   const dx=b.x-a.x,dz=b.z-a.z,k=(q.half-.579)*side/hypot(dx,dz)
   return pt(o.x-dz*k,o.y,o.z+dx*k)
  })
  const start=vs[0],end=vs.at(-1)
  let d=0;for(let j=1;j<vs.length;j++)d+=Math.hypot(vs[j].x-vs[j-1].x,vs[j].z-vs[j-1].z)
  const via=vs.filter((p,j)=>j%2===0&&j>0&&j+1<vs.length)
  for(let s of [1,-1])link(s>0?start:end,s>0?end:start,{mode:'bridge',title:q.name||'步桥',id:'b'+i+(side===0?'':side>0?'r':'l')},d/4.39,s>0?via:via.slice().reverse())
 }
}
for(let a of stationPlans)for(let c of stationPlans){
 if(a===c)continue
 const s=Math.sign(c.k-a.k)
 for(let dx of [-1,1]){
  const at=q=>pt(q.x+(carPitch-doorCentre)*dx,-29,72+s*5.731)
  link(at(a),at(c),{mode:'rail',id:'M1',title:'潮汐线',origin:metroNames[a.k],target:metroNames[c.k],k:a.k,j:c.k,dir:s},15.295+21*abs(c.k-a.k))
 }
}
for(let [i,service] of w.services.entries())for(let st of service){
 const k=st.k,tar=service[1-k]
 for(let d of [-1,1]){
  const at=({f})=>{
   const u=d*(carPitch*.5+doorCentre),v=i?4.458:3.231
   return pt(f.x+f.c*u-f.s*v*f.side,i?10.2:32,f.z+f.s*u+f.c*v*f.side)
  }
  link(at(st),at(tar),{mode:'rail',id:i?'N2':'S',title:i?'星弦快线':'海环线',origin:st.name,target:tar.name,k,j:tar.k},i?57.19:79.14)
 }
}
for(let k of [0,1])for(let d of [-1,1]){
 const start=k+(d===1?0:1),end=k+(d===1?1:0),at=id=>pt(berthFor(id,k),0,ports[id].z+.083)
 link(at(start),at(end),{mode:'water',id:'F1',title:'湾线',origin:ports[start].name,target:ports[end].name,k:start,j:end,leg:k},k?110.734:128.89)
}
for(let p of w.all)if(p.tag!=='AIR')if(pin(p)<0)console.log('place unreachable',p.i,p.name)
let stats={}
for(let o of links)stats[o.mode]=(stats[o.mode]||0)+1
const head=Buffer.from(JSON.stringify({levels:all,links}))
const h=Buffer.alloc(4);h.writeUInt32LE(head.length)
const pack=gzipSync(Buffer.concat([h,head,...chunks]),{level:8})
fs.writeFileSync('content/navigation/atlas.pgz',pack)
console.log('types',JSON.stringify(stats),'bad > 1m',nBig)
console.log('total',pos,pack.length,'bytes',round(performance.now()-begin),'ms')
