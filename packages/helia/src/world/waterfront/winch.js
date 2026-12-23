// Stationary dock cranes retained as working heritage. The old north rails
// still run through the four bogies. Two hoists carry the small dock pennants.
import {V,P,polar,samples,lerp,pi,tau,sin,cos,min,max,abs,mix} from '../../core/geo.js'
import {guard} from '../architecture/deck.js'
const iron=0x313e42,patina=0x937144,walnut=0x785238,white=0xe6d8ba,red=0xac4e2a,
  rust=0x87502e,old=0x7a6855,bronze=0xaf7746,black=0x292e2c,silver=0xb8b3a2,yellow=0xe3a437
function wheel(g,p,r,s,c,open=true){
 // Axis along local x, outboard side chosen by s.
 const q=(t,rad,side)=>P(p,side*r*s,rad*r*cos(t*tau),rad*r*sin(t*tau))
 g.tube(samples(20,u=>q(u,.936,0)),r*.108,iron,6,7,true)
 g.tube(samples(20,u=>q(u,.881,.14)),r*.064,c,6,6,true)
 if(open){
  for(let j=0;j<8;j++){
   let end=q(j/8,.908,.04)
   g.rod(q(j/8,.134,.04),end,.057*r,c,6,5)
  }
 }else g.rod(q(0,0,-.17),q(0,0,.16),r*.86,c,6,20)
 g.rod(q(0,0,-.257),q(0,0,.223),r*.222,iron,6,12)
 let end=q(0,0,.26)
 g.ball(end.x,end.y,end.z,.057*r,.141*r,.141*r,bronze,6,9,6)
}
function trucks(g,c,p,t){
 const x=p.x,z=p.z
 for(let v of [-.54,.54]){
  const x1=x+v
  for(let s of [-1,1]){
   const at=(u,h,d)=>V(x1+u,h,z+d*s)
   g.tube(samples(16,a=>at(.44*cos(tau*a),.552+.44*sin(tau*a),.833)),.047,black,6,6,true)
   g.tube(samples(18,a=>at(.314*cos(tau*a),.561+.314*sin(tau*a),.896)),.057,c,6,6,true)
   g.rod(at(0,.566,.777),at(0,.566,.992),.134,old,6,9)
   for(let k=0;k<6;k++){
    const a=k*pi/3
    g.rod(at(cos(a)*.252,.557+sin(a)*.252,.921),at(cos(a)*.252,.557+sin(a)*.252,.971),.032,black,6,5)
   }
   g.box(x1,1.209,z+.937*s,.851,.347,.057,c,6)
   for(let j of [-1,1])g.box(x1+.284*j,1.192,z+.977*s,.113,.274,.042,black,6,-.457)
  }
 }
 g.box(x,1.501,z,2.771,.124,1.916,c,6)
 for(let d of [-1,1])for(let a of [-1,1])g.cyl(x+.942*a,1.578,z+.731*d,.052,.135,silver,6,7)
 g.box(x,1.668,z,1.619,.237,1.536,iron,6)
 g.rod(P(p,t*1.227,.69,0),P(p,t*1.632,.69,0),.286,black,6,10)
 g.rod(P(p,t*1.429,.69,0),P(p,t*1.721,.69,0),.141,bronze,6,10)
}
export function rigCrane(w,g,x,z,s,k,c){
 const m=(u,y,v=0)=>V(x+u,y,z+v*s)
 for(let t of [-1,1])for(let j of [-1,1]){
  let a=m(t*4.5,0,j*4.7),b=m(t*2,9.3,2*j)
  trucks(g,c,a,t)
  for(let h of [.24,.713,.891]){
   let p=lerp(a,b,h),q=lerp(a,b,h+.027)
   g.rod(p,q,.731-.169*h,iron,6,8)
  }
  g.rod(lerp(a,b,.214),P(b,-2.43*t,-1.085,-.731*j),.098,c,6,6)
 }
 if(k===4){
  for(let j of [-1,1]){
   g.box(x,.092,z+j*4.7,30.245,.107,.287,old,6)
   g.box(x,.157,z+j*4.7,30.364,.041,.118,iron,6)
   for(let i=-12;i<=12;i++)g.box(x+i*1.228,.118,z+j*4.7,.244,.103,.543,old,6)
  }
 }
 // Roller track, cast teeth, machine-room deck and two egress galleries.
 for(let h of [8.68,9.118,9.733,10.216])g.ring(x,h,z,h<9?4.346:4.171,.102,c,6,37)
 for(let i=0;i<36;i++){
  const a=i*tau/36
  let p=polar(m(0,9.368),4.199,a)
  g.box(p.x,p.y,p.z,.224,.43,.145,bronze,6,a)
 }
 g.box(x,10.336,z-2.006*s,10.42,.317,11.955,iron,6)
 g.box(x,10.545,z-2.006*s,10.261,.104,11.722,old,6)
 for(let t of [-1,1]){
  guard(g,m(5.117*t,10.594,-7.819),m(5.117*t,10.594,3.876),yellow,iron)
  guard(g,m(2.436*t,10.594,3.876),m(5.117*t,10.594,3.876),yellow,iron)
  let d=x+3.953*t
  for(let j=0;j<3;j++){
   let Z=z-5.822+j*1.787
   g.box(d,12.268,Z,.109,1.469,1.511,iron,6)
   for(let k=0;k<9;k++)g.box(d+.107*t,11.658+.151*k,Z,.148,.059,1.494,silver,6)
  }
  g.box(d,11.771,z-.563,.156,2.322,1.291,0x793b28,6)
  g.box(d+.067*t,12.362,z-.563,.072,.841,.981,0x435452,1)
  for(let j=0;j<9;j++){
   let Z=z-6.652+j*.848
   g.box(d,13.437,Z,.088,.554,.049,old,6)
   g.box(d,10.845,Z,.121,.472,.067,old,6)
  }
  g.rod(m(4.891*t,10.615,-6.913),m(4.891*t,14.339,-6.913),.059,iron,6)
  g.rod(m(4.891*t,14.32,-6.913),m(4.891*t,14.23,-5.981),.061,iron,6)
  g.box(x+4.891*t,14.21,z-5.931,.56,.212,.347,iron,6)
  g.box(x+4.891*t,14.107,z-5.931,.539,.071,.315,0xffd3a1,27)
 }
 guard(g,m(-5.117,10.596,-7.819),m(5.117,10.596,-7.819),yellow,iron)
 g.box(x+2,11.409,z+3.309,3.162,1.118,.14,c,6)
 for(let t of [-1,1]){
  if(t===1)for(let j=0;j<4;j++)g.box(x+.499+j*1.003,13.181,z+3.339,.074,2.589,.137,white,6)
  g.box(x+2+t*1.569,11.381,z+2*s,.113,1.051,2.623,c,6)
  for(let j=0;j<3;j++)g.box(x+2+t*1.569,13.184,z+.759+1.227*j,.082,2.639,.089,white,6)
 }
 // Parallel rails with safety hoops over the service ladder on one back leg.
 const base=m(-4.66,1.613,-5.356),top=m(-2.766,10.623,-4.841)
 for(let t of [-1,1])g.rod(P(base,.362*t,0,0),P(top,.362*t,0,0),.064,yellow,6,6)
 for(let j=0;j<26;j++){
  let f=lerp(base,top,j/25)
  g.rod(P(f,-.378,0,0),P(f,.378,0,0),.031,iron,6,6)
  if(j%5===3&&j>5)g.tube(samples(12,u=>polar(f,.459,pi+u*pi)),.034,old,6,6)
 }
 // Rear ballast, pivot pins, lattice bracing and sheaves. The old maintenance
 // boom is pinned to the frame rather than floating above the roof of the cab.
 for(let j=0;j<4;j++){
  g.box(x,11.624+j*.531,z-8.228,7.141,.493,2.062,0x575449,20)
  for(let t of [-1,1])g.box(x+2.279*t,11.621+j*.536,z-9.267,.249,.456,.116,c,6)
 }
 g.rod(m(-3.198,14.956,1.06),m(3.198,14.956,1.06),.223,black,6,12)
 for(let t of [-1,1]){
  g.rod(m(1.316*t,13.467,1.034),m(1.245*t,17.235,.981),.243,c,6,8)
  g.rod(m(2.581*t,13.113,-.117),m(1.219*t,15.07,.981),.192,c,6,8)
  wheel(g,m(1.706*t,15.01,1.04),.499,t,old,false)
  wheel(g,m(1.18*t,31,-6),.748,t,patina)
  wheel(g,m(.625*t,26.284,26.614),.607,t,c)
  g.rod(m(1.166*t,31,-6),m(1.843*t,13.761,-8.801),.066,black,6,5)
  if(t===1)g.rod(m(1.18*t,31,-6),m(-1.18*t,31,-6),.238,black,6,10)
  for(let h of [0,1]){
   const width=v=>2.431-1.271*v,rise=v=>13+v*18,reach=v=>mix(h?-8.38:.42,-6,v)
   for(let j=0;j<6;j++){
    const u=j/6,v=(j+1)/6
    g.rod(m(width(u)*t,rise(u),reach(u)),m(-width(v)*t,rise(v),reach(v)),.064,iron,6,4)
    if(t===-1)g.rod(m(width(u),rise(u),reach(u)),m(-width(u),rise(u),reach(u)),.107,c,6,5)
   }
  }
 }
 g.rod(m(-.731,26.293,26.53),m(.731,26.293,26.53),.171,iron,6,9)
 for(let j=0;j<9;j++){
  const z1=1.58+j*2.744,h=16.802+j*1.022
  g.rod(m(-1.216+.064*j,h,z1),m(1.164-.064*j,h,z1),.082,iron,6,6)
 }
 g.box(x,31.164,z-6,3.591,.269,2.17,c,6)
 g.cyl(x,31.623,z-6,.143,.909,black,6,7)
 g.ball(x,32.127,z-6,.239,.246,.239,0xff6752,5,9,6)
 // Records of the conversion hang from two of the four tackles. Shorter than
 // the jib and above the waterline. The other two retain only the old hook.
 const cable=k===0?12.86:k===1?8.62:k===2?16.49:10.548
 const Z=z+26.514,Y=25.294-cable
 for(let q of [-1,1]){
  for(let v of [-1,1])g.rod(V(x+.598*q,26.07,Z+.396*v),V(x+.402*q,Y+.117,Z+.388*v),.041,iron,6,5)
  wheel(g,V(x+.479*q,Y,Z),.489,q,c,false)
  g.box(x+q*.622,Y-.108,Z,.193,1.359,1.027,yellow,6)
  for(let h of [0,1,2])g.box(x+.728*q,Y-.472+h*.321,Z,.037,.137,1.024,black,6)
 }
 g.box(x,Y-.706,Z,1.387,.351,1.302,black,6)
 g.cyl(x,Y-1.06,Z,.303,.458,rust,6,12)
 g.tube([V(x,Y-1.13,Z),V(x,Y-1.38,Z),...samples(22,v=>polarHook(x,Y-1.899,Z,pi*(.092+1.382*v)))],v=>.162-.092*v**6,old,6,8)
 if(k===4||k===0){
  const W=1.169,H=5.016,lower=Y-2.531-H
  for(let t of [-1,1]){
   g.rod(V(x,Y-2.289,Z),V(x,Y-2.589,Z+t*.746),.043,iron,6,6)
   g.rod(V(x,Y-2.627,Z+.777*t),V(x,lower,Z+.777*t),.021,bronze,6,5)
  }
  for(let y of [Y-2.589,lower])g.rod(V(x,y,Z-.872),V(x,y,Z+.872),.08,old,6,9)
  g.box(x,Y-2.563-H*.5,Z,.052,H,W,0x96422b,28)
  for(let t of [-1,1])g.sign('^1 西埠船坞',x+t*.033,Y-2.563-H*.5,Z,W,H-.043,-t*pi/2,'#e9dbb8','#844333')
 }
}
function polarHook(x,y,z,a){
 return V(x,y+.458*cos(a),z+.472*sin(a))
}
