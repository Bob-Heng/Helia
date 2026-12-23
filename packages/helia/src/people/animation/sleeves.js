// Calibrated outer half-width of each outfit at the hip. These are body
// dimensions in the clothed bind frame, before the final stature scale.
// Recompute clearance against the posed leg, not the static bounding box.
import {Quaternion} from 'three'
import {V,clamp,smooth,sin,cos,mix,max,min,abs} from '../../core/geo.js'
const widths={artist:.204,runner:.196,visitor:.202,stylist:.226,reader:.218,
 planner:.21,dancer:.202,teacher:.195,courier:.201,maker:.201,
 designer:.209,neighbour:.204,journalist:.197,host:.207}
const smoothMax=(x,y,k)=>.5*(x+y+Math.hypot(x-y,k))
const centre=V(),waist=V(),hip=V(),knee=V(),elbow=V(),point=V(),axis=V(0,0,1)
const turn=new Quaternion(),undo=new Quaternion()
export function sleeves(meta,p,q,m,set){
 const outer=widths[meta.id]||.21
 const reach=[]
 for(let j=0;j<2;j++){
  const i=6+6*j,sign=j?-1:1
  // Use the same reference basis as the grip shape, independently of
  // animation or the actual prop mesh. Coordinates are metacarpal-relative.
  const f=clamp(p[i].distanceTo(p[i-1])/.265,.845,1.07)
  const rot=new Quaternion().setFromUnitVectors(p[i].clone().sub(p[i-1]).normalize(),
   V(-.054*sign,-cos(.146),sin(.146)).normalize()).invert()
  const marker=(x,y,z)=>V(x*sign,y,z).multiplyScalar(f).applyQuaternion(rot).add(p[i])
  reach.push([marker(-.093,-.084,.059),marker(-.084,-.139,-.005),marker(-.101,-.152,.034),
   marker(-.047,-.112,-.028),marker(-.058,-.094,.007)])
 }
 function open(i,left,held,drink,mode,cuffEase=0,outward=0){
  const id=left>0?0:1,L=7+6*id,palm=reach[id]
  const sitting=mode==='sit'||mode==='cafe'
  centre.copy(p[i]).applyMatrix4(m[i])
  elbow.copy(p[i+1]).applyMatrix4(m[i+1])
  waist.copy(p[0]).applyMatrix4(m[0])
  hip.copy(p[L]).applyMatrix4(m[L])
  knee.copy(p[L+1]).applyMatrix4(m[L+1])
  let clear=-.038
  function reserve(v,pad=0){
   const leg=clamp((hip.y-v.y)/max(.085,hip.y-knee.y))
   const rise=smooth(clamp((v.y-hip.y-.022)/.198))
   const x=mix(hip.x,knee.x,leg),z=mix(hip.z,knee.z,leg)
   const offset=left*(x-p[L].x)
   const wall=outer+mix(offset,left*waist.x-.019,rise)
   const depth=abs(v.z-mix(z,waist.z+.023,rise))
   const inRange=smooth(clamp((.286+.433*pad-depth)/.174))
   const gap=wall+.014+pad-left*v.x
   const arc=inRange*gap/max(.254,centre.y-v.y)
   clear=smoothMax(clear,arc,.013)
  }
  if(held&&!drink){
   // Include the front and back gussets as the bag swings past the knee.
   point.copy(palm[4]).applyMatrix4(m[i+2])
   const x=point.x,y=point.y,z=point.z
   for(const depth of [-.137,0,.137])reserve(point.set(x+.021,y-.195,z+depth),.064)
   reserve(point.set(x+.035,y-.387,z),.049)
  }else if(!sitting){
   for(let a=0;a<4;a++)reserve(point.copy(palm[a]).applyMatrix4(m[i+2]),held?.013:0)
  }
  // Hands on a bench can approach each other over the lap. Avoid the
  // opposite fingertips while keeping the weight on the thighs.
  if(sitting)for(let a=0;a<4;a++){
   point.copy(palm[a]).applyMatrix4(m[i+2])
   const cross=.014-left*point.x
   clear=smoothMax(clear,cross/max(.247,centre.y-point.y),.012)
  }
  if(!sitting)reserve(elbow,.028)
  if(cuffEase){
   // The torso turns as one foot pivots. Express the elbow relative to
   // that moving ribcage. Free the wrist again once the sleeve is clear.
   undo.copy(q[1]).invert()
   point.copy(elbow).sub(centre).applyQuaternion(undo).add(p[i])
   const ease=smooth(clamp((.216-abs(point.z-.023))/.13))
   const gap=(cuffEase-left*point.x)*ease
   clear=smoothMax(clear,gap/max(.185,p[i].y-point.y-.018),.025)
  }
  // Swing the whole chain from the shoulder by a small angle. No changes
  // to arm length, hand shape or wrist grip. Avoid snapping at contact.
  let amount=smoothMax(0,clear,.019)
  // A sidestep can put the foot well outside the knee. Pivot the case
  // and forearm together from the shoulder before that leg opens.
  amount=min(.35,amount+.078*outward)
  if(amount<.00002)return
  turn.setFromAxisAngle(axis,left*amount)
  for(let a=i;a<=i+2;a++){
   q[a].premultiply(turn)
   set(a,a===i?1:a-1)
  }
 }
 return open
}
