import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {lineOfTrees,block,cityTree} from '../architecture/blocks.js'
import {deck,guard,flight} from '../architecture/deck.js'
import {bridge,polygon} from '../landscape/shores.js'
import {timberTrail,trailLantern} from '../landscape/planks.js'
import {offPath} from '../streets/boulevards.js'
import {within,polyBlock} from '../../core/polygon.js'
import {islandAt} from '../layout/delta.js'
const zinc=0x3f5151,sage=0x779c66,honey=0xc38c51,earth=0x907456,sand=0xd8c2a0
function reeds(w){
 const r=rng(72213)
 for(let i=0;i<3;i++)w.template('芦荡'+i,g=>{
  for(let j=0;j<43;j++){
   let base=polar(V(),r(.013,1.47),r(0,6.28)),a=r(0,tau),h=r(.47,1.87)*(i===1?1.1:.84)
   let c=tint([0xaf9b45,0x91a243,0x7d9b43][i],r(.74,1.24))
   const p=(u,v)=>polar(polar(base,.47*v*v,a,h*v),(.5-u)*.126*(1-v*.81),a+pi/2)
   g.grid(1,3,p,c,9)
   if(j%4===0){
    let q=p(.5,1)
    g.rod(q,polar(q,.124,a,.29),.046,i?0xe7c684:0xc79e61,16,4,.018)
    for(let s of [-1,1])g.tri(p(0,.26),p(1,.54),polar(q,.55,a+1.39*s,.116),c,9)
   }
  }
 })
 w.template('睡莲',g=>{
  for(let i=0;i<10;i++){
   let p=polar(V(),r(.21,1.73),r(0,tau)),d=r(.22,.443)
   let c=tint(0x5b9140,r(.76,1.26))
   for(let j=0;j<9;j++)g.tri(p,polar(p,d,j*.66,.04),polar(p,d,(j+1)*.66,.04),c,9)
   if(i%3===1)for(let j=0;j<10;j++)g.tri(p,polar(p,.142,j*.67,.131),polar(p,.213,(j+1)*.67,.26),j%2?0xfadcd7:0xfff5cb,16)
  }
 })
 w.template('稻穗',g=>{
  for(let i=0;i<52;i++){
   let p=V(r(-1.87,1.87),.067,r(-1.01,1.01)),c=tint(0xa5a637,r(.72,1.32)),a=r(0,tau)
   for(let j=0;j<3;j++){
    let b=a+j*2.14
    g.tri(p,polar(p,.157,b+1.26,.21),polar(p,.32,b,r(.58,1)),c,9)
   }
   if(i%2===0)g.rod(P(p,0,.57,0),polar(p,.29,.71,.91),.051,0xf5c049,16,4,.036)
  }
 })
}
function pond(w,x,z,rx,rz,phase){
 // The irregular edge, collision boundary and emergent vegetation are sampled from the same bank.
 let r=rng(1152+phase*17443)
 const p=t=>{
  let f=1+.113*cos(3*t+phase)+.069*sin(5*t+phase)
  return [x+rx*f*cos(t),z+rz*f*sin(t)]
 }
 let pts=Array.from({length:52},(_,i)=>p(tau*i/52))
 w.pools??=[]
 w.pools.push(pts)
 w.chunk('park','芦湾 · 潮池',g=>polygon(g,pts,.062,0x347469,11),{mat:'water',noShadow:true})
 polyBlock(w,0,pts)
 w.chunk('park','芦湾 · 湿地植被',g=>{
  for(let j=0;j<52;j++){
   const [a,b]=pts[j],[u,v]=pts[(j+1)%52]
   let D=hypot(u-a,v-b),c=0x748446
   g.quad(V(a,.053,b),V(u,.053,v),V(x+(u-x)*1.051,.017,z+(v-z)*1.05),V(x+(a-x)*1.051,.017,z+(b-z)*1.05),c,9)
   let n=r(.16,1.8)*D*.869
   for(let l=0;l<n;l++){
    let t=r(),q=r(.914,1.152)
    let X=x+(mix(a,u,t)-x)*q,Z=z+(mix(b,v,t)-z)*q
    if(r()<.18){
     // The wetland path passes the last pool along the east bank.
     if(x===688&&X>715.1)X-=5.34
     g.ball(X,.026,Z,r(.376,.99),r(.13,.41),r(.51,.81),0x797252,20,6,3)
    }else if(q<.955)w.instance('park','睡莲',X,.077,Z,r(.54,1.41),j,{dist:142})
    else w.instance('park','芦荡'+floor(r(0,3)),X,.027,Z,r(.48,1.62),j,{dist:271})
   }
  }
 },{dist:285})
}

function botanic(w,x,z,R){
 // Open-sided shell built from bent wood arches and alternating shade glass.
 const profile=(u,v)=>{
  let a=tau*u,b=v*1.42,d=R*(.21+.79*cos(b))*(1+.116*cos(a*3+.4*sin(v*3))*cos(b))
  return V(x+cos(a)*d,2.8+R*.61*sin(b)+2.76*sin(a*5)*cos(b)**3,z+sin(a)*d*.886)
 }
 w.chunk('park','盐生植物馆 · 拱肋',g=>{
  g.cyl(x,.079,z,R*1.07,.15,0xc5b597,22,48,R*1.07,.93)
  for(let j=0;j<34;j++){
   let q=profile(j/34,0),d=V(q.x,.09,q.z)
   g.tube(samples(21,t=>profile(j/34,t)),.236,0xab6e37,4,7)
   if(j===17)continue
   g.rod(d,q,.33,earth,4,8,.196)
   g.cyl(q.x,.41,q.z,.473,.79,zinc,6,8)
   w.block(0,q.x,q.z,.486)
   for(let i=0;i<6;i++){
    let t=(j+i)%2
    g.rod(profile(j/34,(i+t)/6),profile((j+1)/34,(i+1-t)/6),.091,0x995c36,4,5)
   }
   if(j%4===0)g.grid(3,16,(u,t)=>profile((j+u)/34,t),j%8===0?0x2a4961:0xd1cfa8,j%8===0?7:28)
  }
  for(let i=0;i<=6;i++)g.tube(samples(68,u=>profile(u,i/6)),.17,earth,4,6,true)
  let yr=profile(0,1).y
  g.cyl(x,yr,z,R*.327,.23,0x314e6b,7,38,R*.327,.886)
  g.ring(x,yr-.21,z,R*.327,.149,0xffda86,5,38,.886)
  for(let j=0;j<8;j++){
   let a=(j+.5)*pi/4,d=R*.611,X=x+d*cos(a),Z=z+d*.9*sin(a)
   let b=R*.156
   g.cyl(X,.354,Z,b,.72,earth,20,16,b*1.101)
   g.cyl(X,.777,Z,b*1.055,.118,0x527943,2,16)
   w.block(0,X,Z,b*1.1)
   for(let t=0;t<12;t++){
    let p=polar(V(X,.839,Z),b*.76,t*tau/12)
    w.instance('park','shrub',p.x,p.y,p.z,2.14,t,{dist:167})
    if(t%4===0)w.instance('park',j%2?'palm':'tree'+floor(t/4),p.x,p.y,p.z,1.08,t,{dist:264})
   }
   g.box(X-b,.951,Z+b*.96,2.01,.681,.109,0x553d27,4)
   g.sign(['海南 · 凤梨','潮滩 · 芦苇','南洋 · 海枣','丘陵 · 竹芋'][j%4],X-b,.951,Z+b*.96+.064,1.99,.66,0,'#faf0c0','#264934')
  }
  g.sign('~2 盐生植物馆|ESTUARY    GARDEN',x,6.62,z+R*.951,11.67,1.91,0,'#ece9bb','#354938')
  for(let m of [-1,1])g.rod(V(x+m*5,7.57,z+R*.951),profile(.25+m*.024,.27),.076,earth,6,7)
 })
 w.chunk('park','盐生植物馆 · 玻璃',g=>{
  for(let j=0;j<34;j++)if(j%4!==0)g.grid(4,22,(u,t)=>profile((j+u)/34,t),0x80a29e,25)
 },{mat:'pane',noShadow:true,dist:601})
 w.paths.push({pts:[[x,z-2],[x,z+2]],width:R*2.15,pavilion:[x,z,R]})
}

function boardwalk(w){
 trailLantern(w)
 w.chunk('park','水边木栈道',g=>{
  let alignments=[
   [[[410,261],[473,259],[547,265],[626,288],[691,267],[731,254],[775,272],[846,281],[908,318],[900,351],[893,376],[862,403]],5.08],
   [[[726,132],[759,137],[808,114],[868,89],[881,44]],5.63],
   [[[779,273],[820,263],[838,220],[841,152],[844,114],[847,92],[869,89],[881,48],[869,26]],4.76],
   [[[751,262],[728,219],[705,195],[669,192],[594,203],[472,206],[418,224]],5.51],
   [[[843,153],[895,167],[938,151],[973,156],[989,155],[1004,158],[1004,169],[1004,195],[1004,224],[1004,233],[1031,242],[1052,249],[1039,311],[1001,356],[954,369],[903,361]],5.76],
   [[[891,165],[873,181],[849,216],[849,254],[898,271],[947,264],[963,227],[966,198],[981,195],[997,195],[1004,195]],4.34],
   [[[901,367],[859,369],[840,390],[789,383],[752,342],[737,316],[742,292],[753,265]],3.93],
   [[[751,488],[794,478],[846,493],[902,487],[928,493]],3.85],
   [[[557,266],[537,297],[532,364],[541,412],[549,430],[566,442]],5.68],
   [[[458,269],[473,301],[462,362],[502,389],[531,405],[563,399],[601,365],[605,321],[626,289]],4.68]
  ].map(([route,wide],i)=>timberTrail(w,g,route,wide,i))
  for(let [points,wide] of alignments){
   for(let j=2;j<points.length;j+=5){
    let p=points[j],a=points[j-1],phi=atan2(p.z-a.z,p.x-a.x),s=j%2?1:-1
    let q=polar(p,wide*.5+.683,phi+pi*.5*s)
    if(!offPath(w,q.x,q.z,.28)||hypot(q.x-1004,q.z-195)<36)continue
    w.instance('park','芦湾 · 木路灯',q.x,0,q.z,1,-phi+(s>0?pi:0),{dist:162,show:true})
    w.trailLamps.push([q.x,q.z,-sin(phi)*s,cos(phi)*s])
    w.block(0,q.x,q.z,.18)
    if(j%3===0){
     let e=polar(p,wide*.5+1.4,phi-pi*.5*s)
     if(!offPath(w,e.x,e.z,.86))continue
     w.instance('park','bench',e.x,.08,e.z,1,-phi+(s>0?0:pi),{dist:133})
     w.block(0,e.x,e.z,.62)
    }
   }
  }
 })
 for(let [x,z,rx,rz,phase] of [[777,211,39,39,1],[907,225,44,30,3],[969,307,45,39,5],[803,334,30,38,6],[873,324,16,26,4],[688,229,24,18,7],[575,322,17,25,2],[795,141,12,11,7],[844,509,21,8,2]])pond(w,x,z,rx,rz,phase)
 botanic(w,1004,195,33)
 // The old salt water intake has become a bird hide, accessible by a real staircase.
 w.chunk('park','鸥亭 · 观鸟台',g=>{
  let x=910,z=376,Y=6
  deck(w,g,x,Y,z,21,13,0xbb874c,4)
  for(let j of [-1,1]){
   guard(g,V(x+j*10.4,Y,z-6.38),V(x+j*10.4,Y,z+6.38))
   for(let s of [-1,1]){
    g.cyl(x+8.94*j,4.63,z+4.73*s,.394,9.31,earth,4,10,.26)
    w.block(0,x+8.94*j,z+4.73*s,.438)
    w.block(Y,x+8.94*j,z+4.73*s,.314)
   }
   guard(g,V(x+j*10.43,Y,z-6.38),V(x+2*j,Y,z-6.38))
   w.instance('park','bench',x+6*j,Y,z-4.2,1,0)
   w.block(Y,x+6*j,z-4.2,1.32,.43)
  }
  guard(g,V(x+10.4,Y,z+6.37),V(x-10.4,Y,z+6.37))
  flight(w,g,V(x,0,z-21.2),V(x,Y,z-6.49),3.97,4)
  let f=(u,v)=>V(x+24*(u-.5),9.13+1.21*sin(u*pi)+1.57*(v-.5)**2,z+15*(v-.5))
  g.grid(32,6,f,0x28526b,7)
  for(let i=0;i<=6;i++)g.tube(samples(28,u=>f(u,i/6)),.19,wood,4,6)
  g.sign('~2 鸥亭|BIRD HIDE',x,9.57,z-7.6,5.34,1.37,pi)
 })
}

function garden(w){
 // Long beds and espalier greenhouses occupy the south peninsula. Produce goes to the island market.
 for(let [x,z,W,D,c] of [[496,329,46,96,0x9f9836],[555,322,13,76,0x769849],[579,380,28,32,0x6c9947],[632,227,67,32,0x9a9f35],[682,300,45,25,0x6b8a49],[520,422,22,37,0x789046]]){
  w.chunk('park','庭兰 · 试验田',g=>{
   g.box(x,.021,z,W,.086,D,0x755f3c,20)
   let n=floor(D/2.92),k=0
   for(let j=0;j<n;j++){
    let Z=z+(j-(n-1)*.5)*D/n
    g.box(x,.13,Z,W-1.47,.21,2.26,c,2)
    if(j%5===0)g.box(x,.29,Z+1.05,W-1.21,.07,.074,0x3b494c,6)
    for(let u=0;u<floor(W/3.74);u++){
     let X=x-W*.5+u*3.74+2.32
     if(c===0x9f9836||c===0x9a9f35)w.instance('park','稻穗',X,.19,Z,1,j%2?0:pi,{dist:135})
     else {
      w.instance('park','shrub',X,.19,Z,1.34,k,{dist:145})
      w.instance('park','flowers',X+1.14,.19,Z+.38,1.23,0,{dist:107})
     }
     k++
    }
   }
   w.paths.push({pts:[[x,z-D/2],[x,z+D/2]],width:W+3,nursery:[x,z,W,D]})
  })
 }
 for(let x of [488,509,530,551]){
  let z=231
  w.chunk('park','庭兰 · 日光温室',g=>{
   g.box(x,.018,z,19,.16,40,0xaa9268,20)
   for(let j=0;j<=10;j++){
    let a=t=>V(x+9*cos(pi*t),1.86+6.32*sin(pi*t),z-20+4*j)
    g.tube(samples(20,a),.117,white,6,6)
    for(let s of [0,1]){
     let q=a(s)
     g.rod(q,P(q,0,-1.87,0),.129,white,6,6)
     w.block(0,q.x,q.z,.143)
    }
   }
   for(let j=0;j<3;j++){
    let a=pi*j/3
    g.box(x+7.5*cos(a),1.91+6.22*sin(a),z,.139,.27,41,white,6)
   }
   for(let s of [-1,1])for(let k=0;k<2;k++){
    let X=x+s*(2.47+k*3.41)
    g.box(X,.41,z,2.73,.76,37.61,earth,4)
    g.box(X,.81,z,2.61,.135,37.42,0x648634,2)
    w.block(0,X,z,1.34,18.8)
    for(let j=-9;j<=9;j++){
     w.instance('park',j%3?'shrub':'flowers',X,.88,z+j*1.93,1.19,0,{dist:108})
    }
   }
  })
  w.chunk('park','庭兰 · 温室顶棚',g=>{
   g.grid(21,1,(u,t)=>V(x+9*cos(pi*u),1.92+6.41*sin(pi*u),z-20+40*t),0x8ac8b5,25)
  },{mat:'pane',noShadow:true})
 }
 let lots=[
 ['timber',451,236,28,21,10.95,.06,2,'food','~3 庭兰公社|THE   GROWERS'],
 ['salt',441,308,23,31,9.6,-1.76,1,null,'~5 米仓|GRANARY'],
 ['garden',572,423,25,17,13.61,-.54,0],['village',647,316,20,21,8.23,.31,3,'fig'],
 ['salt',982,136,32,24,14.6,.34,1],['timber',1008,252,27,14,7.3,.36,3,null,'~7 湿地研究所|FIELD   LAB'],
 ['timber',757,316,14,22,10.95,.23,3],['salt',933,186,22,14,8.23,-.35,0,'fig']
 ]
 for(let row of lots)block(w,...row)
 lineOfTrees(w,480,274,584,279,13,.88,2,false)
 lineOfTrees(w,421,274,449,352,9.7,1.39,[0,5],false)
 lineOfTrees(w,536,443,575,442,11,1.32,5,false)
 lineOfTrees(w,650,254,598,254,8,.96,1,false)
 lineOfTrees(w,759,292,788,292,11,1.12,[0,4],false)
 lineOfTrees(w,924,396,989,365,10,1.24,[0,5,5],false)
 lineOfTrees(w,832,466,869,478,11.4,1.41,[0,3],false)
}
export function marshes(w){
 reeds(w);boardwalk(w);garden(w)
 bridge(w,['苗圃桥',[[583,115],[584,145],[581,181]],6.32,'wood'],13)
 bridge(w,['稻香桥',[[467,122],[453,143],[446,190]],5.33,'sail'],14)
}
