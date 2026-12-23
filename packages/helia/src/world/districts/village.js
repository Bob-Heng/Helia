import {lanternKit,canopies} from '../venues/lanterns.js'
import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {lineOfTrees,block,cityTree} from '../architecture/blocks.js'
import {deck,guard,flight} from '../architecture/deck.js'
import {trail} from '../streets/boulevards.js'
import {boutique,shopFrame} from '../commerce/shops.js'
import {polygon} from '../landscape/shores.js'
const coal=0x373532,roof=0x3e433f,sand=0xc6b18c,brick=0x9d4934,gold2=0xd19752,red=0xbb4924,cream2=0xecdcc0
// Four planes, ridge down to a pronounced corner kick. The arcade remains open below.
function tiled(g,x,z,y,w,d,h,C=roof){
 for(let j=0;j<4;j++){
  let s=j<2?1:-1,W=j%2?d:w,D=j%2?w:d
  let {map,box}=shopFrame(g,V(x,y,z),j*pi/2)
  let point=(u,v,b=0)=>{
   let a=u*2-1,t=mix((W-D)*.5,0.5*W,v)
   if(W<D)t=.5*W*v
   let Y=h*(1-v)**1.7+(v**2)*(abs(a)**4)*.19*h
   return map(t*a,Y+b,mix(max(0,(D-W)*.5),D*.5,v))
  }
  g.grid(14,6,(u,v)=>point(u,v),(_,v)=>v>.9?coal:C,6)
  for(let k=0;k<=10;k++)g.tube(samples(9,v=>point(k/10,v,.063)),.063,k===0||k===10?gold2:C,6,4)
  g.tube(samples(16,u=>point(u,1)),.117,coal,6,6)
  let a=point(0,1,.07)
  g.rod(a,P(a,0,.63,0),.19,gold2,6,6,.045)
 }
 if(w>d)g.box(x,y+h+.141,z,w-d+.53,.316,.32,coal,6)
}

function pagoda(w,x,z){
 w.chunk('park','旧港 · 引航塔',g=>{
  g.cyl(x,.01,z,18,.269,0xc8af8d,24,30)
  g.cyl(x,.39,z,8.57,.81,0xab9984,20,8,7.86)
  let levels=5,H=1
  for(let k=0;k<levels;k++){
   let d=5.42-k*.56,h=5.66-k*.44
   g.box(x,H+h*.5,z,2*d,h,2*d,0xebdbbd,13)
   for(let j=0;j<4;j++){
    let a=j*pi/2
    let {map,box}=shopFrame(g,V(x,H,z),a)
    for(let l=-2;l<=2;l++){
     let p=map(l*d*.49,h*.5,d+.084)
     g.cyl(p.x,p.y,p.z,.149,h+.15,brick,19,8)
    }
    for(let i=-1;i<=1;i++){
     box(i*d*.56,h*.55,d+.096,d*.397,h*.53,.117,0x514641,6)
     for(let k=-1;k<=1;k++)box(i*d*.56+k*d*.113,h*.55,d+.21,.05,h*.54,.08,gold2,6)
    }
    box(0,h-.43,d+.26,2*d+.43,.19,.731,0xb34420,6)
    box(0,.32,d+.26,2*d+.55,.08,.641,0xc08443,4)
   }
   tiled(g,x,z,H+h-.42,2*d+4.2,2*d+4.2,k===4?5.61:3.6)
   H+=h+.91
  }
  g.cyl(x,H+6.97,z,.496,5.24,gold2,6,13,.065)
  for(let j=0;j<=4;j++)g.cyl(x,H+4.81+j*.56,z,.856-.123*j,.287,gold2,6,13)
  g.ball(x,H+9.05,z,.32,.61,.32,0xffc879,5,12)
  w.block(0,x,z,8.58)
  g.sign('~1 引航塔',x,5.1,z+5.89,4.71,1.11,0,'#eab773','#322c28')
 })
}
function gate(w,x,z){
 w.chunk('park','水巷 · 旧闸门',g=>{
  for(let s of [-1,1])for(let i of [0,1]){
   let X=x+s*(4.93+i*4.19),h=i?6.06:8.13
   g.cyl(X,h*.5,z,.428,h,brick,19,10,.326)
   g.cyl(X,.41,z,.68,.79,0x967f6a,20,8,.58)
   w.block(0,X,z,.61)
  }
  for(let j of [-1,0,1]){
   let X=x+7.08*j,h=j===0?8.24:6.16,W=j===0?11.76:5.91
   tiled(g,X,z,h,W,4.68,2.09)
   g.box(X,h-.723,z,W-.75,1.411,.54,0x9e482e,19)
   for(let k of [-1,1]){
    g.box(X,h-1.38,z+k*.29,W-.58,.164,.27,gold2,4)
    for(let a of [-1,1]){
     let p=V(X+a*W*.273,h-1.73,z+k*.58)
     g.rod(P(p,0,.524,-.359*k),P(p,0,.524,.048*k),.042,coal,6,8)
     g.rod(P(p,0,.814,-.372*k),P(p,0,.524,0),.031,gold2,6,7)
     w.instance('park','橘灯',p.x,p.y,p.z,.97,0,{dist:198})
    }
   }
   if(j===0)for(let m of [-1,1])g.sign('~1   泊 月 津',X,h-.719,z+.293*m,6.35,1.175,m<0?pi:0,'#ffd77e','#343129')
  }
 })
}
function seaLane(w){
 lanternKit(w)
 pagoda(w,931,-87)
 gate(w,872,-14)
 const rows=[
 ['village',821,-186,34,18,10.95,.08,1],['temple',859,-193,31,24,11.21,.23,2,null,'~1 旧港会馆|GUILDHALL'],
 ['village',901,-181,29,19,7.3,.27,3],['lane',939,-184,27,18,10.95,.31,2],
 ['temple',819,-148,22,21,13.43,-.116,3,'heritage'],['village',846,-146,22,15,8.23,.03,2,'heritage'],
 ['village',871,-145,20,19,8.23,.26,0,'food'],['lane',898,-141,23,14,12,.047,2,'fig'],
 ['village',922,-139,15,19,15.53,.28,3,'heritage'],['village',950,-136,26,19,11.88,.17,0,'food'],
 ['lane',813,-114,29,16,11.2,3.046,1,'heritage'],['village',842,-115,18,17,8.23,pi-.017,1,'food'],
 ['village',868,-112,23,13,11.88,pi+.237,1,'fig'],['village',894,-106,20,17,11.88,pi+.13,3,'food'],
 ['village',969,-89,22,18,10.81,1.89,2],['lane',993,-84,16,19,15.53,1.71,3,'works'],
 ['village',816,-74,21,19,11.18,.09,2,'food'],['lane',843,-73,23,15,15.53,.12,3,'heritage'],
 ['village',822,-44,24,15,8.23,pi+.06,1,'heritage'],['lane',851,-45,23,14,11.88,pi,2,'food'],
 ['lane',902,-66,24,19,11.91,-.19,0,'heritage','~1 同昌老茶楼|TONG CHANG'],
 ['village',931,-52,21,14,8.23,.19,2,'heritage'],['village',957,-50,20,15,15.53,.13,3,'food'],
 ['village',902,-26,23,15,8.23,pi+.087,0,'food'],['lane',935,-13,26,18,8.23,pi+.127,1,'fig'],
 ['village',965,-12,23,18,10.95,.17,1],['temple',831,2,44,18,13.11,.02,2,null,'~1 泊月书院|MOON ACADEMY'],
 ['village',902,18,30,26,9.87,.13,1],['garden',811,45,30,14,10.95,.29,2],
 ['temple',852,57,42,19,8.23,-.187,0,'port','~1 船木工坊|SHIPYARD'],
 ['terrace',787,91,34,24,21.9,.008,0],['village',877,110,35,23,9,.32,3],
 ['temple',912,109,19,15,7.52,0,1],['lane',981,-150,17,23,9,.22,1]
 ]
 for(let row of rows)block(w,...row)

 w.chunk('park','泊月津 · 市集和石巷',g=>{
  polygon(g,[[797,-206],[879,-227],[988,-165],[1007,-86],[987,7],[921,47],[817,53],[790,-2]],.039,0xa19582,24)
  trail(w,g,[[785,-122],[832,-131],[859,-129],[905,-123],[954,-116],[1012,-105]],7.31,0xc2af92,22,w.visitor?.0678:.076)
  trail(w,g,[[782,-68],[819,-59],[854,-60],[880,-49],[911,-43],[936,-33],[984,-29]],6.14,0xc8ac89,22,.092)
  trail(w,g,[[907,-222],[890,-167],[885,-118],[877,-79],[871,-21],[870,22],[893,52],[903,100],[893,163]],5.36,0xcdba9f,22,.102)
  trail(w,g,[[803,-220],[811,-188],[841,-168],[899,-166],[947,-163],[988,-136]],4.6,0xb79c73,22,.101)
  trail(w,g,[[974,-166],[964,-117],[944,-83],[949,-32],[955,28],[907,57],[832,78],[777,64],[741,79]],4.35,0xcaa478,4,.077)
  canopies(w,g)
  let x=873,z=-81
  g.cyl(x,.338,z,6.11,.71,0xa3927b,20,24)
  g.cyl(x,.69,z,5.61,.1,0x76874d,2,24)
  g.ring(x,.71,z,5.81,.237,0xab6c37,4,30)
  w.block(0,x,z,6.19)
  w.instance('park','tree2',x,.69,z,2.247,.36,{dist:539})
  for(let j=0;j<8;j++){
   let p=polar(V(x,.79,z),4.31,j*tau/8)
   w.instance('park','shrub',p.x,p.y,p.z,1.57,j,{dist:169})
  }
  for(let [x,z,h] of [[806,-16,1.21],[845,-17,1.42],[981,-50,1.03],[924,27,1.07],[834,25,1.39],[891,73,1.51],[919,78,1.22],[784,32,1.38]])cityTree(w,x,z,h,.791,2)
  for(let x of [945,984,1016]){
   let z=x===945?84:x===984?97:108
   let width=x===984?19:16
   g.box(x,.015,z,width,.199,39,0xb57c42,4)
   w.rect(0,x,z,width,39)
   for(let s of [-1,1])for(let j=-2;j<=2;j++){
    let p=V(x+(width*.5-.34)*s,-1.97,z+j*9.2)
    g.rod(p,P(p,0,2.94,0),.237,0x715034,4,9)
    g.cyl(p.x,.76,p.z,.274,.148,coal,6,10)
    w.block(0,p.x,p.z,.27)
   }
   g.sign('~1 泊月津|OLD   PIER',x,4.671,z+8.97,7.61,1.57,pi,'#ffe9bd','#4d3523')
   tiled(g,x,z+10,4.92,12.69,10.43,3.24)
   for(let t of [-1,1])for(let s of [-1,1]){
    g.cyl(x+s*4.61,2.58,z+10+t*3.45,.279,5.17,brick,19,9)
    w.block(0,x+s*4.61,z+10+t*3.45,.29)
   }
  }
 })
}
export function village(w){seaLane(w)}
