// Adaptive reuse. Dimensions below are in shed coordinates: u follows the
// original loading front and v increases from the old wall to the street.
import {V,P,polar,lerp,samples,rng,tint,pi,tau,sin,cos,atan2,hypot,abs,min,max,round,floor,mix} from '../../core/geo.js'
import {commerce} from '../layout/sites.js'
import {shopFrame} from '../commerce/shops.js'

const steel=0x47524f,dark=0x343d3e,copper=0xc78c54,brass=0xe5b467,brick=0x984932,teal=0x437969,
 zinc=0x77827b,white=0xe5e1c9,glass=0x80a7a6,blue=0x354f64,verdigris=0x638d7c
function setting(w,g,s){
 const [a,b]=s.edges[0].map(i=>s.pts[i]),A=atan2(b[1]-a[1],b[0]-a[0])
 const frame=shopFrame(g,V(s.x,s.height,s.z),A)
 const {map,box,sign}=frame
 const r=rng(421245+s.id*243)
 const bar=(p,q,d=.048,c=steel,k=6,n=5)=>g.rod(p,q,d,c,k,n)
 const face=(u,v,x,z,y,c,k=6)=>g.quad(map(u,y,v),map(x,y,v),map(x,y,z),map(u,y,z),c,k)
 const grow=(key,u,h,v,sz=1,rot=null,dist=202)=>{
  let p=map(u,h,v)
  w.instance('park',key,p.x,p.y,p.z,sz,rot===null?r(0,tau):rot,{dist})
 }
 const drum=(u,v,h,R,H,c,k=6,top=R,n=28)=>{
  const p=map(u,h,v)
  g.cyl(p.x,p.y,p.z,R,H,c,k,n,top)
  return p
 }
 const hoop=(u,v,h,R,d,c=copper,n=32)=>{
  const p=map(u,h,v)
  g.ring(p.x,p.y,p.z,R,d,c,6,n)
 }
 const edge=(a,b,h,s=.02,c=copper)=>bar(map(a[0],h,a[1]),map(b[0],h,b[1]),s,c)
 return {w,g,s,A,r,map,box,sign,bar,face,grow,drum,hoop,edge}
}
// Shallow planted roof trays with longitudinal drainage margins.
function plants(F,x,X,z,Z,h=.285,style=0){
 const {box,r,grow,A}=F,L=X-x,D=Z-z,W=(x+X)*.5,M=(z+Z)*.5
 box(W,h*.5-.019,M,L,h+.063,D,style===3?0xa47f56:0x625347,style===3?4:6)
 box(W,h+.039,M,L-.17,.114,D-.176,[0x799044,0x80984b,0x516c41,0x5b7034][style],2)
 const cols=max(1,round(L/1.384)),rows=max(1,round(D/1.386))
 for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
  let u=x+(i+r(.31,.69))*L/cols,v=z+(j+r(.32,.68))*D/rows
  const herb=style===3?0:r(),size=min(.714,min(L,D)*.456)
  if(herb<.318)grow('shrub',u,h+.066,v,r(.689,1.292)*size)
  else if(herb<.524&&D>1.21&&L>1.892)grow('flowers',u,h+.057,v,size*.645,-A,159)
  else grow('工场 · 宿根'+(style+floor(i*.46+j*.51))%3,u,h+.066,v,size*r(.74,1.28),null,169)
 }
}
function breather(F,u,v,y=0,t=.8){
 const {g,box,drum,hoop,map,bar}=F
 box(u,y+.241*t-.025,v,1.72*t,.59*t,1.716*t,zinc,6)
 drum(u,v,y+.677*t,.711*t,.415*t,dark)
 drum(u,v,y+1.117*t,.818*t,.627*t,0x658376,6,.799*t)
 for(let i=0;i<12;i++){
  let a=i*tau/12,p=map(u,y,v)
  bar(polar(p,.821*t,a,.828*t),polar(p,.802*t,a+.234,1.413*t),t*.034,white,6,5)
 }
 drum(u,v,y+1.491*t,.898*t,.203*t,0xbdb7a1,6,.388*t)
 hoop(u,v,y+.831*t,.794*t,.043*t,copper)
 hoop(u,v,y+1.416*t,.873*t,.039*t,steel)
}
// Fixed steel tank above the old wash bay. Diagonal chords and a catwalk
// carry the multi-course, riveted shell, feed riser and rain collector.
function headerTank(F){
 const {map,box,sign,drum,hoop,bar,g}=F
 const u=-23.54,v=1.37,h=2.113,R=2.376
 for(let a of [-1,1])for(let b of [-1,1]){
  const X=u+a*1.677,Z=v+b*1.765
  box(X,.163,Z,.842,.406,.825,0x92826c,13)
  box(X,1.136,Z,.273,1.911,.272,steel,6)
  box(X,.393,Z,.512,.133,.516,copper,6)
  bar(map(X,.429,Z),map(u-a*1.667,h-.109,Z),.072,dark)
  bar(map(X,.428,Z),map(X,h-.107,v-b*1.755),.074,dark)
 }
 drum(u,v,h,3.063,.281,steel,6,3.063,40)
 drum(u,v,h+.196,2.961,.144,0xab895d,4,2.961,40)
 for(let j=0;j<4;j++){
  const p=map(u,h+.201+j*1.121,v)
  g.grid(44,1,(a,b)=>polar(p,R,a*tau,b*1.12),[0x416b61,0x588477,0x47796b,0x4e8373][j],6,true)
 }
 for(let j=0;j<5;j++){
  const y=h+.347+1.085*j
  hoop(u,v,y,R+.013,.053,j===0||j===4?copper:0x3b594e,44)
  if(j%2)continue
  for(let i=0;i<30;i++){
   let a=i*tau/30,o=map(u,y+.105,v)
   bar(polar(o,R-.023,a),polar(o,R+.046,a),.035,brass,6,5)
  }
 }
 for(let j=0;j<12;j++){
  let a=j*tau/12,o=map(u,h+.365,v)
  bar(polar(o,R,a),polar(o,R,a,4.281),.027,0x416355)
  bar(polar(o,2.964,a,-.21),polar(o,2.964,a,.933),.041,copper)
 }
 for(let y of [h+.721,h+1.296])hoop(u,v,y,2.964,.033,brass,36)
 drum(u,v,h+5.047,2.569,.806,0x568578,6,.331,44)
 hoop(u,v,h+4.665,2.556,.065,copper,44)
 drum(u,v,h+5.509,.331,.25,dark)
 drum(u,v,h+5.68,.518,.099,copper,6,.36)
 box(u,h+2.567,v+2.374,2.563,1.013,.151,steel,6)
 sign(u,h+2.567,v+2.462,2.424,.861,'~10 给水塔|TANK  01','#f6deae','#204d43')
 for(let i of [-1,1])bar(map(u+i*.237,.05,v-3.138),map(u+i*.237,h+1.32,v-3.138),.033,steel)
 for(let j=1;j<11;j++)bar(map(u-.235,j*.31,v-3.127),map(u+.235,j*.31,v-3.127),.026,brass)
 g.tube([map(u-2.213,h+1.385,v+.965),map(u-2.646,h+1.385,v+1.384),map(u-2.772,h+1.27,v+1.436),map(u-2.772,.29,v+1.436),map(u-2.772,.125,v+1.747),map(u-2.772,.125,10.988)],.122,0x94734a,6,7)
}
// A repair shed keeps eight northlight bays. The photovoltaic modules
// sit off the standing seams so the new work can be read separately.
function shed(F){
 const {g,s,A,map,box,bar,face,grow,r}=F
 headerTank(F)
 const start=-18.667,pitch=5.706,n=8
 const back=u=>-11.476+.094*u,front=9.574
 for(let j=0;j<n;j++){
  const a=start+j*pitch,b=a+pitch-.078
  const h=.231,H=2.477
  const roof=(u,v,extra=0)=>map(mix(a,b,u),mix(h,H,u)+extra,mix(back(mix(a,b,u)),front,v))
  g.quad(roof(0,0),roof(1,0),roof(1,1),roof(0,1),j%3===1?verdigris:0x57716e,6)
  g.quad(roof(1,0),roof(1,1),map(b,-.046,front),map(b,-.046,back(b)),0x66918f,1,0,0,11,1)
  g.quad(roof(0,0),roof(0,1),map(a,-.046,front),map(a,-.046,back(a)),steel,6)
  for(let k of [0,1]){
   const z=mix(back(a),front,k),Z=mix(back(b),front,k)
   g.quad(map(a,-.057,z),map(b,-.057,Z),roof(1,k),roof(0,k),k?0xa65c40:brick,19)
   bar(roof(0,k,.054),roof(1,k,.054),.08,0xd4b578,6,6)
   bar(map(b,0,Z),roof(1,k),.075,steel,6,5)
   for(let d=0;d<4;d++)box(b-1.296,.77+d*.197,Z+(k?.039:-.046),1.83,.095,.138,0x435252,6)
  }
  for(let k=0;k<=11;k++){
   let t=k/11
   const z=mix(back(b),front,t)
   bar(map(b+.026,.13,z),roof(1,t,.021),.053,steel,6,4)
   bar(roof(0,t,.03),roof(1,t,.03),.033,0x8d9d89,6,4)
  }
  bar(roof(1,0,.026),roof(1,1,.026),.101,steel,6,6)
  bar(roof(1,0,-.53),roof(1,1,-.53),.053,0x424e47,6,4)
  bar(roof(0,0),roof(0,1),.107,0x6b5242,6,6)
  // Offset module strings, with wide access hatches in two bays.
  for(let i=0;i<3;i++){
   const v=i*.28+.066,V=v+.266
   if(i===0&&j===5||i===1&&j===1){
    for(let k=0;k<4;k++){
     let u=k/5+.106
     bar(roof(u,v,.147),roof(u,V,.147),.134,0x91a797,6,6)
    }
    continue
   }
   const u=.099,U=.897
   for(let [x,y] of [[u,v],[U,v],[u,V],[U,V]])bar(roof(x,y),roof(x,y,.186),.052,steel,6,4)
   const qa=roof(u,v,.221),qb=roof(U,v,.221),qc=roof(U,V,.221),qd=roof(u,V,.221)
   g.quad(qa,qb,qc,qd,j%3?blue:0x2c4859,7,0,0,1,2)
   for(let [x,y] of [[qa,qb],[qb,qc],[qc,qd],[qd,qa]])bar(x,y,.045,0x9eab9f,6,4)
   bar(roof(.5,v,.231),roof(.5,V,.231),.034,0x617477,6,4)
  }
 }
 for(let u of [-26,-20.96])breather(F,u,-8.71,0,1.201)
 plants(F,-26.42,-19.64,-12.83,-10.37,.26,2)
 for(let i=0;i<5;i++){
  let u=-24.749+10.96*i
  plants(F,u-1.82,u+2.86,9.88,11.28,.496,1)
  for(let s of [-1,1])grow('垂藤',u+s*1.175,.643,11.994,r(.741,1.256),-A)
 }
 for(let p of [-27.54,-19.26,27.863]){
  const e=p>27?8.74:6.29
  bar(map(p,.16,back(p)),map(p,.16,e),.103,0xad7d53,6,8)
 }
}
// Two segmental vaults draw daylight deep into the narrower wheel works.
// The arched ends use a fan of radial steel bars, not a flat decal.
function barrel(F,u,U,z,D,H,coat){
 const {g,map,bar,box}=F
 const at=(a,t,offset=0)=>map(mix(u,U,a),.61+(H+offset)*sin(pi*t),z-(D+offset)*cos(pi*t))
 box((u+U)*.5,.256,z,U-u,.712,D*2,0x875838,19)
 g.grid(1,14,(a,t)=>at(a,t),coat,1,false,(U-u)*.55,1)
 const n=round((U-u)/2.15)
 for(let i=0;i<=n;i++){
  g.tube(samples(14,t=>at(i/n,t,.038)),i===0||i===n?.119:.068,i===0||i===n?copper:0x50615b,6,5)
 }
 for(let j=0;j<=6;j++)bar(at(0,j/6,.029),at(1,j/6,.029),j%3?.042:.091,j%3?steel:0xbb905b,6,5)
 for(let k of [0,1]){
  const p=map(k?U:u,.604,z)
  for(let j=0;j<14;j++)g.tri(p,at(k,j/14),at(k,(j+1)/14),0x7d9990,1)
  for(let j=1;j<8;j++)bar(p,at(k,j/8),.042,steel)
  bar(at(k,0),at(k,1),.079,steel)
 }
}
function turbine(F){
 const {box,map,r,grow,A,bar}=F
 barrel(F,-15.36,15.201,-4.906,2.095,2.373,0x739893)
 barrel(F,-12.244,15.201,5.409,2.367,2.118,0xa0b5aa)
 plants(F,-19.524,20.836,-10.37,-8.06,.247,1)
 plants(F,-14.86,15.29,-1.674,1.831,.271,2)
 plants(F,-19.754,-16.113,-6.58,6.861,.356,0)
 plants(F,-18.865,18.734,9.074,13.467,.333,1)
 plants(F,16.315,19.614,1.613,6.614,.263,0)
 for(let j=0;j<13;j++){
  let u=-17.27+j*2.742
  if(j%4===0||j%4===3){
   box(u,.593,14.35,2.68,.482,.899,0x5f6247,6)
   grow('shrub',u,.792,14.28,.82)
   grow('垂藤',u,.836,15.203,r(.827,1.33),-A)
  }
 }
 for(let j=0;j<3;j++)breather(F,18.42,-6.528+j*2.843,0,1.122)
 for(let i=0;i<3;i++)breather(F,-14.116,2.969+i*2.284,0,.763)
 for(let z of [-7.51,2.44,8.418])bar(map(-15.045,.133,z),map(16.445,.133,z),.091,copper,6,7)
 for(let i=0;i<3;i++)box(17.42+i*.55,.228,-3.66,.191,.508,8.914,0x3e524d,6)
}
function market(F){
 const {map,box,g,bar,grow,A,sign,r}=F
 // Low pitched standing seam flanks and a continuous clerestory.
 const a=-17.63,b=15.987,apex=1.74
 const ridge=(u,side,frac)=>map(u,mix(apex,.224,frac),1.718+side*mix(2.868,10.51,frac))
 for(let side of [-1,1]){
  const k=side>0?0x83948e:0x718680
  g.quad(ridge(a,side,0),ridge(b,side,0),ridge(b,side,1),ridge(a,side,1),k,6)
  for(let u of [a,b]){
   const p=ridge(u,side,0),q=ridge(u,side,1)
   g.quad(p,q,map(u,-.041,1.718+side*10.51),map(u,-.041,1.718+side*2.868),0xa4573b,19)
   bar(p,q,.091,copper)
  }
  for(let j=0;j<=38;j++)bar(ridge(mix(a,b,j/38),side,0),ridge(mix(a,b,j/38),side,1),.044,0xb2b2a0,6,4)
  let z=1.718+side*10.51
  box((a+b)*.5,.091,z,b-a,.339,.139,steel,6)
  bar(ridge(a,side,1),ridge(b,side,1),.118,copper,6,7)
  // The high truss is glazed on the north face. The south pitch doubles
  // as a canopy of glass solar tiles for the indoor market.
  let p=u=>map(u,2.854,1.718+side*3.029),q=u=>map(u,3.756,1.718)
  let start=ridge(a,side,0),end=ridge(b,side,0)
  g.quad(start,end,p(b),p(a),0x87afb1,1,0,0,24,1)
  g.quad(p(a),p(b),q(b),q(a),side>0?blue:0x688f96,side>0?7:1,0,0,9,1)
  bar(p(a),p(b),.101,white,6,6)
  if(side>0)bar(q(a),q(b),.12,0xd6c19d,6,6)
  for(let j=0;j<=18;j++){
   let u=mix(a,b,j/18)
   bar(p(u),q(u),.058,white)
   bar(p(u),ridge(u,side,0),.051,steel)
  }
  for(let u of [a,b])g.tri(p(u),q(u),map(u,2.858,1.712),0x516d60,6)
 }
 for(let u of [a,b]){
  box(u,1.393,1.718,.183,2.856,5.896,brick,19)
  for(let i=-1;i<=1;i++)box(u+Math.sign(u)*.127,2.21,1.718+i*1.56,.174,.973,1.286,0x648789,1)
 }
 for(let j=0;j<4;j++){
  const u=-16.324+j*8.62
  plants(F,u,u+6.713,12.969,15.421,.449,j===2?3:1)
  grow('垂藤',u+1.46,.61,16.615,r(.655,.969),-A)
 }
 for(let i=0;i<3;i++)plants(F,-11.843+i*8.81,-4.172+i*8.81,-11.16-i*1.197,-9.319,.423,i===1?3:0)
 // Louvered ridge exhausts over the loading doors.
 for(let j of [3,11,14]){
  const u=mix(a,b,j/18)
  box(u,3.751,1.718,3.4,.752,1.335,steel,6)
  for(let i=0;i<3;i++)box(u,3.672+i*.159,1.718,3.46,.071,1.411,0xa3714b,6)
  box(u,4.141,1.718,3.757,.219,1.654,0xddd4bb,6)
 }
}
function gallery(F){
 const {map,box,g,bar,face,sign,r,grow,A}=F
 // A later gallery extension. Five taut, folded zinc skins overlap a
 // row of rooflights. The folds step back from the viaduct on the west.
 for(let i=0;i<5;i++){
  const a=-12.251+i*4.979,b=a+4.436,z=-8.91-min(i*1.912,5.5),Z=12.984-i*.18
  const shape=(u,v,h=0)=>{
   const ridge=mix(a,b,u)+.934*sin(v*pi)
   const y=.356+.382*(1-v)+.657*u+(1.42+.279*i+.736*sin(v*tau+i*.456))*sin(u*pi*.734)+.631*sin(v*pi)
   return map(ridge,y+h,mix(z,Z,v))
  }
  g.grid(9,16,(u,v)=>shape(u,v),i%2?0xded9c5:0xf3ecde,6)
  for(let j of [0,1]){
   g.grid(16,1,(u,v)=>{
    const p=shape(j,u)
    if(v)p.y=F.s.height-.068
    return p
   },j?0x668b90:0xb58360,j?1:6,false,14,1)
   g.grid(9,1,(u,v)=>{
    const p=shape(u,j)
    if(v)p.y=F.s.height-.074
    return p
   },0x849895,1,false,4,1)
   g.tube(samples(16,t=>shape(j,t,.013)),.098,j?white:0x9e714e,6,6)
   g.tube(samples(9,t=>shape(t,j,.021)),.091,0xd0b28a,6,5)
  }
  for(let j=1;j<10;j++){
   const v=j*.1,p=shape(1,v)
   g.tube(samples(9,t=>shape(t,v,.031)),.035,0xafa592,6,4)
   bar(p,P(p,0,F.s.height-p.y,0),.051,steel)
  }
 }
 for(let i=0;i<5;i++)plants(F,-15.22+i*5.541,-10.388+i*5.541,13.453,15.233,.384,i%2?3:2)
 plants(F,-16.24,-13.087,-.24,9.737,.399,0)
 for(let j=0;j<4;j++)breather(F,13.82,-9.271+j*3.923,0,.845)
 for(let j=0;j<6;j++){
  let u=-6.22+j*2.25
  const left=-13.174-2.971*min(j/2,1)
  const rear=-18.881+(u+6.63)*.252
  if(left<rear+.795)continue
  const z=rear,Z=left,x=u+1.986
  const a=map(u,.806,z),b=map(u,.318,Z),c=map(x,.318,Z),d=map(x,.806,z)
  g.quad(a,b,c,d,blue,7)
  bar(a,b);bar(b,c);bar(c,d);bar(d,a)
  for(let p of [a,b,c,d])bar(p,P(p,0,F.s.height-p.y,0),.047,steel)
 }
}
export function worksRoofs(w){
 for(let j=0;j<4;j++){
  const site=commerce[14+j]
  w.chunk('park',site.name+' · 屋盖',g=>{
   const F=setting(w,g,site)
   ;[shed,turbine,market,gallery][j](F)
  })
 }
}
