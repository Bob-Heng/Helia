// Coordinates of the actual contact surfaces on the moving bicycle.
// Both feet roll about the balls of the shoes. The hands turn with the
// fork. Changing saddle height accommodates different femur lengths.
import {Matrix4,Quaternion} from 'three'
import {V,pi,cos,sin,sqrt,min,max,abs,clamp} from '../../core/geo.js'
import {wrist} from './wrist.js'
export const cycle={rear:-.548,front:.548,rim:.36,head:.441,grip:.211,bar:1.092,reach:.341,
 saddle:-.135,pin:.149,crank:.16,hub:.32,lip:.018,shoe:.112}
export const pedalTilt=(phase,s)=>.132+s*(-.13*cos(phase)+.095*sin(phase))
export const pedal=(v,phase,s)=>v.set(s*cycle.pin,cycle.hub+s*cycle.crank*cos(phase),s*cycle.crank*sin(phase))
export const atBar=(v,turn,s)=>{
 const x=cycle.grip*s,z=cycle.reach-cycle.head
 return v.set(x*cos(turn)+z*sin(turn),cycle.bar,cycle.head+z*cos(turn)-x*sin(turn))
}
export function bankFrame(m,roll,tilt=0){
 if(tilt)m.multiply(bank.makeRotationX(tilt))
 if(roll)m.multiply(bank.makeRotationZ(roll))
 return m
}
const bank=new Matrix4(),axis=V(0,1,0)
export function cyclist(meta,p,q,m,set,angle){
 const shoulder=V(),ray=V(),pole=V(),elbow=V(),arm=V(),target=V(),knee=V()
 const side=V(),up=V(),along=V(),basis=new Matrix4()
 const handle=new Quaternion(),hand=new Quaternion(),bar=new Quaternion()
 const markers=[V(),V()],wrists=[V(),V()],axes=[new Quaternion(),new Quaternion()]
 const lengths=[4,10].map(i=>[p[i].distanceTo(p[i+1]),p[i+1].distanceTo(p[i+2]),
   p[i+3].distanceTo(p[i+4]),p[i+4].distanceTo(p[i+5])])
 const [,,A,B]=lengths[0]
 const ankle=p[9].y,reach=A+B
 const seated=cycle.hub-cycle.crank+cycle.lip+ankle+.027+.94*reach
 const low=p[7].y
 let bind=null
 const aim=(i,parent,a,b)=>{
  q[i].setFromUnitVectors(arm.subVectors(p[i+1],p[i]).normalize(),ray.subVectors(b,a).normalize())
  set(i,parent)
 }
 function limb(i,parent,a,b,pole,out,A,B){
  ray.subVectors(b,a)
  const d=clamp(ray.length(),abs(A-B)+.0001,A+B-.0001)
  ray.normalize()
  const run=.5*(d+(A*A-B*B)/d)
  pole.addScaledVector(ray,-pole.dot(ray)).normalize()
  out.copy(a).addScaledVector(ray,run).addScaledVector(pole,sqrt(max(0,A*A-run*run)))
  aim(i,parent,a,out)
  aim(i+1,i,out,b)
 }
 return function ride(phase,act){
  const crank=sin(phase),lift=cos(phase)
  const turn=act.bar||0,roll=act.bank||0,seed=act.seed
  act.saddle=seated-.084
  const t=act.time
  const take=.009*sin(phase*2-.24)+.002*sin(t*2.926+seed)
  const shift=-.013*cos(phase-.36)
  // Pressure travels from one sit bone to the other. The saddle itself
  // stays fixed and the crank drives the ankle targets throughout the turn.
  angle(0,.071,.038*crank,-.037*lift);set(0,-1)
  const M=m[0].elements
  M[12]+=shift;M[13]+=seated-low+take*.281;M[14]+=cycle.saddle-p[7].z-.001+.007*cos(phase*2)
  for(let j=0;j<2;j++){
   const i=7+j*6,s=j?-1:1
   const pitch=pedalTilt(phase,s),toe=.049*s
   angle(i+2,pitch,toe,0)
   // Place the tread under the widest part of the shoe, including pitch.
   target.set(0,-p[i+2].y-cycle.lip,cycle.shoe).applyQuaternion(q[i+2]).negate()
   target.add(pedal(arm,phase,s))
   limb(i,0,shoulder.copy(p[i]).applyMatrix4(m[0]),target,
     pole.set(s*.057,-.039,1),knee,lengths[j][2],lengths[j][3])
   set(i+2,i+1)
  }
  // The same local frame as the fingers grasping an umbrella handle,
  // now rotated into the horizontal axis of the rubber grip.
  if(!bind){
   const {r,marker}=wrist(meta)
   bind=new Quaternion().setFromRotationMatrix(r)
   markers[0].copy(marker).sub(p[6])
   markers[1].copy(markers[0]);markers[1].x*=-1
  }
  const pad=.192+.036*sin(t*2.18+seed)
  side.set(0,cos(pad),sin(pad));up.set(0,sin(pad),-cos(pad));along.set(-1,0,0)
  handle.setFromRotationMatrix(basis.makeBasis(side,up,along)).multiply(bind)
  bar.setFromAxisAngle(axis,turn)
  for(let j=0;j<2;j++){
   const s=j?-1:1
   hand.set(handle.x,s*handle.y,s*handle.z,handle.w)
   axes[j].multiplyQuaternions(bar,hand)
   wrists[j].copy(markers[j]).applyQuaternion(axes[j]).negate().add(atBar(arm,turn,s))
  }
  // Lean in as necessary, so that the outside hand still reaches in a
  // tight turn. A two-link elbow then absorbs the small pedalling motion.
  const turnBody=turn*.583-.047*crank
  let lean=.322+.025*act.breath+.018*lift+.106*abs(turn)
  const chest=theta=>{
   angle(1,theta,turnBody,.023*lift-.131*roll);set(1,0)
   let extra=-1
   for(let j=0;j<2;j++){
    const [U,V]=lengths[j]
    const d=shoulder.copy(p[4+6*j]).applyMatrix4(m[1]).distanceTo(wrists[j])
    extra=max(extra,d-.951*(U+V))
   }
   return extra
  }
  for(let i=0;i<6;i++){
   const extra=chest(lean)
   if(extra<.00004)break
   lean+=min(.132,extra*2.87)
  }
  chest(lean)
  angle(2,lean*.56,turn*.677+.053*act.gaze,-.217*roll+.009*lift);set(2,1)
  angle(3,.046+.023*act.breath+.017*cos(2*phase)+act.nod,.91*turn+.516*act.gaze,
    -.629*roll+act.roll*.39);set(3,2)
  for(let j=0;j<2;j++){
   const i=4+j*6,s=j?-1:1
   limb(i,1,shoulder.copy(p[i]).applyMatrix4(m[1]),wrists[j],
     pole.set(.411*s,-.846,-.894),elbow,lengths[j][0],lengths[j][1])
   q[i+2].copy(axes[j]);set(i+2,i+1)
  }
  return m
 }
}
