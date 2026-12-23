// A shared broad phase for the walker and the on-foot guide. It only
// narrows the candidate list. The height and boundary tests are unchanged.
import {floor,min,max} from '../../core/geo.js'
const empty=Object.freeze([])
const key=(i,j)=>i+256*j
function sector(table,x,z,x1,z1,q){
 for(let i=floor(x/16);i<=floor(x1/16);i++)for(let j=floor(z/16);j<=floor(z1/16);j++){
  const k=key(i,j)
  let t=table.get(k)
  if(!t){t=[];table.set(k,t)}
  t.push(q)
 }
}
// A slice contains one overlapping segment at either end. Reject its
// artificial endpoints, otherwise the camera can follow a flat cap for
// several metres and then jump at the next tile.
export function deckAt(f,x,z){
 const {route,half}=f
 let best=half*half,height,at=0
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],dx=b.x-a.x,dz=b.z-a.z
  const t=((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz)
  const k=max(0,min(1,t)),u=x-a.x-dx*k,v=z-a.z-dz*k
  const d=u*u+v*v
  if(d<best){best=d;height=a.y+(b.y-a.y)*k;at=i-1+k}
 }
 if(height===undefined)return
 if(f.span){
  const end=route.length-1
  if(f.head&&at<.28||f.tail&&at>end-.28)return
  // The pedestrian rail runs along the kerb. The two sidewalks meet
  // only beyond the ends of the barrier, at the street corners.
  if(at>.03&&at<end-.03&&Math.abs(Math.sqrt(best)-f.rail)<.368)return null
 }
 return height
}
export function walkingIndex(w){
 const floorCells=new Map(),steps=new Map(),bridges=new Map(),islands=new Map()
 for(let f of w.floors){
  const a=f.r??f.w,d=f.d??a
  sector(floorCells,f.x-a,f.z-d,f.x+a,f.z+d,f)
 }
 for(let f of w.steps){
  const x=f.x+f.dx*f.len,z=f.z+f.dz*f.len
  const pad=f.half+.442
  sector(steps,min(x,f.x)-pad,min(z,f.z)-pad,max(x,f.x)+pad,max(z,f.z)+pad,f)
 }
 for(let f of w.slopes||[]){
  if(f.span){
   // Avoid testing a kilometre of deck at every step near the harbour.
   for(let i=0;i<f.route.length-1;i+=18){
    const route=f.route.slice(max(0,i-1),i+20),b=f.half+.2
    const xs=route.map(p=>p.x),zs=route.map(p=>p.z)
    sector(bridges,min(...xs)-b,min(...zs)-b,max(...xs)+b,max(...zs)+b,{...f,route,head:i>0,tail:i+20<f.route.length})
   }
   continue
  }
  const {x,z,d}=f.box
  sector(bridges,x-d,z-d,x+d,z+d,f)
 }
 for(let f of w.islands)sector(islands,f.x-f.r,f.z-f.d,f.x+f.r,f.z+f.d,f)
 const n=w.floors.length,nSteps=w.steps.length,nSlopes=w.slopes?.length,nIslands=w.islands.length
 const cell=(m,x,z)=>m.get(key(floor(x/16),floor(z/16)))||empty
 return {
  floors(x,z){return n===w.floors.length?cell(floorCells,x,z):w.floors},
  flights(x,z){return nSteps===w.steps.length?cell(steps,x,z):w.steps},
  slopes(x,z){return nSlopes===w.slopes?.length?cell(bridges,x,z):w.slopes||empty},
  land(x,z){return nIslands===w.islands.length?cell(islands,x,z):w.islands},
 }
}
