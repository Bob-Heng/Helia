// The roads cut has a separate draw list. Never admit scenery just because
// it has a "street" visibility hint for the first-person camera.
import * as T from 'three'
import {Batch,V} from '../core/geo.js'
import {roadway,laneWidth,locate,roadAxes} from '../transport/roads/interchange.js'
import {darkRoad} from '../transport/roads/roadKey.js'
const gold=darkRoad('ring'),sea=darkRoad('arterial'),white=0xfffce8,local=darkRoad('link'),park=0x98ccb3,stone=0x739093
function arrow(g,from,to){
 const p=from.clone();p.y+=.147
 const dir=to.clone().sub(from).normalize()
 const side=V(-dir.z,0,dir.x)
 const at=(x,z)=>p.clone().addScaledVector(dir,z).addScaledVector(side,x)
 g.tri(at(-1.73,-1.34),at(0,2.59),at(1.73,-1.34),white,43)
 g.quad(at(-.548,-1.34),at(.548,-1.34),at(.548,-3.46),at(-.548,-3.46),white,43)
}
function plan(roads,world){
 const g=new Batch(world),a=V(),b=V(),c=V()
 for(const o of roads){
  const {geometry:m,userData:{roadbed:role}}=o
  const idx=m.index.array,p=m.attributes.position.array,kind=m.attributes.kind.array
  const deck=role==='parking',info=o.userData.plan
  if(info){
   // Split a shared slab at the lane boundary. A change of height in the
   // corner does not change the identity or the colour of the ring.
   const {k,a,shared,branchSide}=info
   const {b,expand}=roadway(k).sections.find(s=>s.a===a)
   for(let u=a;u<b;u++){
    const band=(v0,v1,v2,v3,color)=>g.quad(locate(k,u,v0),locate(k,u,v1),locate(k,u+1,v2),locate(k,u+1,v3),color,43)
    band(-2.7,laneWidth+2.7,laneWidth+2.7,-2.7,sea)
    if(!branchSide)continue
    const edge=branchSide===1?laneWidth+2.7:-2.7
    const from=edge+branchSide*(expand(u-a,branchSide)-(branchSide===1?laneWidth:0))
    const to=edge+branchSide*(expand(u+1-a,branchSide)-(branchSide===1?laneWidth:0))
    band(edge,from,to,edge,shared?gold:local)
   }
   continue
  }
  for(let j=0;j<idx.length;j+=3){
   const i=idx[j],k=kind[i]
   // Read the built pavement including exact splays, grade changes, and
   // surface junction polygons. Include only the structure on parking decks.
   if(k!==8&&!(deck&&(k===13||k===20)))continue
   a.fromArray(p,3*i);b.fromArray(p,3*idx[j+1]);c.fromArray(p,3*idx[j+2])
   let color=role==='surface'?stone:role==='ring'?gold:role==='arterial'?sea:local
   if(deck){
    if(k===8)color=local
    else if(Math.max(a.y,b.y,c.y)-Math.min(a.y,b.y,c.y)>.01)color=0x48756b
    else color=park
   }
   g.tri(a,b,c,color,43)
  }
 }
 for(const e of roadAxes(world)){
  const pts=e.curve
  let distance=0,mark=e.len<64?e.len*.5:29
  for(let i=0;i<pts.length-1;i++){
   if(distance>=mark){arrow(g,pts[i],pts[i+1]);mark+=64}
   distance+=pts[i].distanceTo(pts[i+1])
  }
 }
 const simple=new T.Mesh(g.geo(),world.mats.main)
 simple.name='道路剖视 · 车行面与停车层'
 simple.userData={layer:'roads',roadbed:'plan'}
 return simple
}
export function roadSection(world,skyDome){
 const scene=new T.Scene(),detail=new T.Group()
 const roads=world.chunks.filter(o=>o.userData.roadbed&&!o.userData.cover&&!o.isInstancedMesh&&!o.userData.dynamic)
 for(const o of roads){
  const m=new T.Mesh(o.geometry,o.material)
  m.matrix.copy(o.matrixWorld);m.matrixAutoUpdate=false
  m.name=o.name;m.userData=o.userData;m.onBeforeRender=o.onBeforeRender
  detail.add(m)
 }
 const simple=plan(roads,world)
 const sky=new T.Mesh(skyDome.geometry,skyDome.material)
 // Draw the depth-write-disabled grid first. Its sphere has a fixed radius
 // and must never paint over the road surface as the visitor zooms out.
 sky.frustumCulled=false;sky.renderOrder=-1;sky.name='剖视坐标网'
 scene.add(sky,detail,simple)
 scene.updateMatrixWorld(true);scene.matrixWorldAutoUpdate=false
 function show(focus){
  const full=focus<360
  detail.visible=full;simple.visible=!full
 }
 return {scene,show}
}
