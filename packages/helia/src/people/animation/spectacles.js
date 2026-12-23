// The passenger in the striped shirt steadies the right hinge of his
// spectacles as he turns towards the route panel. In the bind pose the
// hinge sits a little in front of the eye. The arms rest over the ears.
import {V,cos,sin,pi,clamp,mix,smooth} from '../../core/geo.js'
import {Quaternion,Matrix4} from 'three'
import {linePosition,carPitch,doorCentre} from '../../transport/rail/platform.js'
import {routeMark} from '../../transport/rail/carriage.js'
import {wrist} from './wrist.js'
const gate=(u,a,b)=>smooth(clamp((u-a)/(b-a)))
// The ear pieces slip forward by about 1.3 mm over the whole lift
// as the bridge slides up the nose.
export const earpiece=[1.635,.031],slideAlongArm=.043
export function steadyFrames(o,p,t){
 const a=p.action,{start,loop}=o.commute
 const u=((t-start)%loop+loop)%loop
 const touch=gate(u,5.489,6.107)*gate(u,7.123,6.478)
 const finger=gate(u,5.369,6.01)*gate(u,7.266,6.652)
 const read=gate(u,6.712,7.283)*gate(u,8.646,8.028)
 a.rim=touch
 // Half-width of the shirt at the ribs plus the folded sleeve at the elbow.
 a.cuffEase=.273
 a.frameTilt=(.031*gate(u,6.135,6.351)-.006*gate(u,6.444,6.634))*gate(u,22.461,9.137)
 if(!finger&&!read)return
 // Let the index lead, with the smaller fingers curled into the palm.
 a.pointR=-.575*finger
 a.foldR=mix(a.foldR,.755,finger)
 a.reflex=.91*gate(u,6.046,6.126)*gate(u,6.292,6.147)
 a.nod+=.124*touch-.196*read
 a.dropEyes+=.054*gate(u,5.471,5.769)*gate(u,6.514,6.152)
 a.contactPitch-=.086*read
 // His eyes find the illuminated next stop, then the name of his own
 // station. Turn the head on a small delay, with the chest following last.
 const follow=gate(u,7.49,7.902)
 a.gaze=mix(a.gaze,-.066-.219*follow,.93*read)
 a.turn+=.056*touch-(.025+.072*gate(u,7.639,8.047))*read
 a.reading=gate(u,7.047,7.237)*gate(u,8.433,8.051)
 if(a.reading){
  const train=linePosition(t,1),crossing=carPitch-doorCentre
  const amber=routeMark(train.x,crossing,train.dest,true)
  const label=routeMark(train.x,crossing,o.commute.j)
  const target=amber.lerp(label,gate(u,7.469,7.583)).sub(p)
  target.y-=p.sillY
  a.readGoal=target.applyAxisAngle(V(0,1,0),-p.rot).divideScalar(o.scale)
 }
}
export function spectacleRig(meta,p,m,q,set){
 if(meta.id!=='designer')return null
 const shoulder=V(),hinge=V(),hand=V(),elbow=V(),pole=V(),along=V()
 const direction=V(),prior=V(),temp=V(),stow=V(),start=V(),pivot=V()
 const length=p[11].distanceTo(p[10]),fore=p[12].distanceTo(p[11])
 // Outer pad of the index finger at a relaxed 18 percent bend.
 const pad=V(-.49386552,.97700888,.35177806).sub(p[12])
 const carrier=new Quaternion(),grip=new Quaternion(),twist=new Quaternion(),bent=new Quaternion()
 const mirror=new Matrix4().makeScale(-1,1,1),lift=new Quaternion(),orient=new Quaternion()
 const axis=V(0,0,1),right=V(1,0,0)
 let base
 return a=>{
  const w=a.rim
  if(!(w>0))return
  if(!base){
   const sheet=wrist(meta).r.clone().premultiply(mirror).multiply(mirror)
   base=new Quaternion().setFromAxisAngle(right,pi).multiply(twist.setFromRotationMatrix(sheet))
  }
  const L=a.frameTilt,c=cos(L),s=sin(L),Y=.00787174,Z=.11359547
  hinge.set(-.08179712,earpiece[0]+Y*c+Z*s,earpiece[1]+Z*c-Y*s+slideAlongArm*L).applyMatrix4(m[3])
  grip.copy(q[3]).multiply(base)
  // Bring the palm forward first, let the fingers arrive last.
  start.copy(p[12]).applyMatrix4(m[11])
  shoulder.copy(p[10]).applyMatrix4(m[1])
  pivot.copy(p[11]).applyMatrix4(m[10])
  hand.copy(hinge).sub(temp.copy(pad).applyQuaternion(grip)).lerp(start,1-w)
  const arch=w*(1-w)
  hand.x-=.352*arch
  hand.z+=.918*arch
  along.subVectors(hand,shoulder)
  const d=clamp(along.length(),Math.abs(length-fore)+.00001,length+fore-.000036)
  along.normalize()
  const radius=.5*(d+(length*length-fore*fore)/d)
  // Carry the elbow direction in the plane normal to the reach. A direct
  // blend of shoulder vectors can reverse the pole near a straight arm.
  prior.subVectors(start,shoulder).normalize()
  pole.subVectors(pivot,shoulder)
  pole.addScaledVector(prior,-pole.dot(prior)).normalize()
  pole.applyQuaternion(lift.setFromUnitVectors(prior,along))
  temp.set(-.534,-1,.213)
  temp.addScaledVector(along,-temp.dot(along)).normalize()
  pole.lerp(temp,gate(w,.043,.821)).normalize()
  elbow.copy(shoulder).addScaledVector(along,radius)
    .addScaledVector(pole,Math.sqrt(Math.max(0,length*length-radius*radius)))
  hand.copy(shoulder).addScaledVector(along,d)
  lift.setFromUnitVectors(prior.subVectors(pivot,shoulder).normalize(),direction.subVectors(elbow,shoulder).normalize())
  q[10].premultiply(lift)
  // Transport the ulna through a forward reference, avoiding an ambiguous
  // half turn between a low arm and the hand at eye height.
  prior.subVectors(start,pivot).normalize()
  direction.subVectors(hand,elbow).normalize()
  carrier.setFromUnitVectors(axis,direction).multiply(twist.setFromUnitVectors(prior,axis))
  q[11].premultiply(carrier)
  q[12].premultiply(carrier)
  stow.subVectors(p[12],p[11]).normalize().applyQuaternion(grip)
  orient.setFromUnitVectors(stow,direction).multiply(grip)
  const turn=gate(w,.049,.918)
  q[11].slerp(orient,turn)
  q[12].slerp(orient,turn)
  bent.copy(orient).slerp(grip,gate(w,.393,1))
  q[12].slerp(bent,gate(w,.154,.669))
  set(10,1);set(11,10);set(12,11)
 }
}
