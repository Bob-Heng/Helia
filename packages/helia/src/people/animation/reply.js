// Lantern Street. During the pause, the man listening shifts his weight,
// moves his left foot forwards and turns a little more squarely to answer.
// This is driven by the shared dialogue clock. He keeps that foot in place
// for the rest of the exchange. A later, slower recovery works in reverse.
// Return a smooth path between the two plants, in local metres.
import {clamp} from '../../core/geo.js'
function ease(t,a,b){
 const u=clamp((t-a)/(b-a))
 return u*u*u*(10+u*(6*u-15))
}
const pulse=(t,a,b,c,d)=>ease(t,a,b)*ease(t,d,c)
export function replyStep(action,clock,rate){
 const length=7.352*6
 let t=(clock-(7.352*5+3.282))/rate
 const span=length/rate
 t-=Math.round(t/span)*span
 if(t<-.71||t>9.63)return null
 const back=t>4.4
 // The reversing foot lands on the toe and settles to the heel.
 const q=back?(8.751-t)*.824:t
 const rise=pulse(q,-.056,.122,.138,.289)
 const land=pulse(q,.224,.366,.396,.514)
 const swing=ease(q,.066,.401)
 const load=pulse(q,-.691,.036,.17,.964)
 const plant=ease(q,.246,.946)
 const lean=ease(q,-.602,.049)
 const rest=ease(q,1.445,2.42)
 const hold=lean*(1-.629*rest)
 const r=action.reachStep??={}
 r.roll=.161*rise-.092*land
 r.lift=.0254*pulse(q,.064,.207,.222,.408)
 r.slide=.238*swing
 r.close=.018*swing
 r.toe=-.061*swing
 // Signed seconds from contact. The live sound can interpolate a
 // quiet heel strike through frames of differing duration.
 r.hit=back?(.107-q)/.824:q-.356
 r.offset=-.098*load+(.054-.031*rest)*plant
 r.depth=.057*lean+.081*ease(q,.026,.732)-.021*rest
 r.lock=hold
 r.drop=.011*load+.018*plant+.009*pulse(q,.254,.49,.506,.837)
 r.yaw=.048*load-.103*ease(q,.045,.639)+.025*rest
 r.turn=.058*pulse(q,-.41,.248,.256,.745)+.027*plant
 // Recover the partner's azimuth as the head and shoulders travel.
 r.gaze=.057*load-.019*plant
 return r
}
