import {rigCrane} from '../waterfront/winch.js'
import {V,P,polar,path,lerp,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {boxFoot,block,lineOfTrees,cityTree} from '../architecture/blocks.js'
import {trail} from '../streets/boulevards.js'
import {bridge,polygon} from '../landscape/shores.js'
import {boutique,shopFrame} from '../commerce/shops.js'
import {guard,deck,flight} from '../architecture/deck.js'
import {volume} from '../architecture/highrise.js'
const iron=0x394143,red=0xab4d28,goldish=0xc98b39,oak=0x946438,ivory=0xe3d7bb,black=0x2f3433
function crane(w,x,z,s,k){
 const c=k===2?0x53706e:k%2?red:goldish
 w.chunk('park','西埠 · 门座起重机 '+(k+1),g=>{
  for(let t of [-1,1])for(let l of [-1,1]){
   let p=V(x+4.5*t,0,z+4.7*l),q=V(x+2*t,9.3,z+l*2)
   g.rod(p,q,.67,c,6,6,.48)
   g.rod(P(p,0,1.52,0),P(q,-4*t,0,0),.16,iron,6,5)
   g.rod(P(p,0,1.52,0),P(q,0,0,-4*l),.16,iron,6,5)
   g.box(p.x,.77,p.z,2.71,1.234,1.646,iron,6)
   w.block(0,p.x,p.z,1.42,1.07)
  }
  g.cyl(x,9.5,z,4.3,1.77,iron,6,18,3.77)
  g.box(x,12,z-3*s,7.91,3.35,8,c,6)
  g.box(x,13.8,z-3*s,8.29,.21,8.66,black,6)
  g.box(x+2,12.67,z+2*s,3.14,3.67,2.61,0x365d67,1)
  g.box(x+2,14.61,z+2*s,3.5,.27,3.41,ivory)
  g.sign('~3 货栈 0'+(k+1)+'|QUAY    0'+(k+1),x,12,z-7.1*s,5.88,1.68,s>0?pi:0,'#ffe3a4','#893a22')
  for(let l of [-1,1]){
   let top=V(x+1.16*l,31,z-6*s)
   g.rod(V(x+2.43*l,13,z+.42*s),top,.362,c,6,6)
   g.rod(V(x+2.43*l,13,z-8.38*s),top,.34,c,6,6)
   const boom=(v,t)=>V(x+(1.248-v*.73)*l,15+10.6*v+(2.12-v)*t,z+s*(1+v*26.3))
   for(let j of [0,1])g.rod(boom(0,j),boom(1,j),.207,c,6,6)
   for(let i=0;i<14;i++){
    g.rod(boom(i/14,i%2),boom((i+1)/14,1-i%2),.102,c,6,5)
    if(l===1)g.rod(boom(i/14,0),P(boom(i/14,0),-(1.248-i/14*.73)*2,0,0),.105,red,6,5)
   }
   g.rod(top,boom(1,1),.069,0x34302d,6,5)
   g.rod(top,boom(.59,1),.069,0x34302d,6,5)
  }
  rigCrane(w,g,x,z,s,k,c)
 })
}
function silos(w,x,z,k){
 w.chunk('park','七号粮仓 · 储罐艺场',g=>{
  for(let i=-1;i<=1;i++)for(let j of [-1,1]){
   let X=x+i*15,Z=z+j*7.56,H=(k?29:22)+(j===1?4:0)+2.71*sin(i)
   g.cyl(X,H/2,Z,7.25,H,k?0xb6a48c:0xd2b699,20,27)
   g.cyl(X,H+1.69,Z,7.33,3.36,k?0x536862:0x93624e,6,27,2.38)
   for(let l=0;l<H;l+=5.52)g.band(X,l+.22,Z,7.29,7.29,0x5e5649,6,27,0,tau,.23)
   g.ring(X,H,Z,7.44,.15,iron,6,25)
   g.cyl(X,2.31,Z,7.31,4.33,0x865a48,19,27)
   for(let s of [-1,1])for(let d=0;d<3;d++){
    let a=j*pi*.5+s*(.36+.21*d)
    let p=polar(V(X,0,Z),7.34,a)
    g.box(p.x,H*.49,p.z,.77,H*.53,.37,d===2?0xefc783:0x38525a,d===2?5:6,a-pi/2)
   }
   w.block(0,X,Z,7.4)
  }
  let H=k?34:27
  g.box(x,H+.45,z,56,1.3,3.19,iron,6)
  for(let j=0;j<18;j++)for(let s of [-1,1]){
   let p=V(x+j*3-27,H,z+s*1.36)
   g.rod(p,P(p,3,2.97,0),.127,red,6,5)
   g.rod(p,P(p,0,2.97,0),.126,iron,6,5)
  }
  g.box(x,H+3.08,z,56,.24,3.64,ivory,13)
  g.sign(k?'~3 循环能源站|ENERGY   04':'~3 七号粮仓|SILO   07',x,6.94,z+15.12,12,2.98,0,'#ffebcb','#8c402b')
  for(let i of [-1,1]){
   g.box(x+i*6.21,3.89,z+14.79,.17,7.78,.17,iron,6)
   g.box(x,2.22,z+i*15.07,5.01,4.37,.51,0x254349,1)
   g.box(x,4.34,z+i*15.52,7.9,.29,2.61,0x493f33,6)
  }
  g.box(x,.028,z,61,.094,39,0xbd9579,24)
 })
}
function warehouse(w){
 const x=-556,z=-204
 w.chunk('park','八号库 · 活化的装卸棚',g=>{
  g.box(x,.03,z,117,.117,50,0xc0ae98,22)
  for(let s of [-1,1]){
   for(let i=-6;i<=6;i++){
    let X=x+i*8.51,Z=z+21*s
    g.box(X,5.76,Z,.42,11.52,.42,iron,6)
    g.box(X,.55,Z,1.03,1.11,1.03,red,19)
    w.block(0,X,Z,.58,.58)
    g.rod(V(X,7.61,Z),V(X,12.18,Z-s*7.01),.15,0xa25d38,6,6)
    if(i<6){
     const J=i+6
     if(i!==-1&&i!==0){
      let p=V(X+4.25,.088,z+s*16.72),list=[1,37,42,14,9,30,0,41,3,31,17,8]
      boutique(w,g,p,s===1?pi:0,8.5,list[(J+(s<0?4:0))%12],{height:4.93,style:'works',cover:J%2===0})
      g.box(X+4.25,5.16,z+s*18.71,8.49,.46,5.76,oak,4)
      g.box(X+4.25,.72,z+s*21.26,8.49,1.36,.57,red,19)
      w.block(0,X+4.25,z+s*18.92,4.28,2.37)
     }
    }
    if(s===1){
     const beam=(t,h=0)=>V(X,11.51+6.88*sin(t*pi)+h,z+42*(t-.5))
     for(let j of [-1,0])g.tube(samples(22,t=>beam(t,j*1.06)),.195,j?iron:red,6,6)
     for(let j=0;j<22;j++)g.rod(beam(j/22,0),beam((j+1)/22,-1.06),.094,iron,6,4)
     if(i%2===0){
      for(let a of [-1,1]){
       let p=beam(.5+a*.14,-1)
       g.rod(p,P(p,0,-7.33,0),.027,black,0,4)
       g.cyl(p.x,p.y-7.33,p.z,.7,.59,black,6,12,.26)
       g.cyl(p.x,p.y-7.63,p.z,.61,.059,0xffcd7e,5,12)
      }
     }
    }
   }
   g.box(x,11.09,z+21*s,105,.78,.56,iron,6)
   for(let j=0;j<5;j++)g.box(x,11.54+sin(j*pi/10)*6.85,z+21*s*(1-j/5),106,.26,.29,iron,6)
   g.sign('~3 八 号 库|WAREHOUSE  08',x,9.16,z+21.37*s,15.6,3.21,s>0?0:pi,'#f4e4c4','#a1452a')
   g.sign('~7 西埠食集|THE DOCK MARKET',x+51.49*s,9.61,z,13.82,3.11,-s*pi/2,'#ffd597','#163d3c')
   for(let j of [-1,1]){
    let roof=(u,v)=>V(x+105*(u-.5),11.66+6.89*sin(v*pi),z+42*(v-.5))
    let low=j<0?0:.64
    if(s===1)g.grid(5,16,(u,t)=>roof(u,low+.36*t),0x473e38,6)
   }
   for(let j=-5;j<=5;j++){
    if(!j)continue
    let X=x+8.28*j,Z=z+7.93*s
    g.box(X,.92,Z,5.62,.164,1.83,0x995435,4)
    for(let t of [-1,1]){
     g.box(X+t*2,.47,Z,.24,.94,1.54,black,6)
     g.box(X,.58,Z+t*1.33,5.91,.182,.56,0xa88552,4)
     for(let m of [-1,1])g.box(X+m*2.13,.36,Z+t*1.33,.19,.72,.5,iron,6)
    }
    w.block(0,X,Z,2.97,1.65)
    g.cyl(X,1.2,Z,.159,.39,0x5a7544,6,8,.123)
    w.instance('park','flowers',X,1.44,Z,.31,j,{dist:75})
   }
  }
 })
 w.chunk('park','八号库 · 保留的玻璃气窗',g=>{
  g.grid(3,12,(u,t)=>V(x+105*(u-.5),11.72+6.89*sin((.36+t*.28)*pi),z+42*(t*.28-.14)),0x7f9b97,25)
 },{mat:'pane'})
}
function customs(w){
 const x=-838,z=95
 w.chunk('park','西埠 · 旧关署与航标塔',g=>{
  for(let s of [-1,1]){
   let Z=z+s*22
   volume(g,x,Z,0,26,24,16.2,{col:0x435c5c,trim:0xcfa47b,k:19,space:3.61,bar:.93,lip:.92,depth:.76})
   w.block(0,x,Z,13.76,12.87)
   g.box(x,16.34,Z,29,.56,26.96,ivory,23)
   for(let j=0;j<7;j++){
    let X=x+j*4.23-12.63
    g.cyl(x+16,4.13,Z+j*3.72-11.21,.36,8.2,ivory,23,9,.29)
    g.box(X,14.96,Z+s*12.71,.46,1.78,.49,ivory,23)
    w.block(0,x+16,Z+j*3.72-11.21,.43)
   }
   g.box(x+14,8.25,Z,6.79,.63,25.98,ivory,23)
   g.box(x+14,8.74,Z,6.44,.38,25.77,0x8a553d,19)
  }
  let X=x-8
  g.box(X,10.56,z,11,21.11,14,0xc5a079,19)
  g.box(X,21.35,z,12.67,.84,15.61,ivory,23)
  g.cyl(X,28,z,6.38,13.36,0xd3b993,19,8,5.24)
  for(let t of [0,1,2])g.cyl(X,34.67+t*.53,z,5.42+.51*t,.5,t===1?red:ivory,19,8)
  g.cyl(X,39.36,z,4.6,6.27,0x4c8c85,1,12)
  g.cyl(X,44.51,z,6.2,5.2,0x316451,6,12,.36)
  g.rod(V(X,46,z),V(X,50.49,z),.124,0xd3a354,6,6,.037)
  for(let i=0;i<8;i++){
   let p=polar(V(X,36,z),4.72,i*pi/4)
   g.rod(p,P(p,0,6.71,0),.226,black,6,6)
  }
  g.box(x+1.963,11.64,z,9.074,4.14,22,0x844d39,19)
  g.sign('~5 航海档案馆|CUSTOM HOUSE',x+6.61,11.73,z,12.29,3.27,-pi/2,'#fbe6c7','#703629')
  w.block(0,X,z,5.61,7.05)
  g.cyl(x+27,.103,z,11.63,.23,0xc8b397,24,40)
  g.cyl(x+27,.48,z,6.14,.78,ivory,13,34)
  g.cyl(x+27,.91,z,5.77,.12,0x52978c,6,34)
  w.block(0,x+27,z,6.15)
  for(let j=0;j<3;j++){
   let a=tau*j/3
   g.tube(samples(45,t=>polar(V(x+27,.98,z),2.78*sin(t*pi),a+t*1.15,9*t)),.23,0x8a6039,6,7)
  }
 })
}
function ship(w,x,z,s=1,col=0x874632){
 w.chunk('park','系泊驳船',g=>{
  const profile=(u,v)=>V(x+cos(u*tau)*(20+2*v),-2.43+3.98*v,z+sin(u*tau)*(4.46+1.34*v))
  g.grid(84,12,profile,(u,v)=>v<.4?0x343737:v<.85?col:ivory,6,true)
  g.cyl(x,1.54,z,21.93,.215,0xb48559,4,84,21.93,.26)
  g.box(x-7*s,2.71,z,13.38,2.3,7.59,0xebe3d4)
  g.box(x-7*s,3.68,z,13.65,1.24,7.82,0x264658,6)
  g.box(x-7*s,4.54,z,14.33,.42,8.32,white)
  g.box(x+6*s,1.98,z,10,.71,7,0x43535b,6)
  for(let j=-3;j<=3;j++)g.box(x+6*s,2.42,z+j*.9,9,.12,.83,0x365068,7)
  g.cyl(x-7*s,6.5,z,.1,5,black,6,6)
  g.rod(V(x-7*s,7,z-.91),V(x-7*s,7,z+.91),.078,white,0,6)
  for(let t of [-1,1]){
   for(let i=0;i<7;i++)g.box(x-7*s+(i-3)*2.2,3.81,z+3.92*t,.136,1.27,.08,white)

  }
 })
}
export function harbour(w){
 w.chunk('park','西埠 · 月台和驳岸',g=>{
  let layer=0
  const line=(p,n=6,k=22,c=0xd1c0a6,y=.037)=>trail(w,g,p,n,c,k,w.visitor&&y===.037?.036+(layer++*5%13)*.002154:y)
  line([[-735,-202],[-684,-162],[-500,-155],[-396,-164]],13,22,0xbcaa91)
  line([[-700,-64],[-640,-60],[-550,-60],[-420,-65]],14,24,0xb29674)
  line([[-766,109],[-690,110],[-533,109],[-411,97]],12.7,4,0xba8151)
  line([[-477,212],[-570,214],[-664,202],[-727,161]],9,4,0xb3865d)
  line([[-417,-39],[-567,6],[-697,10],[-754,21],[-820,38],[-911,28],[-994,31]],9.83)
  line([[-388,72],[-478,73],[-527,71],[-601,73]],12.6,22)
  line([[-929,-280],[-846,-224],[-782,-174],[-746,-105],[-738,-53],[-773,54],[-795,124],[-796,198],[-783,299],[-767,341]],10,24)
  line([[-903,-306],[-763,-293],[-654,-279],[-571,-266],[-498,-226],[-471,-181]],8)
  line([[-756,-141],[-808,-118],[-866,-96],[-943,-68],[-998,-48]],8,22)
  line([[-921,-237],[-891,-137],[-854,-55],[-823,10],[-808,71]],6.1,24)
  line([[-934,184],[-826,155],[-755,166],[-698,226],[-576,254],[-428,252]],7.16)
  line([[-646,-392],[-666,-332],[-676,-254],[-686,-172]],6)
  line([[-760,-288],[-704,-219],[-685,-201],[-604,-204],[-488,-204],[-425,-198]],6.72)
  line([[-730,67],[-651,75],[-500,74]],9.1)
  for(let s of [-1,1])g.box(-557,.089,-152+s*4.7,281,.066,.122,0x4b4946,6)
  for(let i=0;i<7;i++){
   let x=-759+i*44
   g.cyl(x,.142,-151,1.42,.24,iron,6,19)
   for(let t=0;t<6;t++)g.box(x,.28,-151+(t-2.5)*.36,1.95,.05,.092,0x161d21)
  }
  g.box(-813,.014,92,65,.1,83,0xa18163,24)
 })
 bridge(w,['北坞吊桥',[[-660,-143],[-657,-102],[-653,-68]],7.06,'steel'],11)
 bridge(w,['南坞人行桥',[[-518,113],[-525,164],[-506,201]],7.26,'arch'],12)
 warehouse(w);silos(w,-642,-222,1);silos(w,-616,252,0)
 customs(w)
 for(let [i,x] of [-610,-503,-428].entries())crane(w,x,-152,1,i)
 crane(w,-578,111,1,4)
 ship(w,-560,-114);ship(w,-477,-94,-1,0x346f7b);ship(w,-624,169,1,0x1d5666);ship(w,-457,145,-1,0x24524b)
 // The north quays still have the long sheds and service apron of the rail era.
 block(w,'atelier',-450,-217,64,32,14,.19,3,'works','~3 海洋实验厂|HYDRO LAB')
 block(w,'quay',-663,-297,71,31,18,.21,1,null,'~3 关栈|BOND STORE')
 block(w,'atelier',-579,-306,68,37,12,.26,2)
 block(w,'salt',-732,-349,51,35,16,.06,1,null,'~3 供热泵房|HEAT STATION')
 block(w,'salt',-791,-341,48,25,22,-.29,2)
 block(w,'brick',-790,-269,38,26,18,.14,0)
 for(let i=0;i<4;i++)block(w,'quay',-611+37*i,-256+5.9*i,29,17,16+i%3*3,.14,i)
 // Old stone residential grid, established at the angle of the headland.
 for(let i=0;i<5;i++)for(let j=0;j<4;j++){
  if((i===4&&j<2)||(i===0&&j===0)||(i===3&&j===0))continue
  let X=-951+i*40+j*7,Z=-236+j*33-i*8
  block(w,(i+j)%4?'brick':'lane',X,Z,28+(i%2)*3,20,13.8+3.71*((i*3+j)%5),-.19,i+j)
 }
 for(let [j,X] of [-940,-896,-851,-807].entries()){
  let Z=-37-(X+940)*.36
  block(w,'lane',X,Z,j===3?31:33,22,14+3.62*(j%2),-.35,j,'port')
  block(w,'garden',X+13,Z+37,31,24,23.6+j*4.4,-.35,j)
 }
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  let X=-957+i*45,Z=76+j*39-i*3
  if(i===2&&j===2)continue
  block(w,((i+j)%2?'timber':'brick'),X,Z,32,27,16+3.65*(1+(3*i+j)%4),-.06,i+j)
 }
 block(w,'brick',-772,123,28,36,16,pi*.47,2,'port','~5 灯塔邮政|WEST POST')
 block(w,'garden',-755,242,54,24,38,.13,0)
 block(w,'terrace',-701,265,36,48,56,.22,1)
 block(w,'garden',-736,317,42,24,29,.28,3)
 for(let i=0;i<4;i++)for(let j=0;j<2;j++){
  let X=-941+i*44,Z=218-i*4.24+j*(i===0?41.78:46)
  block(w,i%2?'brick':'terrace',X,Z,29,32,22+i*5.5+j*7.3,-.1,i+j)
 }
 // Converted dry dock and the new waterfront offices. Gaps preserve the cross passages.
 for(let [i,x] of [-681,-613,-536,-472,-426].entries()){
  let W=[38,64,62,45,27][i]
  block(w,i===0||i===2?'quay':'atelier',x,-29,W,31,16+i%3*4.3,pi,i,'port',i===1?'~3 印刷所|PRESS ROOM':i===2?'~3 临水唱片|VINYL   54':'')
 }
 block(w,'glass',-707,31,26,30,73,-.13,1)
 block(w,'amber',-650,31,29,27,110,-.04,3)
 block(w,'glass',-591,32,40,29,88,-.12,3)
 block(w,'brick',-513,35,47,32,24,.04,1,'port','~5 商船公会|SHIPWRIGHTS')
 block(w,'tower',-439,22,37,44,130,-.31,0)
 block(w,'salt',-460,95,49,17,10,.036,3,null,'~3 骑行驿站|CYCLE HUB')
 block(w,'atelier',-555,289,57,35,16,-.06,1,'works','~7 造物中庭|HANDCRAFT')
 block(w,'terrace',-650,329,28,31,44,.3,2)
 block(w,'garden',-531,230,40,16,23,.1,1)
 lineOfTrees(w,-705,-53,-429,-53,14.1,1,[1,3])
 lineOfTrees(w,-572,86,-406,86,13,1.13,1)
 lineOfTrees(w,-715,117,-602,117,9.8,1.02,0)
 lineOfTrees(w,-682,-172,-417,-171,22,1.24,3)
 lineOfTrees(w,-924,42,-862,42,9.74,.97,4)
 lineOfTrees(w,-797,55,-797,152,11.2,.97,1)
 lineOfTrees(w,-708,204,-630,219,12.7,1.18,3)
}
