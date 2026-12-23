// Secondary motion on the long cuts. A chain rooted in the animated scalp,
// solved in the bent ribcage frame. The shoulder line and coat form the
// backstop. Only the top of each cut inherits the full head rotation.
// Fixed length links and phase delay give a reproducible inertial response
// across film cuts, skipped frames and the first person viewer.
import {Matrix4,Euler} from 'three'
import {V,mix,cos,sin,clamp,smooth,abs,max,hypot} from '../../core/geo.js'
export const sections=10
const cuts={
 ponytail01:{y:1.521,top:-.081,end:1.283,tip:-.085,belt:-.108,nape:-.098,width:.029,lift:.049,sway:.045},
 braid01:{y:1.535,top:-.059,end:1.121,tip:-.065,belt:-.102,nape:-.111,width:.039,lift:.031,sway:.037},
 // The broad sheet passes the neck further down. Bring the ends close
 // to the fitted dress while leaving room for a full shoulder turn.
 long01:{y:1.549,top:-.053,end:.947,tip:-.062,belt:-.107,nape:-.072,width:.132,ramp:.149,lift:.019,sway:.021}
}
const styles=new WeakMap()
function style(m){
 if(!styles.has(m)){
  let g=m.groups.find(g=>cuts[g.part])
  styles.set(m,g?{...cuts[g.part],g}:null)
 }
 return styles.get(m)
}
// The GLB needs the same bind points as the skinning matrices.
export function hairPivots(meta){
 const s=style(meta)
 if(!s)return []
 return Array.from({length:sections},(_,i)=>{
  const u=(i+1)/sections
  return [0,mix(s.y,s.end,u),mix(s.top,s.tip,u)]
 })
}
// Leave the bangs and all the face geometry entirely on the old head bone.
export function fallWeights(m,points,tri,ids=null,weights=null){
 const cut=style(m)
 if(!cut)return null
 const {g}=cut,ix=new Set(tri.subarray(g.first,g.first+g.count))
 const i=[],joint=[],mixing=[]
 for(let j of ix){
  const z=points[j*3+2],y=points[j*3+1]
  const back=smooth(clamp((.021-z)/.063)),depth=clamp((cut.y-y)/(cut.y-cut.end))
  const u=(sections-.000001)*depth*smooth(clamp(back+depth*2.74))
  if(u<.001)continue
  let k=Math.floor(u),a=k===0?3:15+k,b=16+k,byte=Math.round(255*(u-k))
  i.push(j);joint.push(a,b);mixing.push(byte)
  if(ids){
   ids.set([a,b,0,0],4*j)
   weights.set([255-byte,byte,0,0],4*j)
  }
 }
 return {i,joint,mixing,sections}
}
const C=new Matrix4(),inv=new Matrix4(),H=new Matrix4()
const ref=V(),old=V(),node=V(),pull=V(),d=V(),bias=V()
const align=new Euler(),spin=new Euler()
const chain=Array.from({length:sections},()=>new Matrix4())
const none=[]
const softmin=(a,b,k)=>.5*(a+b-Math.hypot(a-b,k))
export function locks(m,joints,phase,amount,act){
 const cut=style(m)
 if(!cut)return none
 C.copy(joints[1])
 inv.copy(C).invert()
 H.multiplyMatrices(inv,joints[3])
 const step=(cut.y-cut.end)/sections
 const rest=(cut.tip-cut.top)/sections
 const length=hypot(step,rest)
 const t=act.time,s=act.seed
 pull.set(0,-1,0).transformDirection(inv)
 align.setFromRotationMatrix(H,'YXZ')
 ref.set(0,cut.y,cut.top)
 old.copy(ref).applyMatrix4(H)
 const x0=old.x,z0=old.z
 const sway=cut.sway*(.161+amount*.824)
 for(let index=0;index<sections;index++){
  const u=(index+1)/sections,v=step*(index+1)
  const flex=smooth(clamp(v/.177)),end=smooth(u)
  const yaw=mix(align.y,.113*align.y*flex,1-Math.exp(-v*12.743))
  // Motion takes time to travel down the cut. Lateral movement lags
  // the upper trunk, the tip lags the nape. Dress and braid differ in mass.
  const sweep=sin(phase-.566-u*1.824)+.157*cos(2*phase-.74-3.31*u)
  const shiver=cut.ramp&&act.tress?act.tress(u):0
  const side=shiver+(.0041*sin(t*1.89+s-1.743*u)+sway*sweep)*u
  const wave=cut.lift*(.134+.866*amount)*(.5+.5*sin(phase*2-.842-2.831*u))
  const y=old.y-step
  const weight=clamp((1.319-y)/.334)
  const plate=mix(cut.nape,cut.belt,weight)
  const against=plate-abs(sin(yaw))*cut.width*.591
  const dx=x0*Math.exp(-v*3.3)+pull.x*v*.715+side
  const hang=z0+pull.z*v+rest*(index+1)-wave*end
  const fall=softmin(hang,against,.017)
  const dz=mix(z0,fall,smooth(clamp(v/(cut.ramp||.116))))-.003*flex
  const diffX=dx-old.x,diffZ=dz-old.z
  const limit=.792*length
  const ratio=1/Math.pow(1+((diffX*diffX+diffZ*diffZ)/(limit*limit))**3,1/6)
  const x=diffX*ratio,z=diffZ*ratio
  node.set(old.x+x,old.y-Math.sqrt(max(.00001,length*length-x*x-z*z)),old.z+z)
  const bend=align.x*Math.exp(-18*v)-Math.asin(z/length)*.427*flex
  const roll=align.z*Math.exp(-16*v)+Math.asin(x/length)*.449*flex
  ref.set(0,cut.y-v,cut.top+rest*(index+1))
  const b=chain[index].makeRotationFromEuler(spin.set(bend,yaw,roll,'YXZ'))
  bias.copy(ref).applyMatrix4(b)
  b.setPosition(d.subVectors(node,bias)).premultiply(C)
  old.copy(node)
 }
 return chain
}
export function drape(m,matrices,p,output,start=0){
 const extra=locks(m,matrices,p.wave,p.swing,p.action)
 for(let k=0;k<extra.length;k++){
  const a=extra[k].elements
  for(let j=0;j<16;j++)output[start+16*k+j]=a[j]
 }
 return output
}
