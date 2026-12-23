// North quay. Brass rosettes pick up the pitch of the printshop windows.
// Keep the through route and the open strip along both rails unencumbered.
import {V,P,polar,samples,lerp,rng,tint,pi,tau,sin,cos,min,max,abs,mix,hypot,atan2} from '../../core/geo.js'
import {bicycle} from '../landscape/outdoors.js'
const iron=0x333638,smoke=0x695746,bronze=0xa5763e,brass=0xd6a059,steel=0x8e887d,
 wood=0x9d6238,green=0x165243,sage=0x527b67,cream=0xf4e3c2,soft=0xffe0a3
function castings(w){
 w.template('北埠 · 压花井盖',g=>{
  g.cyl(0,.032,0,.467,.069,smoke,6,44)
  for(let r of [.113,.123,.205,.361,.412,.446])g.ring(0,.069,0,r,.008,r===.123||r===.361?bronze:iron,6,48,1,4)
  for(let j=0;j<12;j++){
   let a=tau*j/12
   let q=(u,v)=>polar(V(0,.069,0),.121+.224*v,a+.199*sin(v*pi)*(u*2-1)+.16*v)
   for(let i of [0,1])g.tube(samples(10,t=>q(i,t)),.0077,bronze,6,5)
   let x=.39*cos(a),z=.39*sin(a)
   g.cyl(x,.069,z,.013,.021,steel,6,6)
   g.rod(q(.5,.384),q(.5,1),.007,bronze,6,5)
  }
  for(let s of [-1,1])g.box(.08*s,.068,0,.037,.012,.066,iron,6)
 })
 for(let [x,z] of [[-652.51,-60.51],[-643.15,-61.94],[-634.1,-58.52],[-614.72,-62.91],[-590.237,-61.827],[-551.531,-60.161]]){
  w.instance('park','北埠 · 压花井盖',x,-.014,z,1,-.5,{dist:67})
 }
 w.chunk('park','印刷所 · 衔石与经线',g=>{
  for(let [X,Z,L] of [[-600.28,-55.482,117.52],[-632.776,-66.74,37.2]]){
   for(let d of [-1,1])g.box(X,.046,Z+d*.147,L,.024,.054,0xc3a475,23)
   g.box(X,.044,Z,L,.026,.179,iron,6)
   for(let i=0;i<L/1.571;i++){
    let x=X-L*.5+1.571*(i+.5)
    for(let s of [-1,1])g.box(x,.056,Z+s*.071,1.49,.022,.039,steel,6)
    if(i%3===0)g.box(x,.061,Z,1.257,.032,.029,bronze,6)
    for(let j=-4;j<=4;j++)g.box(x+j*.167,.063,Z,.027,.018,.145,bronze,6)
   }
  }
  // A flush bronze inlay turns with the old freight siding. No raised step.
  for(let r of [1.58,1.716,1.743]){
   g.band(-628.927,.066,-61.211,r,r+.021,bronze,6,64)
  }
  for(let i=0;i<32;i++){
   let a=pi*i/16,p=polar(V(-628.927,.064,-61.211),1.66,a)
   g.box(p.x,p.y,p.z,.164,.016,i%4?.024:.051,brass,6,a)
  }
  for(let i=0;i<8;i++){
   let a=i*pi/4,c=V(-628.927,.064,-61.211),b=polar(c,i%2?.907:1.373,a)
   for(let s of [-1,1])g.tri(c,polar(c,.276,a+s*pi/8),b,s===1?bronze:0x796445,6)
  }
 },{dist:181})
}
function boxGarden(w){
 w.template('北埠 · 栎木花槽',g=>{
  const r=rng(45914)
  g.box(0,.232,0,2.341,.326,.728,iron,6)
  g.box(0,.441,0,2.307,.101,.699,0x473426,21)
  for(let s of [-1,1]){
   for(let j=0;j<4;j++){
    g.box(0,.167+.096*j,s*.355,2.458,.083,.058,wood,4)
    g.box(1.189*s,.167+.096*j,0,.052,.083,.701,wood,4)
   }
   for(let i=-1;i<=1;i++){
    g.box(1.157*i,.276,s*.389,.051,.423,.028,iron,6)
    for(let h of [.144,.431])g.ball(1.157*i,h,s*.402,.019,.019,.016,bronze,6,6,4)
   }
   g.box(s*1.073,.087,0,.144,.125,.747,iron,6)
  }
  for(let j=0;j<22;j++){
   let p=V(-1.04+.101*j,.471,r(-.237,.237))
   let h=r(.161,.377)
   for(let i=0;i<7;i++){
    const a=r(0,tau),c=[0x375629,0x7b8b43,0x889c3f,0x285a3b][i%4]
    const dir=polar(p,r(.103,.282),a,r(.069,.27))
    g.grid(2,3,(u,v)=>{
     const q=lerp(p,dir,v)
     return polar(q,(u-.5)*(.004+.083*sin(v*pi)),a+pi/2,.109*sin(v*pi)-abs(.5-u)*.018*v)
    },c,9)
   }
   let tip=polar(p,.071,r(0,tau),h)
   g.rod(p,tip,.008,0x34603d,9,5)
   if(j%3!==0)for(let i=0;i<6;i++){
    const q=polar(tip,.023,i*tau/6,.017)
    g.ball(q.x,q.y,q.z,.021,.024,.021,j%4===0?cream:0xe26e26,16,5,3)
   }
  }
 })
 for(let [x,z,a] of [[-646.131,-54.61,0],[-639.15,-54.612,0],[-634.112,-54.59,0],[-624.405,-54.6,0],[-616.79,-54.684,.06],[-603.96,-54.199,.19],[-599.744,-53.906,0],[-587.37,-54.6,0],[-579.51,-54.15,0],[-564.83,-54.339,0]]){
  w.instance('park','北埠 · 栎木花槽',x,.036,z,1,-a,{dist:158})
  w.block(0,x,z,1.221,.407+1.22*abs(sin(a)))
 }
}
function bouquet(w){
 w.template('北埠 · 花车',g=>{
  bicycle(g,0xe4a840)
  const r=rng(789672)
  for(let s of [-1,1]){
   g.rod(V(.07*s,.331,-.548),V(.071*s,.736,-.671),.018,iron,6,6)
   g.rod(V(.061*s,.331,-.54),V(.145*s,.018,-.371),.011,iron,6,6)
   for(let n=0;n<5;n++){
    g.box(s*.308,.761+n*.051,-.571,.021,.042,.491,wood,4)
    g.box(-.005,.761+n*.051,-.571+.253*s,.64,.043,.022,wood,4)
   }
   for(let i of [-1,1])g.box(s*.283,.864,-.571+.223*i,.032,.261,.031,bronze,6)
  }
  g.box(0,.735,-.571,.633,.056,.541,green,6)
  for(let j=0;j<31;j++){
   let a=tau*j*.618,d=.294*Math.sqrt((j+.5)/31)
   const p=V(d*.436*cos(a),.826,-.571+d*.422*sin(a))
   const tip=V((d+.057)*cos(a),r(1.29,1.512)-d*.57,-.571+d*sin(a))
   g.rod(p,tip,.005,green,9,4)
   for(let i=0;i<4;i++){
    let h=lerp(p,tip,.351+i*.146),b=a+i*1.51
    g.grid(2,3,(u,v)=>polar(polar(h,v*.106,b,v*(.18-.17*v)),(.051*sin(v*pi)+.004)*(u-.5),b+1.571),i%2?0x407837:0x70934e,9)
   }
   const top=P(tip,0,.013,0)
   const c=[0xb43d28,0xe88d38,0xfde8b3,0xebbc36,0xfcf1cf][j%5]
   for(let i=0;i<8;i++){
    let b=a+i*tau/8
    g.grid(2,3,(u,v)=>polar(polar(tip,v*.059,b,.024*sin(v*pi*.78)),(.046*sin(v*pi)+.002)*(u-.5),b+1.571),c,16)
   }
   g.ball(top.x,top.y,top.z,.022,.021,.022,smoke,9,6,4)
  }
 })
 for(let [x,z,a] of [[-631.81,-54.089,1.238],[-608.94,-54.517,1.907],[-588.066,-53.28,-1.129]]){
  w.instance('park','北埠 · 花车',x,.061,z,1,a,{dist:98})
  w.block(0,x,z,1.008,.471)
 }
}
function tables(w){
 const grouped=[[-644.535,-52.905,-.387,3],[-641.322,-52.905,.241,2],[-629.236,-52.955,-.089,1],[-626.45,-52.851,.311,3],[-615.464,-52.938,-.387,0],[-612.219,-53.204,.192,3],[-590.287,-52.764,.439,2],[-577.276,-53.161,-.286,1],[-574.823,-53.638,.573,3],[-558.91,-53.26,-.02,1]]
 w.visits.push(({idle})=>{
  for(let [j,[x,z,a]] of grouped.entries())for(let s of [-1,1]){
   if(s<0&&j%4===1||s>0&&j%3===1)continue
   idle(x+s*.79*cos(a),z+s*.79*sin(a),0,-a-s*pi/2,'cafe',{h:.073,scale:.975+.04*cos(j)},false)
  }
 })
 for(let [x,z,a,k] of grouped){
  for(let key of ['露台座椅 ','露台 '])w.instance('park',key+k,x,.071,z,1,-a,{dist:137})
  w.block(0,x,z,1.072,.767)
 }
}
// Catenary lights use the former overhead contact line. Poles stand in the
// furniture zone, away from the travelling carriage and the boarding queues.
function dropLights(w){
 w.template('北埠 · 罩灯',g=>{
  g.cyl(0,-.023,0,.059,.114,bronze,6,8,.069)
  g.cyl(0,-.119,0,.178,.112,green,6,15,.063)
  g.cyl(0,-.168,0,.192,.029,bronze,6,15)
  g.ball(0,-.264,0,.087,.128,.087,soft,5,10,7)
  g.ring(0,-.328,0,.108,.009,bronze,6,14,1,4)
  for(let i=0;i<5;i++){
   let t=tau*i/5
   g.tube(samples(6,u=>polar(V(0,-.166,0),.117*(1-u**4),t,-.269*u)),.0071,iron,6,4)
  }
 })
 w.chunk('park','西埠 · 架空线灯串',g=>{
  for(let [i,[x,b]] of [[-639.92,2.21],[-616.44,-1.906],[-596.62,1.42],[-571.061,-1.23],[-549.46,1.76]].entries()){
   let A=V(x,7.35,-75.038),B=V(x+b,7.35,-55.088)
   for(let p of [A,B]){
    g.cyl(p.x,.223,p.z,.224,.446,0x8a7a64,13,10,.186)
    g.cyl(p.x,4.046,p.z,.123,7.57,iron,6,9,.059)
    for(let [h,d,r] of [[.391,.162,.178],[.99,.059,.128],[6.946,.151,.106],[7.339,.286,.121],[7.78,.144,.089]])g.cyl(p.x,h,p.z,r,d,bronze,6,10)
    g.ball(p.x,7.889,p.z,.114,.126,.114,bronze,6,9,5)
    w.block(0,p.x,p.z,.201)
   }
   const p=t=>P(lerp(A,B,t),0,32.4*(Math.cosh(.612*(t-.5))-Math.cosh(.306)),0)
   g.tube(samples(42,p),.024,iron,6,6)
   for(let j=0;j<8;j++){
    let q=p((j+.5)/8),r=P(q,0,j%2?-.217:-.131,0)
    g.rod(q,r,.016,iron,6,5)
    w.instance('park','北埠 · 罩灯',r.x,r.y,r.z,1,0,{dist:202})
   }
   if(i===2||i===3)for(let j=1;j<10;j++){
    let q=p(j/10)
    g.rod(q,lerp(A,B,j/10),.009,0x635444,6,4)
   }
   if(i===2||i===3)g.rod(A,B,.018,iron,6,6)
  }
 },{dist:271})
}
// Cast iron paper handling galleries, reopened as planting balconies.
// Short inboard landings meet the sill of each mezzanine. The outer bay
// carries two stacked flights without cutting across the shop entrances.
function pressGallery(w){
 const L=64/14,base=20.3*4.58/19.18,floor=20.3*3.65/19.18,bay=-613-L*4
 const metal=0x3b4945,hand=0x946039
 w.chunk('park','印刷所 · 轮转机外廊',g=>{
  for(let k=0;k<3;k++){
   let h=base+floor*(k+1),z=-44.62
   g.box(bay,h-.131,z-1.18,3*L+.3,.238,2.356,metal,6)
   g.box(bay,h-.09,z-2.386,3*L+.32,.041,.075,bronze,6)
   for(let side of [-1,1]){
    let d=bay+side*1.5*L
    g.box(d,h-.136,z-2.981,.192,.383,1.28,metal,6)
    g.box(d-1.201*side,h-.057,z-2.979,2.414,.145,1.274,metal,6)
    g.rod(V(d,h-1.886,z-.084),V(d,h-.272,z-3.1),.098,metal,6,6)
    g.rod(V(d,h-1.684,z-.084),V(d,h-.188,z-2.174),.061,metal,6,6)
    for(let i=0;i<=16;i++){
     let y=i%4?.022:.041
     g.rod(V(d,h,z-i*.221),V(d,h+1.104,z-i*.221),y,metal,6,6)
    }
    g.rod(V(d,h+1.092,z),V(d,h+1.092,z-3.61),.044,hand,4,8)
    let b=t=>V(d-side*t*2.401,h,z-3.6)
    for(let i=0;i<=10;i++)g.rod(b(i/10),P(b(i/10),0,1.072,0),i%5?.024:.039,metal,6,6)
    g.rod(P(b(0),0,1.081,0),P(b(1),0,1.081,0),.045,hand,4,8)
    for(let i of [0,1]){
     let a=d-side*(.92+1.452*i)
     g.box(a,h+1.32,z-.554,.956,2.627,.068,0x234047,1)
     for(let s of [-1,1])g.box(a+s*.462,h+1.33,z-.639,.061,2.687,.102,metal,6)
     g.box(a,h+1.261,z-.603,.859,.067,.061,bronze,6)
     g.box(a,h+.227,z-.601,.867,.46,.097,metal,6)
     g.box(a,h+2.621,z-.631,.98,.128,.184,metal,6)
     g.box(a-.361,h+1.084,z-.677,.051,.377,.077,brass,6)
    }
   }
   let fill=(x,y,width,offset)=>{
    let p=V(x,y,z-offset)
    g.box(p.x,p.y+.443,p.z,width,.447,.376,metal,6)
    g.box(p.x,p.y+.64,p.z,width+.052,.059,.443,bronze,6)
    g.box(p.x,p.y+.658,p.z,width-.072,.069,.294,0x49612b,9)
    for(let i=0;i<4;i++){
     let a=V(x+(i-1.5)*width/4,p.y+.711,p.z)
     w.instance('park','塔院 · 花蔓'+(i+k)%3,a.x,a.y,a.z,.787+.226*cos(x+9*i),pi,{dist:186})
    }
    const n=Math.ceil(width/.213)
    for(let i=0;i<=n;i++)g.box(x+width*(i/n-.5),y+.505,p.z+.211,.042,1.028,.042,metal,6)
    g.box(x,y+1.026,p.z+.211,width+.207,.061,.066,hand,4)
   }
   fill(bay,h,L*1.89,2.36)
   if(k===2)fill(bay+L,h,2.579,3.608)
   if(k===2)fill(bay-L,h,2.579,3.608)
   if(k!==2){
    // Two stacked flights with the walk back along the inboard gallery.
    let n=22,dir=1,span=3*L-4.79
    let point=(t,s)=>V(bay+dir*span*(t-.5),h+floor*t,z-2.966+s*.608)
    for(let side of [-1,1]){
     g.rod(point(0,side),point(1,side),.083,metal,6,6)
     g.rod(P(point(0,side),0,1.087,0),P(point(1,side),0,1.087,0),.047,hand,4,8)
     for(let j=0;j<=n;j+=2)g.rod(point(j/n,side),P(point(j/n,side),0,1.07,0),.031,metal,6,6)
    }
    for(let j=0;j<n;j++){
     let a=point((j+.5)/n,0)
     g.box(a.x,a.y+.029,a.z,span/n+.024,.072,1.26,metal,6)
    }
   }
  }
  // Upright, continuous guard at the upper landing.
  for(let j=0;j<=40;j++)g.box(bay+(j-20)*.226,base+floor*3+.52,-47.05,.041,1.058,.041,metal,6)
  g.box(bay,base+floor*3+1.075,-47.05,9.19,.068,.064,hand,4)
  for(let [i,j] of [1,2,3,4,5,6].entries()){
   let x=-613+(j-.5)*L
   for(let k=0;k<4;k++){
    const y=base+(k+.5)*floor+1.271
    if(j===1&&k<1)continue
    g.box(x,y,-45.412,L-.379,.068,1.321,k===3?metal:0x476353,6)
    for(let s of [-1,1])g.rod(V(x+s*1.611,y+.683,-44.891),V(x+s*1.611,y,-45.902),.021,metal,6,6)
    g.box(x,y-.063,-46.054,L-.444,.065,.059,hand,4)
    if((i+2*k)%3!==0)continue
    g.box(x,y+.128,-45.828,L-.586,.257,.451,wood,4)
    for(let q=0;q<4;q++)w.instance('park','塔院 · 花蔓'+(k+j+q)%3,x+(q-1.5)*.913,y+.322,-45.812,.883,pi,{dist:171})
   }
  }
 },{dist:288})
}
export function pressWalk(w){
 pressGallery(w)
 castings(w);boxGarden(w);bouquet(w);tables(w);dropLights(w)
}
