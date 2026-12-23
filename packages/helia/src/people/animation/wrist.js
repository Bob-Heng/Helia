import {Matrix4, Quaternion} from 'three'
import {V, clamp, cos, sin} from '../../core/geo.js'

// Bind-space wrist alignment is shared by the pose solver and accessories.
// Only the elbow-to-hand axis affects the wrist rotation in the neutral pose.
export const neutralArm = Object.freeze({shoulder: .123, elbow: -.269, lateral: -.054})
const longitudinal = V(), target = V()
export function aimForearm(rotation, elbow, hand, pitch, lateral) {
  longitudinal.subVectors(hand, elbow).normalize()
  target.set(lateral, -cos(pitch), -sin(pitch)).normalize()
  return rotation.setFromUnitVectors(longitudinal, target)
}

const fittings = new WeakMap()
export function wrist(meta){
 if(fittings.has(meta))return fittings.get(meta)
 const p=V(...meta.pivot[6]),elbow=V(...meta.pivot[5])
 const q=aimForearm(new Quaternion(),elbow,p,neutralArm.shoulder+neutralArm.elbow,neutralArm.lateral)
 const r=new Matrix4().makeRotationFromQuaternion(q)
 const inv=r.clone().transpose(),f=clamp(p.distanceTo(elbow)/.265,.845,1.07)
 const marker=V(-.058*f,-.094*f,.007*f).applyMatrix4(inv).add(p)
 const handle=V(-.0595*f,-.111*f+.00756,.011*f).applyMatrix4(inv).add(p)
 const rail=V(-.0595*f,-.111*f+.00961,.011*f).applyMatrix4(inv).add(p)
 const fit={marker,handle,rail,r,inv,p,f}
 fittings.set(meta,fit)
 return fit
}
