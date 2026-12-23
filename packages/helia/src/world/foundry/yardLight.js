// Re-used catenary portal and the enamel lamps at the ends of the
// former loading aprons. The night-time pools use the same coordinates.
import {V,P,polar,samples,pi,cos,sin,atan2,hypot} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
import {turn} from '../layout/foundryPlan.js'
const green=0x35655b,lead=0x36403d,red=0x99472c,brass=0xb78c53,limestone=0xbda582,light=0xffcf81
function shade(g,p,s){
 const at=(h,H,r,c,k=6,t=r)=>g.cyl(p.x,p.y+h*s,p.z,r*s,H*s,c,k,16,t*s)
 at(.168,.215,.128,green,6,.079)
 at(.156,.051,.131,brass)
 at(.061,.052,.177,lead)
 at(-.071,.238,.416,green,6,.128)
 at(-.204,.048,.448,brass)
 at(-.232,.028,.407,0xffeca5,5)
 at(-.288,.091,.21,light,5,.27)
 g.ball(p.x,p.y-.312*s,p.z,s*.121,s*.157,s*.121,light,5,10,5)
 for(let j=0;j<4;j++){
  let u=polar(p,.283*s,j*pi/2,-.243*s)
  g.rod(u,P(p,0,-.571*s,0),.014*s,lead,6,4)
 }
 g.ring(p.x,p.y-.411*s,p.z,.153*s,.023*s,lead,6,10)
}
function portal(w,g){
 const x=-210.97,z=-111.61,dx=1.65,dz=7.81,L=hypot(dx,dz),A=atan2(dz,dx)
 const {box,map,sign}=shopFrame(g,V(x,0,z),A)
 for(let s of [-1,1]){
  let t=s<0?0:L,o=map(t,0)
  w.block(0,o.x,o.z,.536)
  box(t,.238,0,.741,.494,.791,limestone,20)
  box(t,.535,0,.601,.158,.683,lead,6)
  box(t,2.947,0,.421,4.713,.137,green,6)
  for(let k of [-1,1]){
   box(t+k*.187,2.935,0,.087,4.78,.407,green,6)
   box(t+k*.137,.763,0,.061,.382,.516,lead,6)
   g.rod(map(t-s*.148,3.439,k*.108),map(t-s*1.411,4.688,k*.108),.094,green,6,5)
   for(let h of [.851,1.569,3.592,4.742]){
    box(t,h,k*.224,.504,.174,.092,h===1.569?brass:green,6)
    for(let j of [-1,1])g.rod(map(t+j*.176,h,k*.262),map(t+j*.176,h,k*.292),.042,brass,6,6)
   }
  }
 }
 for(let h of [4.676,5.397]){
  box(L*.5,h,0,L+.968,.144,.59,green,6)
  box(L*.5,h+.073,0,L+1.132,.057,.653,lead,6)
 }
 for(let i=0;i<10;i++){
  let x=i*L/10
  for(let j of [-1,1]){
   const v=.193*j
   const p=t=>map(x+t*.05*L,t===1?5.331:4.727,v)
   g.rod(p(0),p(1),.059,green,6,5)
   g.rod(p(1),p(2),.059,green,6,5)
   box(x,4.846,v,.221,.201,.093,green,6)
   g.rod(map(x,4.839,v),map(x,4.839,j*.268),.041,brass,6,7)
  }
 }
 for(let u of [1.276,L-1.276]){
  const p=map(u,3.948)
  g.rod(p,map(u,4.771),.053,lead,6,7)
  shade(g,p,.964)
  w.yardLighting.push([p.x,p.z,1,10,.814])
 }
 // The narrow panel sits on the face of the girder. Nothing hangs in
 // the sight line under the bridge.
 box(L*.5,5.11,0,3.975,1.131,.77,red,6)
 sign(L*.5,5.11,.399,3.836,1.02,'~10 机修街|DEPOT  WALK','#f4e1bc','#234e44')
 const p=map(L*.5,5.11,-.399)
 g.sign('~10 机修街|DEPOT  WALK',p.x,p.y,p.z,3.836,1.02,A+pi,'#f4e1bc','#234e44')
}
const poles=[
 // Coordinates of the post and its light pool, measured in the street.
 [-194.281,-107.94,-194.58,-109.71],
 [-172.641,-114.81,-173.245,-116.352],
 [-156.757,-121.94,-157.4,-123.408],
 [-144.21,-134.67,-143.639,-133.182],
 [-142.226,-122.357,-143.637,-122.64],
 [-94.58,-145.12,-95.29,-146.652],
 [-85.628,-157.824,-84.938,-156.236],
 [-117.45,-97.13,-117.503,-98.757],
 [-135.87,-96.31,-136.421,-97.926],
 [-86,-165.4,-87.53,-165.706]
]
function pole(w,g,[x,z,u,v]){
 const A=atan2(v-z,u-x),L=hypot(u-x,v-z),F=shopFrame(g,V(x,0,z),A)
 const {map}=F
 w.block(0,x,z,.288)
 const post=(h,H,r,c,k=6,T=r)=>g.cyl(x,h,z,r,H,c,k,10,T)
 post(.136,.284,.267,limestone,20)
 post(.333,.146,.211,lead)
 post(.785,.833,.164,green,6,.121)
 post(1.004,.075,.171,brass)
 post(1.154,.193,.151,lead,6,.092)
 post(2.656,2.967,.099,green,6,.072)
 for(let y of [1.354,3.297,3.81,4.071])post(y,.051,.114,brass)
 g.tube(samples(17,t=>map((1-cos(t*pi/2))*L,4.128+sin(t*pi*.87)*.421)),.072,green,6,7)
 g.rod(map(.041,3.331),map(.996,4.507),.038,green,6,6)
 g.rod(map(.006,3.811),map(.996,4.487),.027,green,6,6)
 g.rod(map(L,4.298),map(L,3.982),.049,lead,6,6)
 shade(g,map(L,3.866),1)
 w.yardLighting.push([u,v,0,9.21,.839])
}
export function yardLight(w){
 w.yardLighting=[]
 w.chunk('park','机修街 · 门架与搪瓷灯',g=>{
  portal(w,g)
  for(let p of poles)pole(w,g,p)
 },{dist:233})
 const [x,z,r]=turn
 for(let j=0;j<8;j++){
  const a=(j+.25)*pi/4
  w.yardLighting.push([x+cos(a)*(r-.67),z+sin(a)*(r-.67),1,6.1,.51])
 }
 w.yardLighting.push([x,z,0,6.581,.227],[-96.71,-161.83,1,9.51,.766],[-96.29,-163.601,2,8.45,.684])
 for(let s of w.yardSconces||[])w.yardLighting.push([s.x,s.z,1,7.56,.654])
}
