// The same phase that drives sole() and stairSole() controls the next
// footfall. Listen to the people already evaluated by the street renderer.
import {V,pi,sin,cos,hypot,abs,clamp,smooth,floor} from '../../core/geo.js'
import {rolling} from '../animation/porter.js'
const level=(d,r,k)=>1-smooth(clamp((d-r)/(k-r)))
export function footfield(hear,roll){
 const previous=V(),steps=[],near=[]
 let seen=new Map(),next=new Map(),last=-1,wheels=false
 function stop(){
  if(wheels){roll(null);wheels=false}
 }
 function reset(){
  stop()
  last=-1;seen.clear();next.clear()
 }
 function update(t,b,people){
  if(!people||b.mode!=='walk'||b.ride){reset();return}
  const dt=t-last,p=b.p
  if(dt<=0||dt>.217||last<0||previous.distanceTo(p)>.46+dt*13.4)reset()
  previous.copy(p);last=t
  const c=cos(b.yaw),s=sin(b.yaw)
  steps.length=0;near.length=0
  // Tile and bridge levels can cross right over one another. Only an
  // open stair is allowed to send sound through a change of height.
  for(const o of people){
   const q=o.here,step=o.reply?q?.action?.reply:q?.action?.asideStep
   if(!step&&(!o.route||o.link||o.mode!=='walk'&&o.mode!=='jog'))continue
   if(!q||!step&&q.swing<.29||step&&Math.abs(step.hit)>.562)continue
   const dx=q.x-p.x,dz=q.z-p.z,dy=abs(q.y-p.y),d2=dx*dx+dz*dz
   if(dy>(q.stair?2.75:.843)||d2>56.25)continue
   const d=hypot(dx,dz,dy,1.42),pan=clamp((dx*c-dz*s)/d,-.92,.92)
   const front=(-dx*s-dz*c)/d
   const gain=level(d,3.5,7.52)*(.805+.195*front)*level(dy,.67,2.75)*(step?.736:q.swing)/(1+.167*d*d)
   if(gain<.0091)continue
   near.push({o,d,pan,gain,step})
  }
  near.sort((a,b)=>b.gain-a.gain)
  let caseSound=null
  for(let i=0;i<near.length&&i<6;i++){
   const a=near[i],{o}=a,q=o.here
   if(a.step){
    const before=seen.get(o),phase=a.step.hit
    next.set(o,phase)
    if(before<0&&phase>=0&&phase-before<.23){
     a.foot=a.step.foot??0
     a.age=clamp(phase,0,dt)
     steps.push(a)
    }
    continue
   }
   // The descending heel meets the 3.5 mm contact envelope just before
   // the flat-foot support interval. Distances here are fractions of a
   // step. On a down stair the forefoot clears the nosing a little later.
   const lead=q.stair?(q.stair.dir>0?.054:.029):o.mode==='jog'?.052:.071
   const phase=q.wave/pi-.5+lead
   const prev=seen.get(o)
   next.set(o,phase)
   if(prev==null)continue
   const move=phase-prev
   if(!(move>1e-6&&move<.981))continue
   const k=floor(phase+1e-8)
   if(k===floor(prev+1e-8)+1){
    a.foot=k&1
    a.age=clamp((phase-k)/move)*dt
    steps.push(a)
   }
   if(!caseSound&&rolling(o.carry)){
    // The sound follows the axle, just behind the traveller's left hand.
    const r=q.rot
    a.axlePan=clamp(((q.x-p.x+.355*cos(r)-.537*sin(r))*c-
     (q.z-p.z-.355*sin(r)-.537*cos(r))*s)/a.d,-.91,.91)
    caseSound=a
   }
  }
  const swap=seen;seen=next;next=swap;next.clear()
  for(let i=0;i<steps.length&&i<2;i++)hear(steps[i])
  if(caseSound){
   roll(caseSound);wheels=true
  }else stop()
 }
 return {update,reset}
}
