// Waiting travellers leave the centre of the opening free for alighting.
// Evaluate in each person's local X/Z frame so a single camera exposure,
// a resumed ride and the opposite platform take exactly the same steps.
import {cos,sin,clamp,mix,abs,pi} from '../../core/geo.js'
const ease=(x,a,b)=>{
 const v=clamp((x-a)/(b-a))
 return v*v*v*(10+v*(-15+6*v))
}
const bell=(x,a,b,c,d)=>ease(x,a,b)*ease(x,d,c)
const empty=()=>({x:0,z:0,lift:0,roll:0,toe:0})
export function standAside(o,p,arrival,door){
 const s=o.platform.side,a=p.action
 a.asideStep=null
 if(abs(door)>.864||arrival< -3.12||arrival>21)return
 const seed=a.seed
 const lead=.189*sin(1.73*seed+.58*o.p.z)
 // React after the nose reaches the island. A single shorter adjustment
 // suffices for someone already standing near the end of the mark.
 const first=-2.91+lead
 const wait=14.53+1.941*sin(seed*1.124+o.p.z)
 const back=arrival>wait
 const start=back?wait:first
 const u=arrival-start
 if(u<0)return
 const side=door>0?-1:1
 const clear=1.183+.036*cos(seed*5.752)
 const step=side*(clear-abs(door))
 const retreat=.136+.054*sin(seed*.93)
 const copies=abs(step)>.85?3:abs(step)>.45?2:1
 const span=(copies===3?.452+.017*sin(seed*1.263):.592+.023*sin(seed*1.263))*(back?1.186:1)
 const duration=(copies*2+.764)*span
 if(back&&u>duration)return
 const r=a.asideStep=a.standing??={shoe:[empty(),empty()]}
 const direction=s*side*(back?-1:1)
 const leadShoe=direction>0?0:1
 const firstPart=.509+.017*cos(seed*.779)
 let centre=0,load=0,pass=0,bend=0,twist=0,open=0,lag=0
 r.hit=Infinity
 const [l,h]=r.shoe
 l.x=h.x=l.z=h.z=l.lift=h.lift=l.roll=h.roll=l.toe=h.toe=0
 for(let i=0;i<copies;i++){
  const offset=(.708+i*2)*span
  const fraction=copies===1?1:copies===3?[.328,.364,.308][i]:i===0?firstPart:1-firstPart
  // Transfer between the planted feet. The chest starts to move
  // fractionally before the closing foot can leave its old position.
  const t=(u-offset)/span
  const crossing=ease(t,-.708,1.704)
  centre+=crossing*fraction
  load+=bell(t,-.574,-.042,.119,.655)-.864*bell(t,.396,.818,1.038,1.534)
  twist+=bell(t,-.521,-.043,.056,1.109)-.358*bell(t,.628,1.14,1.226,1.651)
  bend+=bell(t,-.454,-.066,.068,.294)*.162+bell(t,-.106,.267,.787,1.163)
  pass+=bell(t,-.497,-.118,.403,1.386)
  // Swing the case away from the leg before taking a lateral step. If
  // the carrying side is trailing, its knee passes the bag a beat later.
  if(o.carry==='folio'){
   const heel=direction>0?t:1-t
   open+=bell(heel,-.673,.005,.557,1.472)*(.331+1.61*abs(fraction*step))
   lag+=direction*(bell(t,.357,.996,1.089,1.717)-bell(t,-.41,.067,.166,.751))
  }
  for(let j=0;j<2;j++){
   const id=j?1-leadShoe:leadShoe,b=r.shoe[id]
   const phase=t-j
   const m=ease(phase,-.351,.35)
   const flight=bell(phase,-.351,-.024,.011,.35)
   b.x+=fraction*m
   b.lift+=(j?.033:.044)*flight
   b.toe+=(j?-.096:.238)*direction*flight
   b.roll+=.093*bell(phase,-.462,-.262,-.231,.068)-.054*bell(phase,-.022,.244,.319,.485)
   const hit=span*(phase-.261)
   if(abs(hit)<abs(r.hit)){r.hit=hit;r.foot=id}
  }
 }
 // Returning to the viewing spot uses the opposite leading foot.
 const shift=back?1-centre:centre
 p.x+=shift*step;p.z-=s*shift*retreat
 const dx=step*s*(back?-1:1)/o.scale,dz=-retreat*(back?-1:1)/o.scale
 for(const b of r.shoe){
  const u=b.x-centre
  b.x=u*dx;b.z=u*dz
 }
 const hold=bell(u,0,.247,duration-.298,duration)
 r.lock=hold
 r.offset=-.031*direction*load
 r.depth=-.027*pass
 r.drop=.014*hold+.036*bend
 r.yaw=.091*direction*twist
 r.turn=-.041*direction*twist
 r.balance=pass
 r.outward=open
 r.swing=lag
 r.timing=back?-1:1
 a.transfer=mix(a.transfer,-.563*direction*load,hold)
 a.roll+=.024*direction*twist
 a.flex+=.045*direction*load
 a.incline+=.041*pass
 a.foldR+=.13*pass;a.foldL+=.134*pass
 // Briefly check the floor marker, then pick up the door and the train.
 const check=bell(u,.0,.232,.289,.646)
 a.gaze+=.114*direction*check
 a.nod+=.135*check
 a.dropEyes=(a.dropEyes||0)+.097*bell(u,0,.128,.342,.712)
}
