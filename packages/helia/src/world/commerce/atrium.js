import {leafTide} from '../architecture/phyllotaxis.js'
import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {boutique,shopFrame} from './shops.js'
import {guard,flight} from '../architecture/deck.js'
import {levels} from '../layout/plan.js'
import {sill} from '../../core/carve.js'
import {lift} from '../architecture/architecture.js'

const stone=0xe1d1bb,brushed=0xb88e4f,ebony=0x332e2a,forest=0x244742,satin=0xffdaa1,ash=0xbc8650
export const atriumFloors=[-14,-9.5,-5,0,5,9.5,14,18,22.5,27,31.5]
const data=[
 ['M3','珀光展厅','AMBER SALON',[11,27,34,43,23],0x353735],
 ['M2','地下食集','MARKET KITCHEN',[1,16,10,31,37],0x936145],
 ['M','东北庭通廊','CONCOURSE',[19,6,39,42,7],0x506a61],
 ['G','环庭正厅','THE GALLERIA',[26,24,35,4,13],0x9e7c51],
 ['L2','钟表与珠宝','TIME & JEWELS',[12,13,35,25,26],0xb39a79],
 ['L3','城市衣橱','WOMENSWEAR',[4,24,26,32,5],0x744a54],
 ['L4','居所与设计','LIVING',[3,18,27,28,2],0x8c6c4e],
 ['L5','运动与户外','ACTIVE',[15,6,32,36,26],0x385462],
 ['L6','设计实验室','WORKSHOP',[11,8,36,3,5],0x43524c],
 ['L7','庭宴','THE TERRACE',[17,0,10,38,41],0xbd6c41],
 ['L8','天光艺廊','SKY GALLERY',[43,34,11,28,3],0x836849]
]
function landing(w,g,y,i){
 const [code,title,en,list,trim]=data[i],isG=y===0,isM=y===-5,deep=y< -5,low=y<0
 let base=deep?100.8:94,limit=deep?122.4:128,north=deep?-109:-118,south=deep?-83:isM?-80:-82
 let height=(atriumFloors[i+1]??36.6)-y
 let layer=low?'concourse':'park'
 function tile(a,b,c,d,mat=23){
  let x=(a+b)*.5,z=(c+d)*.5
  g.box(x,y-.164+(mat===22?.008:0),z,b-a+(mat===22?.028:0),.328,d-c+(mat===22?.028:0),stone,mat)
  w.rect(y,x,z,b-a,d-c)
 }
 tile(base,limit,north,-103)
 tile(base,limit,-91,south)
 tile(base,105,-103,-91)
 tile(117,limit,-103,-91)
 // A single flight continues between every storey, doubling as the moving stair's walking surface.
 if(i>0){
  for(let [x0,z0,x1,z1] of [[105,-103,105,-91],[117,-103,117,-91],[105,-103,105.44,-103],[108.55,-103,117,-103],[105,-91,105.44,-91],[108.55,-91,117,-91]]){
   let p=V(x0,y,z0),q=V(x1,y,z1)
   guard(g,p,q,brushed,0xbdb8b1)
   w.fixture(y,(x0+x1)*.5,(z0+z1)*.5,abs(x0-x1)*.5+.062,abs(z0-z1)*.5+.062)
   for(let dy of [-.261,-.09])g.rod(P(p,0,dy,0),P(q,0,dy,0),dy<-.1?.128:.05,dy<-.1?trim:satin,dy<-.1?6:5,6)
  }
 }else{
  tile(105,117,-103,-91,22)
  g.cyl(112,-13.81,-97,3.24,.38,0x304640,23,48)
  g.ring(112,-13.55,-97,3.2,.075,satin,5,48)
  w.block(y,112,-97,3.26)
 }
 if(i<atriumFloors.length-1){
  flight(w,g,V(107,y,-103),V(107,y+height,-91),3,23,0x3e3e38)
  for(let s of [-1,1]){
   let p=V(107+s*1.49,y,-103),q=V(107+s*1.49,y+height,-91)
   g.quad(P(p,0,-.08,0),P(q,0,-.08,0),P(q,0,.86,0),P(p,0,.86,0),0x72817b,6)
   g.rod(P(p,0,.66,0),P(q,0,.66,0),.052,0xffd977,5,6)
  }
 }
 // Travertine inlay, lighting slots and open guard rails.
 for(let [dx,dz,width,depth] of [[104.64,-97,.11,12.75],[117.36,-97,.11,12.75],[111,-103.39,12.65,.11],[111,-90.61,12.65,.11]]){
  g.box(dx,y+.013,dz,width,.023,depth,brushed,6)
  g.box(dx,y-.36,dz,width*1.06,.05,depth*1.06,satin,5)
 }
 for(let s of [-1,1]){
  let z=s===1?-89.55:-104.21
  for(let j=0;j<3;j++)g.box(111,y+height-.44,z+s*j*.5,16,.17,.19,j===0?satin:ash,j===0?5:4)
  g.box(118.56,y+height-.412,-97,.195,.18,14.42,satin,5)
 }
 for(let [X,Z] of (deep?[[118.6,-107.56],[119.02,-86.18]]:[[101.12,-108.36],[120.6,-108.36],[120.6,-88.54],[101.12,-88.54]])){
  g.cyl(X,y+height*.5,Z,.39,height,trim,6,14,.47)
  g.cyl(X,y+height-.81,Z,.51,.88,0xbb9060,6,16,1.27)
  g.ring(X,y+height-.492,Z,1.19,.043,0xffdfa9,5,16)
  g.cyl(X,y+.29,Z,.48,.58,ebony,23,16)
  w.block(y,X,Z,.49)
 }
 // The car and the landing doors are on the same centreline at all eleven stops.
 let cx=103,cz=-105.22
 if(w.visitor)sill(g,cx,y,cz+1.609,0,cx,cz)
 w.block(y,cx,cz,1.76,1.43)
 g.box(cx,y+height*.5,cz,3.48,height,2.78,0x58463b,4)
 g.box(cx,y+1.48,cz+1.41,2.19,2.96,.13,brushed,6)
 g.box(cx,y+1.42,cz+1.51,1.92,2.84,.06,0xbcb4a2,6)
 g.box(cx,y+1.42,cz+1.55,.056,2.84,.054,ebony)
 g.box(cx+1.39,y+1.53,cz+1.46,.27,.51,.109,0x251e16)
 g.box(cx+1.39,y+1.6,cz+1.54,.148,.088,.054,gold,5)
 g.way({title:'观光电梯',sub:'Lift',code,icon:'lift',tone:'bronze'},cx,y+3.31,cz+1.56,2.946,.491,0)
 // A compact bronze index at the atrium rim, legible from the opposite gallery.
 g.way({code,title,sub:en,tone:'bronze'},111.53,y+height-.917,-105.59,3.465,.618,0)
 for(let s of [-1,1])g.rod(V(111.53+s*1.288,y+height-.616,-105.625),V(111.53+s*1.288,y+height-.224,-105.625),.021,brushed,6,5)
 if(isG){
  g.sign('~0 琥珀环庭|AMBRE',111,4.087,-81.18,13,1.61,0,'#ffdda1','#26292c')
  g.sign('~7 琥珀环庭  东北庭|AMBRE',93.33,4.03,-98,8.99,1.61,pi/2,'#ffdda1','#26292c')
 }
 let batch=0
 const glassWall=(ax,az,bx,bz,angle)=>{
  let span=hypot(bx-ax,bz-az),cx=(ax+bx)/2,cz=(az+bz)/2
  if(span<.02)return
  const {box}=shopFrame(g,V(cx,y,cz),angle)
  box(0,height*.5,0,span,height-.064,.28,low?0x604b3e:0x5d777e,low?4:1)
  for(let m=0;m<round(span/1.8);m++)box(-span*.5+m*1.8,height*.5,.17,.12,height,.47,brushed,6)
  box(0,.47,0,span,.94,.49,trim,6)
  box(0,height-.6,0,span,1.17,.73,trim,6)
  w.block(y,cx,cz,abs(ax-bx)*.5+.14,abs(az-bz)*.5+.14)
 }
 if(isG||isM){
  let west=isG?106:101,east=isG?116:119.9
  glassWall(base,south,west,south,0)
  glassWall(east,south,limit,south,0)
  g.box(111,y+height-.55,south,23,1.14,1.38,brushed,6)
 }else if(deep&&w.visitor){
  glassWall(base,south,101.58,south,0)
  glassWall(104.82,south,limit,south,0)
  g.box(103.2,y+height-.538,south,3.326,1.076,.663,brushed,6)
 }else glassWall(base,south,limit,south,0)
 glassWall(base,north,limit,north,pi)
 glassWall(limit,north,limit,south,-pi/2)
 if(isG){
  glassWall(base,-94,base,south,pi/2)
  glassWall(base,north,base,-102,pi/2)
  g.box(base,4.36,-98,1.41,1.27,11.56,brushed,6)
 }else glassWall(base,north,base,south,pi/2)
 if(isM){
  w.rect(-5,110.47,-80,18.67,1.13)
  if(!w.visitor)g.way({code:'M',title:'东北庭 · 交易所',sub:'Court & Exchange',dir:'up',tone:'bronze'},110.51,y+3.19,-80.85,3.863,.647,pi)
 }
 const show=(x,z,a,n,d)=>{
  let {map,box}=shopFrame(g,V(x,y,z),a)
  let style=(i>=3&&i<7)?'luxe':'fig'
  for(let j=0;j<n;j++){
   let p=map((j-(n-1)*.5)*d)
   let shop=list[(batch++)%list.length]
   boutique(w,g,p,a,d,shop,{layer,style,height:height-.33,indoor:true})
   w.block(y,p.x+sin(a)*.92,p.z-cos(a)*.92,abs(cos(a))*(d*.5-.02)+abs(sin(a))*1.21,abs(sin(a))*(d*.5-.02)+abs(cos(a))*1.21)
  }
 }
 if(!deep){
  show(111,-115.7,0,4,6.16)
  show(125.71,-100,pi/2,4,6.31)
  if(!isG)show(96.33,-101,-pi/2,4,6.21)
  if(!isG&&!isM)show(110.8,-84.27,pi,4,6.23)
  for(let s of [-1,1]){
   let X=s>0?120.4:100.28
   g.cyl(X,y+.33,-95.51,.77,.58,stone,23,16,1.03)
   w.instance(layer,'shrub',X,y+.69,-95.51,1.15,i,{dist:67})
   w.block(y,X,-95.51,1.04)
  }
 }else{
  show(111.55,-106.91,0,2,6.09)
  if(w.visitor)show(113.616,-85.17,pi,3,5.337)
  else show(111.6,-85.17,pi,3,5.53)
  g.sign(i===0?'~0 光的重量|FORM OF LIGHT':'~1 市井风味|A TASTE OF HELIA',limit-.28,y+2.33,-97,7.3,2.15,pi/2,'#ffe5ad','#524331')
 }
 if(!low){
  for(let [x,z,d,a] of [[111,-118,34,pi],[94,-100,36,pi/2],[128,-100,36,-pi/2],[111,-82,34,0]]){
   let {map,box}=shopFrame(g,V(x,y,z),a)
   box(0,height-.42,.54,d+1.37,.69,1.23,stone,23)
   box(0,height-.79,.995,d+1.37,.076,.15,0xffd393,5)
   if(isG)continue
   for(let k=-7;k<=7;k++){
    let u=k*d/15
    let top=(i&1)?-.916:.916
    g.rod(map(u-top,y===0?.08:0,.57),map(u+top,height,.57),.162,brushed,6,6)
    g.rod(map(u+top,0,.57),map(u-top,height,.57),.067,brushed,6,5)
   }
  }
 }
}
export function atrium(w){
 w.lifts.push({id:'AM',name:'琥珀环庭',x:103,z:-105.22,r:3.48,levels:[...atriumFloors].reverse(),
  portal:y=>({x:103,z:-102.34,tx:111,tz:-98,eye:2.35}),
  directory:atriumFloors.map((y,i)=>({y,code:data[i][0],title:data[i][1]}))})
 for(let [i,y] of atriumFloors.entries()){
  let label=data[i][0]+' · '+data[i][1]
  w.chunk(y<0?'concourse':'park','琥珀环庭 '+label,g=>landing(w,g,y,i),{hall:true,tier:i,dist:isFinite(y)&&i===3?420:256})
 }
 w.chunk('park','琥珀环庭 · 天窗与光瀑',g=>{
  const X=111,Z=-97,Y=36.48
  for(let [x,z,D,W] of [[111,-112,13,34],[111,-85.15,6.71,34],[98,-97.5,16,8],[124,-97.5,16,8]]){
   g.box(x,Y,z,W,.33,D,0xa9977c,23)
   g.box(x,Y+.17,z,W*.94,.23,D*.91,0x365360,7)
  }
  for(let j=0;j<15;j++){
   let x=102+18*j/14
   g.tube(samples(22,u=>V(x,36.39+5.61*sin(u*pi),-105.5+16.92*u)),.118,brushed,6,5)
  }
  for(let j=0;j<=7;j++){
   let y=36.41+5.61*sin(pi*j/7),z=-105.5+16.92*j/7
   g.rod(V(102,y,z),V(120,y,z),.098,stone,6,6)
  }
 },{hall:true,dist:390})
 leafTide(w)
 w.chunk('park','琥珀环庭 · 玻璃天幕',g=>{
  g.grid(22,1,(u,v)=>V(102+v*18,36.5+5.61*sin(u*pi),-105.5+16.92*u),0x6b9ba8,25)
  for(let s of [-1,1])g.grid(22,1,(u,v)=>V(111+s*9,36.5+5.61*sin(u*pi)*v,-105.5+16.92*u),0x719ea6,25)
 },{hall:true,mat:'pane',dist:346})
}

export function deepParking(w){
 // The two lower car decks and the vehicle lifts fit under the exchange block, clear of the arterial ramps.
 for(let [i,y] of [[0,-16.5],[1,-21]]){
  let x=72,z=-72,code='P'+(i+2),tone=i?0x347981:0xbc6843,rand=rng(78242+i)
  w.rect(y,x,z,49,49);w.block(y,x,z,5.9)
  w.chunk('garage','潮汐立体车库 · '+code,g=>{
   const b=(u,v,t,W,H,D,c,k=0)=>g.box(x+u,y+v,z+t,W,H,D,c,k)
   b(0,-.25,0,50,.5,50,0x898986,20)
   for(let s of [-1,1]){
    for(let d of [0,1]){
     b(d?0:24.86*s,2.16,d?24.86*s:0,d?50:.36,4.44,d?.36:50,0xb3b1a4,20)
     b(d?0:24.63*s,1.67,d?24.63*s:0,d?50:.22,1.34,d?.22:50,tone,13)
    }
    b(s*4.75,.019,0,.106,.029,49,0xffcd77,5)
    b(0,.028,s*14.8,48,.031,.143,0xedc883)
    for(let j=-1;j<=1;j++){
     const u=s*(w.visitor?14.4:13),t=(w.visitor?8:13)*j
     b(u,2.25,t,.88,4.5,.88,0xf0e6d0,13)
     b(u,1.33,t,.94,1.19,.94,tone)
     w.block(y,x+u,z+t,.48,.48)
     g.way({code,title:i?'长时停车':'共享车位',sub:i?'Long Stay':'Shared Cars',tone:'ink'},x+u,y+2.7,z+t+.52,2.451,.501)
    }
    for(let t of [-21,-8,8,21])for(let j=0;j<6;j++){
     let u=s*(6.5+j*3.16)
     if(s<0&&t===21&&j>=3)continue
     if(w.visitor&&(j===5&&abs(t)===8||abs(t)===8&&j===3))continue
     b(u-1.52*s,.019,t,.114,.022,5.51,white)
     if(rand()<.73&&!(w.visitor&&(j===1&&abs(t)===21||t===21&&s>0&&j>=4))){
      w.instance('garage','car'+floor(rand(0,5)),x+u,y,z+t,1,s*pi/2,{dist:103})
      w.block(y,x+u,z+t,1.02,2.21)
     }
    }
   }
   if(!w.visitor)for(let j=0;j<2;j++){
    let u=-20.68+4.71*j
    b(u,2.1,20.93,4.55,4.28,6.39,0x59636a,6)
    b(u,1.61,17.66,3.71,3.17,.18,0x97a3a2,6)
    b(u,1.61,17.53,.054,3.11,.07,inkShade)
    g.way({icon:'carLift',title:'车辆升降机',sub:'Car Lift',tone:'ink'},x+u,y+3.47,z+17.51,2.224,.463,pi)
    w.block(y,x+u,z+20.93,2.28,3.28)
   }
   lift(g,x,z,y,code,'潮汐车库','TIDE EXCHANGE')
  },{dist:173,roadbed:'parking'})
  w.chunk('garage',code+' · 梁板',g=>{
   g.box(72,y+4.11,-72,49.871,.39,49.871,0x4b5452,15)
   for(let q=-3;q<=3;q++){
    g.box(72,y+3.82,-72+7.16*q,49,.54,.29,0x888884,20)
    g.box(72,y+3.51,-72+7.16*q,44.86,.076,.172,0xfff4d5,5)
   }
  },{cover:true,dist:155})
 }
}
const inkShade=0x262e31
