import {depotDisplays} from '../layout/foundryPlan.js'
import {speciality,showWindow} from './moonWindows.js'
import {V,P,polar,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
import {shopType,specialtyStock} from './display.js'
import {polyBlock} from '../../core/polygon.js'
// Display lettering, shop colour, merchandise. All businesses in the model are fictional.
export const shopNames=[
 ['~1 竹雨茶院|CHUYU TEA','#264638','#f0dbac',0],['~4 小满烘焙|soleil bakery','#ac512b','#fff0cc',1],
 ['~2 生长花园|verdure','#f3e5c9','#225636',2],['~7 山野书局|WILD PAGES','#4a3828','#ffe6ac',3],
 ['~0 汐岸|RIVAGE','#252425','#f4debe',4],['~1 云织造|YUN STUDIO','#f2dab0','#7b3321',4],
 ['~6 岛上游具|PLAY CLUB','#d4b719','#233c42',5],['~4 春日冰室|crema gelato','#eac0b4','#793635',1],
 ['~3 岩层音像|STRATA','#26343a','#ef953e',5],['~2 甜橙鲜果|mandarin','#cc5127','#fff2da',6],
 ['~5 松间饭店|PINE LODGE','#7c2b20','#ffd5a0',0],['~7 叶脉美术|FOLIA ART','#e8dec8','#644737',3],
 ['~0 序时|HEURE','#142932','#d9ad7e',7],['~0 熠光|ORA','#453535','#f1e0c9',7],
 ['~3 修理商店|WORKSHOP','#2e4948','#ffd884',5],['~3 驭风单车|VELO','#d65327','#f6e6cd',5],
 ['~1 竹里香|BAMBOO TABLE','#314534','#f2e3cb',0],['~4 榕树咖啡|cafe lanai','#4a281b','#f9dab1',0],
 ['~2 云朵棉织|cumulus','#e1d8b8','#444845',4],['~6 海湾药局|CARE   +','#146857','#f7f9dc',7],
 ['~5 南方丝行|SOUTHERN SILK','#83553c','#fce8c3',4],['~1 万籁琴行|CANTABILE','#333432','#eed9b3',3],
 ['~5 金谷食品|GOLDEN GRAIN','#214346','#fcce86',1],['~7 旧时照相馆|CAMERA OBSCURA','#1f2b31','#f8eada',5],
 ['~0 冬池|NOÈME','#eae2ce','#222923',4],['~0 云岭|ÉLAN','#41342f','#fff2d8',7],
 ['~0 之上|ARDEA','#1a332d','#ffebc9',4],['~7 瓷遇|ARGILE','#b87455','#fff5ce',7],
 ['~4 绯红花艺|floralis','#654059','#fbd3c8',2],['~1 西岸香坊|OLD QUAY','#853424','#fbe6b7',0],
 ['~3 东埠码头|DOCK EAST','#224252','#fff4df',5],['~6 周末蔬市|FARMERS HALL','#638435','#fff8df',6],
 ['~3 潮流工场|FLUX 68','#ef782f','#152d36',4],['~5 天星影社|ASTRA CINEMA','#8c342c','#ffe7a8',3],
 ['~7 潮汐档案|CITY ARCHIVE','#385364','#eae3d2',3],['~0 瑰影|CALYPSO','#663235','#efcb9d',7],
 ['~3 模型商店|FORM LAB','#e7c846','#383934',5],['~6 碧湾面房|NOODLE BAR','#294546','#f6e9d1',0],
 ['~4 远洋咖啡|bleu marine','#23576d','#f6e7c7',0],['~2 森林邮社|forest post','#2e7345','#ffffff',3],
 ['~1 回春堂|HERBAL CARE','#342719','#f0d699',7],['~4 金盏小馆|marigold','#cc8749','#fff2d8',1],
 ['~6 禾田生鲜|THE GROCERY','#747e32','#f5ebd2',6],['~0 影廊|ATELIER S','#252527','#e1c9a3',3],
 ['~0 禾川女装|MÉRIDIEN','#1e393e','#f3e1c8',4],['~0 今晖|AURELIA','#563531','#efdbb5',7],
 ['~5 惠芳绸庄|HUIFANG  SILKS','#7c2327','#ffe2a6',4],['~5 双叶扇坊|FANMAKERS','#293e32','#e6c994',5],
 ['~1 状元酥|SUN   CAKES','#d6b581','#782c1d',1],['~7 槐安文具|LARCH  &  CO.','#25435a','#faebc9',3],
 ['~3 胶片冲印|DARKROOM','#bc4936','#ffe8b9',5],['~6 光年电器|LUMEN  LAB','#f4d657','#292c2d',5],
 ['~4 柠檬塔|petit citron','#9f6044','#fff7d8',1],['~0 琥珀|AMBRE','#3f312b','#f0bb78',7],
 ['~4 半岛乐器|mezzo','#18453d','#ffdd9f',3],['~1 聚珍南货|THE   PANTRY','#423023','#f7dda5',6],
 ['~2 本色手作|casa','#bc6244','#ffe5c3',5],['~1 寄云瓷|CLOUD   VESSELS','#35515c','#eddab2',7],
 ['~7 大叶植物所|GROVE  &  CO.','#d9d7ae','#335f42',2],['~4 白鸽花园|paloma','#614446','#eebdbe',2],
 ['~6 轻帆运动|SQUALL','#b34529','#fff4ce',4],['~0 朗廷钟表|MONTRE','#1f3138','#e8b66c',7],
 ['~0 南岛|SUD','#d5ac89','#342820',4],['~3 远行装备|ALTITUDE','#50583d','#fff0c4',5],
 ['~3 水手供应社|SAIL LOFT','#273541','#f2d29a',5],['~7 海图书屋|CHARTS   &   BOOKS','#823621','#ffe5b5',3],
 ['~3 车床工场|RE:MAKE','#c17e33','#132935',5],['~4 海盐面包|marée','#3b6579','#fff3dc',1],
 ['~5 渔人小馆|CATCH   OF   DAY','#5a352c','#f0c887',0],['~6 坞区鲜铺|DOCK   GROCERY','#25756e','#fff2d2',6],
 ['~7 海玻璃|SEA GLASS','#3d7a76','#ffedca',7],['~3 灯具修理|REWIRE','#394946','#f4bd79',5],
 ['~5 月津饭庄|MOON   HOUSE','#782d20','#f7d694',0],['~1 船木茶座|QUAYSIDE  TEA','#452c20','#efcb91',0],
 ['~5 文记糕团|WEN   BAKERY','#c18b4a','#3c281b',1],['~1 长庆药房|HERBAL   SHOP','#2a3d35','#eac59d',7],
 ['~1 田家菜社|FARM   SHOP','#343c24','#ecd797',6],['~1 一方篆刻|SEALS   &   INK','#eed39c','#933c20',5],
 ['~5 绣月坊|EMBROIDERY','#582432','#ffe2b1',4],['~5 三水琴社|MUSIC  HOUSE','#1b3636','#ffe4a6',3],
 ['~3 样本书房|PROTOTYPE','#2c3142','#f1e7d3',3],['~0 留白|ESPACE','#e4dfd2','#353236',4],
 ['~2 小种子|seedling','#456c39','#f4f1cb',2],['~6 观鸟商店|BIRDWATCH','#264e43','#ffe579',5],
 ['~0 浮岛|ÎLOT','#2e2525','#f6ede1',4],['~7 信风行李|TRADEWINDS','#674828','#f8dba7',5],
 ['~6 蒸笼|DIM    SUM','#852e26','#f2e2bd',0],['~4 拐角西点|le coin','#e7d1ad','#703626',1]
]
export const retail={
 fig:[0,1,2,3,5,6,7,9,16,17,18,27,28,31,41],
 heritage:[20,10,21,23,22,19,4,33,40,11,0],
 media:[4,5,32,11,24,26,8,35,7,34],
 works:[8,14,15,30,32,36,37,38,39,2],
 luxe:[12,13,24,25,26,27,28,35,43,4],
 deco:[20,7,10,21,22,23,33,40],
 port:[14,15,38,9,30,34,37,39,42],
 food:[0,1,7,9,10,16,17,31,37,38,41,42]
}
const ink=0x242927,walnut=0x684730,oak=0xb77947,champagne=0xc19c69,shade=0x3e3327,ivory=0xf6e7ce,light=0xffdfa2
export const hex=s=>parseInt(s.slice(1),16)
export function shopFrame(g,p,a){
 let map=(u,y=0,v=0)=>V(p.x+cos(a)*u-sin(a)*v,p.y+y,p.z+sin(a)*u+cos(a)*v)
 function box(u,y,v,w,h,d,c,k=0){let b=map(u,y,v);g.box(b.x,b.y,b.z,w,h,d,c,k,a)}
 function sign(u,y,v,w,h,t,fg,bg){const b=map(u,y,v);g.sign(t,b.x,b.y,b.z,w,h,a,fg,bg)}
 return {map,box,sign}
}
const products=[0xb76838,0x784333,0xd7b486,0xe7dbbc,0x41514c,0x98661f,0x526e76,0xc99471]
export function stock(w){
 specialtyStock(w)
 for(let id=0;id<8;id++)w.template('陈设 '+id,g=>{
  let r=rng(id*2496+4647)
  // The sample bay is 2.36 by 2.85 m.
  let main=[walnut,oak,0x416b54,walnut,0xb9a07b,ink,0x5d8956,champagne][id]
  g.box(0,1.53,-.23,2.44,3.06,.15,id===7?0xe3c9a2:id===4?0xc1ac91:shade,id===7?23:4)
  for(let s of [-1,1])g.box(s*1.2,1.49,.032,.075,2.98,.52,main,4)
  g.box(0,.3,.16,2.39,.6,.86,main,id===7?23:4)
  if(id===4){
   // hanging rail and folded garments
   g.box(0,2.52,.29,2.41,.055,.061,champagne,6)
   for(let i=0;i<9;i++){
    let x=(i-4)*.24,col=products[(i+2)%8]
    g.rod(V(x,2.5,.25),V(x,2.29,.25),.015,champagne,6,4)
    g.box(x,1.76,.29,.161,1.04,.51,col,28,.27)
    g.box(x-.026,2.1,.29,.189,.24,.68,tint(col,.92),28,.27)
   }
   return
  }
  let N=id===6?3:id===3?5:id===7?2:4,h=2.26/N
  for(let i=0;i<N;i++){
   let y=.62+i*h
   g.box(0,y,.14,2.35,.079,.68,id===7?ivory:main,id===7?23:4)
   g.box(0,y-.044,.42,2.25,.027,.044,0xffd887,5)
   if(id===3){
    for(let j=0;j<19;j++){
     let x=(j-9)*.116,H=r(.24,.379)
     let col=products[floor(r(0,8))]
     g.box(x,y+.047+H*.5,.215,.102,H,.27,col)
     g.box(x,y+.15,.354,.087,.029,.006,r()>.5?ivory:ink)
    }
   }else if(id===5){
    for(let j=0;j<5;j++){
     let x=(j-2)*.43,col=products[(j+i)%8]
     g.box(x,y+.22,.213,.389,.34,.29,col)
     g.box(x,y+.21,.37,.21,.091,.016,ivory)
    }
   }else if(id===0||id===7){
    for(let j=0;j<6;j++){
     let x=(j-2.5)*.36,col=id===7?[0xc7a070,0x5a615e,0xf8ebd2][j%3]:products[(j+i)%8],H=r(.19,.39)
     if(id===7&&j>0&&j<5)continue
     let width=id===7?.139:.117
     g.cyl(x,y+.043+H*.46,.23,width,H*.92,col,6,7,width*.86)
     g.cyl(x,y+.037+H,.23,.063,.074,champagne,6,8)
     g.box(x,y+.196,.34,.142,.066,.029,ivory)
    }
    if(id===7){
     g.cyl(0,y+.29,.16,.33,.56,0x2e3838,28,10,.216)
     g.ring(0,y+.55,.16,.23,.023,0xffdd81,6,16)
     g.ball(0,y+.51,.372,.042,.092,.051,0x48aba8,6,6,4)
    }
   }else if(id===2){
    for(let j=-2;j<=2;j++){
     let x=.424*j
     g.cyl(x,y+.15,.27,.122,.23,j%2?0xa56844:ivory,13,7,.18)
     for(let l=0;l<7;l++){
      let p=V(x,y+.21,.27),a=l*2.37
      g.tri(p,polar(p,.23,a,.15),polar(p,r(.18,.28),a+.54,r(.18,.35)),l%2?0x437443:0x6a873e,9)
     }
    }
   }else{
    for(let j=0;j<7;j++){
     let x=(j-3)*.319,k=id===1?0xd2904c:[0x91ad37,0xdf7834,0xa6ad2e][i]
     g.ball(x,y+.18,.21,.154,id===1?.074:.14,id===1?.228:.14,tint(k,r(.76,1.14)),0,6,4)
     if(id===1)for(let a of [-.055,.055])g.box(x,y+.247,.21+a,.12,.014,.035,0xf7ba77,0,.41)
    }
   }
  }
 })
 w.template('灯具 · 黄铜吊灯',g=>{
  g.cyl(0,-.39,0,.014,.78,ink,6,5)
  g.cyl(0,-.89,0,.251,.23,0xb0783b,6,14,.072)
  g.cyl(0,-1.001,0,.235,.035,light,5,14)
  g.ball(0,-1.018,0,.102,.096,.102,light,5,8,5)
 })
 w.template('外摆 · 香草',g=>{
  g.cyl(0,.261,0,.26,.50,0xa0573a,19,12,.37)
  g.ring(0,.519,0,.36,.038,0xe4c5a2,13,12)
  g.cyl(0,.514,0,.326,.02,0x563826,2,12)
  const r=rng(7586)
  for(let i=0;i<32;i++){
   let a=i*2.39,h=r(.29,1.13),d=r(.28,.72)
   let f=(u,v)=>polar(V(0,.47,0),d*(.21+.79*v),a+.38*sin(v*pi)*(u-.5),h*v+.29*sin(pi*v)+.054*sin(u*pi))
   g.grid(2,4,f,i%2?0x466e2b:0x749445,9)
  }
 })
 w.template('衣模',g=>{
  g.cyl(0,.052,0,.38,.1,0x8d7c64,6,12)
  for(let s of [-1,1]){
   g.rod(V(s*.14,.122,0),V(s*.09,.94,0),.053,0xd6b496,28,7,.097)
   g.rod(V(s*.187,1.49,0),V(s*.29,.93,.047),.07,0x906c4d,28,6,.036)
  }
  g.cyl(0,.857,0,.29,.56,0x895d3d,28,10,.157,.74)
  g.cyl(0,1.31,0,.153,.39,0x8b603e,28,12,.217,.69)
  g.ball(0,1.62,0,.105,.176,.117,0xe0c797,28,8,5)
 })
 w.template('商铺玻璃',g=>g.quad(V(-.5,0,0),V(.5,0,0),V(.5,1,0),V(-.5,1,0),0x75a7b7,25))
}

// Neighbouring plots have different leasing catchments. Pick from the local mix, then
// maximise distance to the nearest branch. Walk-in anchors retain their own interiors.
function tenancy(w,p,index,style,walk,inside){
 const oldPort=p.x>783&&p.z<175,wharf=p.x< -367,expo=p.x>355&&!oldPort
 const signature=oldPort?[72,73,74,75,76,77,78,79]:wharf?[64,65,66,67,68,69,70,71]:expo?[80,81,82,83]:p.z< -402?[63,80,81,85,86,87]:[]
 const extra={
  fig:[49,52,56,57,58,59,60,62,82,86,87],food:[52,55,86,87],deco:[44,46,47,48,49,50,51,54,55],
  heritage:[44,46,47,48,49,50,51,54,55],media:[44,50,51,55,60,63,80,84,85],luxe:[44,45,53,59,61,62,81,84],
  port:[52,55,56,60,63,85,86],works:[50,51,56,60,63,80,83,85]
 }
 const ledger=w.tenants||(w.tenants=new Map())
 let score=-1,chosen=index
 let choices=walk?[index]:[...signature,index,...(retail[style]||[]),...(extra[style]||[])]
 if(inside)choices=[index,...shopNames.map((s,j)=>s[3]===shopNames[index][3]&&j!==index?j:-1).filter(j=>j>=0)]
 for(let k of choices){
  let prior=ledger.get(k)||[],d=240
  for(let q of prior)d=min(d,hypot(q.x-p.x,q.z-p.z,1.38*(q.y-p.y)))
  let rank=min(d,94)
  if(d>=29){
   if(k===index)rank+=27
   if(signature.includes(k))rank+=43
   rank+=8*sin(k*101.76+p.x*.32+p.z*.45)
  }
  if(rank>score){chosen=k;score=rank}
 }
 if(!ledger.has(chosen))ledger.set(chosen,[])
 ledger.get(chosen).push({...p,style,walk,inside})
 return chosen
}

export function boutique(w,g,p,a,span,index,options={}){
 const {walk=false,layer='park',style='fig',height=5.28,cover:shadeRoof=false,blade=false,indoor=false}=options
 if(!options.local)index=tenancy(w,p,index,style,walk,indoor)
 // The workshop leases change over time. Keep the original pavement
 // allotment so the landscaped furniture and patrons stay in place.
 if(options.lease!=null){options.pavement=shopNames[index][3];index=options.lease}
 const [text,bg,fg,kind]=shopNames[index%shopNames.length],tint0=hex(bg),color=kind===7?champagne:style==='works'?ink:kind%3?walnut:0x435751
 const custom=speciality(p,text),depot=options.lease!=null&&depotDisplays.includes(index)?index:null
 const display=shopType(style,index,kind,height,indoor),cover=shadeRoof&&display!=='影社'
 ;(w.retailers??=[]).push({p,a,span,kind,index,style,walk,indoor,height,layer,cover,blade,display,depot,roofLift:!!options.roofLift})
 const {map,box,sign}=shopFrame(g,p,a),H=height,sw=span*.5,d=.94,deep=walk?6.38:1.96
 const spawn=(key,u,y,v,scale=1,angle=0,dist=80,mat='main')=>{
  let s=map(u,y,v);w.instance(layer,key,s.x,s.y,s.z,scale,-a+angle,{dist,mat,noShadow:mat==='pane'})
 }
 const back=kind===7?0xd3b699:kind===4?0xb4a387:0x725440
 box(0,H*.46,-deep,span+.015,H*.94,.19,back,kind===7?23:4)
 box(0,.039,-deep*.5,span,.073,deep+.44,indoor?0xdcc6a4:0xb5a185,kind===7?23:4)
 box(0,H-.14,-deep*.5,span,.28,deep+.49,0x74462b,4)
 const rail=H-.73,sig=min(span*.84,indoor?4.67:6.29)
 const boardW=style==='luxe'?span:sig+.16
 box(0,rail,0,span,1.37,.39,color,kind===7?6:4)
 box(0,rail,.188,boardW,1.13,.088,tint0,6)
 sign(0,rail,.241,sig,Math.min(1.02,sig*.292),text,fg,bg)
 box(0,rail-.69,.091,span-.08,.066,.28,0xffd296,5)
 let L=clamp((span-1.94)/2,.75,8)
 for(let s of [-1,1]){
  box(s*(sw-.095),H*.5,-deep*.48,.188,H,deep+.32,kind%3?color:0xdac099,kind%3?4:23)
  box(s*(sw-.122),rail*.5,.191,.235,H-.35,.21,color,6)
  box(s*d,(rail-.69)*.5,.055,.091,rail-.67,.139,color,6)
  box(s*(d+.12),1.07,.139,.036,.68,.042,champagne,6)
  box(s*(sw-.125),1.363,.301,.11,1.74,.034,0xffd8a2,5)
  let mid=(sw+d-.08)*.5
  box(s*mid,.186,0,L,.29,.33,shade,23)
  box(s*mid,.36,0,L,.067,.39,champagne,6)
  box(s*mid,.7,-.8,L-.06,.72,1.32,kind===7?0xd8c5ad:0x714436,kind===7?23:4)
  box(s*mid,1.087,-.8,L-.04,.063,1.29,kind===7?champagne:oak,6)
  if(custom)showWindow(w,g,{map,box},a,s,L,s*mid,custom)
  else if(!depot){
   let b=map(s*mid,0,-.51)
   if(L>1.66)spawn('陈设 '+kind,s*mid,.44,-1.32,V((L-.09)/2.44,min(1,(H-1.92)/3),.91),0,94)
   const print=display==='影社'?s>0?1:0:display==='新书'&&s>0?3:display==='乐器'&&s<0?2:-1
   if(print>=0){
    const h=min(1.51,H-2.84),y=1.923,v=-.205,wid=min(h*.64,L*.78)
    box(s*mid,y,v-.06,wid+.105,h+.113,.081,champagne,6)
    box(s*mid,y,v-.027,wid+.069,h+.072,.033,ink,4)
    sign(s*mid,y,v,wid,h,'^P'+print,'','')
    if(display==='影社'){
     for(let off of [-.66,.66]){
      let u=s*mid+off
      box(u,y,-.217,.042,h+.097,.053,champagne,6)
      box(u,y,-.181,.017,h-.05,.021,0xffd388,27)
     }
    }
   }
   if(display&&display!=='影社'&&display!=='新书'){
    const gap=clamp((L-.866)*.39,.264,.943)
    let scale=clamp((L-.19)*.5,.52,1.03)
    for(let j of [-1,1]){
     let kit=j*s===1&&display==='手冲'?'柠檬塔':j*s===1&&display==='柠檬塔'?'面包':j*s===1&&display==='煎茶'?'陶艺':display
     spawn('橱窗 · '+kit,s*mid+j*gap,1.119,-.433,scale,j*.071,49)
    }
   }else if(display==='影社'||display==='新书'){
    if(print<0){
     for(let j=-2;j<=2;j++){
      let u=s*mid+j*.39
      for(let l=0;l<4;l++)box(u,1.136+.052*l,-.425,.291,.046,.367,products[(j+l+5)%8],28)
     }
    }
   }else if(kind===4)spawn('衣模',s*mid,1.121,-.43,.819,0,52)
   else for(let j=-1;j<=1;j++){
    const t=kind===1||kind===6?.178:.331+(.062*(j+1))
    const u=s*mid+j*L*.244
    box(u,1.115+t*.5,-.437,.21,t,.211,products[(index+j+2)%8],kind===7?6:4)
    box(u,1.09+t,-.437,.228,.043,.23,kind===7?gold:cream,6)
   }
  }
  spawn('商铺玻璃',s*mid,.36,.019,V(L-.04,H-1.81,1),0,116,'pane')
  spawn('灯具 · 黄铜吊灯',s*mid,H-.33,-.51,.76)
  box(s*mid,2.79,.029,L,.048,.095,color,6)
  if(walk){
   const rear=options.roofLift?sw-1.78:L+.55
   spawn('陈设 '+[kind,3,7,0][(index+1)%4],s*(options.roofLift?1.591+rear*.5:mid),.093,-deep+.35,V(rear/2.45,1.13,1))
   spawn('陈设 '+kind,s*(sw-.51),.075,-4.02,V(1.18,1.04,1),-s*pi*.5)
   spawn('灯具 · 黄铜吊灯',s*1.42,H-.29,-4.21,1.25)
   box(s*(sw-.77),.453,-3.72,1.04,.82,4.61,walnut,4)
   box(s*(sw-.77),.931,-3.72,1.18,.14,4.7,ivory,23)
   box(0,H-.36,-4.41,span-.24,.072,.14,light,5)
  }
 }
 if(walk){
  if(!options.roofLift)sign(0,2.19,-deep+.126,2.44,.86,text,fg,bg)
  w.entries.push({name:text,p,a,depth:deep,roofLift:!!options.roofLift})
 }else{
  box(0,1.58,-1.61,d*2,3.16,.14,back,10)
  box(0,1.58,-1.46,.06,3.14,.15,color,6)
  spawn('商铺玻璃',0,.12,-.085,V(1.8,H-1.68,1),0,103,'pane')
 }
 if(cover){
  let N=max(6,2*round(span/.88)),width=(span-.42)/N
  let rise=H>5?.67:.38,y=rail-.7
  for(let j=0;j<N;j++){
   let l=(j-N/2)*width,col=j%2===0&&style!=='luxe'?ivory:tint0
   g.quad(map(l,y,.16),map(l+width,y,.16),map(l+width,y-rise,1.65),map(l,y-rise,1.65),col,28)
   box(l+width*.5,y-rise-.116,1.65,width,.237,.048,col,28)
  }
  for(let s of [-1,1])g.rod(map(s*(sw-.27),y-1.36,.2),map(s*(sw-.27),y-rise,1.64),.042,ink,6,5)
 }
 if(blade){
  const u=sw-.52,base=H-.23,h=4.76
  box(u,base+h*.5,.815,.29,h+.13,1.29,color,6)
  for(let t of [-1,1]){
   let b=map(u+t*.153,base+h*.5,.815)
   g.sign('^'+(index%8)+' '+text.split('|')[0].split(' ')[1],b.x,b.y,b.z,1.21,h,a-t*pi*.5,fg,bg)
  }
  for(let t of [0,h])box(u,base+t,.66,.39,.13,1.68,champagne,6)
 }
 return index
}
