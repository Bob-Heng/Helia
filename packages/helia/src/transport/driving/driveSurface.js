// The road and the vehicle use the same pavement triangles. Stacked sheets in
// the same small grid cell are distinguished by height, including on gradients.
import {V,P,mix,abs,max,min,floor,hypot,sin,cos,atan2,pi,clamp,samples} from '../../core/geo.js'
const cell=v=>floor(v/6.8),slot=(x,z)=>x+z*1024
function cover(index,left,right,low,high,q){
 for(let i=cell(left);i<=cell(right);i++)for(let j=cell(low);j<=cell(high);j++){
  const k=slot(i,j)
  let a=index.get(k)
  if(!a)index.set(k,a=[])
  a.push(q)
 }
}
export function driveSurface(w){
 const index=new Map(),ribs=new Map()
 let faces=0
 function triangle(x,y,z,u,v,j,a,b,c){
  let dx=u-x,dz=j-z,ex=a-x,ez=c-z,det=dx*ez-dz*ex
  if(abs(det)<1e-5)return
  let q={x,y,z,u:ez/det,v:-ex/det,a:-dz/det,b:dx/det,h:v-y,k:b-y}
  cover(index,min(x,u,a)-.012,max(x,u,a)+.012,min(z,j,c)-.012,max(z,j,c)+.012,q)
  faces++
 }
 function wall(x,z,u,v,y,margin=.12){
  const dx=u-x,dz=v-z,n=dx*dx+dz*dz
  if(n<.00005)return
  cover(ribs,min(x,u)-1.6,max(x,u)+1.6,min(z,v)-1.6,max(z,v)+1.6,{x,z,dx,dz,n:1/n,y,margin})
 }
 for(let obj of w.chunks){
  const m=obj.userData
  if(m.dynamic||m.cover||!(m.layer==='roads'||m.street||m.layer==='garage'&&obj.name.endsWith('停车与充电')))continue
  const g=obj.geometry,pt=g.attributes.position.array,id=g.index.array,k=g.attributes.kind.array
  for(let i=0;i<id.length;i+=3){
   const kind=k[id[i]]
   if(kind!==8&&!(kind===13&&m.layer==='garage'))continue
   const a=id[i]*3,b=id[i+1]*3,c=id[i+2]*3
   const y=min(pt[a+1],pt[b+1],pt[c+1]),h=max(pt[a+1],pt[b+1],pt[c+1])
   if(kind===13){
    // Garage portal: longitudinal walls and the end of each nose at the merge.
    if(y< -11.85&&h> -10.9){
     for(let [j,l] of [[a,b],[b,c],[c,a]])if(abs(pt[j+1]-pt[l+1])<.01)wall(pt[j],pt[j+2],pt[l],pt[l+2],-12,.17)
    }
    continue
   }
   if(h-y>.36||m.layer==='garage'&&y< -12.012)continue
   triangle(pt[a],pt[a+1],pt[a+2],pt[b],pt[b+1],pt[b+2],pt[c],pt[c+1],pt[c+2])
  }
 }
 // The arrival and exit gates of a garage open onto a real transverse aisle.
 // Survey all four aisles. Keep out of charging aprons, posts and lift shafts.
 for(let {x,z,id} of w.network.parking){
  const rect=(l,r,b,t,y=-12)=>{
   triangle(x+l,y,z+b,x+l,y,z+t,x+r,y,z+b)
   triangle(x+r,y,z+b,x+l,y,z+t,x+r,y,z+t)
  }
  for(let s of [-1,1]){
   const side=-Math.sign(z)===s
   const start=id===6&&s===1?-13.27:-26.79
   const add=(l,h,u,v)=>rect(l,h,min(u*s,v*s),max(u*s,v*s))
   add(start,26.79,11.68,19.14)
   if(side)for(let j of [-1,1])add(9.47*j-2.946,9.47*j+2.946,16,28.1)
   let l=s===1?23.88:-26.96
   rect(l,l+3.08,-18.72,18.72)
  }
  if(id===6&&w.vehicleLifts){
   // Turn across the aisle as far as the vehicle-lift sills. Lifts have a
   // separate, interlocked passenger carrier. Open bays accept real cars.
   rect(-26.79,-13.15,11.68,17.41)
   for(let i=1;i<3;i++){
    let y=-12-4.5*i
    const fill=(l,r,d,f)=>rect(min(l,r),max(l,r),min(d,f),max(d,f),y)
    // South aisle, north aisle and outer return lanes
    fill(-24.1,24.1,-18.34,-10.72)
    fill(-24.1,24.1,10.72,17.42)
    fill(-13.18,24.1,17.4,18.35)
    for(let s of [-1,1]){
     fill(19.42*s,24.1*s,-18.13,18.14)
     for(let t of [-1,1])fill(8.18*s,11.12*s,17.7*t,22.97*t)
     fill(7.07*s,24.1*s,-5.42,5.42)
     // The central pier separates the two cross-aisles.
     for(let t of [-1,0,1]){
      const X=x+s*14.4,Z=z+t*8
      wall(X-.51,Z,X+.51,Z,y,.614)
     }
    }
    fill(-5,5,17.4,23.81)
    fill(17.74,24.01,17.44,24.1)
   }
  }
 }
 function at(x,z,y){
  let list=index.get(slot(cell(x),cell(z)))
  if(!list)return null
  let best=1.19,result=null
  for(let n=0;n<list.length;n++){
   const p=list[n]
   const l=x-p.x,r=z-p.z
   const f=p.u*l+p.v*r
   if(f<-.0009||f>1.0009)continue
   const g=p.a*l+p.b*r
   if(g<-.0009||g+f>1.0009)continue
   let v=p.y+f*p.h+g*p.k,e=abs(y-v)
   if(e<best){best=e;result=v}
  }
  return result
 }
 function touching(x,z,y,r){
  const list=ribs.get(slot(cell(x),cell(z)))
  if(!list)return false
  for(let n=0;n<list.length;n++){
   const p=list[n]
   if(abs(p.y-y)>1.24)continue
   const u=x-p.x,v=z-p.z,t=clamp((u*p.dx+v*p.dz)*p.n)
   if((u-t*p.dx)**2+(v-t*p.dz)**2<(r+p.margin)**2)return true
  }
  return false
 }
 // A swept, rounded rectangle. The offset inside a tunnel also accounts
 // for the raised maintenance kerb on both sides of its lining.
 const left={y:0,slope:0}
 function fit(x,z,y,heading,quality=1){
  const u=cos(heading),v=sin(heading),pad=y<-.09?.262:.017
  let a=0,b=0
  for(let j=-1;j<=1;j++){
   const dx=x+j*1.494*u,dz=z+j*1.494*v
   if(y< -10.81&&touching(dx,dz,y,.802))return null
   for(let i of [-1,1]){
    const s=i*(.872+pad)*quality
    let h=at(dx-s*v,dz+s*u,y)
    if(h===null)return null
    if(j<0)a+=h*.5
    if(j>0)b+=h*.5
   }
   if(j&&at(x+j*1.845*u,z+j*1.845*v,y)===null)return null
  }
  left.y=(a+b)*.5;left.slope=atan2(b-a,2.988)
  return left
 }
 return {at,fit,touching,faces}
}

// Forward is vehicle-local +X, right is +Z. A stopped shared car has a
// physical pose that is identical for a pedestrian and an on-board driver.
export function carStand(net,s){
 const first=net.origins[s.id].p
 if(s.street)return {p:first.clone(),a:atan2(s.tangent.z,s.tangent.x),site:s}
 return {p:V(s.x,-12,s.z-Math.sign(s.z)*15.47),a:first.x>s.x?0:pi,site:s}
}
function accessCurve(net,s,edge,out){
 const path=out?edge.curve.slice():edge.curve.slice().reverse()
 const {p}=carStand(net,s),t=Math.sign(path[0].x-p.x),n=-Math.sign(s.z)
 const radius=5.025,join=9.47-radius
 const arc=samples(19,f=>P(p,t*(join+sin(f*pi*.5)*radius),0,n*radius*(1-cos(f*pi*.5))))
 const pts=[p,P(p,t*join*.5,0,0),...arc,...path.filter(o=>(o.z-p.z)*n>radius+.055)]
 return out?pts:pts.reverse()
}

const course=(p,q)=>atan2(q.z-p.z,q.x-p.x)
export const yawDelta=(a,b)=>atan2(sin(a-b),cos(a-b))
export function wayGraph(net){
 const index=new Map(),tail=new Map(),alias=new Map(),bays=new Map()
 const roads=net.edges.map(e=>({...e,sections:[]}))
 for(let s of net.destinations){
  const a=net.arrivals[s.id],b=net.origins[s.id]
  alias.set(a,b)
  const enter=roads[a.in[0].id],leave=roads[b.edges[0].id]
  enter.b=b;enter.site=leave.site=s
  if(!s.street){
   enter.curve=accessCurve(net,s,enter,false)
   leave.curve=accessCurve(net,s,leave,true)
  }
  bays.set(s.id,leave)
 }
 for(let edge of roads){
  const pts=edge.curve
  let length=0
  if(!tail.has(edge.b))tail.set(edge.b,[])
  tail.get(edge.b).push(edge)
  edge.head=course(pts[0],pts[1])
  edge.end=course(pts.at(-2),pts.at(-1))
  for(let j=1;j<pts.length;j++){
   const p=pts[j-1],q=pts[j],dx=q.x-p.x,dz=q.z-p.z,dy=q.y-p.y
   const den=dx*dx+dz*dz,m=Math.sqrt(den)
   if(m<.0001)continue
   const sec={p,dx,dz,dy,h:dx/m,k:dz/m,start:length,m,inv:1/den,a:atan2(dz,dx),edge}
   edge.sections.push(sec)
   length+=m
   cover(index,min(p.x,q.x)-5.32,max(p.x,q.x)+5.32,min(p.z,q.z)-5.32,max(p.z,q.z)+5.32,sec)
  }
  // Steering measures plan distance. Retain the network's 3D travel cost
  // so the preview and the driver choose the same exit and lane.
  edge.len=length
 }
 function routeTo(site,policy='surface'){
  if(!site)return null
  const end=net.origins[site.id],open=new Set([end]),times=new Map([[end,0]]),next=new Map()
  while(open.size){
   let v,score=Infinity
   for(let p of open)if(times.get(p)<score){score=times.get(p);v=p}
   open.delete(v)
   for(let e of tail.get(v)||[]){
    // A garage-to-garage trip stays below ground. Surface pairs may use
    // the tunnels only in time mode. Discourage the unnecessary crossing
    // instead of deleting ramps: after a missed exit a return remains legal.
    const avoid=e.layer==='slope'&&(site.street?policy==='surface'&&e.into:!e.into)
    let cost=score+e.cost+(avoid?1e5:0)
    if(cost>=(times.get(e.a)??Infinity))continue
    times.set(e.a,cost);next.set(e.a,e);open.add(e.a)
   }
  }
  return {next,site,end}
 }
 function allFrom(e,tree){
  const path=[]
  while(e&&path.length<roads.length){
   path.push(e)
   if(!tree||e.b===tree.end)break
   e=tree.next.get(e.b)
  }
  return path
 }
 function nearest(p,a,last=null,fav=null,strict=false){
  const list=index.get(slot(cell(p.x),cell(p.z)))
  if(!list)return null
  const h=cos(a),k=sin(a)
  let pick=null,rank=1e9,s=0,side=0,dot=0,dist=0
  for(let j=0;j<list.length;j++){
   const e=list[j]
   let u=p.x-e.p.x,v=p.z-e.p.z,t=clamp((u*e.dx+v*e.dz)*e.inv)
   let dy=p.y-e.p.y-t*e.dy
   if(abs(dy)>1.7)continue
   const du=u-e.dx*t,dv=v-e.dz*t
   const d=du*du+dv*dv+dy*dy*2.85,w=h*e.h+k*e.k
   const present=e.edge===last
   const preference=present?.023:e.edge===fav?.014:0
   const score=d+(1-w)*2.79-preference+(strict&&!present&&e.edge!==fav?2.52:0)
   if(score>=rank)continue
   pick=e;rank=score;s=e.start+e.m*t;side=e.h*v-e.k*u;dot=w;dist=d
  }
  return pick?{edge:pick.edge,s,side,dot,d:Math.sqrt(dist),a:pick.a}:null
 }
 function at(e,d,out=V()){
  const list=e.sections
  let l=0,r=list.length
  while(l+1<r){const m=(l+r)>>>1;if(list[m].start>d)r=m;else l=m}
  const q=list[l],u=clamp((d-q.start)/q.m)
  return out.set(q.p.x+u*q.dx,q.p.y+u*q.dy,q.p.z+u*q.dz)
 }
 function follow(list,s,d,out){
  let n=s+d
  for(let e of list){
   if(n<=e.len)return at(e,n,out)
   n-=e.len
  }
  let e=list.at(-1)
  return at(e,e.len,out).addScaledVector(V(cos(e.end),0,sin(e.end)),n)
 }
 return {roads,bays,routeTo,allFrom,nearest,at,follow}
}
