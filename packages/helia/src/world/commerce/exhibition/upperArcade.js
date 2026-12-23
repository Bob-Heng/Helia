// Stacked galleries along the atrium. Each public level has a different
// plan. The central bridge line at x = -126.5 stays completely open.
import {V,P,pi,tau,sin,cos,samples,max,min,abs,hypot,mix,tint,round,floor,rng} from '../../../core/geo.js'
import {display} from './printMarket.js'
import {rail,dressed,supper,desk} from './studioKit.js'
import {merchandise} from './smallGoods.js'
import {shopFrame,slab,roundRect,bead,circle,glow,black,oak,brass,pale,chalk,cream} from '../retailKit.js'
const teal=0x28534d,mint=0x82ac93,ocean=0x285569,saffron=0xe4a858,plaster=0xf3e8cf,wood=0x905231,tea=0x715643,coal=0x1e2d30,gold=0xbe874a,rose=0xb96647,navy=0x303a50
const skins=[plaster,teal,rose,navy,wood,mint,black]
function flat(g,F,x,z,w,d,h,c,k=28,r=.535,trim=gold){
 const a=roundRect(x-w*.5,x+w*.5,z-d*.5,z+d*.5,r).map(([u,v])=>{
  const q=F.p(u,0,v)
  return [q.x,q.z]
 })
 const y=F.p(0,0,0).y+.008
 slab(g,h+y,a,[],c,k,h<.122?h-.003:h-.021,c,6,trim)
 bead(g,a,h+y+.002,.012,trim,6,5)
}
function vertical(g,p,y,h,r,c,k=6,n=12,f=r){
 g.cyl(p.x,p.y+y,p.z,r,h,c,k,n,f)
}
function framed(w,g,x,y,z,a,id,W,H,depth=.126){
 const F=display(w,g,x,y,z,a)
 F.box(0,0,0,W+.097,H+.107,depth,black)
 F.box(0,0,depth*.48,W+.065,H+.065,.046,brass)
 F.box(0,0,depth*.5+.019,W,H,.041,silk,13)
 F.cover(0,0,depth*.5+.042,W*.909,H*.931,id)
 return F
}
const silk=0xf9eed5
function sculpture(w,g,x,y,z,r,h,id){
 const c=[teal,rose,gold,ocean][id%4],dark=tint(c,.467)
 const top=.386
 g.cyl(x,y+.196,z,r,.373,dark,23,36,r*.998)
 g.cyl(x,y+.365,z,r+.014,.042,brass,6,36)
 g.ring(x,y+.238,z,r,.023,glow,27,41,1,5)
 w.block(y,x,z,r+.044)
 const point=(j,t,v)=>{
  const a=t*tau*(.75+.171*j)+pi*j*.631
  const q=r*(.18+.541*sin(t*pi)+.145*cos(a*3))+.307*r*v
  return V(x+q*cos(a),y+top+h*t+.144*sin(a)*v*sin(t*pi),z+q*sin(a))
 }
 for(let j=0;j<3;j++){
  g.grid(42,4,(u,v)=>point(j,u,v),j===2?brass:j?c:dark,6)
  for(let s of [0,1])g.tube(samples(44,t=>point(j,t,s)),.024,s?glow:brass,s?27:6,6)
 }
}
function signage(F,w,H,label,c=teal){
 const W=min(w,4.224)
 F.box(0,H,0,W+.167,.577,.086,c)
 F.sign(label,0,H,.054,W,.493,'#f6ebd2',c===teal?'#28534d':'#3d3021')
 F.box(0,H-.319,0,W+.231,.037,.191,glow,27)
}
function plinth(w,g,y,x,z,a,id,W,n,c){
 const F=display(w,g,x,y,z,a)
 flat(g,F,0,0,W,1.142,.852,c,23,.326,wood)
 F.block(0,0,W+.04,1.193)
 for(let i=0;i<n;i++)merchandise(F,id,(i+.5-n/2)*W/n,.872,0,i,0,.942)
 for(let s of [-1,1]){
  F.glass(0,1.194,.511*s,W-.083,.626)
  F.box(0,1.513,.507*s,W-.045,.061,.037,brass)
  F.box(0,.73,.557*s,W-.242,.038,.044,saffron,27)
  F.box(0,.223,.573*s,W-.387,.023,.036,wood)
  F.box(s*(W*.5-.063),1.181,0,.057,.662,1.041,brass)
 }
 F.box(0,1.517,0,W-.142,.031,.998,0x94b9ba,25)
 return F
}
function bench(w,g,y,x,z,a,L,velour,arms=true){
 const F=display(w,g,x,y,z,a)
 F.box(0,.215,0,L-.197,.374,.526,tea,4)
 F.box(0,.419,0,L,.137,.728,velour,28)
 F.box(0,.621,-.314,L,.567,.142,wood,4)
 F.box(0,.738,-.226,L-.063,.394,.091,velour,28)
 F.box(0,.945,-.316,L,.053,.161,gold)
 if(arms)for(let s of [-1,1]){
  F.box(s*(L/2-.044),.545,.154,.082,.242,.352,gold)
  F.box(s*(L/2-.044),.669,0,.114,.067,.631,tea,4)
 }
 F.block(0,0,L+.026,.825)
 ;(w.lounge??=[]).push({x,y,z,a:-a,L})
 return F
}
function island(w,g,t,x,z,a,label,c,kind){
 const {y,H}=t,F=display(w,g,x,y,z,a)
 flat(g,F,0,0,8.943,4.063,.041,0xd1af78,23,1.68,brass)
 const s=desk(w,g,x,y,z,a,5.886,label,kind,c)
 for(let i=-1;i<=1;i++)merchandise(s,kind,1.402*i-.421,1.157,0,i+1)
 const pos=F.p(.241,0,-1.076)
 ;(w.cashiers??=[]).push({x:pos.x,y,z:pos.z,a:-a,label})
 for(let j of [-1,1]){
  const u=3.411*j,O=F.p(u,0,0)
  vertical(g,O,.515,.944,.523,wood,4,20,.462)
  vertical(g,O,1.007,.101,.556,c,23,20)
  F.block(u,0,1.026,1.032)
  F.scan('potted_plant_02',u,1.063,0,.984,j*.572)
  for(let s of [-1,1])F.box(u,1.83,.528*s,.062,3.555,.056,brass)
 }
 const profile=(a,h,r=0)=>F.p((3.889+r)*cos(a),h,(1.295+r)*sin(a))
 for(let j=0;j<4;j++){
  const curve=samples(56,u=>profile(tau*u,2.863+.134*j,.072*j))
  g.tube(curve,j===0?.043:.066,j?c:glow,j?6:27,7,true)
 }
 for(let j=0;j<30;j++){
  const a=j*tau/30
  g.rod(profile(a,2.874),profile(a+.089,3.259,.211),.022,gold,6,5)
 }
}
// Jewellery and small editions. Open vitrines follow one facade while the
// studios occupy the rear wall. Wall paintings face the skylit passage.
function craft(w,g,t,tenant){
 const {y}=t
 for(let row of [
  [-175.32,-36.78,0,11.717,5.683,'~7 玉川|RIVER JADE',2,0,2],
  [-148.263,-36.819,0,18.991,5.677,'~4 釉色试验室|Glaze lab',1,6,1],
  [-123.417,-36.459,0,12.624,5.764,'~2 林间细工|FILIGREE',2,7,0],
  [-110.909,-36.452,0,10.414,5.794,'~1 拈花|CROCUS',5,2,2],
  [-186.623,-24.389,-pi/2,14.466,6.033,'~2 黑胶与纸|PRESSINGS',8,4,0],
  [-101.031,-24.687,pi/2,16.632,5.966,'~3 岸边艺廊|STRAND',0,1,3]
 ])tenant(w,g,t,...row)
 for(let [j,z] of [-10.55,-4.358,2.449].entries()){
  plinth(w,g,y,-187.961,z,-pi*.466,1+j%2,4.273,3,j%2?teal:pale)
  plinth(w,g,y,-99.612,z,pi*.463,2+j%2,4.154,3,j%2?rose:navy)
 }
 for(let i=0;i<5;i++){
  const x=-176.114+15.952*i,X=x+6.011
  const z=8.201
  const F=display(w,g,x,y,z,pi)
  F.box(0,1.435,0,6.413,2.861,.152,i%2?tea:plaster,13)
  F.block(0,0,6.433,.198)
  for(let j=-1;j<=1;j++)framed(w,g,x+j*1.883,y+1.511,z-.156,pi,(i*3+j+1)%12,1.604,2.192)
  F.box(0,2.925,.241,6.548,.082,.776,tea,4)
  F.box(0,2.868,.512,6.19,.034,.057,glow,27)
  plinth(w,g,y,x,6.538,pi,i%2?2:1,4.718,3,i%2?black:pale)
  if(i<4)bench(w,g,y,X+.456,8.452,pi,3.578,teal)
 }
 for(let i=0;i<5;i++){
  const x=-181.331+i*18.049
  if(i!==2)sculpture(w,g,x,y,-15.593,.825,2.099,i)
 }
 for(let j=0;j<3;j++)plinth(w,g,y,-158.257+j*13.644,-15.065,0,2,4.832,3,j%2?plaster:teal)
 island(w,g,t,-181.837,-33.125,-.084,'~4 小金工|stella',navy,2)
}
function garments(w,g,t,tenant){
 const {y}=t
 for(let row of [
  [-174.819,-36.273,0,14.332,6.152,'~6 远行者|RAMBLER',12,4,3],
  [-148.506,-36.552,0,18.301,5.915,'~1 云纺|nuage',12,1,0],
  [-118.528,-36.291,0,20.73,6.177,'~3 逐风|CURRENT',12,3,3],
  [-186.343,-19.184,-pi/2,22.633,6.542,'~4 枝与叶|Botanica',12,0,1],
  [-101.691,-24.569,pi/2,14.923,6.213,'~0 吟游|SONNET',6,2,2]
 ])tenant(w,g,t,...row)
 for(let j=0;j<2;j++){
  const a=j?-.027:.042
  const x=j?-111.323:-168.644
  const f=display(w,g,x,y,7.477,pi+a)
  for(let i=-4;i<=4;i++){
   let u=i*3.027
   if(i%3===0)dressed(f,u,1.228,abs(i)+j,.173*sin(i))
   else rail(f,u,0,j*2+abs(i),.3*sin(i*.78))
   if(i%3===0)f.box(u,1.591,-.621,2.234,3.092,.136,j?navy:teal)
   if(i%3===0)f.block(u,-.621,2.245,.161)
  }
 }
 for(let k=0;k<2;k++){
  const f=display(w,g,k?-101.217:-186.49,y,-1.061,k?-pi/2:pi/2)
  for(let j=-1;j<=1;j++){
   rail(f,j*3.041,0,j+2+k,.087)
   dressed(f,j*2.237,3.023,j+3*k+2,pi+.283*j)
  }
 }
 island(w,g,t,-145.726,6.974,.011,'~7 沙罗|SILK ROAD',rose,6)
 for(let j=0;j<5;j++){
  let x=-180.675+17.986*j
  if(j%2)bench(w,g,y,x+3.086,-14.928,0,3.46,rose)
  else{
   const f=display(w,g,x,y,-14.714)
   for(let k=-1;k<=1;k++)dressed(f,k*1.446,0,j+k+1,k*.281)
  }
 }
}
function salon(w,g,t,x,z,a,i,label){
 const y=t.y,F=display(w,g,x,y,z,a),{box,p,block}=F
 const c=[teal,navy,wood,mint,rose][i%5]
 flat(g,F,0,0,10.049,5.873,.025,i%2?0xcda777:sky,28,.617,tea)
 F.box(0,1.613,-2.802,10.023,3.213,.19,c,4)
 F.block(0,-2.807,10.051,.221)
 F.box(0,3.207,-1.163,10.227,.088,3.839,tea,4)
 for(let j=-4;j<=4;j++)box(j*1.109,3.154,-1.322,.086,.127,3.16,silk,27)
 for(let j of [-1,1]){
  const u=j*4.891
  F.box(u,1.583,-2.008,.173,3.152,1.512,wood,4)
  F.block(u,-2.008,.197,1.522)
  F.box(u,1.512,-1.201,.089,2.945,.077,pale,27)
  const q=p(3.993*j,1.558,-2.597)
  framed(w,g,q.x,q.y,q.z,a,(i+j+7)%12,1.183,1.676)
 }
 F.sign(label,0,2.731,-2.692,3.084,.458,'#efdfc4','#39483f')
 for(let j=-1;j<=1;j++){
  let u=j*1.882
  F.box(u,.362,-2.16,1.824,.698,.746,oak,4)
  F.box(u,.721,-2.167,1.866,.063,.769,cream,23)
  F.block(u,-2.144,1.888,.794)
  merchandise(F,[8,1,11,4][(i+j+4)%4],u,.759,-2.193,i+j)
 }
 for(let j=0;j<2;j++){
  let u=(j-.5)*4.714
  const q=p(u,0,.139)
  bench(w,g,y,q.x,q.z,a,2.361,j?c:tea)
  flat(g,F,u,1.282,1.438,.953,.478,cream,23,.282,tea)
  F.block(u,1.282,1.49,.972)
  merchandise(F,j?4:0,u,.495,1.244,j+i,0,.774)
  const X=p(u,1.415,1.283)
  g.rod(P(X,0,1.768,0),P(X,0,.799,0),.013,brass,6,5)
  vertical(g,X,.749,.419,.393,gold,6,14,.12)
  vertical(g,X,.554,.021,.34,glow,27,14)
 }
 for(let j of [-1,1]){
  const u=j*4.446
  F.scan(i%2?'chinese_armchair':'modern_arm_chair_01',u,.041,.668,.881,j*.318)
  F.block(u,.669,.923,.991)
  F.scan('potted_plant_02',u,.04,1.837,1.232,.122)
  F.block(u,1.826,.446,.465)
 }
}
const sky=0xacb8aa
function living(w,g,t,tenant){
 const {y}=t
 for(let row of [
  [-173.74,-36.851,0,13.204,5.663,'~7 岸木|KISHI',1,4,2],
  [-147.881,-36.412,0,17.281,5.735,'~1 见山器物|HILLSIDE',4,0,3],
  [-124.719,-36.268,0,11.558,5.886,'~6 灯塔|BEACON',11,7,1],
  [-111.371,-36.779,0,11.254,5.926,'~3 声学研究室|SOUND ROOM',8,3,0]
 ])tenant(w,g,t,...row)
 for(let [i,x] of [-184.638,-169.001,-151.916,-135.443,-118.874,-104.053].entries()){
  salon(w,g,t,x,i===0||i===5?6.241:6.896,pi,i,['~7 围炉|Hearth','~2 椅之间|SIT','~4 镇纸|Paperweight','~1 松间|Pine','~3 听雨|SOUND','~0 望月|Luna'][i])
 }
 for(let s of [-1,1]){
  const x=s===1?-101.336:-186.152
  for(let [j,z] of [-28.111,-13.253].entries())salon(w,g,t,x,z,s*pi/2,(s+1)*2+j,j?'~4 沐光|soft lights':'~3 小筑|CABIN')
  for(let i=0;i<3;i++){
   const X=-144+36.937*s
   plinth(w,g,y,X,-9.783+4.752*i,pi*.5,i?4:1,3.937,3,i%2?teal:silk)
  }
 }
 for(let j=0;j<4;j++)plinth(w,g,y,-174.722+j*20.179,-14.862,.037*j,j%2?11:4,4.499,3,j%2?mint:tea)
}
function stack(w,g,x,y,z,a,width,style,back=true){
 const F=display(w,g,x,y,z,a)
 const c=[wood,teal,tea,navy][style%4],skin=style%2?plaster:gold
 const count=max(1,round(width/1.352))
 const W=width/count,H=2.298+.091*(style%2)
 for(let i=0;i<count;i++){
  const d=(i+.5-count*.5)*W
  F.box(d,H/2,0,W-.017,H,.094,tea,4)
  F.box(d-W*.5,.496*H,0,.046,H,.676,c,4)
  for(let j=0;j<=5;j++){
   const q=.241+j*.387
   F.box(d,q,0,W,.051,.728,c,4)
   F.box(d,q-.029,.335,W-.066,.018,.052,skin,27)
   if(j===5)continue
   const k=(i+j+style)%3
   merchandise(F,0,d,q+.032,.172,k,0,min(1,W*.73))
   if(back)merchandise(F,0,d,q+.034,-.172,2-k,pi,min(1,W*.73))
  }
 }
 F.box(width*.5,H*.5,0,.046,H,.684,c,4)
 F.box(0,H,0,width+.116,.126,.827,c,4)
 F.box(0,.144,0,width+.064,.248,.762,c,4)
 F.block(0,0,width+.117,.872)
 return F
}
function longTable(w,g,y,x,z,a,n){
 const F=display(w,g,x,y,z,a)
 const length=n*1.427+.406
 flat(g,F,0,0,length,1.488,.791,0xad7043,4,.279,brass)
 F.block(0,0,length+.041,1.486)
 for(let i=0;i<n;i++){
  let u=(i+.5-n*.5)*1.427
  for(let s of [-1,1]){
   const t=u+.306*s
   F.cover(t,.817,s*.493,.184,.265,(i*2+s+6)%12,pi*.5)
   F.box(t,.809,s*.493,.195,.012,.281,plaster,13)
   F.box(t-.24*s,.819,s*.498,.109,.039,.219,black)
   F.box(t-.24*s,.84,s*.498,.097,.012,.202,ocean)
   const q=F.p(u,0,s*1.214)
   bench(w,g,y,q.x,q.z,s>0?a+pi:a,.634,i%2?teal:wood,false)
  }
  const p=F.p(u,0,0)
  vertical(g,p,1.056,.542,.015,gold,6,8)
  vertical(g,p,1.271,.212,.261,teal,6,18,.105)
  vertical(g,p,1.165,.027,.221,paper,27,14)
 }
}
const paper=0xffefc6
function bookstore(w,g,t){
 const y=t.y
 for(let q of [
  [-176.944,-41.865,0,14.283,0],[-148.247,-41.877,0,17.117,1],[-112.573,-41.684,0,13.213,3],
  [-191.927,-21.956,-pi/2,23.734,1],[-96.076,-21.566,pi/2,22.691,0]
 ])stack(w,g,q[0],y,q[1],...q.slice(2),false)
 for(let s of [-1,1]){
  const x=s===-1?-185.506:-102.533
  for(let j=0;j<4;j++)stack(w,g,x,y,-28.351+j*3.574,.087*s,7.319,j)
  const C=display(w,g,x,y,-33.719)
  C.box(0,2.651,0,6.812,.615,.183,teal)
  C.sign(s<0?'~2 岛史与地理|HISTORY':'~7 美术与设计|ARTS',0,2.658,.104,6.581,.543,'#f3e4cb','#265040')
  for(let k of [-1,1])C.box(k*3.031,3.421,0,.036,1.279,.029,brass)
 }
 // Low stacks trace arcs around the island reading room.
 for(let j=0;j<2;j++){
  const x=j?-145.147:-173.378,z=-3.425
  for(let k=0;k<9;k++){
   const a=tau*k/10+.227
   if([0,5,8].includes(k))continue
   stack(w,g,x-10.34*sin(a),y,z+8.224*cos(a),a,3.936,k+j)
  }
  longTable(w,g,y,x,z,0,6)
  g.ring(x,y+3.311,z,5.747,.091,brass,6,48,.675,6)
  g.ring(x,y+3.214,z,5.753,.049,glow,27,48,.675,6)
  for(let u=0;u<6;u++){
   let a=u*tau/6,X=x+cos(a)*5.747,Z=z+sin(a)*3.879
   g.rod(V(X,y+3.313,Z),V(X,y+4.141,Z),.026,black,6,5)
  }
 }
 longTable(w,g,y,-145.259,-36.681,.017,8)
 for(let j=0;j<5;j++)stack(w,g,-118.492+j*4.134,y,-2.08,pi/2-.117,8.343,j+1)
 const F=desk(w,g,-135.167,y,-13.806,.229,7.912,'~1 云廊书店|SKYWAY BOOKS',2,teal)
 for(let j=-1;j<=1;j++)merchandise(F,0,1.631*j-.492,1.163,0,j)
 const q=F.p(.413,0,-1.211)
 w.cashiers.push({x:q.x,z:q.z,y,a:-.229,label:'云廊书店'})
 for(let [x,z,a,label] of [[-151,-34.019,pi,'~1 城市阅览室|READING ROOM'],[-111.111,3.761,pi,'~4 童书角|little books'],[-174.347,6.421,0,'~2 流动书会|BOOK CIRCLE']]){
  const f=display(w,g,x,y,z,a)
  signage(f,4.16,3.231,label)
  f.sign(label,0,3.232,-.066,4.16,.492,'#f6ebd2','#28534d',true)
  for(let s of [-1,1])f.box(s*1.68,3.756,0,.031,.837,.033,brass)
 }
 // A single public line across two streets. The shop starts outside the
 // edge stripe and the bridge stays open when the bookshop is quiet.
 for(let s of [-1,1]){
  const x=-126.5+s*2.212
  g.box(x,y+.022,-16.748,.047,.018,53.376,brass,6)
  g.box(x+.196*s,y+.021,-16.748,.237,.013,53.292,teal,13)
 }
 for(let z of [-39.496,-12.541,6.588]){
  g.way({code:'B2',title:'云帆中心',sub:'Cloudsail',dir:'up',tone:'bronze'},-126.5,y+3.169,z,3.637,.597,0,
  {code:'C2',title:'千叶市集',sub:'Canopy Market',dir:'up',tone:'bronze'})
  for(let s of [-1,1])g.box(-126.5+s*1.398,y+3.756,z,.024,.754,.032,brass,6)
 }
}
function harbour(w,g,t,tenant){
 const y=t.y
 for(let row of [
  [-175.714,-36.697,0,10.814,5.191,'~2 煮海|SALT',4,0,4],
  [-149.331,-36.438,0,16.781,5.119,'~1 榴园酒家|LIU',1,2,0],
  [-120.966,-36.171,0,15.644,5.575,'~3 鹿与麦|MALT',7,4,1],
  [-185.133,-23.16,-pi/2,18.627,5.617,'~4 柚子厨房|Pomelo',7,5,2],
  [-102.19,-22.755,pi/2,17.562,5.949,'~7 叶记小馆|YEH',4,4,4]
 ])tenant(w,g,t,...row)
 const F=display(w,g,-144,y,0)
 for(let s of [-1,1]){
  const u=s*26.636
  for(let j=-2;j<=2;j++)for(let k=0;k<3;k++){
   let a=k===2?.102:-.137,x=u+j*5.379,z=5.671-k*5.921
   if(abs(x)>=36.79&&k===0||x>31&&k===0)continue
   supper(F,x,z,abs(j+k+s),a+pi/2)
   const p=F.p(x,0,z)
   vertical(g,p,2.824,.344,.398,k%2?brass:teal,6,14,.167)
   vertical(g,p,2.652,.022,.361,glow,27,14)
   vertical(g,p,3.482,1.331,.013,black,6,5)
  }
  island(w,g,t,-144+20.7*s,-11.153,-s*.094,s>0?'~0 柚子气泡|YUZU':'~4 咖啡豆仓|Roast',s>0?rose:wood,s>0?7:4)
 }
 // Long open servery. A continuous working aisle separates ovens and
 // pickup. There is a full opening at either end.
 const galley=display(w,g,-144,y,-3.26)
 flat(g,galley,0,0,24.976,7.443,.042,0xd2b581,23,3.065)
 for(let j=0;j<3;j++){
  const x=(j-1)*7.213
  const p=galley.p(x,0,2.173)
  const f=desk(w,g,p.x,y,p.z,0,6.486,['~3 海湾炭炉|CHARCOAL','~7 时雨面家|SHIGURE','~1 艇仔粥|CONGEE'][j],j,j===1?rose:teal)
  for(let i=-1;i<=1;i++){
   for(let k=0;k<3;k++){
    const u=x+i*2.186-.417+(k-1)*.422
    galley.item('食器 · '+(i+j+k+4)%4,u,1.159,2.253,.053*k,.863)
    if(k===2)continue
    galley.item('取餐位 · '+(k+j)%2,u-.387,1.146,-1.543,0,.619,21)
   }
   galley.box(x+i*2.203,1.681,2.25,1.958,.049,.629,gold)
   galley.box(x+i*2.203,1.423,2.582,1.932,.526,.037,0x90c4c3,25)
   galley.box(x+i*2.208,.621,-1.517,2.147,.989,1.247,0x8a938e)
   galley.box(x+i*2.209,1.1,-1.528,2.216,.124,1.266,coal)
   for(let v of [-1,1])galley.box(x+i*2.203+v*.434,.716,-.871,.692,.574,.046,black)
  }
  galley.block(x,-1.517,6.668,1.311)
  galley.box(x,2.869,-1.597,6.702,.564,1.417,black)
  galley.box(x,2.607,-1.295,6.107,.064,.757,glow,27)
  galley.box(x,3.638,-1.633,1.844,1.096,.961,tea)
  w.cashiers.push({x:p.x,z:p.z-1.201,y,a:0,label:'食集'})
 }
 for(let x of [-10.825,10.825])for(let u of [-1.487,2.117])galley.box(x,1.784,u,.174,3.48,.173,brass)
 for(let v of [-2.763,3.106])galley.box(0,3.029,v,22.576,.322,.256,teal)
 for(let j=-25;j<=25;j++){
  const v=.487*j
  galley.box(v,3.321+.173*sin(3*v),.268,.196,.261,6.48-.009*v*v,j%4?oak:brass,4)
 }
 for(let j=-2;j<=2;j++)supper(F,j*4.54,5.398,j+3,.07+pi/2)
 for(let j=-1;j<=1;j++)supper(F,j*5.244,-13.096,j+3,.193+pi/2)
}
// A hand-built sectional model, one part of the rotating architecture show.
// It relates the copper sail to the roof, marketplace and public promenades.
function study(w,g,t,x,z){
 const y=t.y,F=display(w,g,x,y,z)
 flat(g,F,0,0,10.461,6.18,.877,0xb09c7a,23,.513,teal)
 F.block(0,0,10.478,6.195)
 F.box(0,.889,0,10.051,.049,5.722,0x659998,6)
 const seed=rng(54821)
 for(let i=-3;i<=3;i++)for(let j of [-1,1]){
  const u=i*1.407+.083*j,v=.987*j+.106*cos(i)
  F.box(u,.941,v,1.296,.064,1.383,0xd4c193)
  const n=1+floor(seed(1,6))
  for(let k=0;k<n;k++){
   const H=.082+.096*seed()
   const X=u+seed(-.486,.486),Z=v+seed(-.476,.476)
   if(abs(X-u)<.38&&abs(Z-v)<.39)continue
   vertical(g,F.p(X,0,Z),.982+H*.5,H,.043,wood,4,5)
   vertical(g,F.p(X,0,Z),.944+H*1.269,H,.128,mint,9,6,.029)
  }
  const H=.478+seed()**1.326*1.118
  for(let k=0;k<round(H/.104);k++){
   F.box(u+.055*sin(k*.62),1.029+.104*k,v,.584-.014*k,.102,.71-.017*k,silk,23,k*.058*j)
   F.box(u+.055*sin(k*.62),1.067+.104*k,v,.633-.015*k,.037,.753-.017*k,teal,6,k*.058*j)
  }
  if(i<3)F.box(u+.684,1.233,v,.967,.058,.152,gold)
  if(j>0&&i%2)F.box(u,1.198,0,.196,.058,1.918,brass)
 }
 F.sign('~2 城市的剖面|A   CITY   IN   SECTION',0,.487,3.107,3.339,.435,'#f5dec1','#2b3d3c')
}
function forum(w,g,t){
 const {y}=t
 study(w,g,t,-147.197,-6.391)
 for(let [i,x] of [-176.899,-151.717,-114.917].entries()){
  const F=display(w,g,x,y,-39.881)
  F.box(0,1.761,0,13.52,3.514,.226,i%2?teal:plaster,13)
  F.block(0,0,13.576,.284)
  for(let k=-2;k<=2;k++){
   framed(w,g,x+2.57*k,y+1.823,-39.667,0,(i*5+k+2)%12,2.175,2.874)
   F.box(k*2.572,3.592,.566,.207,.323,.283,ink)
   F.box(k*2.572,3.405,.563,.176,.048,.231,glow,27)
  }
  bench(w,g,y,x+1.68,-36.173,pi,3.993,i%2?rose:tea)
 }
 for(let s of [-1,1]){
  const X=-144+40.619*s
  for(let i=0;i<4;i++){
   sculpture(w,g,X,y,-28.373+i*6.821,1.246,2.411+.154*i,i+(s>0?2:0))
  }
 }
 for(let j=-2;j<=2;j++){
  const x=-144+j*15.691
  if(j!==0){
   const F=display(w,g,x,y,-5.358,.096*j)
   F.box(0,1.598,0,9.421,3.143,.259,j%2?tea:plaster,13)
   F.block(0,0,9.473,.278)
   for(let s of [-1,1])for(let k=-1;k<=1;k++){
    const p=F.p(k*2.998,1.642,s*.181)
    framed(w,g,p.x,p.y,p.z,.096*j+(s>0?0:pi),(7+j*5+k+12*3+(s>0?5:0))%12,2.143,2.693)
   }
  }
  bench(w,g,y,x,1.78,pi,5.13,teal)
 }
 const f=desk(w,g,-140.521,y,-14.091,pi,5.171,'~1 城市艺场|ART FORUM',1,wood)
 merchandise(f,0,-.729,1.161,0,1)
}
const ink=0x253634
export function upperArcade(w,g,t,tenant){
 if(t.i===3)craft(w,g,t,tenant)
 if(t.i===4)garments(w,g,t,tenant)
 if(t.i===5)living(w,g,t,tenant)
 if(t.i===6)bookstore(w,g,t)
 if(t.i===7)harbour(w,g,t,tenant)
 if(t.i===8)forum(w,g,t)
}
