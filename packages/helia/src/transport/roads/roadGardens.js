import {abs,min,max,clamp,floor,hypot} from '../../core/geo.js'
// Include the swept paths of junctions, where the road centreline ends
// short of a turning lane. Roads, islands, decks and paths use metres.
function turnStrips(w){
 const grid=new Map(),cell=(x,z)=>floor(x/12)+512*floor(z/12)
 for(const e of w.network.edges){
  if(e.layer!=='surface')continue
  const path=e.curve
  for(let i=1;i<path.length;i++){
   const {x,y,z}=path[i-1],b=path[i]
   if(y>2.96||y<-.31)continue
   const dx=b.x-x,dz=b.z-z
   const seg={x,z,dx,dz,w:1/max(.0001,dx*dx+dz*dz)}
   for(let a=floor((min(x,b.x)-6.31)/12);a<=floor((max(x,b.x)+6.31)/12);a++)
    for(let b0=floor((min(z,b.z)-6.31)/12);b0<=floor((max(z,b.z)+6.31)/12);b0++){
     const k=a+512*b0
     if(!grid.has(k))grid.set(k,[])
     grid.get(k).push(seg)
    }
  }
 }
 return (x,z,r)=>{
  if(w.streetTest(x,z,r))return true
  const entries=grid.get(cell(x,z))
  if(!entries)return false
  for(const v of entries){
   let a=x-v.x,b=z-v.z,t=clamp((a*v.dx+b*v.dz)*v.w)
   if((a-v.dx*t)**2+(b-v.dz*t)**2<(1.938+r)**2)return true
  }
  return false
 }
}
// The marsh is a continuous rolling mesh. Lower the earth beneath the
// pavement and taper the shoulder, leaving reed clumps on the bank itself.
export function roadGardens(w){
 const test=turnStrips(w)
 let count=0,blades=0
 for(let m of w.chunks){
  const d=m.userData
  if(!['park','land'].includes(d.layer)||m.isInstancedMesh||d.dynamic||d.street||d.citizen)continue
  const g=m.geometry,p=g.attributes.position.array,k=g.attributes.kind?.array
  if(!k||!/(?:滩脊|风积植被|芦湾.*土坡|植草丘)/.test(m.name))continue
  let hit=false
  for(let i=0,j=0;i<k.length;i++,j+=3){
   if(p[j+1]>.917||p[j+1]<-.07||![2,20,13].includes(k[i]))continue
   let x=p[j],z=p[j+2]
   if(!test(x,z,3.86))continue
   const top=(test(x,z,2.42)?.016:.084)-.015*abs(Math.sin(x*.824-z*.488+i*1.151))
   if(p[j+1]>top){p[j+1]=top;hit=true;count++}
  }
  if(hit){g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere()}
 }
 for(let [key,group] of w.protos){
  if(!/^(?:草坡 · |潮滩 · |芦荡|睡莲|shrub|flowers|芦湾 · 风化礁)/.test(key))continue
  if(!group.geo.boundingBox)group.geo.computeBoundingBox()
  const box=group.geo.boundingBox
  const width=hypot(max(abs(box.min.x),abs(box.max.x)),max(abs(box.min.z),abs(box.max.z)))
  group.survey??=group.locs
  group.locs=group.locs.filter(p=>{
   if(p.layer!=='park'&&p.layer!=='land')return true
   const u=p.m.elements
   if(u[13]>1.62||u[13]<-1.46)return true
   const r=min(4.142,width*max(hypot(u[0],u[2]),hypot(u[8],u[10]))+.245)
   if(!test(p.x,p.z,r))return true
   p.reclaimed=true;blades++
   return false
  })
 }
 w.stats.verge={count,blades}
}
