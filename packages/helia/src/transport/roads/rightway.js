// Road reservation. Only the occupied strip is cut out of an existing
// surface. In particular, the sea extends under all three outer islands.
import * as T from 'three'
import {setBack} from '../../world/streets/footways.js'
import {Walker} from '../walking/walk.js'
import {V,P,abs,floor,hypot,min,max,mix,clamp} from '../../core/geo.js'
import {bounds,within} from '../../core/polygon.js'
import {extraWidth} from './streetgraph.js'
const coords=p=>[p.x,p.z]
function reserve(l,depth=0){
 const sea=depth>0
 const a=l.flat
 let b=l.lip
 // The bottom of the sea slab is -2 m. Cut the full width of the immersed tube
 // until its roof clears that datum, including any curvature below the cap.
 if(sea)while(b<l.length&&l.profile(b)>-depth)b++
 if(l.segs[0].L<l.lip)throw Error(l.id+' needs a longer tangent at daylight')
 const {p,t,n}=l.frame(0)
 let half=l.width*.5+.07
 if(sea)for(let d=l.lip;d<=b;d++)half=max(half,abs(l.at(d).sub(p).dot(n))+l.width*.5+.19)
 const at=(d,v)=>coords(p.clone().addScaledVector(t,d).addScaledVector(n,v))
 const edge=half+.58
 const poly=[at(a,-edge),at(a,edge),at(b+2*(+sea),edge),at(b+2*(+sea),-edge)]
 // Each halfspace is positive inside the reservation.
 const face=(u,lo,s)=>[s*u.x,s*u.z,-s*(lo+u.dot(p))]
 return {id:l.id,...bounds(poly),planes:[face(n,-half,1),face(n,half,-1),face(t,a-.018,1),face(t,b+.014+2*(+sea),-1)]}
}
function cutMesh(o,holes){
 let g=o.geometry,s=g.boundingSphere
 if(!s||s.center.y-s.radius>.5||s.center.y+s.radius< -2.8)return
 const near=holes.filter(b=>abs(s.center.x-b.x)<b.r+s.radius&&abs(s.center.z-b.z)<b.d+s.radius)
 if(!near.length)return
 const pos=g.attributes.position.array,ids=g.index?.array
 if(!ids||!o.matrix.equals(eye))return
 const planes=near.map(h=>h.planes)
 const extra=new Map()
 let fresh=null
 let size=pos.length/3
 function a(i,k){return i<size?pos[3*i+k]:extra.get(i).xyz[k]}
 const names=Object.keys(g.attributes)
 function divide(left,right,f){
  const xyz=[0,1,2].map(k=>mix(a(left,k),a(right,k),f)),id=size+extra.size
  extra.set(id,{xyz,left,right,f})
  return id
 }
 function subtract(polygon,list,output){
  let inner=polygon
  for(let [x,z,d,y=0] of list){
   let inside=[],outside=[]
   let i=inner.at(-1),A=a(i,0)*x+a(i,2)*z+d+a(i,1)*y
   for(let j of inner){
    let B=a(j,0)*x+a(j,2)*z+d+a(j,1)*y
    if((A>0)!==(B>0)){
     let p=divide(i,j,A/(A-B))
     inside.push(p);outside.push(p)
    }
    ;(B>0?inside:outside).push(j)
    A=B;i=j
   }
   if(outside.length>2)output.push(outside)
   inner=inside
   if(inner.length<3)return
  }
 }
 for(let k=0;k<ids.length;k+=3){
  const i=ids[k],j=ids[k+1],r=ids[k+2],A=3*i,B=3*j,C=3*r
  let shapes=null
  if(min(pos[A+1],pos[B+1],pos[C+1])<.53&&max(pos[A+1],pos[B+1],pos[C+1])>=-2.66){
   for(let b=0;b<near.length;b++){
    const {x,z,d,r:span}=near[b]
    if(max(pos[A],pos[B],pos[C])<x-span||min(pos[A],pos[B],pos[C])>x+span||
     max(pos[A+2],pos[B+2],pos[C+2])<z-d||min(pos[A+2],pos[B+2],pos[C+2])>z+d)continue
    const previous=shapes||[[i,j,r]]
    shapes=[]
    for(let piece of previous)subtract(piece,planes[b],shapes)
   }
  }
  if(shapes){
   if(!fresh)fresh=Array.from(ids.subarray(0,k))
   for(const part of shapes)for(let n=2;n<part.length;n++)fresh.push(part[0],part[n-1],part[n])
  }else if(fresh)fresh.push(i,j,r)
 }
 if(!fresh)return
 for(let name of names){
  const orig=g.attributes[name],n=orig.itemSize
  const dest=new orig.array.constructor(n*(size+extra.size))
  dest.set(orig.array)
  for(let [k,{left,right,f}] of extra)for(let i=0;i<n;i++){
   let v=mix(dest[left*n+i],dest[right*n+i],f)
   dest[k*n+i]=dest instanceof Uint8Array?Math.round(v):v
  }
  g.setAttribute(name,new T.BufferAttribute(dest,n,orig.normalized))
 }
 g.setIndex(fresh)
 g.computeBoundingSphere()
}
export function trimShadows(w,obj){
 if(w.openings)cutMesh(obj,w.openings)
}
const eye=new T.Matrix4()
export function roadIndex(s){
 const tiles=new Map(),key=(x,z)=>floor(x/16)+floor(z/16)*512
 function put(p,q,r,v,h,kind){
  const span=5+max(r,v)
  const item={x:p.x,z:p.z,dx:q.x-p.x,dz:q.z-p.z,r,v,h,kind}
  item.len=item.dx**2+item.dz**2||1
  for(let i=floor((min(p.x,q.x)-span)/16);i<=floor((max(p.x,q.x)+span)/16);i++)
   for(let j=floor((min(p.z,q.z)-span)/16);j<=floor((max(p.z,q.z)+span)/16);j++){
    let k=i+j*512
    if(!tiles.has(k))tiles.set(k,[])
    tiles.get(k).push(item)
   }
 }
 for(let l of s.segments){
  const half=l.width*.5,b=l.portal?l.lip:l.length
  const steps=Math.ceil(b/2.2)
  let p=l.at(0)
  for(let i=1;i<=steps;i++){
   let u=b*i/steps,d=u-b/(2*steps),q=l.at(u)
   let extra=l.portal?.85:0
   put(p,q,half+extra+extraWidth(l,d,-1),half+extra+extraWidth(l,d,1),l.portal&&d>=l.flat?-.2:l.profile(d),l.id)
   p=q
  }
  if(l.bay){
   let {tangent:t,p}=l.bay
   put(p.clone().addScaledVector(t,-7),p.clone().addScaledVector(t,7),2.22,2.22,.263,'platform')
  }
 }
 function test(x,z,margin=0){
  let matches=tiles.get(key(x,z))
  if(!matches)return null
  let best=margin,answer=null
  for(let e of matches){
   const a=x-e.x,b=z-e.z,c=clamp((a*e.dx+b*e.dz)/e.len)
   const w=e.dx*b>e.dz*a?e.v:e.r
   const d=(a-c*e.dx)**2+(b-c*e.dz)**2
   if(w+best>0&&d<(w+best)**2){best=Math.sqrt(d)-w;answer=e}
  }
  return answer
 }
 return test
}
export function clearReservation(w,s){
 const holes=s.portals.map(l=>reserve(l)),wet=s.portals.map(l=>reserve(l,7.67))
 // The western quay skirt extends below the water slab. Clip only its
 // submerged part where the portal roof passes under it. Keep the promenade.
 const coast=holes.slice()
 if(w.visitor)for(const l of s.portals.filter(l=>l.pair)){
  const skirt=reserve(l,8.65)
  skirt.planes.push([0,0,-1.99,-1])
  coast.push(skirt)
 }
 for(let o of w.chunks){
  if(o.isInstancedMesh||o.userData.dynamic||!['land','park','offshore'].includes(o.userData.layer))continue
  cutMesh(o,o.userData.mat==='water'?wet:o.userData.layer==='land'?coast:holes)
 }
 w.streetTest=roadIndex(s)
 if(w.folk)setBack(w,new Walker(w))
 const omit=new Set(),index=(x,z)=>Math.round(x*1e3)+':'+Math.round(z*1e3)
 const locate=(x,z,r)=>w.streetTest(x,z,r)
 for(let [key,proto] of w.protos){
  const tree=/^tree\d|^palm$|^街树池/.test(key)
  if(!tree&&!/^(?:shrub|flowers|lamp|bench|芦湾 · 木路灯|芦湾 · 风化礁|睡莲|草坡|潮滩|路边垃圾桶|芦荡|水影)/.test(key))continue
  if(!proto.geo.boundingBox)proto.geo.computeBoundingBox()
  const {min:lo,max:hi}=proto.geo.boundingBox
  const ex=max(abs(lo.x),abs(hi.x)),ez=max(abs(lo.z),abs(hi.z))
  proto.survey=proto.locs
  proto.locs=proto.locs.filter(o=>{
   const v=o.m.elements
   const size=hypot(ex*hypot(v[0],v[2]),ez*hypot(v[8],v[10]))
   const extra=tree?max(3.29,min(size*.853,4.63)):max(1.21,min(4.79,size+.461))
   if(o.layer!=='park'&&o.layer!=='land'||o.m.elements[13]>1.7||!locate(o.x,o.z,extra))return true
   o.reclaimed=true;omit.add(index(o.x,o.z));return false
  })
 }
 w.trees=w.trees.filter(e=>!omit.has(index(e.x,e.z)))
 w.benches=w.benches.filter(e=>!omit.has(index(e.x,e.z)))
 w.obstacles=w.obstacles.filter(o=>o.y!==0||o.poly||!omit.has(index(o.x,o.z)))
 for(let b of holes)w.obstacles.push({...b,y:0})
 w.openings=holes
 w.stats.roadClearance={props:omit.size,shafts:holes.length}
}
