import {metroSegment} from '../transport/rail/platform.js'

// Rising bell just before the shutters close, falling figure on arrival.
export const doorCues=[[5.448,831,1046],[20.284,1175,880]]
export function doorTone(b,tone){
 const r=b.ride
 if(r?.originTime===undefined)return
 const clock=r.elapsed+.612
 const last=r.lastDoorTone??clock
 r.lastDoorTone=clock
 if(!r.service||clock-last>.25)return
 const base=r.segments?Math.min(r.segments-1,Math.floor(clock/metroSegment))*metroSegment:0
 for(const [k,a,z] of doorCues)if(last<k+base&&clock>=k+base){
  tone(a,.429,.032)
  tone(z,.629,.026,.193)
  tone(a*2,.183,.004)
 }
}
