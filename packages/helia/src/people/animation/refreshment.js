// A walking drink. Solve the left arm to the cup instead of parenting a cup
// to an approximate pendulum. All working coordinates are in the actor frame.
import {Matrix4,Quaternion,Euler} from 'three'
import {V,sin,cos,pi,max,clamp,smooth} from '../../core/geo.js'
import {wrist} from './wrist.js'

const up=V(0,1,0),xAxis=V(1,0,0)
export function drinkRig(meta,p,m,q,set){
 const a=p[4].distanceTo(p[5]),b=p[5].distanceTo(p[6])
 const shoulder=V(),pivot=V(),hand=V(),start=V(),axis=V(),tmp=V(),link=V(),hinge=V(),pole=V(),rim=V(),goal=V()
 const orientation=new Quaternion(),grip=new Quaternion(),turn=new Quaternion(),basis=new Quaternion()
 const neutral=new Quaternion(),at=new Euler()
 const eye=new Euler()
 const align=(joint,segment,weight)=>{
  turn.setFromUnitVectors(tmp.subVectors(p[joint+1],p[joint]).normalize(),segment.normalize())
  q[joint].slerp(turn,weight)
  set(joint,joint===4?1:4)
 }
 return function sip(act){
  const {marker,r}=wrist(meta)
  const s=meta.id==='host'?(act.sip||0):0,h=act.tip||0,w=1-Math.pow(1-s,17)
  const yaw=eye.setFromRotationMatrix(m[3],'YXZ').y
  // The opening sits on the inner edge. Lift the base while maintaining
  // the rolling contact at the lip. The paper lid is not axisymmetric.
  const tilt=.169+.322*h
  orientation.setFromAxisAngle(up,yaw).multiply(turn.setFromAxisAngle(xAxis,-tilt))
  orientation.multiply(turn.setFromAxisAngle(up,pi))
  const wave=act.angle||0
  neutral.setFromEuler(at.set(-.012*sin(wave),pi+.354,.031+.019*cos(wave),'YXZ'))
  // Complete most of the turn while the cup is still below the chin.
  orientation.slerp(neutral,1-smooth(clamp(s*1.241)))
  // The drinker's thumb starts beside the seam. Rotate the whole
  // tumbler about its centre as the elbow opens away from the ribs.
  const offset=act.coffee?.479:0
  if(offset)orientation.multiply(turn.setFromAxisAngle(up,offset*(1-smooth(s))))
  // Nominal lower lip in the host's bind pose, derived from the skin mesh.
  rim.set(0,1.6012,.16675).applyMatrix4(m[3])
  goal.copy(rim).sub(tmp.set(0,.078,.035).applyQuaternion(orientation))
  // Palm above the wrist with the thumb approaching the near side.
  basis.setFromRotationMatrix(r)
  // The tumbler is a rigid part of the grip. Local positive Z across the
  // metacarpals stays parallel to the cylinder axis through the entire lift.
  grip.copy(orientation).multiply(turn.setFromEuler(at.set(-pi/2,pi-.724-offset,0,'YXZ'))).multiply(basis)
  if(s<=.00001){
   q[6].copy(grip);set(6,5)
   act.cupFrame??=new Matrix4()
   act.cupFrame.makeRotationFromQuaternion(orientation).setPosition(tmp.copy(marker).applyMatrix4(m[6]))
   return
  }
  shoulder.copy(p[4]).applyMatrix4(m[1])
  pivot.copy(p[5]).applyMatrix4(m[4])
  start.copy(p[6]).applyMatrix4(m[5])
  hand.subVectors(goal,tmp.subVectors(marker,p[6]).applyQuaternion(grip))
  hand.lerp(start,1-s)
  const curve=s*(1-s)
  hand.z+=.295*curve
  hand.x+=.071*curve
  axis.subVectors(hand,shoulder)
  const limit=a+b-.001,radius=max(axis.length(),.036)
  const span=.5*(radius+limit-Math.hypot(radius-limit,.005))
  const dx=.5*(span+(a*a-b*b)/span)
  axis.normalize()
  pole.subVectors(pivot,shoulder).normalize()
  pole.lerp(tmp.set(.642,-1.,.681).normalize(),s)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  if(offset)pole.applyAxisAngle(axis,.436*smooth(s))
  hinge.copy(shoulder).addScaledVector(axis,dx).addScaledVector(pole,Math.sqrt(max(0,a*a-dx*dx)))
  hand.copy(shoulder).addScaledVector(axis,span)
  align(4,link.subVectors(hinge,shoulder),w)
  align(5,link.subVectors(hand,hinge),w)
  q[6].copy(grip);set(6,5)
  act.cupFrame??=new Matrix4()
  act.cupFrame.makeRotationFromQuaternion(orientation).setPosition(tmp.copy(marker).applyMatrix4(m[6]))
 }
}
