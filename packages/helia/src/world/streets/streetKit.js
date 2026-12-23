import {V,P,rng,tau,pi,cos,sin,samples,tint,steel,brass,white,pine,wood} from '../../core/geo.js'
const umber=0x8b513b,cast=0x354141,aged=0x846047,ash=0x7b8a89,frost=0xd4dfda,verdigris=0x2b716c
// The cantilever points along local +Z. On the tidal edge, low louvres
// cut the glare seen across the water. The quay reuses riveted brackets.
function pole(g,key){
 const wharf=key==='W',reed=key==='R',bank=key==='N'
 const metal=wharf?cast:reed?0x684b39:bank?0xc6cebf:0x4d7b78
 const edge=wharf?umber:reed?0xc69b62:bank?0x486367:frost
 const glow=reed?0xffcb77:wharf?0xffde9c:0xffedc8
 const h=reed?2.416:wharf?5.816:bank?7.126:6.454
 const d=reed?.301:wharf?1.434:bank?2.06:1.819
 g.cyl(0,.057,0,.161,.127,metal,6,9,.129)
 g.cyl(0,.416,0,.116,.72,edge,reed?4:6,8,.099)
 g.cyl(0,.411+h*.5,0,.083,h-.588,metal,reed?4:6,9,.054)
 g.cyl(0,.752,0,.119,.089,metal,6,9)
 g.cyl(0,.796,0,.099,.027,0xbba685,6,9)
 if(reed){
  g.box(0,h,.08,.24,.117,.67,cast,6)
  g.box(0,h-.117,.196,.19,.16,.285,glow,5)
  for(let i=0;i<3;i++)g.box(0,h-.08-i*.059,.214,.213,.021,.331,aged,6)
  g.box(0,h-.288,.044,.215,.41,.073,cast,6)
  return
 }
 if(wharf){
  g.rod(V(0,h,0),V(0,h,d),.049,metal,6,7)
  g.rod(V(0,h-.832,0),V(0,h,d*.803),.039,umber,6,6)
  for(let side of [-1,1]){
   g.box(side*.061,h-.28,.111,.029,.561,.304,umber,6)
   for(let j=0;j<3;j++)g.box(side*.081,h-.102-j*.171,.056,.029,.034,.036,ash,6)
  }
  g.cyl(0,h-.101,d,.079,.25,cast,6,7)
  g.cyl(0,h-.26,d,.371,.193,edge,6,12,.133)
  g.cyl(0,h-.369,d,.389,.044,cast,6,12)
  g.cyl(0,h-.413,d,.286,.074,glow,5,12,.291)
  g.ball(0,h-.435,d,.203,.116,.203,glow,5,8,4)
 }else{
  const arc=samples(8,t=>V(0,h-1.439+sin(t*pi/2)*1.44,d*(1-cos(t*pi/2))))
  g.tube(arc,t=>.074+.031*t,edge,6,7)
  g.rod(V(0,h-.88,.415),V(0,h-.088,d),.028,metal,6,5)
  g.box(0,h,d,.339,.141,1.071,edge,6)
  g.box(0,h-.086,d+.133,.236,.04,.676,glow,5)
  for(let s of [-1,1])g.box(s*.139,h+.063,d,.037,.082,1.036,metal,6)
 }
 // Photovoltaic canopy, conductor at the back of the head, toe access.
 g.rod(V(0,h-.267,0),V(0,h+.356,0),.031,metal,6,6)
 const panel=(x,y,z)=>V(x,h+.291+y+.192*z,z)
 const sheet=(x,z,y,c,k)=>g.quad(panel(-x,y,-z),panel(-x,y,z),panel(x,y,z),panel(x,y,-z),c,k)
 sheet(.424,.629,0,edge,6);sheet(.402,.607,.019,0x203e52,7)
 for(let x of [-.417,0,.417])g.rod(panel(x,.029,-.626),panel(x,.029,.626),.012,ash,6,4)
 for(let z of [-.617,.617])g.rod(panel(-.423,.028,z),panel(.423,.028,z),.015,ash,6,4)
 for(let s of [-1,1])g.rod(V(0,h+.091,0),panel(0,0,s*.45),.031,metal,6,6)
 g.box(0,.478,.101,.108,.32,.023,metal,6)
 g.box(0,.533,.114,.047,.102,.014,0xbea773,6)
}
// Raised rain garden. A capped steel edge, inlet slots and slatted seat
// are integrated into the long face of the former loading-apron curb.
function cell(g,k){
 const w=k==='W',n=k==='N'
 const face=w?0xb37554:n?0xc8c5b0:0x8fa7a1,edge=w?0x614d40:n?0x878772:0x3d655f
 const r=rng(w?75:n?616:133)
 g.box(0,.174,0,5.206,.359,1.767,face,w?19:13)
 g.box(0,.367,0,5.224,.046,1.781,edge,6)
 g.box(0,.409,0,5.093,.044,1.711,0x525e39,2)
 for(let s of [-1,1]){
  g.box(0,.422,s*.849,5.164,.054,.089,0xc0b59b,13)
  for(let i=0;i<4;i++)g.box(s*(1.668+i*.162),.162,.888,.084,.105,.025,cast,6)
  g.box(s*2.555,.422,0,.101,.057,1.725,0xc0b59b,13)
 }
 for(let i=-2;i<=2;i++)g.box(0,.491,1.036+i*.112,2.948,.082,.097,i%2?0xb67847:0xc08b55,4)
 for(let x of [-1.325,0,1.325]){
  g.box(x,.237,1.038,.094,.444,.392,cast,6)
  g.box(x,.425,1.043,.102,.064,.553,cast,6)
  g.rod(V(x,.484,1.144),V(x,.682,1.144),.021,edge,6,6)
  g.rod(V(x,.682,.836),V(x,.682,1.144),.021,edge,6,6)
 }
 // Tall flowering grasses towards the back screen, ground cover in front.
 for(let j=0;j<22;j++){
  const x=(j-10.5)*.217,z=r(-.62,-.366),h=r(.319,.731)
  const col=tint([0x80994a,0x7a9a69,0xa0ad56,0x478062][j%4],r(.79,1.146))
  for(let i=0;i<6;i++){
   const a=i*2.393+j*.608,f=r(.121,.52)
   const b=V(x,.422,z),q=P(b,cos(a)*f,h*r(.86,1.26),sin(a)*f)
   g.tri(P(b,.04*sin(a),0,-.04*cos(a)),P(b,-.04*sin(a),0,.04*cos(a)),q,col,9)
  }
  if(j%3===1){
   const b=V(x,.42,z),q=P(b,.123,h+.151,.076)
   g.rod(b,q,.009,col,9,4)
   g.rod(q,P(q,.037,.122,.018),.038,w?0xfac779:0xf3f0b0,16,5,.008)
  }
 }
}
function shade(g,metal,ochre){
 // A light truss reuses the proportions of the old gantry frames.
 const f=(x,y,z)=>V(x,y+.147*z,z)
 for(let x of [-4.52,-1.55,1.55,4.52]){
  for(let side of [-1,1]){
   const z=side*1.86
   g.box(x,.267,z,.52,.534,.586,0xb8aea2,13)
   g.box(x,.526,z,.467,.083,.481,cast,6)
   g.box(x,2.005,z,.212,3.496+.27*side,.184,metal,6)
   g.rod(V(x,2.644,z),f(x,3.791,z-.92*side),.057,metal,6,6)
   for(let i=0;i<3;i++)g.box(x-.001,.757+i*.123,z,.239,.039,.209,ochre,6)
  }
  g.rod(f(x,3.711,-2.643),f(x,3.711,2.643),.103,metal,6,6)
  g.rod(f(x,3.572,-1.21),f(x,3.572,1.21),.041,0xffe6af,5,6)
 }
 for(let s of [-1,1]){
  const z=s*1.858
  for(let y of [3.233,3.751])g.rod(f(-5.23,y,z),f(5.23,y,z),.062,metal,6,6)
  for(let i=0;i<20;i++)g.rod(f(-5.16+i*.516,i%2?3.233:3.751,z),f(-5.16+(i+1)*.516,i%2?3.751:3.233,z),.034,ochre,6,5)
  g.rod(f(-5.23,3.819,s*2.626),f(5.23,3.819,s*2.626),.068,metal,6,6)
 }
 for(let j=-5;j<=5;j++){
  const x=j*.937
  for(let m=-1;m<=1;m++){
   const z=m*1.708
   const p=(u,v)=>f(x+u*.442,3.834,z+v*.795)
   g.quad(p(-1,-1),p(1,-1),p(1,1),p(-1,1),0x234959,7)
  }
  g.rod(f(x-.469,3.824,-2.604),f(x-.469,3.824,2.604),.028,frost,6,5)
 }
 // A generous bench at one flank and a gap to stand under the awning.
 for(let j=-2;j<=2;j++)g.box(.03,.535,1.279+j*.127,7.789,.071,.111,0xb88050,4)
 for(let i=-3;i<=3;i++){
  g.box(i*1.168,.274,1.236,.085,.496,.451,metal,6)
  g.box(i*1.168,.506,1.276,.091,.076,.666,cast,6)
 }
 for(let j=0;j<3;j++)g.box(.03,.664+j*.115,1.583,7.798,.106,.05,0xba8652,4)
 for(let i=-2;i<=2;i++)g.box(i*1.521,.683,1.648,.062,.607,.084,cast,6)
}
export function streetKit(w){
 for(let k of ['W','E','N','R']){
  w.template('街灯 · '+k,g=>pole(g,k))
  if(k!=='R')w.template('雨水花台 · '+k,g=>cell(g,k))
 }
 w.template('再生钢桁架 · 西埠',g=>shade(g,0x8c4530,0xdea861))
 w.template('轻翼雨棚 · 北岸',g=>shade(g,verdigris,0xc8d1c0))
}
