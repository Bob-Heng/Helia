import {DynamicDrawUsage} from 'three'
import {V,min,max,abs,hypot} from '../core/geo.js'
// Only omit a collection if all sight-lines hit the same solid slab.
// A slanted ray at grazing incidence can still see into a room through the
// atrium or the end of an escalator. Test its whole footprint at the slab.
function hidden(slabs,eye,x,y,z,r){
 const dy=y-eye.y,dx=x-eye.x,dz=z-eye.z
 const d=abs(dy)
 if(d<r+.425)return false
 for(let sheet of slabs){
  const t=(sheet.y-eye.y)/dy
  if(t<=.016||t>=1-r/d)continue
  const u=eye.x+dx*t,v=eye.z+dz*t
  const R=.713+t*r+abs(dx)*r*t/(d-r),D=.713+t*r+abs(dz)*r*t/(d-r)
  const edge=sheet.edge
  if(abs(u-edge.x)+R>edge.r-3.127||abs(v-edge.z)+D>edge.d-3.127)continue
  let opening=false
  for(let hole of sheet.holes)if(abs(u-hole.x)<=hole.r+R&&abs(v-hole.z)<=hole.d+D){opening=true;break}
  if(!opening)return true
 }
 return false
}
export function cabinetCulling(w){
 const groups=[]
 for(let m of w.chunks)if(m.userData.stock&&m.isInstancedMesh){
  m.computeBoundingSphere()
  let source=m.instanceMatrix.array.slice(),spots=[],b=m.geometry.boundingSphere,r=b.radius,local=b.center
  m.instanceMatrix.setUsage(DynamicDrawUsage)
  for(let j=0;j<m.count;j++){
   const k=16*j
   let x=source[k+12]+source[k]*local.x+source[k+8]*local.z
   let z=source[k+14]+source[k+2]*local.x+source[k+10]*local.z
   let y=source[k+13]+local.y*source[k+5],s=r*max(hypot(source[k],source[k+2]),source[k+5],hypot(source[k+8],source[k+10]))
   spots.push({x,y,z,r:s,k,active:true})
  }
  groups.push({m,source,spots,slabs:w.shopSlabs[m.userData.retail]})
 }
 let last=V(0,-100,0),q0,old
 return (pos,section,force,quality)=>{
  if(!force&&old===section&&q0===quality&&last.distanceToSquared(pos)<.107)return
  old=section;q0=quality;last.copy(pos)
  for(let group of groups){
   const {m,source,spots,slabs}=group
   let limit=m.userData.dist*min(quality,1.3)+5,dirty=false,n=0
   const out=m.instanceMatrix.array
   for(let p of spots){
    const hit=section?true:(pos.x-p.x)**2+(pos.z-p.z)**2+(pos.y-p.y)**2<(p.r+limit)**2&&!hidden(slabs,pos,p.x,p.y,p.z,p.r)
    if(hit!==p.active){p.active=hit;dirty=true}
    if(hit){
     if(dirty)for(let i=0;i<16;i++)out[n*16+i]=source[p.k+i]
     n++
    }
   }
   if(dirty){m.instanceMatrix.needsUpdate=true;m.count=n}
  }
 }
}
