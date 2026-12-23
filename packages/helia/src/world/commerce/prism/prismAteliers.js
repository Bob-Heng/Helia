import {V,P,pi,tau,sin,cos,abs,min,max,atan2,hypot,samples,floor,round,mix,tint,rng} from '../../../core/geo.js'
import {upperArcade} from '../exhibition/upperArcade.js'
import {display} from '../exhibition/printMarket.js'
import {rail,dressed,supper,desk} from '../exhibition/studioKit.js'
import {stills,merchandise} from '../exhibition/smallGoods.js'
import {shopFrame,slab,roundRect,bead,circle,glow,black,oak,brass,pale,chalk,cream} from '../retailKit.js'
const jade=0x1f5147,aqua=0x46757c,sky=0x94b3ac,blue=0x283755,russet=0xa55439,amber=0xc78952,ink=0x182f35,silk=0xeee2d2,ebony=0x50362c,paper=0xffedc5
const skins=[
 [jade,silk,brass,'#18453e','#f2daa6'],[silk,0x787155,oak,'#f0dfbe','#484331'],[russet,0xf1c17e,ebony,'#97482e','#ffedc3'],
 [blue,silk,sky,'#253651','#e7e8e3'],[0x784b31,0xdbc799,0x6a4732,'#60391e','#f6db9e'],[0xe1c787,jade,brass,'#e3c180','#28493c'],
 [0xa9bfb3,0x344f57,0x649479,'#b6ccbc','#23464b'],[0x2a3434,0xb69d72,0x946b3e,'#212f2e','#dfca98']
]
function shades(f){
 const t=skins[f.style%8]
 return {base:t[0],bright:t[1],wood:t[2],bg:t[3],fg:t[4]}
}
// The address list is set out by actual frontage, leaving public routes
// between each pair. Banks are placed in shop coordinates facing +V.
function boutique(w,g,t,x,z,a,W,D,label,kind,style,type=0,options={}){
 const {y,H}=t,F=display(w,g,x,y,z,a),{p,box,block,sign,item,scan}=F
 const {base,bright,wood,bg,fg}=shades({style})
 const n=W*.5,r=rng(6523+round((x+z)*320)+style*71),h=min(H-.547,4.21)
 const B=type===1||type===4,lane=options.wide?1.924:min(1.373,W*.197)
 const back=-D+.146,lip=type===1?.561:.191
 const pin=(u,v)=>{let t=p(u,.064,v);return [t.x,t.z]}
 const m=kind===12?6:kind,k=type%2?4:6,accent=type===3?sky:glow
 const side=type===0?1:-1
 const level=t.top-y
 const outline=roundRect(-n+.018,n-.018,-D,.183,min(.476,W/9),4).map(([u,v])=>pin(u,v))
 slab(g,t.top+.016,outline,[],type===0||type===3?0xc8b69b:type===2?0x886f57:0xb58b5d,type===0||type===3?23:33,0)
 const border=outline.map(([x,z])=>[x,z])
 bead(g,border,t.top+.021,.011,brass,6,4)
 box(0,h*.5,-D,W,h,.129,bright,type===3?23:13)
 block(0,-D,W+.04,.152)
 // Thin ceiling suspended above a deep soft-lit reveal.
 box(0,h-.038,-D*.483,W-.021,.115,D+.098,base,13)
 for(let s of [-1,1]){
  box(s*(n-.053),h*.5,-D*.5,.116,h,D+.112,base,k)
  block(s*(n-.058),-D*.5,.129,D+.114)
  box(s*(n-.157),.193,-D*.509,.098,.328,D-.229,wood,4)
  box(s*(n-.159),h-.414,-D*.493,.11,.116,D-.261,bright,27)
 }
 for(let j=-1;j<=1;j++){
  const v=-D*(.508+j*.244)
  box(0,h-.16,v,W-.354,.071,.076,ink)
  const nlight=round(W/1.612)
  for(let i=0;i<nlight;i++){
   const q=p(W*(.774*(i+.5)/nlight-.387),h-.237,v)
   g.cyl(q.x,q.y,q.z,.097,.136,base,6,8)
   g.cyl(q.x,q.y-.078,q.z,.066,.024,paper,27,8)
  }
 }
 for(let s of [-1,1]){
  const edge=p(s*(n+.036),0,-D*.511)
  const L=display(w,g,edge.x,y,edge.z,a-s*pi/2)
  L.box(0,.172,0,D-.055,.235,.103,wood,4)
  L.box(0,.313,.029,D-.311,.073,.087,brass)
  L.box(0,h-.294,.021,D-.16,.523,.062,wood,k)
  L.box(0,h-.529,.078,D-.228,.058,.041,glow,27)
  if(type===0||type===1){
   const count=floor(D/.198)
   for(let j=0;j<count;j++){
    const u=(j+.5-.5*count)*(D-.328)/count
    L.box(u,h*.479,0,.058,h-.918,.127,type===0?wood:base,k,.156*sin(j*.42))
   }
   L.box(0,1.923,.102,min(D-.862,2.463),.813,.087,base,23)
   L.sign(label,0,1.931,.154,min(D-.986,2.301),.691,fg,bg)
  }else{
   for(let j=-1;j<=1;j++){
    let u=D*j*.271
    L.box(u,1.759,.029,D*.228,2.414,.096,j?wood:bright,4)
    if(!j||type===4)L.cover(u,1.754,.087,D*.214,2.322,(m+j+12)%12)
    else for(let k=0;k<6;k++)L.box(u+.127*(k-2.5),1.749,.091,.061,2.164,.039,base)
   }
  }
  const x=s*(n-.141)
  box(x,h*.498,.056,.279,h,.402,wood,k)
  box(x,h*.486,.281,.076,h*.932,.043,accent,27)
  box(x,.344,.262,.316,.604,.141,type===4?oak:brass)
  // A plinth and a recessed reveal on each side. Some workshops are
  // deliberately open to the street to make room for serving and pickup.
  const span=n-lane-.344,centre=s*(lane+span/2+.024)
  if(span<.746)continue
  const Q=type===2?.918:.793
  if(type===2&&s===-1){
   for(let j=0;j<floor(span/.184);j++)box(s*(lane+.102+.184*j),h*.501,-.121,.058,h-.044,.104,wood,4)
   block(centre,-.102,span,.238)
   box(centre,1.456,-.034,span*.826,2.239,.085,base)
   if([0,3,7,10].includes(kind))F.cover(centre,1.447,.014,min(1.381,span*.81),2.144,[0,10,4,8][[0,3,7,10].indexOf(kind)])
   else{
    const q=p(centre,1.51,.034)
    g.tube(samples(44,u=>P(q,.561*cos(tau*u),.571*sin(tau*u),0)),.019,brass,6,6,true)
    sign(label,centre,1.523,.061,min(1.271,span*.772),.433,fg,bg)
   }
   continue
  }
  const height=kind===12?.168:Q
  box(centre,height*.5,-.438,span,height,.916,base,B?4:23)
  box(centre,height,-.449,span+.021,.067,.952,bright,23)
  box(centre,.14,.038,span-.066,.039,.054,glow,27)
  block(centre,-.446,span+.021,.986)
  if(kind===12){
   if(span>1.2){F.item('成衣 · '+((style+(s===1?3:1))%8),centre,.213,-.507,s*.29,1.021,58)}
  }else{
   let count=max(1,min(3,floor((span-.073)/1.34)))
   for(let j=0;j<count;j++){
    const u=centre+(j+.5-count*.5)*span/count
    merchandise(F,kind,u,height+.039,-.436,style+j+s,0,min(1,(span-.088)/1.23))
   }
   if(kind===3)scan('strawberry_chocolate_cake',centre,height+.037,-.131,.959)
   if(kind===10)scan('fern_02',s*(n-.717),height+.037,-.734,.733)
   if(kind===1)scan('brass_vase_03',centre+.312,height+.039,-.156,1.222)
   for(let v of [-.22,.22])box(centre+v,height+.093,-.099,.179,.117,.026,wood)
  }
  if(!B){
   F.glass(centre,1.451,.117,span,2.711)
   for(let u of [-.5,.5])box(centre+span*u,1.5,.121,.051,2.788,.058,wood)
   box(centre,1.237,.128,span,.027,.022,brass)
   if(span>3)box(centre,1.503,.114,.061,2.755,.094,wood)
  }
 }
 // Four types of shop crown, derived from the width of the actual opening.
 const L=min(h-.796,2.791),hc=h-L
 if(type===0||type===3){
  const y0=L+hc*.45
  box(0,y0,.161,W-.166,hc+.148,.398,base,k)
  for(let v of [-1,1])box(0,y0+v*hc*.466,.368,W-.173,.034,.113,v<0?glow:brass,v<0?27:6)
  if(type===0){
   let u=round(W/.171)
   for(let j=0;j<u;j++)box((j+.5-u*.5)*W/u,y0,.381,.048,hc*.847,.069,brass)
  }
  const span=min(type===3?4.371:3.763,W-.87)
  box(0,y0,.463,span+.237,hc*.79,.139,base)
  sign(label,0,y0,.54,span,min(hc*.739,.844),fg,bg)
 }else{
  const point=(u,v,q)=>{
   const A=pi*(u-.5),travel=sin(A)
   return p(n*travel,L+.209*cos(A)+.736*v,q+.442*cos(A))
  }
  g.grid(41,2,(u,v)=>point(u,v,.185),base,type===2?4:6)
  for(let s of [0,1]){
   const path=samples(32,u=>point(u,s,.189))
   g.tube(path,s?.037:.057,s?wood:glow,s?6:27,6)
   g.grid(36,1,(u,v)=>point(u,s,.161-.28*v),bright,6)
  }
  let S=min(3.951,W-.974)
  box(0,L+.552,.672,S+.136,.616,.106,base)
  sign(label,0,L+.552,.736,S,.538,fg,bg)
  if(type===4){
   for(let j=0;j<9;j++){
    const u=(j-4)*W/10
    box(u,L-.196,.31,W*.092,.588,.034,base,28)
    box(u,L-.384,.341,W*.089,.044,.016,bright,28)
   }
  }
 }
 const rear=D-.478
 if(kind===12){
  const count=floor(W/2.71)
  for(let i=0;i<count;i++)rail(F,(i+.5-count*.5)*2.589,-rear+.427,i+style)
 }else{
  const units=max(1,floor(W/1.728)),faces=W-.685
  for(let i=0;i<units;i++){
   const u=(i+.5-units/2)*faces/units,N=faces/units
   box(u,1.553,-D+.183,N-.012,2.87,.214,type===3?bright:wood,4)
   box(u,.397,-D+.493,N-.053,.712,.483,base,6)
   for(let j=0;j<4;j++){
    const y0=.798+.587*j
    box(u,y0,-D+.535,N-.024,.048,.544,bright,23)
    box(u,y0-.038,-D+.769,N-.07,.022,.036,glow,27)
    if(j===3||units>=4&&i===floor(units/2))continue
    if(j===1&&m===10)scan('potted_plant_02',u,y0+.027,-D+.494,.597)
    else if(j===1&&m===1)scan('brass_vase_03',u,y0+.031,-D+.461,2.367)
    else if((i+j)%3||j===0)merchandise(F,m,u,y0+.029,-D+.506,i+j+style,0,min(.924,N/1.434))
   }
  }
  block(0,-D+.476,W-.497,.78)
  if(units>=4){
   let u=(floor(units/2)+.5-units/2)*faces/units
   box(u,1.529,-D+.825,1.37,1.816,.071,base)
   const id=kind===10?8:kind===3?10:kind===7?4:kind===2?3:kind===4?0:kind===9?1:kind===0?7:kind===5?6:11
   if(kind===2||kind===5||kind===1){
    box(u,1.529,-D+.873,1.221,1.66,.039,bright)
    sign(label,u,1.514,-D+.912,1.203,.68,fg,bg)
   }else F.cover(u,1.528,-D+.871,1.302,1.729,id)
  }
 }
 if(D>4.685&&W>5.04){
  let C=side*(min(W*.234,1.962)),d=-D+(kind===12?2.911:2.588)
  if(options.turn)C=-C
  const q=p(C,0,d),len=min(kind===12&&D<5.441?2.248:3.157,W*.39)
  const counter=desk(w,g,q.x,y,q.z,a,len,'',style,base)
  if(kind!==12)merchandise(counter,m,-.301,1.156,0,style,0,.947)
  else counter.scan('potted_plant_04',-.377,1.166,-.121,1.183)
  const pos=counter.p(.518,0,-.962)
  ;(w.cashiers??=[]).push({x:pos.x,z:pos.z,y,a:-a,kind,style,label})
 }
 ;(w.arcadeDoors??=[]).push({x,y,z,a,label,W,D})
 return F
}
function avenue(w,g,t){
 const A=[
  // North bank. The amber tea room sits at the end of the covered passage.
  [-187.48,-9.68,0,6.112,5.33,'~7 桂山茶寮|KATSURA',4,4,4],
  [-172.406,-9.133,0,12.86,5.389,'~4 林间信笺|Fronda',5,0,0],
  [-157.611,-9.861,0,9.971,5.183,'~1 霜瓷|Shuang',1,1,3],
  [-146.489,-9.731,0,11.436,5.312,'~2 暮光时计|DUSK',2,7,0],
  [-125.487,-9.386,0,10.958,5.89,'~4 远帆皮具|Vela',6,2,1],
  [-111.994,-9.721,0,11.48,5.194,'~6 航迹影像|NEGATIVE',9,3,3],
  [-99.587,-10.155,0,6.173,5.198,'~8 回响|REVERB',8,6,0],
  // Shop doors on the pond side face the long cuts in the upper decks.
  [-181.203,3.715,pi,5.457,5.472,'~2 拾穗|HARVEST',3,2,2],
  [-168.095,4.128,pi,6.163,5.35,'~7 寻苔|MOSS',10,6,1],
  [-160.305,3.076,pi,7.234,5.873,'~4 蔗园|Sucre',3,5,1],
  [-130.886,4.017,pi,8.218,5.018,'~0 舟木|FUNAKI',12,4,3],
  [-119.182,4.103,pi,8.176,5.052,'~7 露白|LU BAI',4,1,4],
  [-99.841,4.062,pi,4.552,4.443,'~0 岩兰|VÉTIVER',5,0,0]
 ]
 const north=[
  [-173.535,-36.46,0,10.151,5.662,'~6 边境声场|STEREO FIELD',8,3,3],
  [-149.682,-36.193,0,16.95,6.228,'~4 白榆织造|ELM',12,1,0],
  [-125.743,-36.337,0,7.817,5.763,'~2 岚影|RIM',9,7,0],
  [-113.517,-36.294,0,14.047,5.714,'~0 港口书局|PORT BOOKS',0,0,1],
  [-186.812,-17.843,-pi/2,6.217,5.827,'~1 岛上器物|Island Objects',1,4,1],
  [-100.645,-21.347,pi/2,9.831,5.622,'~7 喜柿|PERSIMMON',3,2,2]
 ]
 for(let row of [...A,...north])boutique(w,g,t,...row)
 for(let [x,z,a,hue] of [[-137.921,5.481,pi,jade],[-181.128,-31.521,pi*.324,blue],[-106.94,-22.741,pi*.494,ebony]]){
  const F=display(w,g,x,0,z,a)
  for(let s of [-1,1]){
   const b=F.p(s*.826,.217,0)
   g.cyl(b.x,b.y,b.z,.555,.374,hue,23,24,.598)
   g.cyl(b.x,.435,b.z,.593,.083,brass,6,24,.582)
   F.item('shrub',s*.826,.491,0,s*.174,1.517,53)
   F.scan('anthurium_botany_01',s*.826,.473,0,.71,s*.258,s+1,31)
  }
  F.box(0,.273,0,2.195,.442,.912,oak,4)
  F.block(0,0,2.796,1.23)
 }
 // Paired light harps follow the upper voids. The low bays stay clear
 // to retain a view of the next opening from each intersection.
 for(let [x,z,wid] of [[-165.963,-4.332,11.21],[-123.409,-4.191,10.582]]){
  for(let j=0;j<17;j++){
   const a=(j/16-.5),phase=a*tau,x0=x+a*wid
   const Y=4.71+.641*cos(phase),span=1.713+.301*sin(a*3)
   const pt=v=>V(x0+.239*cos(v*pi),Y-.339*sin(v*pi)+.186*sin(phase+v*pi),z+span*(v*2-1))
   for(let k of [0,1]){
    const q=pt(k)
    // The hanger returns to the outside of the nearest atrium opening.
    g.rod(q,V(q.x,4.774,k?3.738:-12.153),.018,brass,6,5)
   }
   g.tube(samples(16,pt),.044,brass,6,5)
   g.tube(samples(16,v=>P(pt(v),0,-.064,0)),.019,glow,27,5)
   g.grid(17,4,(u,v)=>P(pt(u),.419*v,-.155*sin(v*pi),0),j%3?0xedc37b:0x82afa0,6)
  }
 }
 // Backlit address vitrines on the cross streets, facing the water.
 for(let [x,z,a,id,width] of [[-172.63,-14.679,pi,8,2.413],[-157.681,-15.206,pi,5,1.711],[-145.857,-15.218,pi,0,2.431],[-125.482,-15.412,pi,7,2.046],[-111.994,-15.051,pi,1,2.13]]){
  let F=display(w,g,x,0,z,a)
  F.box(0,1.974,0,width+.117,3.197,.128,brass)
  F.box(0,1.974,.07,width+.036,3.136,.069,glow,27)
  F.cover(0,1.971,.112,width,3.091,id)
  F.block(0,.041,width+.119,.191)
 }
}
function halls(w,g,t){
 if(t.y===-9.5){
  const B=[
   [-186.776,-25.38,-pi/2,17.492,6.419,'~1 漪园|Ripples',4,0,1],
   [-103.297,-23.478,pi/2,17.891,6.268,'~7 珍味|JIN',1,4,4],
   [-146.477,-35.899,0,14.616,6.322,'~1 白鹭宴|Heron',4,7,0],
   [-173.027,-36.116,0,15.439,6.288,'~4 甜橙树|Bitter orange',3,2,3],
   [-121.882,-36.013,0,15.72,6.316,'~7 河岸发酵|Brew atelier',4,5,2]
  ]
  for(let row of B)boutique(w,g,t,...row)
  const f=display(w,g,-144,t.y,-24.5)
  for(let j=-3;j<=3;j++){
   const x=j*4.935
   supper(f,x,9.754,j+4,.274*sin(j*.815)+pi/2)
   if(abs(j)>2)supper(f,x,-7.518,j+4,.22*j)
  }
  for(let s of [-1,1]){
   const x=s*35.074
   for(let j=-1;j<=1;j++)supper(f,x,j*4.247,j+2,pi*.5)
  }
  return
 }
 for(let row of [
  [-186.651,-21.436,-pi/2,15.178,6.466,'~8 转角面包|PROOF',3,4,2],
  [-101.259,-23.876,pi/2,11.921,6.235,'~7 晓市|ASAGAO',7,0,1],
  [-176.688,-36.632,0,11.489,6.047,'~0 二十四时|KIOSK',0,6,3],
  [-148.139,-36.856,0,17.367,5.812,'~3 岛链|ISLE',12,7,0],
  [-126.529,-36.329,0,12.233,6.094,'~2 旅人相机|CANDID',9,5,3],
  [-102.983,-36.527,0,9.619,5.93,'~2 花市|BOTANIC',10,0,2],
  [-181.644,3.101,pi,7.852,5.961,'~4 椰林|Palm',7,0,1],
  [-171.13,3.735,pi,10.835,5.104,'~7 三两面|Noodle bar',4,4,4],
  [-160.199,3.496,pi,7.234,5.921,'~8 早班船|FIRST FERRY',3,5,2],
  [-141.011,3.687,pi,9.451,5.513,'~7 莲市|LOTUS',10,0,1],
  [-126.209,3.832,pi,11.512,5.404,'~2 处暑|LATE SUMMER',6,1,0],
  [-99.253,3.441,pi,5.341,5.772,'~0 原野菜馆|FIELDS',7,4,4]
 ])boutique(w,g,t,...row)
 // Smaller tenants flank an informal intersection rather than a second
 // unbroken wall. North-south movement remains possible at both ends.
 for(let [i,[x,z,a,kind,label]] of [
  [-178.574,-8.411,-.116,7,'~2 晨露果摊|FRUIT'],
  [-166.782,-8.795,.018,3,'~7 一块糕|BAKES'],
  [-144.329,-9.184,-.164,4,'~0 点茶|MATCHA'],
  [-132.893,-9.052,.063,5,'~1 花露|POPPY'],
  [-105.566,-8.662,.159,0,'~2 小书车|FOLIO']
 ].entries()){
  const F=desk(w,g,x,t.y,z,a,5.426,'',i,i%2?aqua:russet)
  for(let j=-1;j<=1;j++)merchandise(F,kind,j*1.264-.339,1.159,0,i+j,0,.908)
  for(let s of [-1,1]){
   F.box(2.513*s,1.672,0,.096,3.28,.096,brass)
   if(s<0){
    F.box(2.513*s,.454,-1.686,.226,.878,.693,ebony,4)
    F.block(s*2.478,-1.684,.254,.714)
   }
  }
  F.box(0,.586,-1.945,5.03,1.111,.446,ink)
  F.block(0,-1.945,5.071,.491)
  const path=(u,v)=>F.p(5.778*(u-.5),3.09+.416*sin(pi*v)+.147*cos(pi*u),.832-3.242*v)
  g.grid(28,8,path,(u,v,i,j)=>floor(i/2)%2?silk:[jade,russet,amber][i%3],28)
  g.tube(samples(28,u=>path(u,0)),.029,brass,6,6)
  F.box(0,2.927,.726,3.774,.53,.191,ebony,4)
  F.sign(label,0,2.931,.842,3.679,.486,'#f1e8c7','#3e3321')
  const q=F.p(.083,0,-1.103)
  w.cashiers.push({x:q.x,z:q.z,y:t.y,a:-a,label})
 }
}
export function prismAteliers(w,levels){
 stills(w)
 for(let t of levels){
  const {layer,code,title,i,y}=t
  w.chunk(layer,'折光湾 · '+code+' '+title+'店屋',g=>{
   if(y<0)halls(w,g,t)
   if(y===0)avenue(w,g,t)
   if(i>2)upperArcade(w,g,t,boutique)
  },{mall:true,retail:'PB',dist:111})
 }
}
