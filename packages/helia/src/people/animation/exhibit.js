// The material library has a samples table. Give the two visitors a common
// reason to pause. The swatch position comes from the displayed solid itself.
import {Quaternion,Euler} from 'three'
import {V,clamp,smooth,pi,cos,sin,mix,max} from '../../core/geo.js'
const ease=(t,a,b)=>smooth(clamp((t-a)/(b-a)))
const cue=(t,a,b,c,d)=>ease(t,a,b)*ease(t,d,c)
export function showing(o,p,t){
 const a=p.action,d=o.exhibit
 const goal=d.local.clone().divideScalar(o.scale)
 const beat=((t-20.221)%14.3+14.3)%14.3
 const point=cue(beat,.551,1.711,2.594,3.673)
 const indicate=cue(beat,.256,.973,2.392,3.141)
 const study=d.place===1?cue(beat,1.103,1.742,2.382,3.066):cue(beat,1.103,1.742,2.74,3.54)
 const glance=cue(beat,2.401,3.192,3.782,4.531)
 if(d.place===0){
  a.gaze=mix(-.069,-.344,indicate)-.465*glance
  a.turn=-.19*indicate-.128*glance
  a.nod=.071+.133*indicate-.164*glance
  a.transfer=.271*a.transfer-.639*point
  a.incline=.176*indicate
  a.voice=.443*indicate
  a.foldR=mix(.644,.011,point)
  a.observe={goal,weight:indicate}
  // The pad approaches first. Let it skim the grain in a short arc and
  // unload before the visitor starts to turn and ask a question.
  const trace=cue(beat,1.5,2.01,2.377,2.628)
  const follow=cue(beat,1.73,2.451,2.642,3.622)
  goal.x-=.024*follow
  goal.z-=.009*trace
  goal.y-=.011*trace
  a.show={point,goal,tilt:.016*sin(3.806*beat)}
 }else if(d.place===1){
  const listen=cue(beat,.816,1.434,2.91,4.676)
  const response=cue(beat,2.986,3.207,3.261,3.629)
  a.turn=.354*listen+.036*a.transfer
  a.gaze=.648*listen+.261*glance+.051*sin(t*1.793)
  a.incline=.093*study
  a.nod=.141*study-.14*glance+.113*response
  a.transfer=.327*a.transfer+.65*listen
  a.ack=response
  a.observe={goal,weight:study}
  a.foldR=.68-.37*glance
 }else{
  a.turn=-.152+.199*study
  a.nod=.114*indicate
  a.gaze=.361*study-.31*indicate
  a.gesture=.24+.72*cue(beat,3.15,4.04,5.13,6.174)
 }
 if(d.place<2){
  const ask=d.place===0
  // Follow the grain to the end of the stroke. Release the weight on the
  // counter before the shoulder turns. The other visitor looks up first.
  const gaze=v=>ask?cue(v,2.493,3.199,3.838,4.63):cue(v,2.334,2.992,4.262,5.139)
  const k=gaze(beat),lead=gaze(beat+.118),body=gaze(beat-(ask?.126:.085))
  const yaw=d.beside,pitch=ask?-.017:.017
  a.turn=mix(a.turn,.41*yaw,body)
  a.gaze=mix(a.gaze,.964*yaw,k)
  a.nod=mix(a.nod,-.188+pitch,k)+.114*k*a.ack
  a.observe.weight*=1-k
  if(ask){
   a.reflex=.872*cue(beat,2.47,2.551,2.571,2.726)
   a.voice+=.481*cue(beat,2.889,3.191,3.492,3.973)
  }
  a.warmth=k*(ask?.195:.238)+.162*a.ack
  // A turn moves the nape now. The tips of the longer cut trail it
  // and settle after one smaller return, even on an out-of-order seek.
  if(!ask)a.tress=u=>u*(.021*(k-gaze(beat-.296*u))-.0125*(gaze(beat-.309*u)-gaze(beat-.669*u)))
  if(k||lead)a.toFriend={yaw,pitch,k,lead}
 }
}
export function pointRig(p,m,q,set){
 const i=10,j=11,index=12
 const A=p[i].distanceTo(p[j]),B=p[j].distanceTo(p[index])
 const f=clamp(B/.265,.845,1.07)
 const shoulder=V(),elbow=V(),hand=V(),ray=V(),pole=V(),temp=V()
 const start=V(),origin=V(),normal=V()
 const aim=new Quaternion(),wrist=new Quaternion(),axis=new Euler()
 const base=new Quaternion().setFromUnitVectors(V().subVectors(p[index],p[j]).normalize(),V(.054,-cos(.146),sin(.146)).normalize())
 // Nominal pad of the unclenched right index in the palm reference frame.
 const pad=V(.082,-.159,.054).multiplyScalar(f)
 function blend(joint,dir,w){
  aim.setFromUnitVectors(temp.subVectors(p[joint+1],p[joint]).normalize(),dir.normalize())
  q[joint].slerp(aim,w)
  set(joint,joint===i?1:i)
 }
 return function show(a){
  const {point:w,goal,tilt}=a
  if(w<=.00001)return
  shoulder.copy(p[i]).applyMatrix4(m[1])
  wrist.setFromEuler(axis.set(.17+tilt,pi/2,-pi/2,'XYZ'))
  hand.copy(pad).applyQuaternion(wrist).multiplyScalar(-1).add(goal)
  // Bend the elbow before moving across the counter lip. The ascending
  // and descending arc is solved in space to keep the wrist above the tag.
  start.copy(p[index]).applyMatrix4(m[j])
  origin.copy(p[j]).applyMatrix4(m[i])
  hand.lerp(start,1-w*w*(2-w))
  hand.y+=.683*w*(1-w)
  hand.z-=.192*w*(1-w)
  ray.subVectors(hand,shoulder)
  const end=A+B-.001,r=max(.048,ray.length())
  const d=.5*(r+end-Math.hypot(r-end,.015)),b=.5*(d+(A*A-B*B)/d)
  ray.normalize()
  hand.copy(shoulder).addScaledVector(ray,d)
  pole.subVectors(origin,shoulder).normalize()
  normal.set(-.487,-1,-.176).normalize()
  pole.lerp(normal,w)
  pole.addScaledVector(ray,-pole.dot(ray)).normalize()
  elbow.copy(shoulder).addScaledVector(ray,b).addScaledVector(pole,Math.sqrt(max(0,A*A-b*b)))
  const solve=1-Math.pow(1-w,19)
  blend(i,ray.subVectors(elbow,shoulder),solve)
  blend(j,ray.subVectors(hand,elbow),solve)
  q[index].slerp(wrist.multiply(base),w)
  set(index,j)
 }
}
