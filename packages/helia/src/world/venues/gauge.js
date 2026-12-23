// Quayside exhibit. A float, counterweight, pulley and recording drum share
// one phase. This is a stylised semidiurnal tide, not a live tide prediction.
import {V,P,samples,tau,pi,sin,cos,clamp} from '../../core/geo.js'
const dark=0x293f43,zinc=0x455055,plum=0x644129,teak=0x96673c,bronze=0xb18550,brass=0xc4924f,
 linen=0xe8d3a1,pearl=0xffedbe,green=0x39746c,orange=0xc74b28,water=0x26818c
export const period=44700,lesson=24
const amplitude=.358,yBase=1.282,axle=2.024,radius=.274
const phaseAt=(t,day,extra=0)=>tau*((t+day-28620)/period+extra)
function rotor(g,origin,R,h,c,sides=40){
 const p=t=>P(origin,R*sin(t),R*cos(t),0)
 g.rod(origin,P(origin,0,0,h),R,c,6,sides)
 for(let i=0;i<sides;i++){
  let l=P(p(tau*i/sides),0,0,h),r=P(p(tau*(i+1)/sides),0,0,h)
  g.tri(P(origin,0,0,h),r,l,c,6)
 }
}
export function instrument(w,x,z,arm){
 let motion=(name,fn)=>w.chunk('park','潮候台 · '+name,fn,{dynamic:true,dist:98})
 let at=(o,a,b,d)=>{o.position.set(x+a,b,z+d);return o}
 w.chunk('park','潮候台 · 验潮室',g=>{
  function box(u,y,v,W,H,D,c,k=0){g.box(x+u,y,z+v,W,H,D,c,k)}
  function shaft(u,y,a,b,r,c){g.rod(V(x+u,y,z+a),V(x+u,y,z+b),r,c,6,12)}
  const top=2.477
  box(0,.38,0,3.367,.604,1.151,dark,6)
  box(0,.623,0,3.443,.158,1.181,teak,4)
  box(0,1.468,-.432,3.37,1.817,.197,green,6)
  box(0,top,0,3.667,.183,1.313,plum,4)
  box(0,top-.102,0,3.524,.033,1.21,bronze,6)
  box(0,top-.132,.401,3.118,.042,.052,pearl,5)
  for(let side of [-1,1]){
   box(1.619*side,1.501,0,.144,1.839,1.14,plum,4)
   box(1.617*side,1.502,.557,.069,1.809,.062,brass,6)
  }
  // The drum rotates once per cycle. The fixed stylus touches the
  // pre-printed curve at exactly the height of the float.
  for(let i=0;i<2;i++){
   let y=i?1.897:.721
   g.cyl(x+.742,y,z-.017,.469,.108,bronze,6,44)
   g.cyl(x+.742,y+.054,z-.017,.438,.046,plum,4,44)
  }
  g.cyl(x+.742,2.131,z-.017,.071,.444,zinc,6,14)
  g.cyl(x+.742,2.264,z-.017,.21,.085,brass,6,24)
  box(.741,2.082,.111,.596,.106,.141,dark,6)
  g.sign('~2 验潮仪|TIDE   GAUGE',x+.756,2.148,z+.547,1.319,.352,0,'#f3ddb0','#234844')
  box(.757,2.147,.506,1.377,.391,.057,teak,4)
  for(let s of [-1,1])box(.756+s*.529,2.326,.491,.039,.173,.062,bronze,6)
  // Scale strip and mechanical rail.
  for(let u of [-1.433,-.037]){
   g.cyl(x+u,1.514,z+.254,.036,1.691,bronze,6,10)
   for(let m of [.742,2.316])g.cyl(x+u,m,z+.254,.067,.124,zinc,6,10)
  }
  box(-.739,1.266,.224,.147,.991,.033,linen,28)
  for(let i=-10;i<=10;i++)box(-.744,1.266+i*.046,.248,i%5?.065:.142,.016,.024,i===0?orange:dark,6)
  box(-1.017,.721,.213,.541,.063,.506,brass,6)
  for(let s of [-1,1])box(-1.017+s*.249,1.192,.271,.021,.934,.413,dark,6)
  shaft(-.743,axle,-.417,.414,.046,zinc)
  for(let s of [-1,1]){
   box(-.743,axle+.186,-.112+s*.454,.068,.372,.082,bronze,6)
   shaft(-.743,axle,.385,.434,.072,brass)
  }
  // Two push buttons below the glazed cabinet.
  for(let [i,c] of [green,orange].entries()){
   let a=x+.858+.268*i
   rotor(g,V(a,.413,z+.581),.101,.052,bronze,14)
   rotor(g,V(a,.413,z+.627),.073,.046,c,14)
  }
  for(let u of [-1.48,-.331,.33,1.48]){
   box(u,.354,.584,.018,.285,.019,bronze,6)
  }
 },{dist:219})
 w.chunk('park','潮候台 · 防潮玻璃',g=>{
  let a=V(x-1.533,.697,z+.601)
  g.quad(a,P(a,3.061,0,0),P(a,3.061,1.655,0),P(a,0,1.655,0),0xb6d1c7,14)
 },{dist:103,mat:'pane',noShadow:true})
 w.block(0,x,z,1.739,.653)
 const drum=at(motion('自记纸筒',g=>{
  const D=.437
  g.cyl(0,0,0,D,1.034,linen,28,68)
  const pen=(a,y,d)=>V((D+d)*sin(a),y,(D+d)*cos(a))
  for(let i=-4;i<=4;i++)g.ring(0,i*.091,0,D+.001,.0026,0x7d9783,6,64,1,4)
  for(let i=0;i<24;i++){
   let a=i*pi/12
   g.rod(pen(a,-.447,.004),pen(a,.447,.004),i%4?.0026:.0054,green,6,4)
  }
  g.tube(samples(94,t=>pen(t*tau,amplitude*cos(t*tau),.012)),.0095,orange,28,6,true)
  for(let s of [-1,1])g.ring(0,.499*s,0,.439,.016,bronze,6,40)
 }),.742,yBase,-.017)
 const spindle=at(motion('测轮',g=>{
  for(let h of [-.046,.05])g.tube(samples(40,t=>V(radius*sin(t*tau),radius*cos(t*tau),h)),.029,bronze,6,7,true)
  for(let i=0;i<8;i++){
   let a=i*pi*.25
   g.rod(V(),V(radius*sin(a),radius*cos(a),0),.021,i===0?orange:zinc,6,7)
  }
  rotor(g,V(0,0,-.061),.068,.179,brass,24)
 }),-.743,axle,.261)
 const cables=[-1,1].map(s=>at(motion('垂索',g=>g.cyl(0,-.5,0,.008,1,dark,6,7)),-.743+s*radius,axle,.261))
 const counter=at(motion('配重',g=>{
  g.cyl(0,0,0,.093,.29,bronze,6,22)
  for(let s of [-1,1])g.cyl(0,s*.127,0,.108,.069,zinc,6,22)
 }),-.469,yBase,.261)
 const buoy=at(motion('测浮',g=>{
  g.cyl(0,.041,0,.186,.083,orange,28,24,.182)
  g.cyl(0,-.032,0,.18,.086,linen,28,24,.187)
  g.cyl(0,.112,0,.053,.076,bronze,6,12)
  g.ring(0,.009,0,.181,.016,dark,6,23)
 }),-1.017,yBase,.261)
 const suspension=at(motion('量水槽',g=>g.box(0,.5,0,.471,1,.392,water,27)),-1.017,.749,.256)
 const stylus=at(motion('记录笔',g=>{
  g.box(-.408,0,0,2.084,.041,.043,brass,6)
  for(let x of [-1.433,-.037]){
   g.cyl(x,0,-.271,.049,.094,bronze,6,9)
   g.box(x,0,-.135,.046,.047,.266,zinc,6)
  }
  g.box(-.732,0,-.016,.16,.077,.044,orange,28)
  g.rod(V(.584,0,0),V(.746,0,-.094),.039,orange,6,11,.006)
  g.rod(V(-1.017,0,0),V(-1.017,0,-.108),.022,bronze,6,7)
 }),0,yBase,.526)
 const gauge=w.tideGauge={x,z,arm,buoy,counter,cables,drum,spindle,stylus,suspension,start:null,hold:null,phase:0}
 gauge.play=t=>{
  if(gauge.start===null){gauge.start=t;gauge.hold=null}
  else if(gauge.hold===null)gauge.hold=t
  else{gauge.start+=t-gauge.hold;gauge.hold=null}
  update(t)
 }
 gauge.reset=()=>{gauge.start=null;gauge.hold=null}
 function update(t){
  const rel=(gauge.hold??t)-(gauge.start??t)
  if(t<(gauge.start??t)||rel>=lesson)gauge.reset()
  const u=gauge.start===null?0:clamp(rel/lesson)
  const a=phaseAt(gauge.hold??t,w.dial??36000,u),rise=amplitude*cos(a)
  gauge.phase=a
  buoy.position.y=stylus.position.y=yBase+rise
  counter.position.y=yBase-rise
  suspension.scale.y=buoy.position.y-.749
  cables[0].scale.y=axle-buoy.position.y-.122
  cables[1].scale.y=axle-counter.position.y-.142
  drum.rotation.y=a
  spindle.rotation.z=-rise/radius
  arm.rotation.x=a
 }
 gauge.update=update
 w.ticks.push(update)
 update(0)
}
