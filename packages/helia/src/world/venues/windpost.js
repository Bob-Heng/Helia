// A former polder caretaker's house. The working display on the south wall
// and the instruments above the PV pergola sample the same local breeze.
import {V,P,polar,samples,rng,sin,cos,tau,pi,mix,tint,round,min,max,hypot} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const milk=0xe8ebe1,cedar=0x8d552f,slate=0x364743,reed=0xb58252,brass=0xca9250,
 orange=0xcd4f27,copper=0xb66938,zinc=0x98a89d,green=0x29645b
const A=.23,O=V(757,0,316)
const map=shopFrame(null,O,A).map
const dist=418
// Wind direction is the bearing the wind comes from, clockwise from north.
// Integrate the same gusts analytically for a continuous propeller angle.
export function windAt(t){
 let bearing=4.972+.195*sin(t*.69)+.125*sin(t*1.596)+.045*sin(t*2.207)
 let speed=4.8+1.32*sin(.876*t)+.774*sin(t*1.61)+.374*cos(3.76*t)
 let run=4.8*t-1.32/.876*cos(.876*t)-.774/1.61*cos(t*1.61)+.374/3.76*sin(t*3.76)
 return {bearing,speed,run}
}
function tower(w,g){
 const {box,sign}=shopFrame(g,O,A)
 const p=(u,y,v)=>map(-4.374+u,y,8.765+v),H=10.95
 const pole=(u,v,h,Y,d,col=milk,k=6,n=9,d2=d)=>{
  let b=p(u,h,v)
  g.cyl(b.x,(h+Y)/2,b.z,d,Y-h,col,k,n,d2)
 }
 // The narrow feet sit outside the two rooftop photovoltaic strips.
 for(let i of [-1,1])for(let j of [-1,1]){
  let loc=(y,side=1)=>p(i*(.801-y*.039)*side,H+y,j*(.801-y*.039))
  pole(i*.801,j*.801,H-.117,H+.487,.213,0x91887a,20,10)
  pole(i*.801,j*.801,H+.438,H+.618,.131,slate)
  g.rod(loc(.369),loc(10.1),.075,milk,6,9,.058)
  for(let k=0;k<8;k++){
   let y=k*1.169+.597,r=.801-.039*y
   if(j===1){
    g.rod(loc(y),p(i*r,H+y,-j*r),.046,slate,6,7)
    let yy=y+1.169
    g.rod(loc(y),p(i*(r-.039*1.169),H+yy,-j*(r-.039*1.169)),.031,k===7?orange:zinc,6,6)
    g.rod(p(i*r,H+y,-j*r),loc(yy),.031,zinc,6,6)
   }
   if(i===1){
    g.rod(loc(y),loc(y,-1),.043,slate,6,6)
    for(let s of [-1,1])g.rod(loc(y,s),loc(y+1.169,-s),.031,k===7?orange:zinc,6,6)
   }
  }
 }
 pole(0,0,H+.3,23.341,.069,slate)
 for(let s of [-1,1]){
  g.rod(p(s*.211,H+.5,.264),p(s*.211,21,.264),.03,zinc,6,6)
  for(let i=0;i<35&&s>0;i++)g.rod(p(-.219,H+.68+.263*i,.264),p(.219,H+.68+.263*i,.264),.022,milk,6,5)
 }
 for(let [y,r,c] of [[20.914,.732,slate],[21.013,.528,orange],[22.697,.152,copper],[23.287,.115,milk]])
  pole(0,0,y,y+.138,r,c)
 const arm=p(-1.437,17.092,0)
 g.rod(arm,p(0,17.092,0),.074,milk,6,9)
 g.rod(arm,p(-.623,16.267,0),.047,slate,6,7)
 pole(-1.391,0,16.949,17.5,.102,orange)
 for(let j=0;j<8;j++)pole(-1.391,0,17.176+j*.043,17.21+j*.043,.179,milk,6,16,.114)
 const part=(s,fn,D=dist)=>w.chunk('park','测风塔 · '+s,fn,{dynamic:true,dist:D})
 const vane=part('尾翼',g=>{
  g.rod(V(0,0,.378),V(0,0,-.895),.096,milk,6,12,.047)
  for(let d of [-.02,.02]){
   g.quad(V(d,-.045,-.482),V(d,-.045,-.942),V(d,.417,-.917),V(d,.417,-.812),orange,6)
   g.quad(V(d,.442,-.791),V(d,.442,-.958),V(d,.369,-.962),V(d,.365,-.706),milk,6)
  }
  g.ball(0,0,.335,.112,.112,.164,slate,6,11)
 })
 const rotor=part('叶轮',g=>{
  g.ball(0,0,.029,.052,.052,.077,orange,6,10)
  for(let j=0;j<4;j++){
   const a=j*pi*.5
   g.grid(2,10,(u,v)=>{
    let t=a+v*.144,r=.039+v*.245,W=(u-.5)*(.063+.039*sin(pi*v))
    return V(r*cos(t)+W*sin(t),r*sin(t)-W*cos(t),(.866-.518*v)*W)
   },(u,v)=>v<.8?milk:orange,6)
  }
 })
 // A free swivel on a separate pole so the sleeve clears the tower.
 const center=map(3.683,18.421,8.95)
 g.rod(map(3.683,H,8.95),center,.104,milk,6,13,.069)
 for(let [u,v] of [[2.511,9.47],[5.13,10.301],[4.187,7.237]]){
  g.rod(map(u,H+.241,v),P(center,0,-2.1,0),.019,zinc,6,5)
  box(u,H+.283,v,.273,.463,.28,slate,6)
 }
 g.ball(center.x,center.y,center.z,.138,.134,.138,orange,6,10,6)
 const tie=part('风向袋 · 拉索',g=>{
  for(let i=0;i<5;i++){
   let a=i*tau/5
   g.rod(V(),V(.517*cos(a),.517*sin(a),.89),.012,zinc,6,5)
  }
  g.tube(samples(34,u=>V(.517*cos(tau*u),.517*sin(tau*u),.89)),.021,slate,6,6,true)
 })
 const count=10,length=.397
 let hose=Array.from({length:count},(_,i)=>part('风向袋 '+i,g=>{
  const q=(u,v,r=.52)=>{
   let a=tau*u,d=(i+v)/count,R=(r-.296*d)*(1+.023*cos(7*a+d*6))
   return V(cos(a)*R,sin(a)*R*(1-.083*d),length*v)
  }
  const col=(i>>1)%2?0xf4e8d2:0xec5928
  g.grid(26,3,(u,v)=>q(u,mix(-.157,1.224,v)),col,28,true)
  if(i%2===0||i===count-1)g.tube(samples(26,t=>q(t,i===count-1?1:.037)),.008,tint(col,.814),28,5,true)
 }))
 const vanePivot=p(0,23.453,0)
 w.ticks.push(t=>{
  const {bearing,run}=windAt(t)
  vane.position.copy(vanePivot);vane.rotation.y=pi-bearing
  rotor.position.copy(V(0,0,.471).applyQuaternion(vane.quaternion).add(vanePivot))
  rotor.rotation.order='YXZ';rotor.rotation.y=pi-bearing;rotor.rotation.z=-run*2.768
  tie.position.copy(center);tie.rotation.y=-windAt(t-.148).bearing
  let last=V(0,0,.89).applyQuaternion(tie.quaternion).add(center)
  for(let [i,band] of hose.entries()){
   let r=i/count,dt=t-.087*i,type=windAt(dt-.148)
   band.position.copy(last)
   band.rotation.order='YXZ'
   band.rotation.y=-type.bearing+(.032+.134*r)*sin(dt*4.932)
   band.rotation.x=(.067+.086*r)*(6.132/type.speed)+(.037+.159*r)*sin(dt*6.231)
   band.rotation.z=.053*sin(dt*4.733)
   last.add(V(0,0,length).applyQuaternion(band.quaternion))
  }
 })
 w.windRecorder={hose,length,vane,rotor,center,vanePivot,tie}
}
function canopy(w,g){
 const {box,sign}=shopFrame(g,O,A)
 const X=4.06
 // A folded copper shade and narrow rain chains on the existing timber eaves.
 for(let i=-1;i<=1;i++){
  let a=map(X+i*1.399,3.57,11.203),b=map(X+i*1.399,3.206,13.535)
  g.rod(a,b,.057,slate,6,8)
  g.rod(map(X+i*1.399,2.636,11.161),b,.03,slate,6,8)
 }
 for(let j=-13;j<=13;j++){
  let x=X+j*.163
  g.rod(map(x,3.585,11.147),map(x,3.245,13.56),.088,j%3===1?cedar:reed,4,9)
 }
 box(X,3.229,13.547,4.62,.178,.128,copper,6)
 for(let x of [X-2.027,X+2.027]){
  const q=map(x,.21,13.547)
  g.cyl(q.x,.166,q.z,.306,.317,0x897561,13,15,.412)
  g.cyl(q.x,.328,q.z,.355,.018,0x3e5f46,0,17)
  w.block(0,q.x,q.z,.395)
  for(let i=0;i<19;i++){
   let p=map(x,.401+.148*i,13.547)
   g.cyl(p.x,p.y,p.z,.029,.144,copper,6,10,.093)
   g.ring(p.x,p.y+.073,p.z,.092,.008,brass,6,11)
  }
 }
 for(let [y,c,dep] of [[.045,0x977861,.087],[.077,0x887969,.019]]){
  box(3.48,y-.068,13.429,7.35,dep,4.656,c,13)
 }
 box(X,1.517,11.579,3.332,1.237,.343,slate,6)
 box(X,1.517,11.766,3.226,1.124,.072,0x815836,4)
 box(X,1.501,11.807,3.078,1.051,.076,milk,0)
 sign(X,2.63,11.756,2.903,.718,'~2 芦湾测候所|REED   WEATHER   POST','#ece5ce','#214a47')
 box(X,2.634,11.669,3.038,.814,.148,slate,6)
 sign(X,1.508,11.85,3.02,.974,'@BREEZE')
 const hands=[]
 for(let j=0;j<2;j++){
  const center=map(X+(j-.5)*1.104,1.517,11.861)
  const needle=w.chunk('park','测候所 · '+(j?'风速':'来向'),g=>{
   g.tri(V(-.021,-.046,0),V(.021,-.046,0),V(0,.302,0),orange,6)
   g.ball(0,0,.008,.032,.032,.016,slate,6,14,6)
   g.ball(0,0,.021,.013,.013,.008,brass,6,10,6)
  },{dynamic:true,dist:138})
  needle.position.copy(center);needle.rotation.order='YXZ';needle.rotation.y=-A
  hands.push(needle)
 }
 w.ticks.push(t=>{
  const {bearing,speed}=windAt(t)
  hands[0].rotation.z=-bearing
  hands[1].rotation.z=2.29-speed*.458
 })
 w.windRecorder.hands=hands
 for(let j=0;j<2;j++){
  let x=X+1.247*(j?1:-1)
  let a=map(x,.969,11.246),b=map(x,.216,11.246)
  g.rod(a,b,.04,slate,6,8)
 }
 // White ventilated housing and the isolated collector to the east of the entrance.
 const origin=(u,v)=>map(u,0,v)
 for(let [u,v] of [[4.831,16.427],[7.738,15.067]]){
  const {box}=shopFrame(g,origin(u,v),A),p=origin(u,v)
  if(u<6){
   for(let a of [-1,1])for(let b of [-1,1]){
    box(a*.318,.563,b*.244,.062,1.196,.061,milk,6)
    box(a*.318,1.438,b*.244,.076,.756,.071,milk,4)
   }
   box(0,1.136,0,.792,.091,.698,milk,4)
   box(0,1.881,0,.949,.062,.827,milk,4)
   box(0,1.799,0,.871,.07,.774,milk,4)
   box(0,1.46,0,.536,.579,.411,zinc,6)
   for(let j=0;j<10;j++)for(let k of [-1,1]){
    box(0,1.18+j*.059,k*.26,.666,.036,.123,milk,4)
    box(k*.323,1.18+j*.059,0,.121,.037,.546,milk,4)
   }
  }else{
   g.cyl(p.x,.079,p.z,.292,.213,0x958475,20,14)
   g.cyl(p.x,.522,p.z,.155,.768,zinc,6,21)
   g.cyl(p.x,.951,p.z,.208,.305,milk,6,28)
   g.cyl(p.x,1.106,p.z,.182,.014,0x253836,0,28)
   for(let y of [.434,.7,1.113])g.ring(p.x,y,p.z,y>1?.202:.154,.018,slate,6,22)
  }
  w.block(0,p.x,p.z,u<6?.56:.31)
 }
}
export function weatherPost(w){
 w.chunk('park','芦湾测候所 · 天台测风桅',g=>tower(w,g),{dist:764})
 w.chunk('park','芦湾测候所 · 露场与仪表',g=>canopy(w,g),{dist:279})
}
