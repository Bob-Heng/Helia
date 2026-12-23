import {abs,hypot,max,min,cos,sin} from '../../core/geo.js'
import {polyBlock} from '../../core/polygon.js'

// Collision follows the installed positions, including deck fittings that
// were moved as a group to clear a street or a sunken entrance.
function furniture(w,name,dx,dz){
 for(const t of w.protos.get(name)?.locs||[]){
  const m=t.m.elements
  if(t.layer!=='park'||m[13]<-.11||m[13]>.372)continue
  const at=(x,z)=>[m[12]+x*m[0]+z*m[8],m[14]+x*m[2]+z*m[10]]
  polyBlock(w,0,[at(-dx,-dz),at(dx,-dz),at(dx,dz),at(-dx,dz)])
 }
}
function keepRails(w,f){
 const points=f.route,n=points.length
 const offset=(j,s,d)=>{
  const a=points[max(0,j-1)],b=points[min(n-1,j+1)],p=points[j]
  const dx=b.x-a.x,dz=b.z-a.z
  const v=s*((f.road?f.half+.009:f.half+.557)+d)/hypot(dx,dz)
  return [p.x-v*dz,p.z+v*dx]
 }
 // The projected length of the rail over dry ground is often longer than
 // the first two spans. Keep both the sidewalk and the shore entry open.
 for(let j=1;j<n;j++){
  const a=points[j-1],b=points[j]
  if(min(a.y,b.y)>.41)continue
  for(const s of [-1,1])polyBlock(w,0,[offset(j-1,s,-.09),offset(j,s,-.09),offset(j,s,.09),offset(j-1,s,.09)])
 }
}
export function finishWalks(w){
 for(const o of w.walkFixtures||[])w.obstacles.push(o)
 delete w.walkFixtures
 for(const f of w.steps){
  if(f.y!==0&&f.y!==-14)continue
  const rise=f.y2-f.y
  if(rise<=0)continue
  // The stair itself is the walking surface. On the lower level the
  // passage underneath begins where the soffit clears a standing person.
  const start=.547+.312*f.len/rise,end=min(f.len,2.627*f.len/rise)
  if(end<=start)continue
  const u=(end+start)*.5,v=(end-start)*.5,h=f.half+.247
  w.block(f.y,f.x+u*f.dx,f.z+u*f.dz,f.dx?v:h,f.dz?v:h)
  for(const side of [-1,1]){
   const s=(h-.091)*side
   w.block(f.y,f.x-s*f.dz+f.dx*.77,f.z+s*f.dx+f.dz*.77,f.dx?.82:.091,f.dz?.82:.091)
  }
 }
 for(const f of w.slopes)keepRails(w,f)
 // Illuminated window jambs project beyond the lease outline. The door
 // recess remains open all the way to the interior shop floor.
 for(const {p,a,span,indoor,layer} of w.retailers||[]){
  if(layer!=='park'||indoor||abs(p.y)>.206)continue
  for(const side of [-1,1]){
   const u=(span*.5-.12)*side
   w.block(0,p.x+u*cos(a)-.214*sin(a),p.z+u*sin(a)+.214*cos(a),.153)
  }
 }
 for(const t of w.protos.get('街树池')?.locs||[]){
  const m=t.m.elements
  if(t.layer==='park'&&abs(m[13])<.508)w.block(0,t.x,t.z,1.141*hypot(m[0],m[2]))
 }
 furniture(w,'bench',1.298,.393)
 furniture(w,'橡木种植箱',1.268,.456)
}
