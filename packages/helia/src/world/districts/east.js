import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {lineOfTrees,block,cityTree} from '../architecture/blocks.js'
import {deck,guard,flight} from '../architecture/deck.js'
import {polygon} from '../landscape/shores.js'
import {trail} from '../streets/boulevards.js'
import {boutique,shopFrame} from '../commerce/shops.js'
import {fabric,gathering} from './fair.js'
import {volume} from '../architecture/highrise.js'
const navy=0x284450,copper=0xac6941,honey=0xcd944a,ivory=0xf1ead9,rope=0xb69b72,pale=0xd8cebb,green=0x237564,coral=0xd34b2c,teal=0x266578
const X=638,Y=10.2
// Two asymmetrical spans share a narrow row of hinged central supports.
// Bay spacing follows the halls, the high street goes through between them.
function wing(w,s){
 const start=s===-1?-244:-226,span=s<0?197:169,n=s<0?22:17
 const edge=(u,v,h=0)=>{
  let sk=sin(pi*v),fl=sin(3*pi*v+s*.5),d=19+u*(104+18*sk+13*sin(tau*v))
  let ht=26.8+6*cos(tau*v)+11.2*sin(u*pi)-13.96*u+fl*(1+4*u)
  return V(X+s*d,ht+h,start+v*span+.25*s+u*u*16.5*fl+sin(pi*u)*14*sin(2*v*pi+s))
 }
 let name=s<0?'西翼 · 循环材料馆':'东翼 · 能源创新馆'
 fabric(w,edge,n,s,name)
 w.chunk('park',name+' · 梁架',g=>{
  const truss=(j,t=0)=>samples(19,u=>edge(u,j/n,t))
  const full=[...samples(n,v=>edge(.01,v)),...samples(n,v=>edge(.995,1-v))].map(p=>[p.x,p.z])
  polygon(g,full,.096,s<0?0xc6bca9:0xd0c4ae,22)
  for(let j=0;j<=n;j++){
   let v=j/n
   g.tube(truss(j),.542,ivory,0,7)
   g.tube(truss(j,-2.13),.282,s>0?0x518774:0xb96644,6,7)
   for(let i=0;i<19;i++)g.rod(edge(i/19,v,i%2?-2.12:0),edge((i+1)/19,v,i%2?0:-2.12),.145,ivory,0,6)
   if(j===n)break
   let patch=(u,t)=>edge(u,(j+.026+.935*t)/n,.285+.74*sin(t*pi))
   for(let k=0;k<5;k++){
    if((k+2*j)%5===0)continue
    let k1=k%2===0&&j%3===0
    g.grid(8,5,(u,t)=>patch((k+u)*.2,t),k1?0x46627b:j%6===0?0xc6dbd3:0xeae8d8,k1?7:28)
   }
   if(j%2===1)g.tube(samples(26,u=>edge(u,v,-2.363)),.097,0xffd388,5,5)
  }
  for(let j of [0,1,2,3,4,5]){
   g.tube(samples(35,v=>edge(j/5,v,.407)),j%5===0?.78:.18,j%5===0?(s<0?copper:green):ivory,6,7)
  }
  for(let i=1;i<=n;i+=3){
   const v=i/n
   for(let t of [.07,.855]){
    let p=edge(t,v),q=V(p.x,0,p.z)
    // The two main entrance flights pass between split Y frames.
    // Keep the trunk and the root of the fork outside the stringers.
    if(t<.5)for(const landing of [-178,-61]){
     if(abs(q.z-landing)<6.757)q.z=landing+(q.z<landing?-6.757:6.757)
    }
    let h=t>.5?6:13
    g.cyl(q.x,.386,q.z,1.872,.719,pale,23,12)
    g.rod(q,P(q,0,h,0),1.37,ivory,13,10,.679)
    for(let k of [-1,1])for(let l of [-1,1])g.rod(P(q,0,h*.76,0),edge(clamp(t+.123*k),clamp(v+l/n),-1.07),.625,ivory,0,8,.339)
    w.block(0,q.x,q.z,1.91)
    if(t<.5)w.block(Y,q.x,q.z,1.19)
   }
  }
  for(let j=0;j<=2*n;j++){
   let p=edge(1,j/(2*n))
   g.rod(V(p.x,.018,p.z),p,.266,navy,6,6,.118)
   w.block(0,p.x,p.z,.28)
   if(j===2*n)continue
   if(j<3||abs(j-n)<3||j>2*n-4)continue
   let q=edge(1,(j+1)/(2*n)),m=lerp(p,q,.5),d=q.distanceTo(p)
   g.quad(V(p.x,0,p.z),V(q.x,0,q.z),q,p,0x659197,1,0,0,2,4)
   w.block(0,m.x,m.z,.55+d*.38)
  }
  let q=edge(.36,1),z=q.z+7.36
  let front={code:s<0?'A':'B',title:s<0?'循环材料馆':'能源创新馆',sub:s<0?'Circular Materials':'Energy Futures',tone:'stone'}
  g.way(front,q.x,12.53,z,11.37,1.84,0,{title:'中央长廊',sub:'Central Walk',dir:s<0?'left':'right',tone:'ink'})
  for(let i of [-1,1])g.rod(V(q.x+i*4.78,13.44,z-.063),edge(.36+i*s*.045,1),.056,rope,6,7)
 })
 w.chunk('park',name+' · 天窗',g=>{
  for(let j=0;j<n;j++){
   let k=(5-2*j%5)%5
   g.grid(9,5,(u,t)=>edge((k+u)/5,(j+t)/n,.32+.749*sin(pi*t)),0xa3c1c8,25)
  }
 },{mat:'pane',noShadow:true,dist:460})
}

function arrivals(w){
 // The station bridge widens to a public mezzanine overlooking the exhibition booths.
 w.chunk('sky','东洲 · 燕翼长廊',g=>{
  deck(w,g,X,Y,-21.03,15.65,37.81,ivory,22)
  deck(w,g,X,Y,-127.6,41.32,175.64,0xcab392,4)
  deck(w,g,X,Y,-225.31,20,20.14,pale,23)
  for(let z of [-2,-40,-215])w.rect(Y,X,z,15.4,3.26)
  flight(w,g,V(X,0,-263.4),V(X,Y,-235.2),13.56,23)
  for(let s of [-1,1]){
   let x=X+20.54*s
   guard(g,V(X+s*7.63,Y,-2),V(X+s*7.63,Y,-39.8))
   guard(g,V(X+s*7.61,Y,-40),V(x,Y,-40))
   guard(g,V(x,Y,-215),V(X+s*9.87,Y,-215))
   guard(g,V(X+s*9.87,Y,-215),V(X+s*9.87,Y,-235))
   guard(g,V(X+s*9.86,Y,-235),V(X+s*6.87,Y,-235))
   let i=40
   for(let d of [61,178]){
    flight(w,g,V(x+s*28.13,0,-d),V(x,Y,-d),7.65,22,navy)
    guard(g,V(x,Y,-i),V(x,Y,-d+3.94))
    i=d+3.94
   }
   guard(g,V(x,Y,-i),V(x,Y,-215))
   for(let z=-47;z>=-212;z-=17.36){
    let u=X+s*15.5
    g.cyl(u,4.91,z,.679,9.82,ivory,23,8,.44)
    g.rod(V(u,5.64,z),V(x,9.79,z),.276,honey,6,7)
    w.block(0,u,z,.761)
    if(abs(z+61)<8||abs(z+178)<8)continue
    g.box(u,Y+.334,z,2.86,.683,9.97,0x8f7761,23)
    g.box(u,Y+.721,z,2.49,.128,9.71,0x57824c,2)
    w.block(Y,u,z,1.45,5.02)
    for(let i of [-1,0,1]){
     w.instance('sky','shrub',u,Y+.75,z+i*3.18,1.57,i,{dist:170})
     if(i!==0)w.instance('sky','tree'+(s===1?0:4),u,Y+.8,z+i*2.71,.73,i,{dist:252})
    }
    w.instance('sky','bench',u-s*2.03,Y,z,1,-s*pi/2)
    w.block(Y,u-s*2.03,z,.41,1.34)
   }
   for(let z of [-29,-13]){
    let u=X+s*7.14
    g.cyl(u,4.95,z,.581,9.9,ivory,23,8,.4)
    w.block(0,u,z,.58)
   }
   // Café windows and information desk facing the upper promenade.
   for(let j=0;j<4;j++){
    let z=-106-j*7
    boutique(w,g,V(X+s*6.23,Y,z),s*pi/2,7,[9,41,7,35,0,38,37,11][j+(s<0?0:4)],{height:4.16,style:'fig',cover:true})
    g.box(X+s*7.84,Y+2.11,z,2.35,4.21,7.16,s===1?green:copper,6)
    w.block(Y,X+s*7.46,z,1.43,3.58)
    g.box(X+s*7.84,Y+4.31,z,4.85,.32,7.27,0xe0d8bc,23)
   }
  }
  for(let j=0;j<17;j++){
   let p=(u,v=0)=>V(X+43*(u-.5),23.7+5.61*sin(pi*u)+2.04*cos((j+v)*.88),-46-10.45*(j+v))
   g.tube(samples(24,u=>p(u)),.217,ivory,0,7)
   if(j<16){
    for(let s of [0,1])g.grid(6,4,(u,v)=>p(s===0?u*.37:1-.37*u,v),j%3===2?0x314d70:ivory,j%3===2?7:28)
    for(let t of [.37,.63])g.rod(p(t),p(t,1),.139,ivory,0,6)
    if(j%2===0){
     g.tube(samples(12,u=>p(.373+.254*u)),.076,0xffce89,5,7)
     for(let s of [0,1]){
      let q=p(s)
      g.rod(V(q.x-s*2+1,Y,q.z),q,.231,green,6,7)
     }
    }
   }
  }
  for(let j of [-1,1])g.rod(V(X+j*5,19.47,-43.94),V(X+j*5,30.01,-46),.054,navy,6,7)
  g.way({title:'东洲博览会',sub:'East Delta Expo',tone:'ink'},X,18.52,-43.89,11.52,1.97,0,
   {title:'东洲会展站',sub:'Expo Quay',dir:'up',code:'M1',tone:'rail',station:'06'})
 })
}

function showcase(w){
 // Ground-floor exhibitors. Small cutaways of buildings, energy and cultivation systems.
 for(let type=0;type<6;type++){
  w.template('展台 '+type,g=>{
   let c=[coral,green,0x496484,0xceb277,copper,0x598d8c][type]
   g.box(0,.064,0,20,.119,17.3,type%2?0xd5c5ae:0xe1dcce,22)
   g.box(0,3.05,-6.9,19.76,6.04,1.27,c,6)
   g.box(0,6.18,-5.93,20.43,.41,5.37,ivory,0)
   g.box(0,5.91,-4.13,19,.082,.133,0xffdf93,5)
   g.box(5.48,.672,5.87,5.81,1.32,1.55,c,4)
   g.box(5.48,1.37,5.87,6.09,.143,1.64,ivory)
   g.box(5.76,1.77,5.76,1.14,.713,.142,navy,6)
   g.cyl(0,.394,-.59,4.65,.54,0x8e8a75,23,24)
   g.ring(0,.616,-.59,4.61,.063,0xffde92,5,28)
   function lightTree(x,z){
    g.rod(V(x,.614,z),V(x+.53,5.94,z),.31,honey,4,6,.13)
    for(let i=0;i<11;i++){
     let p=polar(V(x,4.22,z),2.3-.116*i,i*2.4,i*.41)
     g.rod(V(x+.37,2.28+i*.3,z),p,.112,copper,4,6,.065)
     g.cyl(p.x,p.y,p.z,1.24,.154,0x29466f,7,6)
    }
   }
   if(type===0){
    for(let k=0;k<4;k++){
     let p=(u,v)=>V(6.3*u-3.15,1.02+4.7*sin(u*pi)+2.6*v,1.99*k-3.89+1.18*v)
     for(let j=0;j<=8;j++){
      g.tube(samples(13,u=>p(u,j/8)),.166,0xcd8751,4,7)
      g.rod(p(j/8,0),p(j/8,1),.141,navy,6,6)
     }
    }
   }else if(type===1){
    for(let n=0;n<7;n++){
     let p=polar(V(0,.7,-.59),2.94,n*2.4),h=2.63+sin(n*1.55)+n*.47
     g.cyl(p.x,.71+h*.5,p.z,1.042,h,0x8cbabc,1,8)
     for(let i=0;i<7;i++){
      g.cyl(p.x,.67+i*h/6,p.z,1.36,.128,white,0,8)
      g.cyl(p.x,.79+i*h/6,p.z,1.21,.168,0x517939,9,8)
     }
    }
   }else if(type===2){
    g.cyl(0,4.29,0,.47,7.54,ivory,0,12,.16)
    g.ball(0,8.01,.19,.457,.44,.95,green,6,12)
    for(let j=0;j<3;j++){
     let a=.11+tau*j/3,d=(t,k)=>V((t*.93+.09)*5.83*cos(a)-k*sin(a),8.01+(t*.93+.09)*5.83*sin(a)+k*cos(a),1.02+.48*t)
     g.quad(d(0,0),d(.21,.487),d(1,-.17),d(.24,-.4),ivory,13)
     g.rod(d(0,0),d(1,-.101),.168,white,0,6,.026)
    }
   }else if(type===3){
    lightTree(-1.94,-2.52);lightTree(1.69,1.28)
   }else if(type===4){
    for(let i=0;i<16;i++){
     g.box(0,.73+i*.37,0,4.49,.24,4.49,i%3===2?0xab7147:0xdfb383,4,.174*i)
     for(let j=0;j<4;j++){
      let p=polar(V(),1.9,j*pi/2+.174*i)
      g.cyl(p.x,.71+i*.37,p.z,.346,.53,0x524437,6,7)
     }
    }
   }else{
    for(let i=0;i<3;i++){
     let p=polar(V(),2.4,i*tau/3)
     g.cyl(p.x,3.41,p.z,1.27,5.4,0x28747c,1,12)
     for(let j=0;j<7;j++)g.ring(p.x,.74+j*.91,p.z,1.278,.101,ivory,6,14)
     g.cyl(p.x,6.36,p.z,1.26,.51,ivory,0,12,.36)
    }
   }
   g.way({code:String(type+1).padStart(2,'0'),title:['曲木工艺','垂直农场','风电计划','光伏林','再生结构','雨水实验室'][type],sub:['Bent Timber','Vertical Farm','Wind Harvest','Photovoltaics','Reclaimed Structures','Rain Systems'][type],tone:'ink'},0,4.37,-6.22,6.27,1.08,0)
   // The two aisles share a graphic display wall, visible even when approaching from behind.
   g.box(0,2.91,-7.57,14.78,4.77,.126,0x344e57,6)
   g.way({title:['木与木','绿色楼层','风力','向光','材料复用','水网'][type],sub:['Wood Works','Plant Lab','Wind Power','Solar Field','Future Materials','Urban Waters'][type],tone:'ink'},1.61,2.91,-7.657,5.99,1.22,pi)
   for(let i=0;i<5;i++)g.box(-5.12+.46*i,2.39+.27*i,-7.68,.263,1.36+.54*i,.05,i===3?0xffdf89:0xb99c67,5)
  })
 }
 for(let s of [-1,1]){
  let rows=s===-1?5:4
  for(let i=0;i<rows;i++)for(let j=0;j<2;j++){
   let x=X+(60+j*32)*s,z=-77-32*i+(s>0?3:0)
   let type=(i+(s>0?2:4)+3*j)%6,ang=s*(j===0?pi/2:-pi/2)
   w.instance('park','展台 '+type,x,.089,z,1,-ang,{dist:272})
   w.block(0,x,z,4.71)
   w.block(0,x+sin(ang)*6.9,z,.69,9.9)
   w.block(0,x-sin(ang)*5.87,z+sin(ang)*5.48,.86,3)
  }
 }
 w.chunk('park','东洲 · 序厅',g=>{
  polygon(g,[[469,-229],[581,-278],[698,-253],[792,-194],[769,26],[687,57],[523,42],[475,-64]],.069,0xb5b7a8,22)
  for(let s of [-1,1]){
   let X1=X+s*47
   for(let i=0;i<6;i++){
    let p=V(X1,.086,-27-i*34),Z=p.z
    if(i===1||i===4)continue
    g.cyl(X1,.421,Z,3.34,.692,0x987754,4,24)
    g.cyl(X1,.787,Z,3.11,.083,0x4f7837,2,24)
    w.block(0,X1,Z,3.38)
    w.instance('park','palm',X1,.892,Z,1.28,i,{dist:381})
    for(let j=0;j<7;j++)w.instance('park','shrub',X1+2.26*cos(tau*j/7),.85,Z+2.26*sin(tau*j/7),1,j,{dist:115})
   }
   for(let i=0;i<6;i++){
    let X1=X+s*(27+13*i),z=19+s*11-.88*i
    g.cyl(X1,5.07,z,.127,10.06,navy,6,7)
    g.grid(9,1,(u,v)=>V(X1+3.79*u,5.27+4.47*v-u*.49,z+.53*sin(8*u+v)),i%3===0?green:i%3===1?coral:honey,28)
    g.rod(V(X1,9.83,z),V(X1+3.75,9.35,z),.083,ivory,0,6)
    w.block(0,X1,z,.149)
   }
  }
  for(let i=0;i<13;i++){
   let x=i%2===1?624:651,z=-8-i*18.67
   w.instance('park','bench',x,.142,z,1,pi*.5,{dist:114})
   w.block(0,x,z,.424,1.36)
  }
  trail(w,g,[[397,79],[488,71],[550,68],[614,77],[681,72],[742,47],[818,10],[905,-21]],10.81,0xd9c5a7,22,.116)
  trail(w,g,[[496,-375],[511,-300],[492,-230],[462,-126],[457,-54],[482,35],[580,71]],8.5,0xe1d1af,3,.13)
  trail(w,g,[[423,-227],[469,-222],[543,-235],[626,-260],[703,-265],[763,-254],[845,-213]],9.5,0xd0c4a6,3,.119)
  trail(w,g,[[424,-227],[423,-104],[414,10],[434,41],[490,71]],5.43,0xcbad88,4,.073)
  trail(w,g,[[503,-364],[593,-399],[727,-377],[794,-319],[828,-264],[873,-227],[947,-182]],6.61,0xcbb799,3,.107)
  trail(w,g,[[789,-311],[791,-209],[786,-131],[792,-39],[781,36],[737,99],[667,110],[574,108],[463,97],[406,76]],9.6,0xbaa789,4,.128)
  trail(w,g,[[640,86],[638,16],[638,-43],[638,-182],[638,-266],[653,-351],[692,-389]],9.7,0xd8ccae,22,.133)
  w.paths.push({pts:[[638,-52],[638,-208]],width:294})
 })
}

function labs(w){
 // A pair of hotels step down towards the fair. Their balconies turn towards the sea.
 for(let [x,z,n,s] of [[589,-320,27,-1],[713,-319,19,1]]){
  w.chunk('towers','东洲 · 双湾旅舍',g=>{
   volume(g,x,z,0,57,49,12.69,{col:0x395565,trim:copper,k:6,space:3.2,bar:.288,band:6.11})
   w.block(0,x,z,28.6,24.61)
   g.box(x,5.01,z+25.97,28,.65,6.11,honey,6)
   g.sign('~4 双湾旅舍|Hotel    Mira',x,6.59,z+25.05,12,2.17,0,'#fff2bc','#733328')
   let p=(u,t,d=0)=>{
    let a=tau*u+.8*t/n*s,k=(1-.31*t/n)
    return V(x+cos(a)*(25*k+d)+sin(2*a)*4,12.68+3.85*t,z+sin(a)*(19*k+d))
   }
   for(let i=0;i<n;i++){
    g.grid(36,1,(u,v)=>p(u,i+v),s<0?0x477779:0x54707d,1,true,55,1)
    g.grid(36,1,(u,v)=>p(u,i,2.52*v),pale,13,true)
    g.grid(36,1,(u,v)=>p(u,i+.52/3.85*v,2.5),i%7===0?honey:ivory,0,true)
    if(i%2===0){
     g.tube(samples(35,u=>p(u,i+.35,2.17)),.571,i%4===0?0x6d934f:0x488349,9,5,true)
    }
   }
   for(let i=0;i<33;i++)g.tube(samples(13,v=>p(i/33,n*v,.24)),.22,ivory,0,4)
   for(let i=0;i<36;i++)g.tri(p(i/36,n,1.48),p((i+1)/36,n,1.48),V(x,12.72+3.85*n,z),0x314d60,7)
   for(let j=0;j<14;j++){
    let a=tau*j/14
    w.instance('towers','tree'+j%3,x+24.13*cos(a),12.93,z+20.49*sin(a),.62,j,{dist:261})
   }
  })
 }
 let list=[
 ['tower',547,-371,35,36,102,-.36,3],['glass',618,-374,51,27,127,.1,1],
 ['glass',537,-304,33,39,83,.23,2,'media','~7 涡轮研究院|TIDAL    LAB'],
 ['terrace',477,-294,35,26,47.45,-.411,2],['amber',675,-351,26,32,67,.217,0],
 ['timber',755,-355,31,20,29.2,.25,2],['fair',755,-297,23,36,22,.17,0,'works'],
 ['tower',820,-287,30,47,114,.34,0],['amber',861,-258,33,30,62,.54,2,'luxe'],
 ['terrace',456,-192,39,22,22.48,.2,3,'media','~7 设计工坊|DESIGN LAB'],
 ['garden',421,-68,36,24,25.55,1.47,2],['timber',477,-21,46,24,23.32,-.46,3,'food'],
 ['glass',434,5,28,34,89,.19,1],['fair',517,31,40,19,18,.2,2,'media','~6 会展服务中心|EXPO   HOST'],
 ['garden',472,92,34,13,13,pi,3,'fig'],['brick',545,92,44,14,17.28,.015,2,'food'],
 ['lane',756,3,32,22,10.95,.28,1,'food']
 ]
 for(let a of list)block(w,...a)
 for(let [x,z,u,v,h,d,k] of [[468,-161,464,-41,10,1.21,5],[649,-376,649,-270,11.4,1.31,5],[658,-375,661,-287,12,1.12,4],[515,-274,612,-277,11,1,0],[675,-276,743,-277,9,.93,1],[515,49,594,51,9.8,1.21,5],[687,51,735,42,8,.91,1],[705,88,766,50,8,1.25,1],[484,120,620,116,11,1.12,5],[783,-228,780,-70,9,1.1,5]])lineOfTrees(w,x,z,u,v,h,d,k)
}
export function east(w){wing(w,-1);wing(w,1);arrivals(w);showcase(w);labs(w);gathering(w)}
