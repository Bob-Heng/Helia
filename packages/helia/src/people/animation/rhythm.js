// SI units. The phase is a distance meter for the feet, never the metronome
// for a conversation. All envelopes are smooth functions of absolute time so
// the offline renderer can evaluate any frame (including a sub-frame) alone.
import {replyStep} from './reply.js'
import {supportRatio} from './contacts.js'
import {clamp,smooth,min,max,abs,sin,cos,pi,tau} from '../../core/geo.js'

const gate=(u,a,b,c,d)=>smooth(clamp((u-a)/(b-a)))*smooth(clamp((d-u)/(d-c)))
const wrap=u=>u-Math.floor(u)
export function strideLength(o){
 const jog=o.mode==='jog',speed=o.speed??1.257,s=o.scale||1
 const diff=(o.phase??0)+.317*o.s
 // Correlate faster walks with both longer and more frequent steps.
 const length=(jog?.89+.093*(speed-2.35):.632+.182*(speed-1.196))*(.561+.439*s)*(1+.043*sin(diff*4.23))
 return jog?length:min(.731*s,length)
}
// From heel contact to toe off and back to heel contact, including the
// double support phase. Shoe pitch is about X, positive is toes down.
export function sole(out,phase,side,metres,gain,run){
 let u=wrap(phase/tau-.25+(side===1?0:.5))
 const duty=supportRatio(run),sw=clamp((u-duty)/(1-duty)),roll=clamp(u/duty)
 const travel=u<duty?duty-2*u:
  -duty*cos(pi*sw)-(1-duty)/pi*sin(tau*sw)*Math.exp(-11.72*sw*(1-sw))
 const heel=1-smooth(min(1,roll/(run?.212:.254)))
 const toe=smooth(clamp((roll-.746)/.254))
 // Heel rises before the foot moves forward. Clear it early. The shin
 // swings through as the leading shoe dorsiflexes ahead of touchdown.
 const leave=(run?.63:.422),contact=run?.067:.172
 let pitch=u<duty?toe*leave-heel*contact:
  leave*(1-smooth(clamp((sw-.164)/.542)))-contact*smooth(clamp((sw-.628)/.227))+
   (run?.498:.309)*gate(sw,.013,.241,.284,.693)
 let lift=(run?.249:.108)*sin(pi*sw)**2*(1+.48*cos(pi*sw))
 out.forward=gain*travel*metres
 out.roll=pitch*gain
 out.lift=lift*gain
 out.contact=u<duty
 return out
}
// The shoe that carries weight is expressed in tread coordinates. At each
// hand-off, the free ankle advances *two* risers. It clears the first nose
// before the knee travels forward and the second before heel strike.
export function stairSole(side,flight,j,scale){
 const {dir,d,tread,rise,n}=flight
 const time=flight.clock??d*dir,index=Math.floor(time+1e-8),u=clamp(time-index)
 const support=((index+j)%2)===0
 const level=i=>clamp(Math.floor((i+.5)*dir)+1,0,n)
 const edge=clamp(.057*scale,.039,.071)
 let depth=.5-u,height=level(index)
 let riseOver=0
 if(!support){
  const travel=smooth(u)
  depth+=2*travel-1
  const h0=level(index-1),h1=level(index+1)
  const lift=dir===1?smooth(clamp(u/.246)):smooth(clamp((u-.397)/.278))
  const settle=dir===1?smooth(clamp((u-.31)/.332)):smooth(clamp((u-.771)/.229))
  height=h0+(height-h0)*lift+(h1-height)*settle
  riseOver=sin(pi*u)**2
 }
 side.roll=support?0:-(dir===1?.123:.074)*sin(pi*u)
 side.contact=support
 side.lift=((height-clamp(d,0,n))*rise+.005)/scale+.101*riseOver
 side.forward=(depth*tread-edge)/scale
 side.shift=0;side.yaw=0
 if(flight.anchors){
  const q=flight.anchors[j],w=q.blend
  side.yaw=w*q.yaw
  side.pivot=q
  side.heel=-edge/scale
  side.expected=((support?.5-u:u<.5?-.5-u:1.5-u)*tread-edge)/scale
 }else side.pivot=null
 return side
}
export function movement(o,p,t){
 const angle=p.wave,gain=p.swing,seed=o.phase+o.s*.653
 const mode=o.mode,talk=mode==='talk'||mode==='serve',sit=mode==='sit'||mode==='cafe'
 const bike=mode==='cycle',run=mode==='jog',idle=1-gain
 const a=p.action??={}
 if(bike){a.bar=p.bar||0;a.bank=p.bank||0}
 const beat=t*(.19+.043*cos(4.552*seed))+seed*3.125
 const half=Math.floor(beat),g=wrap(beat)
 // A glance has a rapid acquisition phase, a hold, then a slower return.
 // Most glances are deliberately skipped. The trunk follows only a little.
 const cue=sin(half*4.7203+seed*3.47)
 const glance=cue*gate(g,.06,.117,.308,.459)
 const later=cue*gate(g,.117,.223,.349,.584)
 const nod=gate(g,.526,.579,.596,.654)+.55*gate(g,.65,.689,.702,.76)
 const shift=Math.tanh(2.91*sin(beat*2.716+sin(beat*1.101)))
 const breath=sin(t*(1.407+.297*sin(seed))+seed)
 const phrase=(talk||sit)?gate(g,.029,.126,.361,.54)+.72*gate(g,.611,.756,.787,.932):0
 const lead=sin(angle),weight=-cos(angle-.16),cadence=sin(angle-.273)
 const fast=sin(12.384*g+seed)
 a.gaze=glance*(talk?.236:sit?.447:bike?.21:.491)+.031*sin(2.37*t+seed)
 a.nod=(talk?.135:sit?.101:.037)*nod+.025*sin(2.147*t+seed*1.89)
 a.turn=.137*later+.045*shift*idle
 if(p.pivot){
  a.turn+=.219*p.pivot
  a.gaze=clamp((1-.322*smooth(clamp(abs(p.pivot)*3.214)))*a.gaze+.577*p.pivot,-.696,.696)
 }
 a.transfer=shift*idle
 a.gesture=phrase*(.835+.165*fast)
 a.inflection=fast
 a.breath=breath
 a.attention=cue
 a.seed=seed
 a.time=t
 a.speak=false
 a.dropEyes=0;a.incline=0;a.pauseHand=0;a.warmth=0;a.drawIn=0;a.paper=0;a.swingBag=0;a.remark=null;a.toFriend=null;a.observe=null;a.adjust=0;a.watch=0;a.hour=0
 a.angle=angle;a.drive=gain;a.coffee=false;a.sip=0;a.tip=0
 a.voice=0;a.ack=0;a.contactYaw=0;a.contactPitch=0
 a.phrase=0
 // Differentiate the dominant hand from the hand that punctuates or rests.
 // The connection to the wrist is evaluated before the fingers are skinned.
 a.prefer=sin(1.43*seed+.418)>=0?1:-1
 if(o.chat){
  const q=o.chat
  // Each pair's response is sampled at the same instant. In a larger
  // group the listeners keep separate timing to avoid mirrored nods.
  let clock=t*(.867+.067*sin(q.group*2.126))+2.916*q.group
  if(o.reply)a.reply=replyStep(a,clock,.867+.067*sin(q.group*2.126))
  // Pass the floor at the end of a phrase. Keep one clock shared for the
  // measured response, with slightly different delays for bystanders.
  const beat=wrap(clock/7.352)*7.352
  const lead=q.count<=1?0:q.index===0?gate(beat,.111,.489,3.084,3.619)
   :q.index===1?gate(beat,3.508,3.929,6.498,6.913):0
  a.voice=lead*(.44+.56*gate(wrap(clock/1.681),.017,.104,.779,.977))
  // A person prepares to gesture before speaking. Hands settle over a
  // longer interval than the spoken hand-off, especially between partners.
  const handoff=wrap((clock+.367)/7.352)*7.352
  a.take=q.count<=1?0:q.index===0?gate(handoff,0,1.102,3.213,4.368)
   :q.index===1?gate(beat,2.879,4.077,6.02,7.243):0
  const listen=q.index===0?.818*gate(beat,4.591,4.831,4.875,5.144)+.553*gate(beat,5.851,6.059,6.101,6.488):
   gate(beat,2.677,2.889,2.947,3.224)+.651*gate(beat,3.073,3.29,3.318,3.556)
  a.ack=listen
  const emphasis=q.index===0?
   gate(beat,.291,.77,1.171,1.672)+.817*gate(beat,1.568,1.983,2.269,2.974):
   gate(beat,3.285,3.99,4.385,5.01)+.702*gate(beat,4.836,5.386,5.601,6.328)
  const turnToHand=q.index===0?gate(beat,3.844,4.179,4.354,4.795):gate(beat,1.693,1.956,2.26,2.73)
  a.phrase=emphasis*a.take
  a.dropEyes=.136*turnToHand
  a.incline=.043*turnToHand+.019*emphasis-.024*listen
  a.transfer=.491*shift+.501*sin(clock*1.315+seed)
  a.nod+=.226*turnToHand+.023*emphasis
  a.partner=q.count===2
  a.goal=(-q.offset||0)+(a.reply?.gaze||0)
  a.height=q.angle||0
  a.nod=.411*a.nod+.087*listen
  a.gesture*=.703+.349*lead
  a.turn+=.293*a.goal
  a.speak=q.count>1&&q.index===0
  a.chat=clock+max(0,q.index-1)*2.842
 }else a.chat=t+seed*2.569
 // Reach follows pace and stature. Preserve a personal degree of reserve
 // when the hands are full or a short step has to catch up.
 const brisk=clamp(((o.speed??1.209)/Math.pow(o.scale||1,.327)-.865)/.784)
 a.effort=brisk
 a.reserve=.96+.072*sin(1.65*seed)+.041*cos(.884*seed)
 a.pace=o.commute?p.platformStep?.pace??.639:strideLength(o)
 a.bob=idle*.0031*breath
 a.stance=gain*(.027+.006*sin(seed))*weight
 a.fork=(run?.184:.119)*gain*cadence
 a.flex=(.026+.011*sin(seed))*gain*weight
 a.pelvis=(run?-.136:-.091)*gain*lead
 a.hand=(run?.587:.348)*gain*cadence*(1+.158*cos(seed*2.408))
 a.roll=.014*sin(2.351*t+seed)+idle*(.031*a.transfer-(a.ack||0)*.026)
 const hold=.594+.146*sin(seed*3.81)+.059*breath+gain*(run?.174:.062)
 const flex=side=>{
  const principal=side===a.prefer
  const delay=.053*sin(t*3.83+side+seed)+side*gain*.046*sin(angle-.49)
  const gesture=talk?(a.take??a.gesture):.5*a.gesture
  return clamp(hold+delay+.08*side*a.transfer-
   (principal?.284:.149)*(gesture+.742*a.phrase)-.103*(a.ack||0))
 }
 a.foldL=flex(1);a.foldR=flex(-1)
 a.chest=breath*(.812+.159*gain)+.163*(a.voice||0)
 return a
}
