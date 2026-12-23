// Retarget in the car frame. A head and a free arm can lag behind the
// change in velocity while a wrist stays fixed on its overhead handle.
import {Quaternion,Matrix4} from 'three'
import {V,smooth,sin,cos,clamp,mix,abs,max,sqrt} from '../../core/geo.js'
import {wrist} from './wrist.js'
import {linePosition,metroDatum} from '../../transport/rail/platform.js'
import {steadyFrames} from './spectacles.js'
import {handhold} from './strap.js'

const gate=(x,u,v)=>smooth(clamp((x-u)/(v-u)))
function force(t,s,h){
 const a=linePosition(t-h,s).x,b=linePosition(t,s).x,c=linePosition(t+h,s).x
 // Continue the distance across the depot wrap. A cut to the opposite
 // portal must not create an impulse in the shoulder.
 const rel=d=>d-1596*Math.round(d/1596)
 return -Math.tanh((rel(a-b)+rel(c-b))/(3.21*h*h))
}
export function rideResponse(o,p,t){
 const a=p.action
 a.strap=null;a.frameTilt=0;a.rim=0;a.cuffEase=0;a.pointR=0;a.reading=0;a.reflex=0
 const side=o.saloon?.s??(p.z>72?1:-1),sitting=o.mode==='sit'
 const inside=o.saloon?1:gate(abs(p.z-72),8.52,9.61)*(1-p.swing)
 if(inside<=0){
  if(o.commute?.spectacles)steadyFrames(o,p,t)
  return
 }
 const {seed}=a,delay=.146+.075*sin(seed*4.42)
 const ride=linePosition(t-delay,side)
 const c=cos(p.rot),s=sin(p.rot)
 const shift=force(t-delay,side,.381),settle=force(t-delay-.313,side,.562)
 const accel=inside*(1.37*shift-.37*settle)*(.93+.128*sin(seed*2.32))
 const lateral=c*accel,fore=s*accel
 // A seated passenger takes the load at the waist. A standing passenger
 // first shifts the pelvis, then braces with the opposite shoulder.
 a.transfer=mix(a.transfer,a.transfer*(sitting?.79:.579),inside)+(sitting?.29:.616)*lateral
 a.flex+=lateral*(sitting?.107:.086)+.025*c*inside*(settle-shift)
 a.incline+=fore*.071
 a.roll+=inside*c*(.027*settle-.055*shift)
 a.nod+=.032*fore+.013*inside*(settle-shift)
 a.bob-=abs(accel)*(sitting?.002:.011)
 // Read the platform as it approaches. Some passengers keep looking ahead.
 // Eyes settle on the opening before the rib cage has followed the head.
 const due=ride.clock>7.35?ride.clock-21:ride.clock
 const start=-6.56+1.84*sin(seed*3.84)
 const attend=gate(due,start,start+.543)*gate(due,2.73,.613)*inside
 const interest=(o.commute?.93:.548+.399*sin(2.94*seed))*attend
 const ahead=-.605*gate(due,-.073,-4.34)
 const gaze=ahead+(o.saloon&&!sitting?handhold.lean:0)+.091*cos(seed*1.412)
 a.gaze=mix(a.gaze,gaze,interest)
 a.contactYaw+=interest*.076*gate(due,start+.645,start+.337)*Math.sign(gaze)
 a.turn=mix(a.turn,.282*gaze,interest)
 a.nod-=.086*interest
 if(o.commute?.spectacles)steadyFrames(o,p,t)
 if(!o.saloon||sitting)return
 const h=handhold,dx=-h.dx,dz=side*(h.setback-h.z)
 const target=a.grab??={goal:V()}
 target.goal.set(dx*c-dz*s,metroDatum+h.y-(p.y+o.h),dx*s+dz*c).divideScalar(o.scale)
 target.yaw=h.lean
 target.load=lateral
 a.strap=target
}

export function strapRig(meta,p,q,m,set){
 const start=V(),target=V(),elbow=V(),pole=V(),dir=V(),bind=V(),arm=V()
 const axis=V(0,1,0),tangent=V(),normal=V(),across=V(-1,0,0)
 const basis=new Matrix4(),rot=new Quaternion(),twist=new Quaternion()
 const A=p[5].distanceTo(p[4]),B=p[6].distanceTo(p[5])
 let grip
 const aim=(i,a,b)=>{
  q[i].setFromUnitVectors(arm.subVectors(p[i+1],p[i]).normalize(),dir.subVectors(b,a).normalize())
  set(i,i===4?1:i-1)
 }
 return act=>{
  if(!grip){
   const {r,marker}=wrist(meta)
   grip=new Quaternion().setFromRotationMatrix(r)
   bind.copy(marker).sub(p[6])
  }
  const {goal,yaw,load}=act.strap,pad=-1.57+.018*act.breath-.046*load
  tangent.set(0,cos(pad),sin(pad));normal.set(0,sin(pad),-cos(pad))
  rot.setFromRotationMatrix(basis.makeBasis(tangent,normal,across))
  q[6].multiplyQuaternions(twist.setFromAxisAngle(axis,yaw),rot).multiply(grip)
  target.copy(bind).applyQuaternion(q[6]).negate().add(goal)
  start.copy(p[4]).applyMatrix4(m[1])
  dir.subVectors(target,start)
  const d=clamp(dir.length(),abs(A-B)+.0001,A+B-.0001)
  dir.normalize()
  const along=.5*(d+(A*A-B*B)/d)
  pole.set(0.236+.057*load,-1,-0.093+.026*act.breath)
  pole.addScaledVector(dir,-pole.dot(dir)).normalize()
  elbow.copy(start).addScaledVector(dir,along).addScaledVector(pole,sqrt(max(0,A*A-along*along)))
  aim(4,start,elbow)
  aim(5,elbow,target)
  // Share the rotation about the forearm, keeping the wrist neutral.
  arm.subVectors(p[6],p[5]).normalize().applyQuaternion(q[6])
  twist.setFromUnitVectors(arm,dir.subVectors(target,elbow).normalize()).multiply(q[6])
  q[5].slerp(twist,0.701);set(5,4)
  arm.subVectors(p[5],p[4]).normalize().applyQuaternion(q[5])
  twist.setFromUnitVectors(arm,dir.subVectors(elbow,start).normalize()).multiply(q[5])
  q[4].slerp(twist,.693);set(4,1);set(5,4)
  set(6,5)
 }
}
// The small silhouettes used beyond the skinning range hold the same
// handle. Place both arm segments in the moving torso frame.
export function distantStrap(){
 const axis=V(0,-1,0),root=V(),tip=V(),elbow=V(),pole=V(),dir=V(),q=new Quaternion()
 const inverse=new Matrix4()
 const aim=(matrix,a,b)=>{
  q.setFromUnitVectors(axis,dir.subVectors(b,a).normalize())
  matrix.makeRotationFromQuaternion(q).setPosition(a)
 }
 return (body,parent,act,x,upper,fore)=>{
  inverse.copy(body).invert().multiply(parent)
  tip.copy(act.strap.goal).applyMatrix4(inverse)
  root.set(x,1.323,0);dir.subVectors(tip,root)
  const A=.295,B=.304,d=clamp(dir.length(),.011,A+B-.0001)
  const along=.5*(d+(A*A-B*B)/d)
  dir.normalize();pole.set(.463,-1,-.117)
  pole.addScaledVector(dir,-pole.dot(dir)).normalize()
  elbow.copy(root).addScaledVector(dir,along).addScaledVector(pole,sqrt(max(0,A*A-along*along)))
  aim(upper,root,elbow);upper.premultiply(body)
  aim(fore,elbow,tip);fore.premultiply(body)
 }
}
