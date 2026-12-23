import {tideFair} from './tideFair.js'
import {rail,dressed,supper,desk,dressingMirror} from './studioKit.js'
import {V,P,pi,tau,sin,cos,min,max,abs,mix,round,hypot,floor,atan2,samples,rng} from '../../../core/geo.js'
import {shopFrame,slab,roundRect,bead,rim,circle,inkBlue,plum,melon,soda,peach,oak,chalk,brass,glow,black,cream} from '../retailKit.js'
import {display,editions,printTemplates,artwork,blockPoster} from './printMarket.js'
const night=0x28293e,deep=0x172337,silver=0xaeb6bc,warm=0xe69f6d,pink=0xea95aa,cotton=0xf5ebdc
const goods=['徽章墙','新刊架','模型柜','扭蛋机']
const titles=[
 '~2 交点收藏局|PIN POINT','~7 纸岸书房|ZINE TIDE','~3 万象模造|ATOM WORKS','~6 扭蛋港|CAPSULES',
 '~0 初版之间|FIRST EDITION','~4 琉璃立牌社|lucid','~7 潮音工房|INK TIDE','~6 拾光照相|PHOTO CLUB'
]
function graphic(g,f,q,h,z,W,H,deep=false){
 f.box(0,h,z,W+.098,H+.106,.152,inkBlue)
 f.sign(q,0,h,z+.086,W,H,deep?'#293354':'#fff1d0',deep?'#f3cab3':'#23283f')
}
// Open-front bays. Back wall, ribs, hanging textile, shelving and kick plate
// are independent, so shelves and counters cast their own contact shadows.
function rack(w,g,t,x,z,a,width,id,n=0){
 const {y,H}=t,W=width/2,K=id%4
 const f=display(w,g,x,y,z,a),{box,item,p,block}=f
 const product=goods[K],l=[1.324,1.331,1.508,1.631][K]
 const count=max(1,floor((width-.315)/l))
 const light=editions[(id+n)%3][2],coat=editions[(id+n)%3][1]
 const h=min(3.59,H-.472)
 const depth=K===3?.816:.622
 box(0,h/2,0,width,h,.14,coat)
 box(0,.113,depth*.487,width+.028,.242,depth+.147,inkBlue)
 box(0,.243,depth*.489,width-.156,.041,depth+.151,light,27)
 block(0,depth*.439,width+.197,depth+.19)
 for(let s of [-1,1]){
  let u=s*(W-.091)
  box(u,h*.5,depth*.416,.159,h,depth+.246,night)
  box(u,h*.43,depth+.136,.056,h*.788,.041,light,27)
  box(u,.263,depth+.163,.129,.529,.044,coat)
  for(let j=0;j<4;j++)box(u,h-.269-j*.101,depth+.138,.178,.042,.061,j%3?light:silver,j%3?27:6)
 }
 box(0,2.61,.291,width-.252,.113,depth+.523,silver)
 box(0,2.536,.746,width-.383,.059,.105,glow,27)
 for(let k=0;k<count;k++){
  const u=(k-(count-1)/2)*l
  item('漫潮社 · '+product+((k+n)%3),u,.264,.177,0,.972,41)
  box(u,.261,depth+.109,l-.124,.111,.064,night)
 }
 const label=titles[id]
 for(let j=-floor(W/.164)+1;j<floor(W/.164);j++)box(j*.164,h-.338,.125,.062,.579,.066,K%2?night:brass)
 graphic(g,f,label,h-.399,.489,min(4.038,width-.54),.563,K===1)
 if(K>0)for(let s of [-1,1])box(s*(W-.328),2.638,.147,.045,.649,.041,light)
 // Display rail with separate price cards.
 for(let k=0;k<count;k++){
  let u=(k+.5-count*.5)*l
  box(u,.136,depth+.132,.393,.121,.016,chalk,13)
  f.sign(['~8 58 mm|PINS','~8 B6|BOOKS','~8 1：8|FIGURE','~8 65 mm|TOYS'][K],u,.137,depth+.145,.329,.088,'#262c43','#eee9df')
 }
 return f
}
function salesIsland(w,g,y,x,z,a,index,stack=false){
 const f=display(w,g,x,y,z,a),{p,box,block,item}=f
 const L=stack?3.374:2.927
 block(0,0,L+.012,1.327)
 box(0,.089,0,L-.139,.181,1.201,inkBlue)
 box(0,.506,0,L,.811,1.296,editions[index][1])
 for(let s of [-1,1]){
  box(0,.859,s*.653,L-.022,.093,.036,editions[index][2],27)
  box(0,.598,s*.651,L-.322,.272,.028,inkBlue)
  if(s>0)f.sign(editions[index][0],0,.598,s*.69,1.164,.234,editions[index][4],editions[index][3])
 }
 box(0,.954,0,L+.074,.097,1.384,chalk,23)
 for(let s of [-1,1])for(let j=-1;j<=1;j++){
  const id=(index+j+3+(s<0?1:0))%3
  item('漫潮社 · '+(stack?'摊位刊物':'立牌组')+id,j*.914,1.008,s*.381,s<0?pi:0,.93,28)
 }
 if(!stack){
  for(let j of [-1,1])box(j*L*.451,1.309,0,.061,.806,.059,silver)
  for(let j=-1;j<=1;j++)f.art(j*.771,1.419,0,.637,.496,(index+j+3)%3)
  box(0,1.777,0,L-.18,.092,.151,inkBlue)
  box(0,1.813,0,L-.231,.057,.184,glow,27)
 }
}
function collector(w,g,t){
 const {y}=t,G=y===0
 if(!G){
  for(let [x,width,id] of [[216.26,10.861,3],[226.326,7.933,4],[239.863,3.79,1],[245.506,6.116,2]])rack(w,g,t,x,-2.354,0,width,id,2)
  rack(w,g,t,210.427,16.702,-pi/2,13.277,0)
  rack(w,g,t,210.45,29.118,-pi/2,10.83,1,2)
  rack(w,g,t,249.573,11.43,pi/2,12.796,2)
  rack(w,g,t,227.292,39.688,pi,10.583,0,1)
  rack(w,g,t,238.673,39.688,pi,10.837,3)
  rack(w,g,t,244.618,30.117,pi/2,11.916,5)
  for(let z of [10.68,17.21,23.6,30.38]){
   const i=round(z/3)%3
   salesIsland(w,g,y,224.482,z,pi*.47,i,true)
   salesIsland(w,g,y,232.618,z,-pi*.5,2-i)
  }
  const F=display(w,g,228.657,y,18.989)
  for(let h of [2.933,3.095])g.ring(228.657,y+h,18.989,3.518,.044,h===2.933?soda:melon,27,48,1.623,6)
  for(let j=0;j<8;j++){
   let a=j*pi/4
   const X=228.657+cos(a)*3.518,Z=18.989+sin(a)*3.518*1.623
   g.rod(V(X,y+2.92,Z),V(X,-.314,Z),.019,silver,6,5)
  }
  F.way({code:'1F',title:'首发区',sub:'Launch floor',icon:'stairs',tone:'ink'},-12.076,2.97,7.803,3.342,.596)
  if(!w.visitor)F.way({code:'M1',title:'望海住区',sub:'Metro',dir:'up',tone:'exit'},-12.66,3.185,18.284,3.819,.599,true)
  return
 }
 rack(w,g,t,210.411,9.591,-pi/2,5.637,5)
 rack(w,g,t,210.433,31.894,-pi/2,11.115,0,2)
 rack(w,g,t,232.037,-2.609,0,13.767,4)
 rack(w,g,t,249.665,10.722,pi/2,15.536,1)
 rack(w,g,t,249.674,21.389,pi/2,4.535,3)
 rack(w,g,t,224.284,39.553,pi,7.92,2,1)
 rack(w,g,t,243.534,39.475,pi,10.237,6)
 rack(w,g,t,222.016,16.684,-pi/2,11.877,2,1)
 rack(w,g,t,221.707,16.684,pi/2,11.877,1,1)
 for(let [x,z,a,j] of [[224,29.733,.105,1],[229.762,30.481,-.184,2],[225.06,34.422,.163,0],[245.418,34.843,-.174,1],[228.022,8.769,0,2],[246.313,19.987,pi/2,1]]){
  salesIsland(w,g,0,x,z,a,j,j%2===1)
 }
 const x=228.968,z=18.41
 w.block(0,x,z,3.291)
 for(let i=0;i<3;i++){
  const rad=3.256-i*.527
  g.cyl(x,.164+i*.213,z,rad,.22,i===1?inkBlue:plum,6,42)
  g.ring(x,.211+i*.213,z,rad,.038,i===1?melon:soda,27,48,1,5)
 }
 g.cyl(x,2.096,z,1.554,3.066,0x2d325f,6,16,.414)
 for(let i=0;i<6;i++){
  const a=tau*i/6+.28
  const d=1.744
  blockPoster(w,g,x-sin(a)*d,2.183,z+cos(a)*d,a,i%3,1.723,2.917)
  g.rod(V(x-sin(a)*d,3.658,z+cos(a)*d),V(x,3.936,z),.037,peach,6)
 }
 for(let j=0;j<=2;j++){
  let h=3.786+.116*j
  g.ring(x,h,z,2.378+j*.363,.041,[melon,soda,glow][j],27,64,1,5)
 }
}

// Placed behind the commercial edge. Visitors can walk around the racks
// and enter each curtained fitting bay from the side.
function fittings(w,g,t,x,z,a,i,W=2.38){
 const {y,H}=t,f=display(w,g,x,y,z,a),{box,block,p}=f
 const c=i%2?plum:inkBlue,D=2.492
 for(let s of [-1,1]){
  box(s*W*.5,1.356,-D*.5,.138,2.713,D,c)
  block(s*W*.5,-D/2,.149,D)
  box(s*W*.5,1.371,.024,.071,2.622,.021,soda,27)
 }
 box(0,1.36,-D,W,2.717,.127,night)
 block(0,-D,W,.143)
 box(.428,1.15,-D+.085,.849,2.211,.034,0x9eafb8)
 box(-.627,.378,-1.643,.823,.756,.648,0xd59a67,4)
 block(-.627,-1.643,.78,.646)
 box(0,2.687,-.117,W+.14,.102,.201,peach,27)
 f.sign('~6 试衣间|FITTING',0,2.499,.027,1.294,.238,'#daeafb','#2f2e48')
 const width=.78*W*.5
 const point=(u,v)=>p(-W*.5+.061+u*width,.209+.039*sin(tau*3*u)+v*2.147,.104*sin(9*u*pi)-.113-.021*v)
 g.grid(36,5,(u,v)=>point(u,v),i%2?0xa4809a:0x8faeb9,28)
 g.tube(samples(36,u=>point(u,.863)),.009,glow,6,4)
 block(-W*.5+.061+width/2,-.107,width,.233)
}
function fashion(w,g,t){
 const {y}=t,F=display(w,g,230,y,18.5),lab=t.i===4
 if(lab){
  const left=display(w,g,211.697,y,32.576,-pi/2)
  const c=display(w,g,244.363,y,35.61,pi)
  for(let j=0;j<4;j++){
   const x=223.191+2.067*j
   dressingMirror(w,g,x,y,-1.624,0,j)
   dressed(c,j*2.024,0,j+3,.36*sin(j))
  }
  for(let j=0;j<3;j++)dressingMirror(w,g,248.752,y,15.361+j*2.316,pi/2,j)
  for(let i=0;i<2;i++){
   const f=desk(w,g,223.261+i*7.689,y,32.69,0,5.191,i?'~2 饰物研造|ACCESSORIES':'~7 刺绣工房|PATCH CLUB',i,i?plum:night)
   for(let j=0;j<2;j++){
    const u=(j-1)*1.368+.424
    f.box(u,1.49,0,.838,.154,.244,cotton)
    f.box(u-.314,1.327,0,.139,.336,.254,inkBlue)
    f.box(u+.298,1.324,0,.016,.36,.012,brass)
    for(let n=0;n<3;n++){
     const q=f.p(u-.235+.179*n,1.639,0)
     g.cyl(q.x,q.y,q.z,.042,.147,[melon,peach,soda][n],28,8)
    }
    f.box(u+.192,1.179,0,.398,.034,.498,editions[(j+i)%3][1],28)
   }
  }
  for(let j=0;j<3;j++)rail(left,j*2.961,0,j)
  for(let j=0;j<3;j++)rail(F,10.11,-.844+j*6.243,(j+3)%4,pi/2)
  for(let j=0;j<2;j++)rail(F,-8.319,-.378+j*4.793,j+1,pi/2)
  fittings(w,g,t,232.686,1.474,0,3)
  fittings(w,g,t,235.516,1.474,0,2)
  desk(w,g,216.164,y,3.071,0,5.944,'~0 角色妆研室|MAKE  LAB',0,plum)
  g.sign('~7 发饰与假发|HAIR STUDIO',225.931,y+2.747,-1.322,4.918,.736,0,'#ffe2ad','#55356a')
  return
 }
 for(let j=0;j<3;j++)fittings(w,g,t,224.454+j*2.542,.384,0,j,2.296)
 const cap=display(w,g,230,y,0)
 desk(w,g,215.958,y,3.324,0,6.18,'~3 云上裁缝|CUTTING ROOM',1,night)
 for(let i=0;i<3;i++){
  rail(F,-17.884,-11.781-i*2.973,i+1,pi/2)
  rail(F,-17.932,8.737+i*3.119,i,pi/2)
  rail(F,-8.524,-6.532+i*4.855,2-i,pi/2)
  rail(F,18.161,-5.58+i*4.949,i%4,pi/2)
  rail(F,9.641,-1.699+i*4.804,i+1,pi/2)
  rail(F,-7.819+i*4.234,19.037,i)
  rail(F,3.575+i*5.201,-18.018,i+1)
  dressed(F,-4.708+3.122*i,-13.479,i+3,-.227+i*.188)
  dressed(F,-9.576+2.145*i,12.751,i,.172*i-.462)
  dressed(F,15.633,2.444*i-3.911,i+4,-pi*.321)
 }
 for(let s of [-1,1]){
  const x=242.546+2.187*s,z=32.716
  blockPoster(w,g,x,y+1.887,z,pi,s+1,1.941,3.277)
  w.block(y,x,z,1.014,.149)
 }
 const showroom=display(w,g,242.5,y,32.842)
 showroom.box(0,1.711,.121,7.162,3.416,.218,plum)
 showroom.block(0,.121,7.193,.227)
 for(let j=-1;j<=1;j++){
  showroom.box(j*2.186,.186,-1.092,1.799,.352,1.181,inkBlue)
  showroom.box(j*2.186,.367,-1.092,1.769,.039,1.143,editions[j+1][2],27)
  showroom.item('成衣 · '+(j+6),j*2.186,.389,-1.092,pi+j*.357,1.01,61)
  showroom.block(j*2.186,-1.092,1.811,1.191)
 }
 showroom.sign('~3 海风织物|SEA  LABEL',0,2.494,.241,4.623,.817,'#9fe3ff','#221e38')
 g.sign('~3 轻机能|ALT  WEAR',211.782,y+2.849,19.14,4.886,.8,-pi/2,'#6fe8f6','#28243c')
}
function kitchens(w,g,t){
 const {y}=t,r=rng(87419),F=display(w,g,230,y,18.5)
 const menus=['~6 飞鱼食堂|FISH & RICE','~7 鸥来面铺|NORI','~4 杏子冰茶|apricot','~1 浪环屋|NAGI']
 for(let j=0;j<4;j++){
  let south=j>1,a=south?pi:0
  const x=south?225.946+(j-2)*9.717:215.627+j*9.584,z=south?34.176:2.629
  let f=display(w,g,x,y,z,a)
  const h=editions[(j*2)%3][1]
  f.box(0,1.887,-4.845,9.09,3.776,.144,0xb1a185,19)
  f.box(0,1.101,-4.41,8.781,2.112,.792,h,6)
  f.block(0,-4.452,8.897,.966)
  for(let s of [-1,1]){
   f.box(4.463*s,1.863,-2.32,.158,3.73,5.013,inkBlue)
   f.block(4.463*s,-2.32,.157,5.027)
   f.box(4.463*s,1.734,.221,.057,3.467,.038,peach,27)
  }
  for(let n=0;n<6;n++){
   const u=(n-2.5)*1.389
   f.box(u,1.024,-4.016,1.367,.859,.021,silver)
   for(let k of [-1,1])f.box(u+.166*k,1.122,-3.98,.051,.041,.066,jetBlack)
   f.item('取餐位 · '+n%2,u,2.163,-4.094,0,1,33)
  }
  f.box(0,3.008,-1.919,9.101,1.031,4.763,h)
  graphic(g,f,menus[j],3.039,.522,5.866,.764,j===2)
  let d=desk(w,g,x,y,z,a,6.074,'~6 取餐|PICK UP',j,h)
  for(let u=-1;u<=1;u++){
   d.item('取餐位 · '+(u+1)%2,u*1.436,1.166,0,0,.819,27)
   for(let i of [-1,1])d.item('食器 · '+(j+1)%4,u*1.436+i*.337,1.461,.103,0,.847,31)
   d.box(u*1.435,1.427,.441,1.43,.564,.024,0x90c4c3,25)
   d.box(u*1.434,1.728,0,1.439,.055,.965,brass)
  }
 }
 for(let j=0;j<6;j++)supper(F,17.053,-14.766+j*5.726,j,pi/2)
 for(let j=0;j<4;j++){
  supper(F,9.009,-3.184+j*4.271,j+1,.13)
  supper(F,-8.427,-6.132+j*4.866,j+2,-.26)
 }
 for(let j=0;j<4;j++)supper(F,-18.829,-5.707+j*4.156,j,0)
 for(let [u,z] of [[-13.04,13.947],[-11.069,17.876],[9.623,-15.442],[4.785,-14.376],[1.288,-11.811]])supper(F,u,z,1,.037)
 for(let j=0;j<5;j++){
  const a=.102*sin(j),x=246.981,z=3.694+5.721*j
  g.rod(V(x,y+3.821,z),V(x,y+2.661,z),.013,silver,6,4)
  g.cyl(x,y+2.559,z,.367,.327,j%2?melon:brass,6,16,.099)
  g.cyl(x,y+2.388,z,.319,.012,glow,27,16,.304)
 }
}
const jetBlack=0x202633

function framework(w,g,t){
 const {y,H,i}=t
 const ceiling=y+H-.418,upper=y>=5
 for(let [x,z] of [[222.617,6.871],[235.83,6.144],[222.045,26.553],[233.41,26.82]]){
  g.cyl(x,y+H*.5,z,.234,H,0x6d727f,6,9,.221)
  g.cyl(x,y+.243,z,.332,.447,night,6,9,.303)
  for(let h of [.391,H-1.08,H-.847])g.ring(x,y+h,z,h===.391?.326:.24,.036,i%2?melon:soda,27,14,1,5)
  for(let s of [-1,1])g.rod(V(x,y+H-.882,z),V(x+s*.971,ceiling,z),.071,night,6,6)
  w.block(y,x,z,.306)
 }
 const line=(x,X,z,Z,accent)=>{
  const width=abs(x-X)+.147,d=abs(z-Z)+.147
  const ox=(x+X)*.5,oz=(z+Z)*.5
  g.box(ox,ceiling-.138,oz,width,.246,d,night,6)
  g.box(ox,ceiling-.284,oz,width-.058,.066,d-.058,accent,27)
  const n=round(max(width,d)/2.091)
  for(let j=0;j<n;j++){
   let u=mix(x,X,(j+.5)/n),v=mix(z,Z,(j+.5)/n)
   g.cyl(u,ceiling-.317,v,.127,.201,night,6,8)
   g.cyl(u,ceiling-.418,v,.097,.031,glow,27,8)
  }
 }
 for(let [j,z] of [4.21,7.5,28.568,34.792,37.428].entries())line(211.31,248.717,z,z,j%2?glow:i%2?0xf4a389:0x93c8ed)
 for(let x of [211.741,222.331,236.839,245.952])line(x,x,8.321,27.971,i===2?peach:glow)
 for(let k=0;k<13;k++){
  const z=-1.341+3.293*k
  const v=k%2?0x745e79:0x535267
  const ceilingBeam=(x,X)=>g.box((X+x)*.5,ceiling+.023,z,X-x,.183,.198,v,6)
  if(k<3||k>9)ceilingBeam(211.48,248.57)
  else{ceilingBeam(211.48,213.199);ceilingBeam(!i||i===4?220.14:236.14,248.57)}
 }
 if(y===-5){
  desk(w,g,238.522,y,32.071,-pi*.045,5.727,'~6 包装与结算|GIFT WRAP',1,plum)
  desk(w,g,222.622,y,3.394,0,5.013,'~7 换物台|SWAP MEET',0,inkBlue)
  const f=display(w,g,222.589,y,3.391)
  f.item('漫潮社 · 立牌组0',-.972,1.154,0)
  f.item('漫潮社 · 摊位刊物2',.087,1.154,0)
  for(let z of [9.405,15.652,22.423,29.017]){
   for(let x of [224.41,232.63]){
    const j=round(z)%3,flank=x>230?1:-1
    const A=display(w,g,x,y,z,pi/2)
    for(let s of [-1,1])A.box(s*1.437,3.536,0,.019,1.824,.019,silver)
    A.box(0,2.754,0,3.551,.584,.128,editions[j][1])
    A.sign(editions[j][0],0,2.761,.074,3.412,.527,editions[j][4],editions[j][3])
    A.box(0,2.462,0,3.618,.047,.231,editions[j][2],27)
   }
  }
  rack(w,g,t,239.462,28.023,pi,6.967,1)
  const f2=display(w,g,239.461,y,28.196)
  for(let i=-1;i<2;i++)blockPoster(w,g,239.4+i*1.743,y+1.507,28.206,0,i+1,1.479,2.676)
 }else if(!upper){
  const A=desk(w,g,225.491,y,26.284,0,5.625,'~6 结算与寄存|CHECK OUT',1,night)
  A.item('漫潮社 · 立牌组2',-.759,1.162,.011)
  A.scan('potted_plant_02',-1.498,1.163,.032,.365)
  for(let i=-1;i<2;i++)blockPoster(w,g,221.879+i*.441,y+1.375,10.601,pi,i+1,.402,.896)
  for(let j=0;j<4;j++){
   const a=j*tau/4-.26
   g.rod(V(228.968+2.861*cos(a),3.942,18.41+2.861*sin(a)),V(229.3+5.176*cos(a),4.85,18.41+9.372*sin(a)),.025,silver,6,6)
  }
 }else{
  for(let j=0;j<6;j++){
   const a=j*tau/6
   const x=229.3+cos(a)*6.569,z=18.41+sin(a)*10.449
   g.rod(V(x,ceiling-.061,z),V(x,ceiling-.636,z),.016,silver,6,5)
   g.cyl(x,ceiling-.681,z,.296,.222,night,6,14,.156)
   g.cyl(x,ceiling-.792,z,.239,.021,i%2?peach:soda,27,12)
  }
 }
}

export function inkTide(w,levels){
 printTemplates(w)
 for(let t of levels){
  w.chunk(t.layer,'漫潮社 · '+t.code+' '+t.title+'陈列',g=>{
   if(t.i<5)framework(w,g,t)
   if(t.i<2)collector(w,g,t)
   if(t.i===2||t.i===4)fashion(w,g,t)
   if(t.i===3)kitchens(w,g,t)
   if(t.i===5)tideFair(w,g)
  },{retail:'IT',mall:true,dist:131})
 }
}
