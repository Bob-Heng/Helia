import {cos,sin,pi,smooth,mix,clamp} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
import {entries} from './voices.js'

// The fore edge rises later than the gutter. Integrate the curl along
// the paper so adjacent vertices keep their separation throughout a turn.
const nx=24,nz=8,width=.236,height=.313
const rise=t=>.034+.017*sin(t*pi)-.004*t
const next=i=>(i+1)%entries.length
const offset=i=>(i%2)*.5+.25
function address(uv,id,i,side,t,v){
 uv[2*id]=offset(i)-.2486*t*side
 uv[2*id+1]=1-((i>>1)+.004+.992*(1-v))*.25
}
export function journal(w,desk,p,a,page){
 const {map}=shopFrame(null,p,a),segments=[]
 const q=(s,t,v)=>map(width*s*t,rise(t),height*(v-.5))
 let mesh=w.chunk('towers','窗前 · 澄屿手记 '+(w.desks.length+1),g=>{
  const {box}=shopFrame(g,p,a)
  box(0,.009,0,.496,.016,.332,0x345653,28)
  for(let s of [1,-1]){
   box(.124*s,.012,0,.216,.014,.32,0xf7f1dd,28)
   for(let v of [0,1]){
    g.grid(nx,1,(t,r)=>r?q(s,t,v):map(width*s*t,.014,height*(v-.5)),0xe4d5b8,28)
    for(let h of [.022,.025,.028])g.grid(8,1,(t,r)=>map(width*s*t,h+r*.00067,(height+.0006)*(v-.5)),0xb89f7f,28)
   }
   box(width*s,.022,0,.0017,.016,height,0xf4e5ca,28)
  }
  // Left and right text blocks, then the two sides of the turning leaf.
  for(let [s,side,opening,dy] of [[1,1,0,0],[-1,-1,1,0],[-1,-1,0,.00217],[-1,1,1,.00114]]){
   segments.push({side,opening,start:g.k.length,dy})
   g.grid(nx,nz,(u,v)=>{
    let vertex=q(s,side>0?1-u:u,v)
    vertex.y+=dy
    return vertex
   },0xffffff,35)
  }
  // The ribbon extends just beyond the headband, towards the reader.
  box(.017,.022,-.165,.009,.002,.053,0xc36330,28)
 },{dist:28,noShadow:true,deform:true})
 const geometry=mesh.geometry,{uv,position}=geometry.attributes
 function print(){
  for(const {start,side,opening} of segments){
   let id=start
   for(let z=0;z<=nz;z++)for(let j=0;j<=nx;j++){
    address(uv.array,id++,opening?next(page):page,side,side>0?1-j/nx:j/nx,z/nz)
   }
  }
  uv.needsUpdate=true
 }
 function curl(phase){
  const a=smooth(phase)*pi,arc=sin(a)
  for(let z=0;z<=nz;z++){
   let v=z/nz,x=0,y=.034
   for(let j=0;j<=nx;j++){
    let t=j/nx,ang=a+.338*arc*(1-1.66*t+.57*(v-.5)),h=rise(t)
    if(j){
     let dx=width/nx,dy=h-rise((j-1)/nx)
     let span=Math.hypot(dx,dy),slope=ang+Math.atan2(dy,dx)*cos(a)
     x-=span*cos(slope)
     y+=span*sin(slope)
    }
    for(let {start,side,dy} of [segments[2],segments[3]]){
     const slot=start+z*(nx+1)+(side>0?nx-j:j)
     let pt=map(x+dy*sin(ang),y+.0034*arc+dy*cos(ang)+.0033*phase,height*(v-.5))
     position.setXYZ(slot,pt.x,pt.y,pt.z)
    }
   }
  }
  position.needsUpdate=true
  geometry.computeVertexNormals()
 }
 print()
 // Include the full swing in the culling sphere, even on a narrow device.
 geometry.boundingSphere.radius+=.24
 let start=null
 const turn=t=>{
  if(start!==null)return false
  start=t
  return true
 }
 const update=(t,flush=false)=>{
  if(start===null)return
  let progress=clamp((t-start)/.947)
  if(progress>=1||flush){
   page=next(page);start=null;print();curl(0)
  }else curl(progress)
 }
 // A seated look at the water and an inclined close view of the printed page.
 w.desks.push({
  mesh,desk,map,turn,update,angle:pi-a,level:64,get number(){return page},
  get name(){return entries[page][2]},
  eye:map(0,.479,-.756),near:map(0,.531,-.057),
  raw:map(0,.042,0)
 })
}
// Exponential easing is independent of the frame rate and reversible mid-move.
export function seated(b,r,dt,yaw,pitch){
 const q=r.desk
 if(r.read){
  r.pan=clamp(r.pan-1.61*yaw,-1,1)
 }else{
  r.turn=clamp(r.turn+yaw,-1.37,1.37)
  r.pitch=clamp(r.pitch+pitch,-1.12,.668)
 }
 r.weight=mix(r.weight,r.read?1:0,1-Math.exp(-dt*8.2))
 if(Math.abs(r.weight-(r.read?1:0))<.001)r.weight=r.read?1:0
 const u=smooth(r.weight)
 b.p.set(q.desk.x,q.level,q.desk.z)
 b.yaw=q.angle+r.turn*(1-u)
 b.pitch=mix(r.pitch-.085,-Math.atan2(.489,.057),u)
 b.bob=0
 r.pivot.copy(q.eye).lerp(q.near,u)
 q.update(r.elapsed)
 r.title=r.read?'澄屿手记 · '+q.name:'星图阅览厅 · 窗边座位'
}
export function atDesk(camera,r){
 camera.position.copy(r.pivot)
 if(camera.aspect<1.12){
  const f=smooth(clamp((1.12-camera.aspect)/.33))
  camera.translateX(-.117*r.pan*f*smooth(r.weight))
 }
}
export function angleFor(r,aspect){
 // Keep the complete spread legible on a wide screen. On narrow phones
 // the right page occupies the foreground and the plate remains at its side.
 return mix(68,360/pi*Math.atan(Math.max(.217,mix(.144,.290,smooth(clamp((aspect-.79)/.33)))/aspect)/.488),smooth(r.weight))
}
