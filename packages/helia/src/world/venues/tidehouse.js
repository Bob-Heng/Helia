// The survey pier continues the axis of the lantern street to the sea.
// Its tide dial, the small drum and the float all read the same phase.
import {V,P,polar,lerp,samples,rng,tint,pi,tau,cos,sin,abs} from '../../core/geo.js'
import {flight,deck,guard} from '../architecture/deck.js'
import {instrument} from './gauge.js'
const X=1027,Z=-104.61,Y=6
const ink=0x313c3c,teak=0x976244,oak=0x765035,cedar=0x9e653e,pine=0x466659,
 cream=0xd6c29c,sand=0xe2c995,white=0xffedbe,zinc=0x435358,copper=0xb77445,brass=0xd6a053,
 verdigris=0x427168,red=0x963a2a,navy=0x223c48,slate=0x3e4844
const W=(u,y,v)=>V(X+u,y,Z+v)
function pier(w){
 const r=rng(210840)
 w.chunk('park','潮候台 · 石岸与引桥',g=>{
  g.box(1008.3,.027,Z,37.9,.097,9.43,0xb89972,22)
  g.box(1037.34,-.126,Z,37.86,.36,10.537,oak,4)
  w.rect(0,1037.3,Z,37.5,10.318)
  // Planks close to the water are individually replaceable.
  for(let j=0;j<146;j++){
   let x=1018.45+(j+.5)*.2589
   g.box(x,.079,Z,.252,.046,10.563,tint(0x966848,r(.89,1.11)),4)
   for(let s of [-1,1])g.cyl(x,.104,Z+s*4.921,.017,.011,brass,6,6)
  }
  for(let j=0;j<=8;j++){
   const x=1020+j*4.321
   g.box(x,-.576,Z,.429,.502,10.879,teak,4)
   for(let s of [-1,1]){
    let z=Z+s*4.932
    g.cyl(x,-1.33,z,.319,4.17,0x48392b,4,14,.298)
    for(let y of [.302,.597,.731,-1.2])g.cyl(x,y,z,.324,.084,ink,6,12)
    g.cyl(x,.769,z,.323,.06,copper,6,13,.292)
    w.block(0,x,z,.313)
    if(j>2&&j%2===0){
     g.cyl(x,.923,z,.166,.269,0xffd27d,5,12)
     g.cyl(x,1.106,z,.242,.109,zinc,6,12,.146)
     g.cyl(x,1.01,z,.182,.034,ink,6,12)
    }
   }
  }
  for(let v of [-1,1]){
   guard(g,V(1026.27,.097,Z+5.131*v),V(1056.01,.097,Z+5.131*v),ink,copper)
   w.fixture(0,1041.14,Z+5.131*v,14.87,.08)
   for(let j=0;j<3;j++){
    let x=1047.184+j*2.967,z=Z+3.742*v
    w.instance('park','bench',x,.106,z,.94,v>0?pi:0,{dist:189})
    w.block(0,x,z,1.32,.43)
   }
   // Low masonry seatwalls on the landward side divide the groves from the approach.
   for(let j=0;j<3;j++){
    if(v<0&&j===2)continue
    const x=978.55+10.9*j-(j===2?3.57:0),z=-116+(x-954)*11/58+v*(v===1?6.38:7.18)
    g.box(x,.362,z,6.649,.583,1.78,0x827568,20,.187)
    g.box(x,.67,z,6.273,.078,1.446,0x566442,2,.187)
    g.box(x,.526,z-v*1.026,6.522,.119,.433,teak,4,.187)
    w.block(0,x,z,3.279,1.417)
    w.instance('park','tree'+(j%2?2:1),x-.64,.604,z-.122,j?.731:.896,v*1.731,{show:true,dist:539})
    for(let i=0;i<8;i++)w.instance('park',i%3?'shrub':'flowers',x-2.68+.771*i,.699,z-.509+.145*i,.843,j*i,{show:true,dist:163})
   }
  }
  guard(g,V(1056.114,.092,Z-5.116),V(1056.114,.092,Z+5.116),ink,copper)
  w.fixture(0,1056.114,Z,.086,5.116)
  for(let x of [1022.746,1031.254])for(let s of [-1,1]){
   let z=Z+3.813*s
   g.cyl(x,2.867,z,.308,5.692,zinc,6,12)
   g.cyl(x,.428,z,.569,.794,0x958a7b,13,12,.486)
   g.cyl(x,.849,z,.401,.166,brass,6,16,.371)
   g.cyl(x,5.346,z,.309,.447,copper,6,12,.651)
   w.block(0,x,z,.517)
   for(let l of [-1,1])g.rod(V(x,4.577,z),V(x+l*1.434,5.636,z),.127,zinc,6,7)
  }
  let A=V(1007.38,0,Z-6.009),B=W(-5.828,Y,-6.009)
  flight(w,g,A,B,3.142,23,teak)
  // The stair has a full-width floor behind its last nosing. Its flanks
  // are blocked on the lower level only where headroom is low.
  w.block(0,1010.871,Z-6.009,2.318,1.491)
  for(let a of [.421,.869]){
   let p=lerp(A,B,a)
   for(let s of [-1,1]){
    const z=p.z+s*1.089
    g.cyl(p.x,(p.y-.233)*.5,z,.159,p.y-.023,ink,6,10)
    w.block(0,p.x,z,.167)
   }
  }
  g.box(1004.7,.015,Z-6.011,5.412,.104,3.301,0xad9273,22)
  g.box(1004.312,.015,Z-4.5,4.368,.096,3.278,0xb99575,22)
  deck(w,g,X,Y,Z-.924,11.88,14.12,teak,4)
  const ramp=Z-6.009,L=X-5.842,R=X+5.842,T=Z-7.85,Bm=Z+6.051
  for(let x of [L,R])guard(g,V(x,Y,x===L?ramp+1.53:T),V(x,Y,Bm),ink,brass)
  guard(g,V(L,Y,T),V(L,Y,ramp-1.53),ink,brass)
  for(let z of [T,Bm])guard(g,V(L,Y,z),V(R,Y,z),ink,brass)
  // The balcony has a quieter back rail overlooking the bay.
  for(let u of [-2.77,1.973]){
   let p=W(u,Y,-6.831)
   w.instance('park','bench',p.x,Y,p.z,1,0,{dist:209})
   w.block(Y,p.x,p.z,1.316,.432)
  }
  g.box(X,5.469,Z+5.995,11.966,.409,.307,ink,6)
  g.box(X,5.459,Z-7.883,11.966,.43,.328,ink,6)
  for(let s of [-1,1]){
   const v=Z+s*3.716
   g.box(X,5.234,v,11.81,.483,.336,ink,6)
   for(let lift of [-1,1]){
    let u=X+4.24*lift
    g.rod(V(u,4.362,v),V(u,5.357,v-1.66*s),.14,zinc,6,6)
   }
  }
  g.box(X-5.916,5.12,Z,.238,1.275,5.15,zinc,6)
  g.sign('~2 潮候台|TIDE    HOUSE',X-6.05,5.131,Z,4.971,1.162,pi/2,'#f3e1b1','#244945')
 },{dist:771})
}
function crown(g){
 // Copper flutter roof: the profile is convex close to the lantern and
 // turns up at the four corners. Ribs meet at a common brass ring.
 const p=(a,t,add=0)=>{
  let edge=1/(abs(cos(a))**6+abs(sin(a))**6)**(1/6)
  let r=.917+t*(5.88*edge-.917)
  return W(r*cos(a),13.648+2.416*(1-t)**1.81+.473*t**4-.38*cos(4*a)*t*t+add,r*sin(a))
 }
 for(let j=0;j<64;j++){
  let a=t=>tau*(j+t)/64
  g.grid(2,9,(u,v)=>p(a(u),v),j%4?verdigris:0x3e655e,6)
  g.grid(2,8,(u,v)=>p(a(u),v,-.183),teak,4)
  g.tube(samples(12,t=>p(a(0),t,.043)),.043,brass,6,5)
  g.tube(samples(6,t=>p(a(t),1,.048)),.121,ink,6,7)
  if(j%2===0)g.tube(samples(9,t=>p(a(0),t,-.204)),.094,oak,4,6)
 }
 g.cyl(X,16.146,Z,1.176,.316,ink,6,32,.951)
 g.cyl(X,16.776,Z,.773,1.091,0xffd38e,5,16)
 for(let i=0;i<12;i++){
  let a=i*pi/6,p=W(.789*cos(a),16.77,.789*sin(a))
  g.cyl(p.x,p.y,p.z,.054,1.173,ink,6,7)
 }
 for(let k of [0,1,2])g.ring(X,16.374+k*.367,Z,.79,.044,copper,6,27)
 g.cyl(X,17.462,Z,1.052,.273,ink,6,24,.939)
 g.cyl(X,17.867,Z,1.099,.762,verdigris,6,20,.118)
 g.cyl(X,18.648,Z,.061,1.493,brass,6,10,.036)
 g.ball(X,19.364,Z,.113,.161,.113,copper,6,12,8)
}
function frame(w,g){
 const radius=3.712
 for(let s of [-1,1])for(let k of [-1,1]){
  const a=W(radius*s,Y,k*radius),b=W(2.887*s,13.766,k*2.887)
  g.cyl(a.x,6.243,a.z,.304,.507,brass,6,10,.238)
  g.rod(a,b,.188,ink,6,9,.166)
  g.rod(P(a,0,.436,0),P(b,0,-.274,0),.15,copper,6,9,.134)
  w.block(6,a.x,a.z,.312)
  for(let j of [-1,1]){
   let p=j<0?W(2.87*s,13.488,k*1.146):W(s*1.274,13.488,2.88*k)
   g.rod(lerp(a,b,.618),p,.136,teak,4,9)
  }
  g.rod(lerp(a,b,.882),W(4.187*s,13.77,4.187*k),.142,teak,4,9)
 }
 for(let s of [-1,1]){
  let d=s*2.939
  g.box(X,13.428,Z+d,6.119,.248,.303,oak,4)
  g.box(X+d,13.428,Z,.304,.25,6.119,oak,4)
  g.box(X,13.168,Z+d,5.894,.053,.074,0xffd899,5)
  g.box(X+d,13.168,Z,.074,.053,5.899,0xffd899,5)
  for(let k of [-1,1]){
   g.rod(W(k*3.408,8.689,s*3.418),W(-k*2.938,13.316,s*2.938),.054,brass,6,8)
  }
  g.box(X,8.822,Z+s*3.411,6.877,.198,.293,ink,6)
  g.box(X+s*3.411,8.822,Z,.311,.197,6.891,ink,6)
 }
 for(let j=0;j<12;j++){
  const a=tau*j/12
  let p=polar(W(0,10.811,0),1.142,a)
  g.rod(p,W(1.34*cos(a),15.542,1.34*sin(a)),.054,copper,6,7)
 }
 g.cyl(X,13.14,Z,.944,4.556,0xf1bf76,27,24)
 for(let i=0;i<7;i++)g.ring(X,10.934+i*.756,Z,1.125+i*.026,.064,ink,6,27)
 g.cyl(X,10.832,Z,1.141,.176,ink,6,18)
 crown(g)
}
function tideDial(w,g){
 const x=X-3.638,y=11.19,z=Z
 const p=(r,a,d=0)=>V(x-d,y+r*cos(a),z+r*sin(a))
 const circle=(r,depth,c,k,off=0)=>g.tube(samples(72,t=>p(r,t*tau,off)),depth,c,k,8,true)
 const c=p(0,0)
 for(let i=0;i<84;i++){
  const a=i*tau/84,b=(i+1)*tau/84
  g.tri(c,p(2.18,a),p(2.18,b),i>=21&&i<63?0x326166:0x354742,6)
  g.quad(p(1.687,a,.022),p(1.687,b,.022),p(1.926,b,.022),p(1.926,a,.022),i%7===0?brass:0xc5a66d,27)
 }
 for(let [r,D,col,k,off] of [[2.249,.126,ink,6,0],[2.097,.062,brass,6,.05],[1.991,.041,white,5,.072],[1.144,.033,copper,6,.073],[.418,.022,cream,6,.076]])circle(r,D,col,k,off)
 for(let i=0;i<24;i++){
  let a=tau*i/24
  g.rod(p(i%6===0?1.223:1.468,a,.112),p(1.826,a,.112),i%6?.044:.086,i%6===0?white:ink,i%6===0?5:6,6)
 }
 // Sun above the scale and three waves beneath it remain legible from the lane.
 let sun=V(x-.103,y+.81,z)
 g.ball(sun.x,sun.y,sun.z,.049,.147,.147,0xffbd52,5,15,8)
 for(let l=0;l<10;l++){
  let a=tau*l/10
  let q=r=>P(sun,0,r*sin(a),r*cos(a))
  g.rod(q(.202),q(.279),.027,brass,6,5)
 }
 for(let j=0;j<3;j++)g.tube(samples(26,t=>V(x-.105,y-.931+j*.14+.044*sin(t*tau*2),z+.934*(t-.5))),.026,0xffdf9d,5,5)
 for(let k of [-1,1]){
  let b=p(2.05,pi*.5*k,-.077)
  g.rod(b,P(b,.34,0,k*1.144),.167,zinc,6,9)
  g.rod(p(2.05,pi*.5*k,-.162),W(-2.961,13.27,k*1.972),.107,brass,6,7)
 }
 const arm=w.chunk('park','潮候台 · 潮相指针',g=>{
  g.rod(V(),V(0,1.729,0),.119,sand,5,9,.043)
  g.rod(V(),V(0,-.623,0),.097,copper,6,8)
  g.tri(V(-.019,1.569,.201),V(-.019,1.892,0),V(-.019,1.569,-.201),white,5)
  g.rod(V(-.141,0,0),V(.293,0,0),.173,brass,6,16)
  g.ball(-.147,0,0,.119,.146,.146,copper,6,14,6)
  g.ball(0,-.63,0,.119,.185,.196,red,6,13,6)
 },{dynamic:true,dist:719})
 arm.position.copy(p(0,0,.239))
 return arm
}
export function tideHouse(w){
 pier(w)
 let arm
 w.chunk('park','泊月津 · 潮候台',g=>{
  frame(w,g);arm=tideDial(w,g)
 },{dist:951})
 instrument(w,1038.711,Z-3.846,arm)
 w.visits.push(({run,idle})=>{
  run([[958,-115.61],[979,-111.97],[1004,-106.46],[1018,Z],[1038,Z],[1053,Z]],0,11,2.122)
  run([[1003.71,-106.19],[1003.94,-110.619],[1007.38,-110.619]],0,2,1.211)
  run([[1021.73,Z-5.86],[1025,Z-5.39],[1027,Z-.467],[1031,Z]],6,4,1.642)
  idle(1031.9,Z+.822,6,pi*.41)
  idle(1026.31,Z+5.237,6,.102)
  idle(1055.164,Z+1.4,0,pi*.553)
 })
}
