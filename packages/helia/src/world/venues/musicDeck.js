// A rooftop chamber room facing the sea atop Mirror Hotel, D2.
// The two shells collect water at the lift head and rise above the grand.
import {grand} from './grand.js'
import {lift} from '../architecture/architecture.js'
import {V,P,polar,rng,lerp,samples,cos,sin,pi,tau,hypot,atan2,abs,max,min,clamp,smooth,mix,tint} from '../../core/geo.js'
const X=-72,Y=95,Z=216,o=V(X,Y,Z)
const limestone=0xf0e1c9,warm=0xffdea4,bronze=0x986643,brass=0xd7a955,metal=0x3e5659,timber=0xba7946,
 ash=0xd7a575,leather=0x28635a,navy=0x263f4c
const at=(x,h,z)=>P(o,x,h,z)
function walkDeck(w,g){
 const edge=(a,h,inset=0)=>{
  let d=Math.sign(cos(a)),s=Math.sign(sin(a))
  let r=5.47-inset
  return at((24.71-5.47)*d+cos(a)*r,h,(14.87-5.47)*s+sin(a)*r)
 }
 const col=(h,d=0)=>{
  let points=[]
  for(let i=0;i<4;i++)for(let j=0;j<=12;j++){
   let a=pi*.5*(i+.00001+.99998*j/12)
   let p=edge(a,h,d)
   if(j===0&&i>0){
    let q=points.at(-1)
    for(let n=1;n<(i%2?24:12);n++)points.push(lerp(q,p,n/(i%2?24:12)))
   }
   points.push(p)
  }
  let q=points.at(-1)
  for(let n=1;n<12;n++)points.push(lerp(q,points[0],n/12))
  return points
 }
 // The slab is slightly cantilevered. Its old service plinth carries the upper colonnade.
 const lip=col(-.893)
 g.prism(lip,V(0,.893,0),0xddcdb5,13)
 for(let [h,d,r,c,k] of [[-.88,.21,.181,bronze,6],[-.693,-.011,.079,0xffcd7f,5],[-.312,-.041,.241,limestone,23],[-.156,-.219,.038,brass,6],[.049,.357,.067,metal,6],[1.263,.357,.044,bronze,6],[1.241,.357,.027,warm,5]]){
  let path=col(h,d);g.tube([...path,path[0]],r,c,k,7,true)
 }
 const edgeRail=col(.034,.357)
 for(let [j,p] of edgeRail.entries()){
  let q=edgeRail[(j+1)%edgeRail.length],a=lerp(p,q,.012),b=lerp(p,q,.988)
  g.quad(a,b,P(b,0,1.17,0),P(a,0,1.17,0),0xcbe2de,14)
  g.rod(p,P(p,0,1.231,0),.021,metal,6,6)
 }
 w.rect(Y,X,Z,47.84,18.98);w.rect(Y,X,Z,38.69,28.13)
 for(let sign of [1,-1])for(let side of [1,-1])w.disk(Y,X+19.24*sign,Z+9.4*side,4.64)
 for(let s of [-1,1]){
  for(let j=-5;j<=5;j++){
   let foot=at(j*3.796,-6.08,s*10.234)
   g.rod(foot,at(j*3.92,-1.92,s*11.014),.269,limestone,23,9,.181)
   g.rod(at(j*3.92,-1.923,s*11.014),at(j*3.92,-.819,s*12.73),.187,limestone,23,9,.131)
  }
  g.box(X,Y-1.24,Z+s*12.531,39.718,.685,.602,bronze,6)
  g.box(X,Y-1.32,Z+s*12.84,39.61,.108,.063,warm,5)
 }
 for(let z of [-10.308,10.308]){
  for(let u of [0,.206])g.box(X,Y+.006,Z+z+u,36.54,.012,u?.031:.057,bronze,6)
 }
 for(let i=-25;i<=25;i++){
  if(abs(i)<15)continue
  g.box(X+i*.873,Y+.005,Z,.013,.007,abs(i)>23?24.4:27.2,bronze,6)
 }
 lift(g,X,Z,Y,'D2','镜湾旅居','Mirror Hotel')
 w.block(Y,X,Z,5.92)
 for(let h of [4.716,4.991,5.184])g.cyl(X,Y+h,Z,5.791+.308*(h-4.716),.141,h===4.991?brass:limestone,23,52)
 g.ring(X,Y+4.81,Z,5.72,.087,warm,5,60)
}
function shells(w,g){
 for(let side of [-1,1]){
  let W=side<0?21.59:19.13,D=side<0?10.82:9.44
  function face(u,v,h=0){
   const t=v*2-1,f=sin(pi*u),l=u**1.893
   const x=(2.43+u*W-(2.96*t*t+.8*t)*l)*side,z=-1.178+t*(3.693+f*2.05+u*(D-3.693))+.962*sin(u*pi*2-.5)
   const y=5.483+1.031*f+u*(side<0?2.81:.286)+.966*t*f+2.115*u*u*t-(.726+.291*f)*t*t
   return at(x,y+h,z)
  }
  // Structural sandwich, PV panels, zinc seams and radial ribs.
  g.grid(36,28,(u,v)=>face(u,v),side<0?0x34556a:0x347075,7)
  g.grid(36,28,(u,v)=>face(u,v,-.262),0x845333,4)
  for(let stripe=0;stripe<=19;stripe++){
   let u=stripe/19
   const rib=(t,h)=>face(u,t,h)
   g.tube(samples(20,t=>rib(t,.017)),.022,0x8ab6b9,6,5)
   g.tube(samples(28,t=>rib(t,-.324)),.104,ash,4,7)
   if(stripe%3===1)g.tube(samples(24,t=>rib(.06+.88*t,-.419)),.023,0xffdaa0,5,5)
  }
  for(let j=1;j<13;j++)g.tube(samples(30,u=>face(u,j/13,.015)),.024,0x64828e,6,5)
  for(let k=0;k<4;k++){
   const border=(t,h)=>k<2?face(k,t,h):face(t,k-2,h)
   g.grid(32,1,(u,v)=>border(u,-.274+v*.296),limestone,23)
   for(let [dy,r,c,m] of [[.023,.065,brass,6],[-.247,.164,limestone,23],[-.421,.061,0xffc97a,5]])
    g.tube(samples(36,u=>border(u,dy)),r,c,m,8)
  }
  // Branching bents, a quiet open centre and angled wind baffles.
  for(let u of [.32,.803])for(let f of [.086,.914]){
   const q=face(u,f)
   const p=P(q,side*-.53,Y-q.y,(.5-f)*1.637),neck=P(p,side*.148,2.749,0)
   g.rod(p,neck,.28,limestone,23,14,.168)
   g.rod(p,P(p,0,.243,0),.319,bronze,6,16,.293)
   g.ring(p.x,Y+.246,p.z,.295,.019,brass,6,15)
   for(let [t,v] of [[u-.162,f],[u+.136,f],[u,f<.2?.328:.671]])g.rod(neck,face(t,v,-.308),.18,limestone,23,10,.114)
   for(let l=0;l<4;l++){
    const k=l*pi/2
    g.rod(polar(p,.261,k,.36),polar(neck,.169,k,-.122),.011,brass,6,6)
   }
   w.block(Y,p.x,p.z,.301)
  }
  if(side===-1){
   // Invert the roof parameterisation for each cable clamp.
   w.ceilingAt=p=>{
    let u=.53,v=.47
    for(let j=0;j<12;j++){
     const b=face(u,v)
     u=clamp(u-(p.x-b.x)/W);v=clamp(v+(p.z-b.z)/17.1)
    }
    return face(u,v,-.26)
   }
   for(let j=0;j<10;j++){
    const x=-19.811+j*1.133,z=-7.193+.032*(j-4.5)**2
    const top=3.221+.731*cos(j*.581+.44)
    g.box(X+x,Y+top*.5,Z+z,1.094,top,.022,0xb2d9da,14)
    for(let s of [-1,1])g.box(X+x+s*.55,Y+top*.5,Z+z,.029,top,.063,brass,6)
    for(let h of [.05,top])g.box(X+x,Y+h,Z+z,1.139,.037,.064,metal,6)
    w.block(Y,X+x,Z+z,.548,.088)
   }
  }
 }
}

// Small brass-framed bucket chairs with a moulded back and piped upholstery.
function armchair(g,w,x,z,a,fabric,scale=1){
 const c=cos(a),s=sin(a)
 const q=(u,v,l)=>V(x+(u*c+l*s)*scale,Y+v*scale,z+(l*c-u*s)*scale)
 for(let sign of [-1,1]){
  for(let k of [-1,1]){
   const p=q(sign*.26,.012,k*.243)
   g.rod(p,q(sign*.217,.436,k*.193),.017,metal,6,6,.022)
   g.rod(p,q(sign*.256,.068,k*.236),.022,brass,6,6)
  }
  g.rod(q(sign*.239,.436,.149),q(sign*.239,.648,.147),.021,bronze,6,7)
  g.rod(q(sign*.238,.65,-.227),q(sign*.238,.65,.173),.029,timber,4,6)
 }
 const back=(t,k,h)=>q((.326+.02*h)*sin((t-.5)*2.489),.426+.467*h-.0867*h*(t-.5)**2,(.225+.093*h)*-cos((t-.5)*2.489)+k)
 for(let u of [0,-.04])g.grid(12,2,(t,h)=>back(t,u,h),u?timber:fabric,u?4:28)
 for(let u of [0,1]){
  g.grid(1,1,(t,h)=>back(u,-.04*t,h),ash,4)
  g.grid(16,1,(t,l)=>back(t,-.04*l,u),ash,4)
  g.tube(samples(15,t=>back(t,-.006,u)),.009,u?brass:bronze,6,6)
 }
 let base=q(0,.388,.041)
 g.box(base.x,base.y,base.z,.484,.042,.463,bronze,6,-a)
 g.box(base.x,base.y+.054,base.z,.483,.075,.458,fabric,28,-a)
 w.block(Y,x,z,.311*scale)
 ;(w.seatMarks??=[]).push([q(0,.022,0),.607,.539])
 for(let s of [-1,1])for(let t of [-1,1])(w.seatMarks).push([q(.26*s,.018,.243*t),.128,.117])
}
function concert(w,g,session){
 const {c,at:pos}=session
 const random=rng(6817)
 const seats=[]
 g.cyl(c.x,Y+.008,c.z,2.592,.014,0x86552f,4,96)
 for(let j=-15;j<=15;j++){
  let x=j*.1663,L=Math.sqrt(2.589**2-x*x)
  let a=pos(x,.0018,L),b=pos(x,.0018,-L)
  g.rod(a,b,.00152,0x362515,4,4)
  let t=1.923*((j*3.877)%1)
  for(let d of [-2.76,0,2.76]){
   let z=d+t
   if(Math.abs(z)>L-.38)continue
   g.rod(pos(x,.00178,z),pos(x+.1663,.00178,z),.0016,0x442618,4,4)
  }
 }
 for(let [d,d2,col,k] of [[2.592,2.65,bronze,6],[2.65,2.721,brass,6],[2.721,2.906,limestone,13],[2.906,2.937,brass,6],[3.043,3.057,bronze,6]]){
  g.band(c.x,Y+.0172,c.z,d,d2,col,k,96)
 }
 for(let j=0;j<80;j++){
  let a=j*tau/80
  g.rod(polar(c,2.763,a,.018),polar(c,j%5?2.816:2.884,a,.018),.009,bronze,6,5)
 }
 // Seat locations are measured from the action. Leave a full-width aisle to the foyer.
 for(let row=0;row<3;row++){
  const r=3.69+row*1.419
  for(let sign of [-1,1])for(let col=0;col<(row===2?4:3);col++){
   const d=.961+col*.811
   const q=pos(sign*d,0,r-.041*d*d)
   const a=atan2(c.x-q.x,c.z+.456-q.z)
   armchair(g,w,q.x,q.z,a,row===0?0x8d462f:row===1?leather:0x445b5c)
   if(row===0&&col===0&&sign===1)session.seat=q
   else if(row===0&&col===1&&sign<0||row===1&&(sign<0?col!==0:col===1)||row===2&&col===2){
    seats.push([q.x+sin(a)*.053,q.z+cos(a)*.053,a])
   }
  }
 }
 // Slatted resonators taper to reveal the city framed in the middle.
 for(let side of [-1,1]){
  for(let i=0;i<12;i++){
   const t=i/11
   const p=pos(side*(1.873+2.128*t),0,-3.074+2.49*t*t)
   const h=1.132+2.02*sin(.321+2.697*t)+.251*cos(.69*i)
   const a=atan2(-2.128*side,4.98*t)
   g.box(p.x,Y+h*.5,p.z,.103,h,.16,tint(ash,.923+.067*sin(i*3)),4,a)
   g.box(p.x,Y+.248,p.z,.149,.496,.213,metal,6,a)
   g.box(p.x,Y+.498,p.z,.15,.032,.216,warm,5,a)
   g.box(p.x,Y+h,p.z,.103,.028,.16,brass,6,a)
   w.block(Y,p.x,p.z,.131)
  }
 }
 // Pendant crown. Each droplet hangs at a different height.
 const head=pos(0,4.891,.285)
 for(let r of [1.008,1.881,2.912]){
  g.ring(head.x,head.y+.073*r,head.z,r,.024,brass,6,48)
  for(let j=0;j<5;j++){
   let p=polar(head,r,tau*j/5,.073*r)
   const clampPoint=w.ceilingAt(p)
   g.rod(p,clampPoint,.008,metal,6,5)
   g.cyl(clampPoint.x,clampPoint.y-.058,clampPoint.z,.069,.184,brass,6,9)
  }
  for(let j=0;j<17;j++){
   const a=tau*j/17
   const p=polar(head,r,a,.073*r),q=P(p,0,-.33-.568*(1+cos(2*a+r*1.729)),0)
   g.rod(p,q,.006,bronze,6,4)
   g.rod(q,P(q,0,-.113,0),.049,brass,6,8)
   g.ball(q.x,q.y-.17,q.z,.077,.126,.077,warm,5,8,6)
  }
 }
 // Small pair of self-inking titles at each side of the dais.
 for(let s of [-1,1]){
  let q=pos(s*3.318,0,.712)
  g.cyl(q.x,Y+.037,q.z,.234,.073,bronze,6,18)
  g.cyl(q.x,Y+.562,q.z,.035,1.054,brass,6,9)
  g.box(q.x,Y+1.122,q.z,1.037,.479,.078,bronze,6,.182)
  g.way({title:'镜湾夜曲',sub:'Nocturne on the Bay',tone:'ink'},q.x-.009,Y+1.12,q.z+.051,1.005,.439,.182)
  w.block(Y,q.x,q.z,.484,.122)
 }
 ;(w.visits??=[]).push(({idle})=>{
  for(let [i,[x,z,a]] of seats.entries())idle(x,z,Y,a,'sit',{scale:random(.943,1.014),s:[5,8,0,7,12,3][i],h:.008,patron:true},false)
 })
 session.patrons=seats.length
}
function foyer(w,g){
 const r=rng(14916)
 for(let sign of [-1,1]){
  for(let j=0;j<3;j++){
   const x=X+(j-1)*12,z=Z+sign*12.134
   let len=j===1?8.05:7.35
   g.box(x,Y+.289,z,len,.579,1.434,limestone,23)
   g.box(x,Y+.581,z,len-.196,.034,1.227,0x523921,21)
   for(let s of [-1,1]){
    g.box(x,Y+.143,z+.721*s,len,.023,.023,warm,5)
    g.box(x,Y+.543,z+.724*s,len,.067,.017,bronze,6)
   }
   w.block(Y,x,z,len/2,.721)
   for(let i=-6;i<=6;i++){
    let d=i*.53,b=r(-.386,.385)
    w.instance('towers','shrub',x+d,Y+.6,z+b,r(.682,1.305),r(0,tau),{dist:392})
    if(i===0||i===-5&&j===1)w.instance('towers','tree'+(sign===1?j:2-j),x+d,Y+.54,z,.526+j*.076,i+3,{dist:873})
   }
  }
 }
 // Social tables on the east side. Keep the walk clear from the lift to the outer rails.
 for(let i=0;i<5;i++){
  let x=X+11.93+3.73*(i%3),z=Z+(i>=3?2.639:-2.139),radius=i===3?.766:.683
  g.cyl(x,Y+.741,z,radius,.073,limestone,23,22)
  g.ring(x,Y+.727,z,radius,.012,brass,6,23)
  g.cyl(x,Y+.386,z,.077,.69,bronze,6,8)
  g.cyl(x,Y+.037,z,.399,.073,metal,6,14,.257)
  w.block(Y,x,z,radius)
  for(let j=0;j<3;j++){
   let a=i*.529+j*tau/3
   armchair(g,w,x-1.076*sin(a),z-1.076*cos(a),a,j%2?0x477771:0x946344)
   let m=a+pi
   let p=V(x+.471*sin(m),Y+.789,z+.471*cos(m))
   g.cyl(p.x,p.y,p.z,.086,.018,limestone,0,18)
   g.cyl(p.x,p.y+.057,p.z,.035,.095,limestone,0,14,.048)
   g.cyl(p.x,p.y+.106,p.z,.041,.003,0x773319,0,13)
  }
  g.cyl(x,Y+.818,z,.087,.088,brass,6,10)
  g.ball(x,Y+.953,z,.071,.13,.071,warm,5,13,8)
  g.cyl(x,Y+1.052,z,.16,.115,bronze,6,16,.044)
 }
 for(let k=0;k<2;k++){
  let x=X+20.448,z=Z+(k?7.32:-7.336)
  g.cyl(x,Y+.463,z,1.311,.926,limestone,23,32,1.671)
  g.ring(x,Y+.9,z,1.66,.047,brass,6,28)
  g.ring(x,Y+.142,z,1.391,.032,warm,5,28)
  w.instance('towers','tree'+k,x,Y+.92,z,.734,k)
  for(let j=0;j<9;j++){
   let p=polar(V(x,Y+.881,z),1.117,j*tau/9)
   w.instance('towers','shrub',p.x,p.y,p.z,r(.6,.942),j,{dist:339})
  }
  w.block(Y,x,z,1.695)
 }
 for(let s of [-1,1]){
  let x=X+6.624*s,z=Z+2.431
  g.box(x,Y+.974,z,.461,1.951,1.117,metal,6)
  g.box(x,Y+1.962,z,.469,.049,1.122,brass,6)
  g.way({code:'26',title:'海上音台',sub:'Recital Terrace',tone:'lift'},x+s*.242,Y+1.59,z,1.044,.361,-s*pi*.5)
  w.block(Y,x,z,.23,.574)
 }
}
export function musicDeck(w){
 w.chunk('towers','镜湾 · 海上音台',g=>{walkDeck(w,g);shells(w,g)})
 const session=grand(w,V(-85.51,Y+.014,213.614))
 w.chunk('towers','镜湾 · 琴房与露台茶座',g=>{concert(w,g,session);foyer(w,g)},{dist:547})
 w.chunk('towers','镜湾 · 琴腿与座椅的环境遮蔽',g=>{
  function shade(c,rx,rz){
   g.quad(P(c,-rx,0,-rz),P(c,rx,0,-rz),P(c,rx,0,rz),P(c,-rx,0,rz),0,17)
  }
  for(let [p,x,z] of w.seatMarks)shade(p,x,z)
  const f=session.at
  shade(f(-.139,.012,.233),1.47,1.552)
  shade(f(.019,.016,.54),1.103,.685)
  for(let [x,z] of [[-.636,.721],[.636,.721],[-.48,-1.226]]){
   shade(f(x,.016,z),.195,.164)
   shade(f(x,.011,z),.083,.072)
  }
 },{mat:'shade',dist:68})
}
