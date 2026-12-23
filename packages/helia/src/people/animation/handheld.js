// A visitor filming a moving cabin of the scale wheel in the Play Club
// window. Object coordinates use the centre of the cork grip as origin.
import {Matrix4,Quaternion,Euler} from 'three'
import {V,P,samples,pi,tau,sin,cos,hypot,clamp,mix,max,smooth} from '../../core/geo.js'
import {wrist} from './wrist.js'
const olive=0x205249,dark=0x162326,brass=0xc29158,silver=0xe5d2ac,
 cork=0x9b5c32,glass=0x1a3d49,red=0xb34523
export const hinge=-.572
export const eyecup=V(0,.141,-.124)
export const optical=V(0,.115,.157)
const arm=V(0,.071,0)
const liftOfGrip=new Quaternion().setFromAxisAngle(V(1,0,0),hinge)
const reference=arm.clone().applyQuaternion(liftOfGrip).sub(arm)
function offset(p){return p.add(reference)}
export const glassFront=offset(optical.clone()).toArray()
export function cameraShell(g,fast=false){
 // The equipment has details much smaller than the street fixtures.
 const metal=(p,q,r,c,k,n,R=r)=>{
  const dir=q.clone().sub(p).normalize(),right=V(Math.abs(dir.y)>.86?1:0,Math.abs(dir.y)>.86?0:1,0).cross(dir).normalize()
  const top=V().crossVectors(dir,right)
  const circle=(u,v)=>{const rad=v?R:r;return (v?q:p).clone().addScaledVector(right,rad*cos(u*tau)).addScaledVector(top,rad*sin(u*tau))}
  g.grid(n,1,circle,c,k,true)
  for(let j=0;j<n;j++)g.tri(q,circle(j/n,1),circle((j+1)/n,1),c,k)
 }
 // Brass collar on a short raked handle. Keep the handle's circular
 // section identical to that used to solve the finger pads.
 const ring=(a,b,r,c=brass,k=6)=>g.rod(V(0,a,0),V(0,b,0),r,c,k,fast?9:23)
 ring(-.072,.066,.01392,cork,28)
 ring(-.075,-.069,.01641,dark)
 ring(.062,.083,.01671,brass)
 if(!fast){
  ring(-.072,-.07,.01684,brass)
  ring(.055,.059,.01527,dark)
 }
 const end=g.p.length
 const body=(...args)=>g.box(...args)
 const tube=(y,z,Z,r,col=dark,s=6,r2=r,x=0)=>metal(V(x,y,z),V(x,y,Z),r,col,s,fast?12:32,r2)
 body(0,.074,0,.039,.007,.045,dark,6)
 body(0,.116,.004,.071,.084,.154,olive,28)
 body(0,.119,.004,.074,.065,.159,dark,6)
 body(0,.119,.004,.076,.062,.146,olive,28)
 body(0,.158,.006,.071,.006,.151,silver,6)
 body(0,.084,.006,.0713,.0038,.15,brass,6)
 body(0,.143,-.077,.044,.031,.023,dark,6)
 tube(.141,-.115,-.085,.0137,brass)
 tube(.141,-.124,-.109,.0179,dark,28,.014)
 tube(.141,-.124,-.125,.0112,glass)
 for(const [u,v,r,c] of [[.078,.092,.033,silver],[.092,.119,.029,dark],[.117,.141,.0325,olive],[.141,.148,.033,brass],[.148,.159,.031,dark],[.159,.16,.024,glass],[.16,.161,.017,0x193a32]]){
  tube(.115,u,v,r,c)
 }
 if(!fast){
  // Focus knurling, metering window, exposure dial, countersunk screws,
  // a milled rising-sun badge and the two catches on the film door.
  for(let i=0;i<38;i++){
   const a=tau*i/38,x=.0325*cos(a),y=.115+.0325*sin(a)
   g.rod(V(x,y,.119),V(x,y,.138),.00073,dark,6,4)
  }
  for(let i of [-1,1]){
   const surface=i*.038
   const disk=(y,z,r,c,d=.001)=>metal(V(surface,y,z),V(surface+i*d,y,z),r,c,6,22)
   disk(.119,.043,.0172,brass)
   disk(.119,.043,.0146,dark,.0014)
   disk(.119,.043,.0078,brass,.0017)
   disk(.129,-.035,.0148,dark)
   disk(.129,-.035,.0117,silver,.0021)
   disk(.129,-.035,.0064,brass,.003)
   for(let j=0;j<9;j++){
    const a=tau*j/9
    g.rod(V(i*.0402,.129+.0079*sin(a),-.035+.0079*cos(a)),V(i*.0403,.129+.0109*sin(a),-.035+.0109*cos(a)),.00048,dark,6,5)
   }
   for(let j of [-1,1])for(let k of [-1,1]){
    disk(.119+j*.025,.004+k*.066,.0017,silver,.001)
   }
   body(i*.0384,.097,-.025,.0019,.008,.04,brass,6)
   for(let j=0;j<4;j++)body(i*.0395,.097,-.038+j*.008,.0008,.0036,.0038,dark)
  }
  for(let s of [-1,1])body(s*.019,.162,-.021,.012,.003,.043,brass,6)
  body(0,.158,.044,.032,.017,.036,dark,6)
  body(0,.159,.0624,.026,.011,.0018,glass,6)
  tube(.151,.079,.083,.0049,red,28,.0049,-.025)
  tube(.115,.161,.1617,.0043,0x5e8b81,6,.0052,-.0087)
 }
 // Dimensions above are in camera coordinates. The origin stays at
 // the palm even though the finder and lens point at the subject.
 const v=V()
 for(let j=0;j<g.p.length;j+=3){
  if(j<end)v.fromArray(g.p,j).applyQuaternion(liftOfGrip)
  else offset(v.fromArray(g.p,j))
  v.toArray(g.p,j)
  if(j<end)v.fromArray(g.n,j).applyQuaternion(liftOfGrip).toArray(g.n,j)
 }
}
export function taking(o,p,t){
 const a=p.action,d=o.scout
 const h=t-22.94
 const u=h-13.547*Math.floor((h+2.357)/13.547)
 const gate=(a,b)=>smooth(clamp((u-a)/(b-a)))
 const lift=gate(.546,1.772)*gate(4.456,3.617)
 const interest=gate(.016,.699)*gate(4.63,4.145)
 const study=gate(-.732,-.109)*gate(.712,.153)
 const hold=gate(1.241,1.8)*gate(3.882,3.534)
 // Follow a single hanging seat. Each next take finds the new one
 // approaching the top of the small wheel, wherever the timeline starts.
 const start=t-u
 const index=Math.round((start/d.T+.155)*d.n)
 const k=tau*(index/d.n-t/d.T)
 const x=d.centre.x+cos(d.angle)*d.r*cos(k)*interest-p.x
 const z=d.centre.z+sin(d.angle)*d.r*cos(k)*interest-p.z
 const c=cos(p.rot),s=sin(p.rot)
 const goal=V(x*c-z*s,d.h+(d.r*sin(k)-.129)*interest-o.h-p.y,x*s+z*c).divideScalar(o.scale)
 const yaw=Math.atan2(goal.x,goal.z)
 const attention=gate(-.26,.659)*gate(5.293,4.195)
 a.gaze=mix(a.gaze,yaw,attention)
 a.nod=mix(a.nod,-.257,attention)+.198*study
 a.incline=-.112*lift+.049*study-.026*hold
 a.turn=mix(a.turn,yaw*.571,attention)
 a.roll=mix(a.roll,-.045,lift)
 a.transfer=mix(a.transfer,.247,attention)
 a.dropEyes=.101*study
 a.observe={goal,weight:attention}
 const focus=gate(.914,2.096)*gate(4.568,3.429)
 const spin=-.056+.163*gate(2.17,2.827)-.046*gate(2.924,3.361)
 a.foldR=mix(a.foldR,.216,gate(.834,1.98)*gate(4.334,3.671))
 a.shoot={goal,lift,hold,u,focus,spin}
}
const pupil=V(.029712,1.675798,.14818)
export function cineRig(meta,p,m,q,set){
 const A=p[4].distanceTo(p[5]),B=p[5].distanceTo(p[6])
 const shoulder=V(),grasp=V(),elbow=V(),O=V(),axis=V(),pole=V(),aim=V(),palm=V()
 const body=new Quaternion(),frame=new Quaternion(),grip=new Quaternion(),rest=new Quaternion(),turn=new Quaternion(),e=new Euler()
 const mount=offset(eyecup.clone()),barrel=offset(optical.clone())
 const joint=(i,j,direction)=>{
  q[i].setFromUnitVectors(O.subVectors(p[i+1],p[i]).normalize(),direction.normalize())
  set(i,j)
 }
 return function compose(a){
  const {lift=0,hold=0,goal=V(0,1.811,2.87)}=a.shoot||{},t=a.time
  const {marker,r}=wrist(meta)
  shoulder.copy(p[4]).applyMatrix4(m[1])
  const eye=O.copy(pupil).applyMatrix4(m[3]).clone()
  const sway=.009*sin(2.83*t)+.006*sin(5.81*t)
  const pose=.007*sin(3.22*t)+.002*cos(7.66*t)
  // Solve the axis of the small front lens separately from the optical
  // finder. The cornea keeps a fixed eye relief through the pan.
  aim.copy(goal).sub(eye)
  for(let j=0;j<3;j++){
   const yaw=Math.atan2(aim.x,aim.z)
   const pitch=Math.atan2(-aim.y,hypot(aim.x,aim.z))
   body.setFromEuler(e.set(pitch+pose*.126,yaw+sway*.096,-.031+.337*sway,'YXZ'))
   grasp.copy(eye).sub(O.copy(mount).addScaledVector(axis.set(0,0,1),-.029).applyQuaternion(body))
   aim.copy(goal).sub(O.copy(barrel).applyQuaternion(body).add(grasp))
  }
  rest.setFromEuler(e.set(.796+.052*sin(t*2.151),.407+.084*cos(t*1.77),.217+.026*a.transfer,'YXZ'))
  body.slerp(rest,1-lift)
  grasp.lerp(O.set(.166+.089*a.turn+.015*sin(2.19*t),1.073+.013*a.breath,.397+.226*sway),1-lift)
  grasp.z+=.244*lift*(1-lift)
  grasp.x+=.135*lift*(1-lift)
  frame.copy(body).multiply(liftOfGrip)
  // Seat the four fingers on the same patch of cork throughout. At
  // rest the front lens hangs down and out. The pan to the eyepiece
  // then travels through the shoulder, elbow and forearm together.
  const steer=-.484
  grip.copy(frame).multiply(turn.setFromEuler(e.set(-pi/2,steer,0,'YXZ'))).multiply(turn.setFromRotationMatrix(r))
  palm.copy(grasp).sub(O.subVectors(marker,p[6]).applyQuaternion(grip))
  axis.subVectors(palm,shoulder)
  const d=clamp(axis.length(),.076,A+B-.003)
  axis.normalize();palm.copy(shoulder).addScaledVector(axis,d)
  const h=.5*(d+(A*A-B*B)/d)
  pole.set(.474+.166*lift,-1,-.157-.073*lift).normalize()
  pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  elbow.copy(shoulder).addScaledVector(axis,h).addScaledVector(pole,Math.sqrt(max(0,A*A-h*h)))
  joint(4,1,axis.subVectors(elbow,shoulder))
  joint(5,4,axis.subVectors(palm,elbow))
  q[6].copy(grip);set(6,5)
  a.cineFrame??=new Matrix4()
  a.cineFrame.makeRotationFromQuaternion(body).setPosition(O.copy(marker).applyMatrix4(m[6]))
 }
}

// The other hand arrives a little later. It touches the knurled band
// around the lens and turns through a short arc about the optical axis.
export function focusRig(meta,p,m,q,set){
 const A=p[10].distanceTo(p[11]),B=p[11].distanceTo(p[12])
 const flip=new Matrix4().makeScale(-1,1,1)
 const shoulder=V(),hand=V(),elbow=V(),axis=V(),pole=V(),dir=V()
 const R=new Quaternion(),N=new Quaternion(),T=new Quaternion()
 const j1=new Quaternion(),j2=new Quaternion(),j3=new Quaternion()
 const lay=new Quaternion().setFromEuler(new Euler(-2.769,-0.973,-0.306,'ZXY'))
 const offset=V(-0.12751,-0.05854,0.13349)
 const ring=V(0,.115,0),front=V(0,0,1)
 let rest
 return function touch(a){
  const f=a.shoot?.focus
  if(!f||!a.cineFrame)return
  rest??=new Quaternion().setFromRotationMatrix(flip.clone().multiply(wrist(meta).r).multiply(flip))
  const camera=a.cineFrame
  const angle=a.shoot.spin
  const grip=R.setFromRotationMatrix(camera)
  T.setFromAxisAngle(front,angle)
  hand.copy(offset).sub(ring).applyQuaternion(T).add(ring).add(reference)
  hand.x-=.069*(1-f)
  hand.z+=.021*(1-f)
  hand.applyMatrix4(camera)
  j3.copy(grip).multiply(T).multiply(lay).multiply(rest)
  shoulder.copy(p[10]).applyMatrix4(m[1])
  axis.subVectors(hand,shoulder)
  // Once the hand has separated from the lens it no longer has to
  // follow an unreachable point. Round the elbow over a few frames
  // instead of snapping straight as the front of the camera drops.
  const span=max(.082,axis.length()),limit=A+B-.0027
  const d=.5*(span+limit-hypot(span-limit,.096*(1-f)))
  axis.normalize();hand.copy(shoulder).addScaledVector(axis,d)
  const h=.5*(d+(A*A-B*B)/d)
  pole.set(-.49,-1,-.148).normalize()
  pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  elbow.copy(shoulder).addScaledVector(axis,h).addScaledVector(pole,Math.sqrt(max(0,A*A-h*h)))
  j1.setFromUnitVectors(dir.subVectors(p[11],p[10]).normalize(),axis.subVectors(elbow,shoulder).normalize())
  j2.setFromUnitVectors(dir.subVectors(p[12],p[11]).normalize(),axis.subVectors(hand,elbow).normalize())
  // Interpolate the wrist in the forearm's own frame.
  N.copy(q[11]).invert().multiply(q[12])
  T.copy(j2).invert().multiply(j3)
  q[10].slerp(j1,f);set(10,1)
  q[11].slerp(j2,f);set(11,10)
  // Unwind the wrist through the whole descent. A second full
  // smoothstep here would concentrate most of the roll in four frames.
  const w=clamp(1.049*f)
  q[12].copy(q[11]).multiply(N.slerp(T,mix(w,smooth(w),.526)));set(12,11)
 }
}
