// Cut rectangular wells through irregular existing decks. Work in the local axes
// of each opening and retain original UVs, finishes, normals and vertex colours.
import * as T from 'three'
const {min,max,abs,sin,cos}=Math
export function slot(x,y,z,w,h,d,a=0){
 const c=cos(a),s=sin(a),rx=(abs(c)*w+abs(s)*d)/2,rz=(abs(s)*w+abs(c)*d)/2
 return {x,y,z,w,h,d,a,x0:x-rx,x1:x+rx,y0:y-h/2,y1:y+h/2,z0:z-rz,z1:z+rz,
  planes:[[0,1,0,h/2],[0,-1,0,h/2],[c,0,s,w/2],[-c,0,-s,w/2],[-s,0,c,d/2],[s,0,-c,d/2]]}
}
export function overlap(box,q){
 return box.min.x<q.x1&&box.max.x>q.x0&&box.min.z<q.z1&&box.max.z>q.z0&&box.min.y<q.y1&&box.max.y>q.y0
}
export function carve(g,slots){
 if(!slots?.length||!g?.index)return 0
 if(!g.boundingBox)g.computeBoundingBox()
 const cuts=slots.filter(q=>overlap(g.boundingBox,q))
 if(!cuts.length)return 0
 const attrs=Object.values(g.attributes)
 const p=g.attributes.position,xyz=p.array,idx=g.index.array
 let ends=[],store=new Map(),changed=0,count=p.count
 for(let A of attrs)store.set(A,[])
 function coord(i,j){return i<p.count?xyz[i*3+j]:store.get(p)[(i-p.count)*3+j]}
 function inside(i,q,[a,b,c,h]){return h-a*(coord(i,0)-q.x)-b*(coord(i,1)-q.y)-c*(coord(i,2)-q.z)}
 function intersect(i,j,t){
  if(t<.0000001)return i
  if(t>.9999999)return j
  for(let A of attrs){
   const o=store.get(A),n=A.itemSize,
    s=i<p.count?A.array:o,r=j<p.count?A.array:o,
    x=(i<p.count?i:i-p.count)*n,y=(j<p.count?j:j-p.count)*n
   for(let k=0;k<n;k++)o.push(s[x+k]+t*(r[y+k]-s[x+k]))
  }
  return count++
 }
 function keep(poly,result){if(poly.length>=3)result.push(poly)}
 function split(poly,q,result){
  for(let f of q.planes)if(poly.every(i=>inside(i,q,f)<=1e-6)){result.push(poly);return}
  let part=poly
  for(let f of q.planes){
   if(!part.length)break
   let left=[],right=[],i=part[part.length-1],da=inside(i,q,f)
   for(let j of part){
    const db=inside(j,q,f)
    if(da*db<0){const v=intersect(i,j,da/(da-db));left.push(v);right.push(v)}
    if(db>=0)right.push(j)
    if(db<=0)left.push(j)
    i=j;da=db
   }
   keep(left,result);part=right
  }
  changed++
 }
 for(let t=0;t<idx.length;t+=3){
  const a=idx[t],b=idx[t+1],c=idx[t+2],i=a*3,j=b*3,k=c*3
  const x0=min(xyz[i],xyz[j],xyz[k]),x1=max(xyz[i],xyz[j],xyz[k]),
     z0=min(xyz[i+2],xyz[j+2],xyz[k+2]),z1=max(xyz[i+2],xyz[j+2],xyz[k+2]),
     y0=min(xyz[i+1],xyz[j+1],xyz[k+1]),y1=max(xyz[i+1],xyz[j+1],xyz[k+1])
  let pieces
  for(const q of cuts){
   if(x0>=q.x1||x1<=q.x0||z0>=q.z1||z1<=q.z0||y0>=q.y1||y1<=q.y0)continue
   let next=[]
   for(const part of pieces||[[a,b,c]])split(part,q,next)
   pieces=next;if(!pieces.length)break
  }
  if(!pieces){ends.push(a,b,c);continue}
  for(let part of pieces)for(let j=1;j+1<part.length;j++){
   if(part[0]!==part[j]&&part[j+1]!==part[j]&&part[j+1]!==part[0])ends.push(part[0],part[j],part[j+1])
  }
 }
 if(!changed)return 0
 for(let [k,A] of Object.entries(g.attributes)){
  const ex=store.get(A)
  if(!ex.length)continue
  const dst=new A.array.constructor(A.array.length+ex.length)
  dst.set(A.array);dst.set(ex,A.array.length)
  g.setAttribute(k,new T.BufferAttribute(dst,A.itemSize,A.normalized))
 }
 g.setIndex(ends)
 return changed
}
export function sill(g,x,y,z,a,originX,originZ){
 const c=cos(a),s=sin(a)
 const port={x,y,z,a,c,s,ox:originX,oz:originZ}
 ;(g.w.liftPorts??=[]).push(port)
 ;(g.ports??=[]).push(port)
 ;(g.cuts??=[]).push(slot(x+.234*s,y+1.226,z-.234*c,1.78,2.412,.89,a),slot(x+1.396*s,y+1.262,z-1.396*c,2.334,2.499,2.314,a))
}
