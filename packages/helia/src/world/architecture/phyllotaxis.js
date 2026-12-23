import {V,P,polar,lerp,samples,rng,tint,pi,tau,cos,sin,mix,abs,min,max,round,floor,clamp} from '../../core/geo.js'
// Helia commission, "叶相". Opposed pairs of counterbalanced copper leaves turn on
// separate collars. Everything is in real metres around the central spindle.
const x=112,z=-97
const bright=0xffdaa5,copper=0xc27d41,polished=0xe4b470,dark=0x514032,patina=0x448577,bronze=0x966039
const palette=[0xbb6233,0xd79043,0xe1b46b,0x478878,0x419287,0xa2502c,0xcd8d44]
const count=28
function clasp(g,j){
 g.cyl(0,0,0,.188,.263,0x6a5138,6,28)
 for(let s of [-1,1]){
  g.cyl(0,.139*s,0,.218,.059,bronze,6,28)
  g.ring(0,.169*s,0,.202,.013,polished,6,26)
  g.ring(0,.097*s,0,.192,.012,bright,27,26)
 }
 for(let i=0;i<12;i++){
  let a=i*tau/12
  g.rod(polar(V(),.179,a),polar(V(),.204,a),.019,polished,6,6)
 }
}
function copperLeaf(g,index,sign){
 const j=index+(sign>0?0:3),t=index/(count-1),color=palette[j%7]
 const size=2.613+.316*cos(tau*2.3*t)+.173*sin(4.1*index)
 // For all rotations the swept radius stays inside the west stair stringer.
 // A shallow central fold, two flutes and a turned rim catch three different highlights.
 const at=(u,v,h=0)=>{
  let w=.013+sin(pi*u)**.738*(.69+.12*cos(index*1.19)+.244*u)
  let r=.213+size*u
  let angle=.72+.394*u+.062*sin(t*9.53+index)+.229*sin(pi*u)-.32
  let m=v*w+.128*sin(pi*u)
  let y=.396*u-.173*sin(tau*u)+w*(.201*v*v+.137*v*cos(t*pi*7.63)+.024*cos(pi*v*6)*sin(pi*u)-.121)+h
  return V(sign*(r*cos(angle)-sin(angle)*m),y,sign*(r*sin(angle)+cos(angle)*m))
 }
 // Paired leaves start at opposite bearings, with the illuminated inlay on the upper face.
 g.grid(28,24,(u,v)=>at(u,v*2-1), (u,v)=>tint(color,.931+.058*cos(12*pi*v)+.085*sin(pi*u)),6)
 g.grid(28,12,(u,v)=>at(u,1-v*2,-.026),tint(color,.809),6)
 for(let s of [-1,1]){
  g.grid(28,1,(u,v)=>at(u,s,-v*.026),polished,6)
  g.tube(samples(30,u=>at(u,s,-.011)),.017,polished,6,7)
  g.tube(samples(30,u=>at(u,s*.908,.006)),.008,bright,27,5)
  for(let i=1;i<=6;i++){
   const v=.134*i
   const sweep=(k,d)=>at(.04+v+.142*k,s*(.053+.911*k),d)
   g.tube(samples(9,k=>sweep(k,-.034)),u=>.016-.008*u,polished,6,6)
   g.tube(samples(9,k=>sweep(k,.002)),.0038,polished,6,4)
  }
 }
 g.tube(samples(27,u=>at(u,0,-.032)),u=>.043-.026*u,bronze,6,8)
 g.tube(samples(28,u=>at(u,0,.022)),u=>.021-.013*u,bright,27,7)
 let a=at(.013,0),b=at(.111,0),tip=at(.981,0)
 g.rod(V(),b,.057,dark,6,12,.038)
 g.ball(a.x,a.y,a.z,.088,.089,.087,bronze,6,12,7)
 g.cyl(a.x,a.y+.071,a.z,.041,.065,polished,6,7)
 g.ball(tip.x,tip.y-.015,tip.z,.063,.056,.058,polished,6,12,7)
 g.ball(tip.x,tip.y+.015,tip.z,.031,.031,.031,bright,27,9,6)
}
export function leafTide(w){
 const rotors=[]
 for(let j=0;j<count;j++){
  let v=j/(count-1)
  const o=w.chunk('park','叶相 · 旋片 '+String(j+1).padStart(2,'0'),g=>{
   clasp(g,j)
   for(let s of [-1,1])copperLeaf(g,j,s)
  },{hall:true,dynamic:true,dist:95})
  o.position.set(x,-10.92+44.69*v,z)
  rotors.push(o)
 }
 function update(t){
  for(let j=0;j<rotors.length;j++){
   let v=j/(count-1)
   rotors[j].rotation.y=-tau*2.708*v+.181*sin(.42*t-1.21*j)-.044*t
  }
 }
 update(21);w.ticks.push(update)
 w.mobile=rotors
 w.chunk('park','叶相 · 中央导轴与悬挂',g=>{
  g.cyl(x,14.483,z,.067,54.902,dark,6,16)
  for(let j=0;j<4;j++){
   let a=j*tau/4
   const X=x+.094*cos(a),Z=z+.094*sin(a)
   g.cyl(X,14.483,Z,.011,54.902,j%2?polished:bright,j%2?6:27,8)
   const top=V(x,36.711,z)
   let X0=111+27/7*cos(a),Z0=-105.5+16.92*(.5+.25*sin(a)),Y0=36.41+5.61*sin(pi*(.5+.25*sin(a)))
   g.rod(top,V(X0,Y0,Z0),.022,bronze,6,8)
   g.ball(X0,Y0,Z0,.144,.137,.14,bronze,6,10,5)
  }
  g.cyl(x,41.911,z,.204,.237,dark,6,21)
  g.cyl(x,36.11,z,.773,.543,dark,6,36,.79)
  g.ring(x,36.374,z,.792,.032,polished,6,38)
  for(let j=0;j<4;j++)g.ring(x,35.889+j*.132,z,.782,.017,bright,27,34)
  g.box(111,36.516,z,18.075,.293,.29,bronze,6)
  g.cyl(x,-12.794,z,.233,1.218,bronze,6,22,.143)
  for(let j=0;j<6;j++)g.ring(x,-13.386+.19*j,z,.242-j*.016,.023,polished,6,24)
 },{hall:true,dist:123})
 w.chunk('concourse','叶相 · 倒影池',g=>{
  g.cyl(x,-13.553,z,3.158,.101,0x7da8a2,11,66)
  for(let j=0;j<3;j++)g.ring(x,-13.525,z,.388+j*.198,.014,0x88c1bb,6,44)
  g.cyl(x,-13.361,z,.534,.328,dark,6,36,.481)
  g.ring(x,-13.246,z,.487,.024,bright,27,32)
  g.ring(x,-13.562,z,3.23,.146,0x334441,23,72)
  g.ring(x,-13.438,z,3.21,.038,polished,6,72)
  for(let j=0;j<36;j++){
   let a=j*tau/36,p=polar(V(x,-13.757,z),3.224,a)
   g.box(p.x,p.y,p.z,.08,.354,.058,bronze,6,a)
  }
  g.box(x,-13.55,z+3.34,1.612,.42,.102,0x302d26,6)
  g.sign('~0 叶相|PHYLLOTAXIS',x,-13.546,z+3.397,1.496,.373,0,'#e9d6a9','#302d26')
 },{hall:true,dist:92})
}
