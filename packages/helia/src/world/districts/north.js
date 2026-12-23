import {hubEast} from '../../transport/walking/upperAccess.js'
import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {volume} from '../architecture/highrise.js'
import {lineOfTrees,block,cityTree} from '../architecture/blocks.js'
import {deck,guard,flight} from '../architecture/deck.js'
import {shuttle} from '../../transport/rail/shuttle.js'
import {regionalTime,departureBoard,vault as arch,suspend} from '../../transport/rail/departures.js'
import {polygon} from '../landscape/shores.js'
import {trail} from '../streets/boulevards.js'
import {makeTrain} from '../../transport/rail/rail.js'
import {boutique} from '../commerce/shops.js'
const graphite=0x334555,warm=0xb98a51,metal=0x788588,ivory=0xe9e4cf,pale=0xd2c7af,bronze=0x9d794a,patina=0x286c6b,glassBlue=0x45697b
function regional(w){
 // The intercity lines have their own width, concourse level and approach viaduct.
 const x=0,z=-817,rise=u=>clamp((abs(u)-546)/431)*13.17
 w.chunk('park','北岸 · 城际线车站',g=>{
  for(let s of [-1,1]){
   let Z=z+s*7
   g.box(0,.071,Z,1092,.232,5.2,0x464f4a,8)
   g.box(0,-.74,Z,1092,1.21,5.35,0x998976,20)
   for(let m of [-1,1]){
    g.box(0,.216,Z+m*.77,1092,.198,.15,0x778175,6)
    g.box(0,.35,Z+m*2.48,1092,.87,.19,pale,13)
   }
   for(let j=-536;j<544;j+=24){
    g.cyl(j,-1.71,Z,.79,3.41,0x958675,20,7,.64)
    if(s===1){
     g.cyl(j,3.46,Z+3.5,.121,6.91,metal,6,6)
     g.box(j,6.93,z,.156,.1,21.18,metal,6)
    }
   }
   g.box(0,6.74,Z,1092,.079,.081,graphite,6)
   g.box(0,.16,z+13*s,288,.42,5.9,0xa7a897,22)
   g.box(0,.39,z+10.57*s,288,.063,.47,0xb9913e,6)
  }
  g.box(x,.286,z,282,.62,8.43,0xcebc9f,22)
  g.box(x,9.8,z,282,.639,26,0x54757e,7)
  for(let j=-11;j<=11;j++){
   let X=j*12.46
   for(let t of [-1,1]){
    g.rod(V(X,.56,z),V(X,9.46,z+12.52*t),.271,metal,6,5,.149)
    g.box(X,9.25,z+6.33*t,.256,.42,13.8,ivory)
   }
   g.cyl(X,5.28,z,.357,9.44,white,13,8)
   if(j%4===1)g.way({title:'光穹枢纽',sub:'Aurora Central',icon:'train',tone:'rail'},X,3.6,z+.481,4.732,.827,0)
  }
  w.block(0,0,z,654.53,10.52)
  // Long spans to the mainland, after the slow approach section.
  for(let m of [-1,1]){
   for(let j=546;j<1842;j+=36){
    let X=m*j,h=rise(j)
    g.cyl(X,h*.5-1.65,z,1.73,3.79+h,0xaa9d83,20,8,2.01)
    g.box(X,h-1.32,z,3.66,1.34,19.71,0xaa9d83,20)
   }
   for(let s of [-1,1]){
    let Z=z+s*7,p=(i,y=0,d=0)=>V(m*i,rise(i)+y,Z+d)
    for(let [a,b] of [[546,977],[977,1850]]){
     for(let [y,width,c,k] of [[.145,4.65,0x464f4a,8],[-1.36,5.44,0xa59d87,20]]){
      g.quad(p(a,y,-width/2),p(b,y,-width/2),p(b,y,width/2),p(a,y,width/2),c,k)
     }
     for(let t of [-1,1]){
      g.quad(p(a,.28,t*2.61),p(b,.28,t*2.61),p(b,-1.36,t*2.61),p(a,-1.36,t*2.61),0xb9aa8c,20)
      g.rod(p(a,.211,t*.77),p(b,.211,t*.77),.096,metal,6,5)
     }
    }
   }
  }
 })
 for(let i of [-1,1]){
  let line=makeTrain(w,'park','北岸城际线',i<0?0xe8ac44:0x318869,10,u=>V(i*u,.36+rise(u),z+7*i))
  w.ticks.push(t=>{
   let u=regionalTime(t,i)
   let X=u<43?mix(-1812,54,1-(1-u/43)**1.63):u<55?54:mix(54,1840,((u-55)/43)**1.64)
   line.update(X)
  })
 }
}
function terminal(w){
 let Y=10.2
 w.chunk('park','光穹 · 跨线候车大厅',g=>{
  g.box(0,.016,-746,271,.125,114,0xd2cbbb,23)
  for(let s of [-1,1]){
   for(let j=0;j<10;j++){
    let k=j/9,p=arch(s===1?1:0,k)
    let q=V(p.x-s*3,0,p.z)
    g.cyl(q.x,.54,q.z,1.36,1.09,0x948976,23,12,1.1)
    w.block(0,q.x,q.z,1.17)
    for(let m of [0,1,2])g.rod(q,arch(s===1?1-m*.031:m*.031,k),.82,ivory,0,8,.43)
   }
   for(let j=0;j<7;j++){
    if(j===3)continue
    let Z=-748+11.7*(j-3),X=s*98
    let id=(s>0?[4,7,13,6,9,34,19]:[10,39,42,1,3,17,38])[j]
    boutique(w,g,V(X,.098,Z),s*pi/2,11.71,id,{height:5.28,style:'media'})
    g.box(X+1.87*s,5.42,Z,5.18,.49,11.91,graphite,6)
    w.block(0,X+1.19*s,Z,1.68,5.88)
   }
   for(let i=0;i<3;i++){
    let X=s*(12+i*25)
    g.way(s>0?{code:'N2',title:'星弦快线',sub:'Island Shuttle',dir:'up',tone:'rail'}:{code:'R',title:'城际列车',sub:'Regional Trains',dir:'up',tone:'rail'},X,5.43,-701.5,5.408,.953,0)
    for(let l of [-1,1])g.rod(V(X+l*4.5,6,-701.6),V(X+l*4.5,9.91,-701.6),.042,metal,6,6)
   }
  }
  for(let j=0;j<19;j++){
   let t=j/18
   g.tube(samples(48,u=>arch(u,t)),.574,j%3?white:bronze,0,8)
   g.tube(samples(48,u=>arch(u,t,-1.87)),.247,ivory,0,7)
   for(let k=0;k<40;k++)g.rod(arch(k/40,t,k%2?-1.87:0),arch((k+1)/40,t,k%2?0:-1.87),.13,bronze,6,5)
   if(j<18){
    let patch=(u,v)=>arch(u,(j+.11+.78*v)/18,.16)
    if(j%3!==1){
     g.grid(56,4,patch,(u,v)=>v<.15?0xd3bc95:0xe5e5da,13)
     g.tube(samples(51,u=>P(patch(u,.5),0,-.45,0)),.151,0xffdba6,5,6)
    }
    for(let i=0;i<11;i++)g.rod(arch(i/10,t),arch(i/10,(j+1)/18),.172,ivory,0,6)
   }
  }
  // Branching interior supports leave a clear nave over arrivals.
  for(let X of [-68,65])for(let j=1;j<6;j++){
   let v=j/6, u=.5+X/246,p=arch(u,v)
   p.y=0
   g.rod(p,P(p,0,15.4,0),1.37,ivory,0,12,.94)
   w.block(0,p.x,p.z,1.46)
   for(let s of [-1,1])for(let k of [-1,1]){
    let q=arch(u+s*.113,v+k/11)
    g.rod(P(p,0,13.81,0),q,.75,ivory,13,9,.34)
   }
  }
  for(let sx of [-1,1]){
   const name={title:'光穹枢纽',sub:'Aurora Central',tone:'ink'}
   g.way(name,sx*69,18.2,-698,11.627,2.248,0,name)
   for(let s of [-1,1]){
    let X=sx*69+s*4.927
    g.rod(V(X,19.312,-698),arch(.5+X/246,1),.071,bronze,6,7)
   }
  }
 })
 w.chunk('sky','光穹 · 玻璃条窗',g=>{
  for(let j=0;j<18;j++){
   let d=j%3===1?.998:.13
   g.grid(48,2,(u,v)=>arch(u,(j+d*v)/18,.148),0x809aa2,25)
  }
 },{mat:'pane'})
 w.chunk('sky','光穹 · 站前绿轴',g=>{
  deck(w,g,10.5,Y,-748,94.87,102,0xddcfb4,23)
  deck(w,g,6.5,Y,-607,70,180.4,0xd2bda1,22)
  w.rect(Y,8,-697,67.15,4)
  for(let x of [-23,35])for(let z=-677;z<-510;z+=20){
   g.cyl(x,4.77,z,.716,9.54,ivory,13,10,.933)
   for(let s of [-1,1])g.rod(V(x,5,z),V(x+s*4,9.82,z),.369,ivory,13,8)
   w.block(0,x,z,.93)
  }
  for(let x of [-31,-7,41])for(let z=-789;z<=-700;z+=20){
   g.cyl(x,4.78,z,.744,9.56,0xa89783,13,11,.62);w.block(0,x,z,.86)
  }
  guard(g,V(-36.74,Y,-799),V(.51,Y,-799));guard(g,V(17.48,Y,-799),V(57.57,Y,-799))
  guard(g,V(-36.74,Y,-697.4),V(-28.5,Y,-697.4))
  guard(g,V(41.39,Y,-697.4),V(57.57,Y,-697.4))
  for(let s of [-1,1]){
   let X=s===-1?-28.38:41.37
   guard(g,V(X,Y,-697),V(X,Y,-517))
   guard(g,V(X,Y,-517),V(6+s*8,Y,-517))
   for(let z of [-679,-639,-591,-546]){
    let x=s===1?32:-18
    g.box(x,w.visitor?Y+.306:Y+.33,z,10,w.visitor?.708:.66,28,0x9e8d76,23)
    g.box(x,Y+.69,z,9.73,.062,27.72,0x538040,2)
    w.block(Y,x,z,5.07,14.16)
    for(let i=-1;i<=1;i++)w.instance('sky','tree'+((i+3+abs(z)%3)%4),x,Y+.72,z+8.19*i,1.11,i+z,{dist:368})
    for(let i=-7;i<=7;i++){
     w.instance('sky','shrub',x-s*3.75,Y+.74,z+1.77*i,1.16,i,{dist:154})
     w.instance('sky','flowers',x+s*3.73,Y+.74,z+1.77*i,1.29,pi/2,{dist:93})
    }
    for(let i of [-1,1]){
     w.instance('sky','bench',x-s*5.88,Y,z+i*7,1,-s*pi/2)
     w.block(Y,x-s*5.88,z+i*7,.419,1.36)
    }
   }
   for(let z of [-778,-766,-754,-742,-730,-718]){
    let X=s>0?39:4
    for(let t=0;t<3;t++){
     w.instance('sky','bench',X+3*t,Y,z,1,z%3?0:pi)
     w.block(Y,X+3*t,z,1.31,.39)
    }
   }
  }
  guard(g,V(57.7,Y,-799),V(57.7,Y,-752))
  guard(g,V(57.7,Y,-741),V(57.7,Y,-697.34))
  if(w.visitor)hubEast(w,g)
  else flight(w,g,V(86,0,-746),V(57.7,Y,-746),10.3,23,bronze)
  flight(w,g,V(6,0,-488),V(6,Y,-517),15.86,23,bronze)
  // A luminous rain collector above a shallow pool on the pedestrian slab.
  g.cyl(6,Y+.276,-614,8.32,.57,0xb89e7d,23,48)
  g.cyl(6,Y+.592,-614,7.93,.067,0x23757b,6,48)
  w.block(Y,6,-614,8.33)
  for(let i=0;i<21;i++){
   let p=(t,k=0)=>polar(V(6,Y+.62,-614),1.5+1.2*sin(t*pi)+13.3*t**3,tau*(i/21+t*.23+k*.042),20*t**.73)
   g.tube(samples(23,t=>p(t)),t=>.23-t*.104,i%4?white:warm,0,6)
   g.grid(3,11,(u,v)=>p(.36+.64*v,u),i%2?0x597b8c:0x345267,7)
  }
 })
}

// Independent towers share a walkable plinth, but the structure of their façades differs.
function spire(w,x,z,H,r,mode,name){
 const Y=13.5,style=[
 [0x4d777d,0xe0d6ba,0xa17942,9,31,.17],[0x506579,0x263b46,0xb27844,8,18,.43],
 [0x567e88,0xc8cec1,0x386861,7,23,.61],[0x514e54,0xb68a57,0x474347,9,16,.4]
 ][mode]
 const [glaze,trim,alt,n,levels,angle]=style
 const faceted=(u,v,b=0)=>{
  let a=tau*u+angle+[v*.17,.42*v,-.69*v,v*.13][mode]
  let x0=[sin(pi*v)*3,8*v,6*v*v,1][mode]
  let ratio=[1.025-.43*v+.085*cos(tau*v),1-.239*v,1-.3*v+.12*sin(v*4),1-.205*v][mode]
  let r0=r*ratio+b,sh=[.116*cos(a*3),.046*cos(4*a),.101*sin(2*a),.019*cos(a*6)][mode]
  let base=Y+(H-Y)*v,sl=[.088*cos(a),.061*sin(a),-.043*cos(a*2),0][mode]*H*v**7
  return V(x+x0+cos(a)*r0*(1+sh),base+sl,z+sin(a)*r0*(.89+sh))
 }
 w.chunk('towers',name,g=>{
  for(let i=0;i<n;i++){
   const p=(u,v,b=0)=>lerp(faceted(i/n,v,b),faceted((i+1)/n,v,b),u)
   let span=p(1,.3).distanceTo(p(0,.3)),dim=max(2,round(span/2.22))
   g.grid(3,levels,(u,v)=>p(u,v),glaze,1,false,dim,(H-Y)/3.78)
   g.tube(samples(levels,t=>p(0,t,.21)),mode===0?.59:.41,trim,6,6)
   for(let j=1;j<dim;j++){
    let t=j/dim
    g.tube(samples(floor(levels*.5),u=>p(t,u,.231)),mode===1?.13:.185,j%3?trim:alt,6,4)
   }
   for(let j=0;j<=levels;j+=mode===2?1:2){
    let v=j/levels
    let frac=(mode===2?1.24:.88)/H
    g.grid(1,1,(u,t)=>p(u,v-t*frac,.615),mode===1&&j%3===0?alt:trim,6)
    g.grid(1,1,(u,t)=>p(u,v-frac,t*.774),trim,6)
    if(j%6===0)g.rod(p(0,v-frac,.681),p(1,v-frac,.681),.075,0xffc670,5,5)
   }
   let top=faceted(0,1)
   top.x=x+4;top.z=z
   g.tri(p(0,1),p(1,1),top,graphite,7)
   if(mode===1||mode===3){
    for(let j=0;j<6;j++){
     let a=p(j%2,j/6,.79),b=p((j+1)%2,(j+1)/6,.79)
     g.rod(a,b,.59,alt,6,5)
    }
   }else if(mode===0){
    // Split fins extend beyond the weather enclosure and rise on the sea side.
    const end=(u,b=0)=>{
     let q=p(u,1,b),h=(1+cos(tau*(i+u)/n))**2*6
     return P(q,-1.5,h+1,0)
    }
    for(let u of [0,.28,.57,.81])g.rod(p(u,.83,.6),end(u,.83),.36,ivory,6,6,.127)
    g.rod(end(0),end(1),.19,bronze,6,5)
    g.rod(end(0,1),end(1,1),.103,0xffdfa4,5,6)
    g.quad(p(0,1),p(1,1),end(1),end(0),0x526770,7)
   }
  }
  // At pavement scale the tapered shafts stand behind a permeable colonnade.
  let e=r*1.04
  volume(g,x,z,0,e*1.62,e*1.37,Y,{col:glaze,k:6,trim:alt,space:3.4,bar:.236,depth:.77,band:6.5})
  g.box(x,Y-.42,z,r*2.25,.96,r*2.09,trim,23)
  for(let s of [-1,1])for(let m=-1;m<=1;m++){
   let p=V(x+r*s,.067,z+m*r*.84)
   g.rod(p,P(p,-s*5,Y-.54,0),.981,trim,6,8,.69)
   w.block(0,p.x,p.z,1.03)
   for(let j of [-1,1])g.rod(P(p,-2.5*s,6.5,0),P(p,0,Y-.44,j*r*.181),.44,alt,6,6)
  }
  w.block(0,x,z,e*.81+.51,e*.685+.46)
  g.box(x,5.8,z+e*.76,16,.6,5.27,alt,6)
  g.sign('~7 '+name,x,7.19,z+e*.72,13.21,2.041,0,'#fcf3d9','#2b4044')
  for(let s of [-1,1])g.box(x+6*s,2.8,z+e*.85,.279,5.69,.29,alt,6)
  for(let s of [-1,1])for(let i=-3;i<=3;i++)w.instance('towers','shrub',x+s*r*.973,Y+.197,z+i*r*.272,1.6,i,{dist:238})
  g.box(x,.006,z,e*2.77,.1,e*2.77,0xbaab92,23)
 })
 w.districts.push({T:'spire',x,z,W:2*r,D:1.81*r,H,angle:0,name,poly:[[x-r,z-r],[x+r,z-r],[x+r,z+r],[x-r,z+r]]})
}
function terraces(w){
 // Asymmetrical ridge lines frame the long view over the station garden.
 spire(w,-93,-633,246,28.2,1,'逐日能研|HELION    POWER')
 spire(w,107,-585,303,31,0,'霁帆中心|VOILE    CENTRE')
 spire(w,-160,-496,177,24.6,2,'星图气象台|ORBIT    WEATHER')
 spire(w,214,-523,128,23,3,'岭南会馆|NORTH    HOUSE')
 let buildings=[
 ['tower',-177,-660,54,47,142,-.16,3],['glass',-164,-593,40,42,98,.073,2],
 ['terrace',-98,-560,62,38,27,pi/2,2,'media','~3 汇景庭|PLATEAU'],
 ['amber',-62,-492,43,37,91,-.112,0,'luxe'],
 ['fair',-205,-541,36,32,34,1.67,2,'media','~7 职业服务中心|WORK   HUB'],
 ['tower',81,-655,51,38,118,-.13,2,'luxe'],['glass',161,-661,43,48,156,.093,0],
 ['garden',219,-613,37,77,32,.27,0],['amber',176,-572,29,23,81,.3,3],
 ['glass',138,-495,49,44,131,.13,3,'media','~0 北岸贸易中心|TRADE NORTH'],
 ['terrace',72,-525,47,30,25,-pi*.5,2,'luxe','~7 晨曦酒店|SOLARIS'],
 ['garden',74,-462,40,35,40,.19,1],
 ]
 for(let row of buildings)block(w,...row)
 w.chunk('park','光穹 · 步行街和站前下层',g=>{
  polygon(g,[[-201,-701],[185,-692],[233,-573],[221,-493],[133,-468],[36,-466],[-71,-466],[-182,-484],[-204,-573]],.045,0xcabfa9,22)
  trail(w,g,[[0,-400],[7,-440],[6,-505],[7,-627],[7,-701]],13,0xe4dccb,23,.081)
  trail(w,g,[[-222,-523],[-155,-541],[-62,-529],[-11,-525],[51,-507],[99,-503],[164,-539],[273,-510]],10,0xe8dbc9,22,.078)
  trail(w,g,[[-232,-619],[-133,-626],[-52,-606],[13,-595],[57,-584],[122,-542],[212,-554],[276,-538]],7,0xcbb69c,22,.085)
  trail(w,g,[[-117,-408],[-97,-466],[-114,-533],[-126,-590],[-133,-646],[-144,-697],[-169,-751]],7,0xb4a48e,22,.09)
  trail(w,g,[[59,-408],[111,-442],[182,-463],[274,-446],[334,-453],[415,-464],[450,-481]],6,0xd1b695,3,.071)
  trail(w,g,[[22,-422],[-45,-439],[-120,-439],[-199,-458],[-241,-508]],4.7,0xd1b695,3,.077)
  for(let s of [-1,1]){
   let x=s===-1?-14:26
   // Sunken shade gardens face the lower concourse. Warm shopping lanterns remain visible from the stair.
   for(let j=0;j<7;j++){
    let Z=-676+j*22
    g.box(x,.398,Z,8.86,.76,16.89,0x86715c,23)
    g.box(x,.808,Z,8.44,.118,16.53,0x3b7144,2)
    w.block(0,x,Z,4.5,8.54)
    for(let t of [-1,1]){
     g.box(x+t*4.47,.456,Z,.526,.135,13.9,0xb27e48,4)
     g.box(x+t*4.761,.37,Z,.042,.061,13.9,0xffd490,5)
    }
    for(let l=0;l<5;l++){
     w.instance('park','shrub',x+.7,.819,Z+l*3.29-6.85,1.94,l,{dist:121})
     w.instance('park','flowers',x-1.52,.819,Z+l*3.29-6.85,1.68,l,{dist:146})
    }
   }
   for(let i=0;i<8;i++){
    let Z=-680.6+i*19.75
    g.cyl(x-s*6.23,2.48,Z,.267,4.92,bronze,6,7,.15)
    g.ball(x-s*6.23,4.84,Z,.671,.841,.687,0xffdfa7,5,10)
    w.block(0,x-s*6.23,Z,.287)
   }
  }
 })
 for(let [x,z,u,v,h,d,index] of [[-54,-677,-54,-537,10,.91,2],[50,-664,50,-523,8,.91,2],[-98,-455,-21,-430,9,1,0],[92,-449,225,-446,9,1,1],[-210,-669,-221,-560,12,1,3],[172,-528,162,-485,9,1,0],[28,-469,22,-412,11,1.21,5],[-17,-468,-24,-409,9,1.24,5],[-109,-521,-116,-478,11,.98,5]])lineOfTrees(w,x,z,u,v,h,d,index)
}

// Ancient seawall, subsequently diverted by the salt railway. Three breaks survive.
function relics(w){
 let points=[[-504,-490],[-467,-496],[-397,-532],[-378,-572],[-352,-618],[-325,-636],[-306,-667],[-268,-702],[-225,-711],[-195,-717]]
 const wall=path(points.map(([x,z])=>V(x,0,z)),117),r=rng(319)
 w.chunk('park','潮防公园 · 古堤遗址',g=>{
  for(let i=0;i<wall.length-1;i++){
   let p=wall[i],q=wall[i+1]
   if(i>17&&i<24||i>49&&i<56||i>88&&i<92)continue
   let y=min(5.46,.51+abs(sin(i*.124)+.45*sin(i*.412))*3.86),a=atan2(q.z-p.z,q.x-p.x)
   let x=(p.x+q.x)*.5,z=(p.z+q.z)*.5,d=q.distanceTo(p)
   g.box(x,y*.35,z,d+.266,.715*y,3.61,0xa38a6e,20,a)
   g.box(x,.842*y,z,d+.257,.362*y,2.88,0x925236,19,a)
   if(y>2){
    let s=sin(a)*1.68,c=cos(a)*1.68
    g.box(x,1.028*y,z,d+.22,.265,3.16,0xab9376,20,a)
    g.box(x-s*.73,1.026*y+.45,z,d*.66,.796,.76,0x975740,19,a)
    if(i%3===1)w.instance('park','shrub',x+s,.02,z-c,2.4,i,{dist:145})
   }
   w.block(0,x,z,2.34)
  }
  g.strip(wall,4.91,0xb8ad8c,24,-8,.045)
  g.strip(wall,3.48,0xd0a770,4,6,.064)
  w.paths.push({pts:wall.map(p=>[p.x,p.z]),width:17})

  for(let [j,t] of [[24,'石塘旧基'],[55,'壬辰水门'],[92,'盐运碑刻']]){
   let p=wall[j],q=wall[j+1],a=atan2(q.z-p.z,q.x-p.x)
   g.box(p.x,.766,p.z,3.04,1.522,.58,0xaa8a65,20)
   g.sign('~1 '+t,p.x,.97,p.z+.305,2.88,.78,0,'#704e2f','#dbc195')
   w.block(0,p.x,p.z,1.54,.32)
  }
  trail(w,g,[[-503,-476],[-477,-459],[-432,-465],[-385,-517],[-350,-541],[-319,-563],[-291,-605],[-278,-664],[-255,-727],[-248,-785]],5,0xb69b77,24)
  trail(w,g,[[-356,-490],[-367,-520],[-341,-557],[-351,-603],[-379,-658],[-359,-697],[-312,-699],[-271,-673],[-205,-682],[-131,-696]],7.4,0xd1c4a9,3,.074)
  trail(w,g,[[-451,-731],[-453,-671],[-427,-598],[-381,-572],[-319,-563],[-246,-528],[-195,-523]],5.9,0xb6a592,22,.081)
  trail(w,g,[[-540,-527],[-490,-544],[-459,-586],[-420,-631],[-401,-712],[-387,-764]],4.5,0xc4b59d,22,.066)
  trail(w,g,[[-270,-588],[-233,-610],[-205,-622],[-161,-640]],4,0xd2a577,4,.072)
  for(let i of [6,15,25,34,42,51,59,73,82,95,109]){
   let p=wall[i]
   w.instance('park','bench',p.x-6.3,.08,p.z-2.9,1,pi*.27,{dist:150})
   w.instance('park','路边垃圾桶',p.x-7.72,.08,p.z-1.3,1,0,{dist:113})
  }
 })
 // Two pinched shells and a circular cloister form the dike archives.
 const x=-274,z=-583
 w.chunk('park','潮防公园 · 海堤博物馆',g=>{
  g.cyl(x,.017,z,43,.153,0xc79e7a,23,56)
  for(let t=0;t<2;t++){
   let ext=(u,v)=>V(x+cos(t*pi+.17+u*2.79)*(14+30*v),8.56+6.43*(1-v)**2+10*sin(pi*u)**3+v*4.26*cos(tau*u+t),z+sin(t*pi+.17+u*2.79)*(14+25*v))
   g.grid(41,7,ext,0xe2ceb7,13)
   for(let v of [.14,.87]){
    g.grid(39,1,(u,s)=>{
     let p=ext(u,v)
     if(!s)p.y=.04
     return p
    },0x7b7263,1,false,21+27*v,4)
    for(let i=0;i<=29;i++){
     let p=ext(i/29,v)
     g.rod(V(p.x,.02,p.z),p,.258,bronze,6,7,.137)
     w.block(0,p.x,p.z,v>.55?1.95:1.13)
    }
   }
   for(let j of [0,1]){
    let a=ext(j,.14),b=ext(j,.87)
    g.quad(V(a.x,0,a.z),V(b.x,0,b.z),b,a,0xa45232,19)
    for(let j=0;j<=9;j++){
     let p=lerp(a,b,j/9);w.block(0,p.x,p.z,1.68)
    }
   }
   for(let j=0;j<=37;j++){
    g.tube(samples(7,v=>P(ext(j/37,v),0,.22,0)),.225,0xb95831,19,5)
   }
   for(let j=0;j<=6;j++)g.tube(samples(39,u=>ext(u,j/6)),.319,j===0||j===6?0xd59e5c:0x905335,6,5)
   for(let j=0;j<3;j++){
    let a=ext(.5,j*.33)
    w.block(0,a.x,a.z,3)
   }
  }
  g.sign('~1 海 堤 博 物 馆|THE   SEA   WALL',x-2,5.91,z+36.18,12,2.21,0,'#fbdeb3','#7f371c')
  g.cyl(x,.29,z,8,.51,0xb09377,20,40)
  for(let j=0;j<9;j++)g.cyl(x,.62+j*.86,z,4.89-j*.46,.84,0x805e48,19,11)
  w.block(0,x,z,8)
 })
 w.paths.push({pts:[[x,z],[x-1,z+1]],width:87})
 // A former salt warehouse and a modest neighbourhood, no garages or deep basements.
 let lots=[
 ['temple',-481,-579,42,23,8.9,.56,0,null,'~1 望海仓|SALT    ARCHIVE'],
 ['lane',-493,-628,28,16,11.4,-.17,2,'fig'],['garden',-475,-667,46,23,17.9,-.55,3],
 ['terrace',-428,-690,32,16,26,.13,0],['lane',-412,-650,19,15,12.1,.16,3,'heritage'],
 ['timber',-406,-738,38,21,25.55,-.18,2],['lane',-409,-612,19,17,10,.045,1],
 ['garden',-327,-763,22,57,32,-.1,2],['garden',-289,-763,24,46,21.9,.18,0],
 ['terrace',-363,-753,25,55,25.55,.16,3],['timber',-209,-769,37,29,20,.1,1],
 ['village',-344,-659,19,14,7.3,.41,2,'food'],['temple',-301,-512,44,15,9.2,.411,0],
 ['garden',-212,-482,32,14,10.95,.317,1,'fig'],['lane',-517,-524,18,18,7.3,.45,3]
 ]
 for(let e of lots)block(w,...e)
 lineOfTrees(w,-506,-561,-468,-606,8.13,.88,3,false)
 lineOfTrees(w,-368,-638,-391,-576,10.4,1.37,[3,3,1],false)
 lineOfTrees(w,-318,-713,-254,-751,11.5,1.19,1,false)
}

function field(w){
 // A school track retains its public access after class. Grandstands stop short of the old shore path.
 let x=439,z=-611
 w.chunk('park','日暮运动场',g=>{
  g.cyl(x,.01,z,48,.122,0x4c793a,2,72,48,1.556)
  const R=42,F=t=>V(x+cos(t*tau)*R,.114,z+sin(t*tau)*R*1.55)
  const track=samples(97,F)
  g.strip(track,10.9,0xba5337,8)
  for(let i=-4;i<=4;i++)g.strip(track,.111,white,0,i*1.32,.011)
  g.box(x,.077,z,52,.086,77,0x438942,2)
  for(let l=-4;l<=4;l++)g.box(x,.119,z+l*8.51,51,.024,4.2,0x609350,2)
  for(let j of [-1,1]){
   g.box(x+j*25.89,.145,z,.155,.025,77,white)
   g.box(x,.145,z+j*38.31,52,.025,.155,white)
   g.box(x,.145,z+j*26.8,25,.025,.155,white)
   for(let m of [-1,1]){
    g.box(x+m*12.47,.147,z+j*32.57,.14,.024,11.49,white)
    g.cyl(x+m*3.72,1.37,z+j*38.53,.082,2.64,ivory,6,6)
    g.rod(V(x+m*3.72,2.64,z+j*38.53),V(x+m*3.72,.125,z+j*40.3),.066,ivory,6,5)
    w.block(0,x+m*3.72,z+j*38.53,.071)
   }
   g.box(x,2.68,z+j*38.53,7.58,.13,.175,white,6)
   for(let i=-16;i<=16;i++)g.rod(V(x+i*.22,2.624,z+j*38.53),V(x+i*.22,.153,z+j*40.3),.014,white,6,4)
   for(let i=0;i<=11;i++)g.box(x,.141+i*.212,z+j*(40.3-.15*i),7.37,.021,.026,white)
  }
  g.box(x,.148,z,52,.023,.151,white)
  g.band(x,.149,z,8.97,9.11,white,0,39)
  for(let j of [-1,1]){
   let X=x+56*j
   for(let i=0;i<7;i++)g.box(X+j*(i*.79-3),.17+i*.445,z,.846,.42,55,i%2?0x9a573a:0xaa886c,4)
   w.block(0,X,z,3.77,27.6)
   for(let k=-3;k<=3;k++){
    let Z=z+8.41*k
    g.rod(V(X+3*j,.096,Z),V(X+3*j,7.32,Z),.178,ivory,0,7,.146)
    if(k<3){
     let f=(u,v)=>V(X+j*(u*9.6-5),7.29+1.94*(1-u)**2+.83*sin(pi*v),Z+v*8.43)
     g.grid(6,9,f,k%2?ivory:0xe8bd72,28)
     g.tube(samples(11,v=>f(.842,v)),.114,ivory,0,5)
    }
   }
  }
 })
 w.paths.push({pts:[[x,z-30],[x,z+30]],width:132})
}
function families(w){
 field(w)
 let plots=[
 ['terrace',285,-733,47,30,36.5,.13,2,'media','青萍邻里中心|WATERMEAL   HOUSE'],
 ['terrace',351,-732,41,37,25.55,-.14,0,null,'北岸社区医院|COMMUNITY   CARE'],
 ['timber',406,-743,34,42,25.55,-.19,2],['garden',468,-739,52,28,20.1,.13,1],
 ['garden',517,-708,32,18,27.6,.25,1],['garden',534,-660,21,38,25.55,.26,0],
 ['timber',537,-593,18,44,21.9,-.14,0],['lane',556,-534,29,20,14.6,-.37,2,'food'],
 ['timber',585,-602,27,57,32.85,.21,1],['timber',473,-508,42,20,13.7,-.31,2,'food','~1 榆林街市|ELM   MARKET'],
 ['fair',305,-673,87,28,18,0,1,null,'榆林中学|ELM   SCHOOL'],
 ['timber',277,-641,36,18,14.6,.13,2],['garden',339,-635,46,23,16,.01,3],
 ['terrace',299,-584,72,35,23.68,.16,0,null,'日暮图书馆|DUSK   LIBRARY'],
 ['timber',278,-488,43,24,28.61,-.093,1,'fig'],['garden',336,-516,47,20,25.55,.18,0],
 ['garden',392,-495,30,28,21.9,.12,2],['garden',335,-471,26,13,14.6,.27,2],
 ['terrace',233,-718,24,38,40,.14,3],['tower',165,-753,29,56,91,.19,2],
 ['glass',206,-669,31,23,78,.12,2],
 ['terrace',250,-776,51,16,36.5,0,3],['amber',65,-867,36,30,78,.02,2],
 ['terrace',138,-865,59,23,31,-.07,2,'media'],['fair',231,-855,88,26,23,.072,1,null,'北岸海洋厅|NORTH   SEA   FORUM'],
 ['lane',-66,-877,55,24,21.9,.11,3,'food'],['terrace',-137,-869,43,26,47.45,-.09,2],
 ['garden',-194,-860,32,32,29.2,-.06,1],['garden',-248,-863,45,25,20,.04,0]
 ]
 for(let row of plots)block(w,...row)
 w.chunk('park','榆林居住区 · 社区绿道',g=>{
  trail(w,g,[[149,-697],[209,-693],[265,-695],[354,-696],[420,-710],[488,-694],[560,-684]],6,0xc3b499,22)
  trail(w,g,[[215,-557],[311,-543],[397,-521],[477,-537],[519,-548],[582,-567]],8,0xcdbc97,22,.059)
  trail(w,g,[[425,-468],[421,-516],[399,-548],[368,-621],[372,-694],[375,-746],[417,-795]],5,0xe5d6bc,3,.081)
  trail(w,g,[[324,-453],[305,-515],[273,-549],[250,-605],[251,-679],[264,-719],[255,-753]],8,0xcdc6aa,3,.079)
  trail(w,g,[[451,-479],[517,-515],[519,-581],[515,-648],[545,-697]],4.81,0xd0b89c,4,.086)
  trail(w,g,[[591,-542],[593,-588],[571,-687],[512,-744],[396,-782],[305,-791],[151,-784],[94,-761]],4.83,0xc5b597,22,.085)
  trail(w,g,[[-304,-844],[-196,-840],[-98,-851],[1,-884],[48,-899],[146,-894],[215,-888],[368,-853]],5.81,0xd6b992,4,.073)
  trail(w,g,[[-268,-789],[-181,-786],[-140,-770],[-75,-744]],7.22,0xbca18a,24,.069)
  for(let X of [317,345]){
   let Z=-616
   g.box(X,.011,Z,21,.122,9.23,0x578385,8)
   g.box(X,.079,Z,.075,.072,9.23,0xeddb9f)
   for(let t of [-1,1]){
    g.box(X+10.14*t,.077,Z,.145,.05,8.92,white)
    g.box(X,.077,Z+4.3*t,20.3,.05,.126,white)
    g.cyl(X,.705,Z+4.3*t,.098,1.38,graphite,6,7)
   }
   g.box(X,1.28,Z,.129,.084,8.67,white)
   for(let j=0;j<6;j++)g.box(X,.32+.16*j,Z,.033,.031,8.67,graphite)
   w.block(0,X,Z,.1,4.4)
   w.paths.push({pts:[[X-5,Z],[X+5,Z]],width:15})
  }
 })
 for(let [x,z,u,v,d] of [[366,-670,366,-572,9],[313,-528,389,-513,8],[505,-576,508,-653,11],[446,-465,531,-528,9],[409,-695,502,-691,9],[271,-709,384,-714,12],[251,-523,197,-464,12],[117,-775,118,-698,11],[-235,-836,-107,-839,11]])lineOfTrees(w,x,z,u,v,d,.94,[2,0,4])
}

function transfer(w){
 const Y=10.2
 w.chunk('sky','候车前厅 · 北跨线廊',g=>{
  deck(w,g,9,Y,-820,17,42.4,0xd2bda1,22)
  w.rect(Y,9,-800,15.71,4)
  for(let s of [-1,1]){
   guard(g,V(9+s*8.44,Y,-799),V(9+s*8.44,Y,-841))
   for(let Z of [-802,-834]){
    g.cyl(9+s*7.24,4.95,Z,.731,9.8,ivory,13,8,.86)
    w.block(0,9+s*7.24,Z,.766)
   }
   for(let z=-831;z<-800;z+=6){
    let p=V(9+7.21*s,Y,z)
    g.rod(p,P(p,0,5,0),.147,bronze,6,8)
    g.box(9,Y+5,z,15,.45,6.06,0x325568,7)
   }
  }
  flight(w,g,V(9,0,-868),V(9,Y,-841),16.88,23,bronze)
  departureBoard(w,g)
  for(let t of [-1,1])suspend(g,V(11.5+t*5.24,20.617,-767),.073,bronze)
  g.way({title:'列车出发',sub:'Departures',icon:'train',tone:'rail'},11.5,19.852,-766.779,6.722,.981,0,null,false)
  g.way({title:'星弦快线',sub:'Island Shuttle',code:'N2',dir:'right',tone:'rail'},8.237,18.489,-767.236,6.313,1.104,pi)
  g.way({title:'榆林街',sub:'Elm Street',dir:'left',tone:'exit'},14.771,18.489,-767.236,6.312,1.104,pi)
  for(let s of [-1,1]){
   let X=s===-1?-12:33
   g.cyl(X,Y+.56,-784,3.57,1.13,0xb8854f,4,32)
   g.cyl(X,Y+1.09,-784,3.67,.124,ivory,13,32)
   g.cyl(X,Y+2,-784,.91,4.05,patina,6,18)
   g.cyl(X,Y+4.18,-784,4.42,.43,0xbda07d,6,32)
   g.ring(X,Y+3.94,-784,4.21,.087,0xffd382,5,32)
   g.way({title:s<0?'车票':'问询',sub:s<0?'Tickets':'Information',icon:s<0?'tickets':'info',tone:'rail'},X,Y+3.68,-779.8,3.18,.696,0)
   w.block(Y,X,-784,3.69)
  }
  for(let x of [-10,23,51]){
   for(let z of [-730,-753]){
    g.box(x,Y+.41,z,3.88,.78,10,0xb19676,23)
    g.box(x,Y+.83,z,3.46,.15,9.58,0x4d7839,2)
    w.block(Y,x,z,1.951,5.11)
    for(let j=-1;j<=1;j++){
     w.instance('sky','shrub',x,Y+.91,z+j*3,1.67,j,{dist:157})
     if(j!==0)w.instance('sky','palm',x,Y+.91,z+j*3,.76,j,{dist:347})
    }
   }
  }
  for(let i=0;i<5;i++){
   let x=21+i*6.51,z=-709
   boutique(w,g,V(x,Y,z),pi,6.51,[7,17,29,34,31][i],{style:'works',height:4.72})
   g.box(x,Y+2.3,z+1.48,6.51,4.6,1.87,0x7f5c3a,4)
   g.box(x,Y+4.8,z+1.1,6.58,.47,6,0xcdb28d,23)
   w.block(Y,x,z+1.22,3.28,1.52)
  }
  for(let x of [-28,-12,11,33,49])for(let z=-787;z<=-700;z+=12){
   g.box(x,9.47,z,10,.36,.45,0x976b49,4)
   g.box(x,9.263,z,9.71,.078,.28,0xffdb9c,5)
  }
  for(let z=-686;z<=-515;z+=6){
   g.box(6.5,9.45,z,68,.5,.48,0xad8a62,4)
   for(let t of [-1,1])g.box(6.5+t*16.5,9.16,z,17,.099,.35,0xffdba5,5)
  }
 })
}
export function north(w){
 shuttle(w);regional(w);terminal(w);transfer(w);terraces(w);relics(w);families(w)
 w.paths.push({pts:[[3,-710],[3,-773]],width:229},{pts:[[6,-495],[6,-702]],width:76},{pts:[[0,-880],[0,-828]],width:36})
}