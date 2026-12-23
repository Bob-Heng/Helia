import {V,P,polar,samples,rng,lerp,tint,pi,tau,cos,sin,mix,abs,min,max,round,floor,clamp} from '../../core/geo.js'
import {wells} from '../layout/plan.js'
import {shopFrame} from '../commerce/shops.js'
const ivory=0xe4d5b7,brass=0xb38348,timber=0xa0663e,ink=0x213536,reed=0x4b7662,warm=0xffd287
const palette=[
 [0xe8d8c1,0x527267,0x9d7340,0x306755],
 [0xd8c9b1,0x9a4b30,0xb67b4b,0x6d5831],
 [0xcca991,0x43372b,0x71543c,0x73412c],
 [0xd4ccc1,0x464641,0xab8c60,0x574736]
]
function landingKit(w){
 // Domed tactile studs are batched into modules. Keep a detectable change of texture
 // at both ends of the flights without bright stripes across every individual tread.
 for(let i=0;i<4;i++){
  let [stone,contrast,metal]=palette[i]
  w.template('踏步预告 '+i,g=>{
   g.box(0,0,0,.797,.023,.477,tint(stone,.76),13)
   for(let n=0;n<9;n++)for(let j=0;j<5;j++){
    let x=(n-4)*.087,z=(j-2)*.089
    g.cyl(x,.015,z,.019,.008,metal,6,7,.014)
   }
  })
  w.template('扶手承座 '+i,g=>{
   g.cyl(0,.014,0,.141,.028,contrast,6,12)
   g.cyl(0,.039,0,.083,.047,metal,6,10,.073)
   for(let j=0;j<4;j++){
    let a=pi/4+j*pi*.5
    g.cyl(.11*cos(a),.031,.11*sin(a),.014,.019,metal,6,6)
   }
   g.cyl(0,.094,0,.061,.116,contrast,6,10)
  })
 }
 w.template('驳岸 · 雨链杯',g=>{
  g.cyl(0,0,0,.048,.109,0x995f36,6,14,.121)
  g.cyl(0,.056,0,.114,.006,ink,6,14)
  g.ring(0,.054,0,.12,.009,brass,6,14,1,5)
  for(let j of [-1,1])g.rod(V(j*.091,.042,0),V(0,.168,0),.0059,brass,6,4)
  g.rod(V(0,.115,0),V(0,.301,0),.0071,brass,6,5)
 })
 w.template('回流格栅',g=>{
  g.box(0,0,0,.831,.022,.266,0x22272b,6)
  for(let i=-7;i<=7;i++)g.box(i*.054,.018,0,.027,.014,.253,0x746655,6)
  for(let j of [-1,1])g.box(0,.021,j*.127,.842,.022,.023,0x927348,6)
 })
 w.template('庭 · 圆壁灯',g=>{
  g.cyl(0,.04,0,.134,.068,ink,6,14)
  g.cyl(0,.089,0,.124,.029,brass,6,14)
  g.cyl(0,.222,0,.096,.294,warm,27,14)
  for(let t=0;t<5;t++){
   let a=t*tau/5
   g.rod(polar(V(),.109,a,.074),polar(V(),.109,a,.432),.013,ink,6,5)
  }
  g.cyl(0,.401,0,.14,.065,ink,6,14)
  g.cyl(0,.441,0,.128,.031,brass,6,14,.047)
 })
}
function steps(w,g,x,z,i,s){
 const [stone,contrast,metal,garden]=palette[i]
 for(let n of [-1,1]){
  for(let j=0;j<6;j++){
   let u=x+n*(.644+.8*j)
   w.instance('concourse','踏步预告 '+i,u,-4.971,z+s*9.441,1,0,{dist:44})
   w.instance('park','踏步预告 '+i,u,.079,z+s*22.56,1,0,{dist:43})
   w.instance('concourse','回流格栅',u,-4.974,z+s*9.818,.949,0,{dist:47})
  }
 }
 for(let j of [-1,0,1]){
  const X=x+5.23*j
  for(let m=0;m<=6;m++){
   let d=10+2*m
   w.instance('concourse','扶手承座 '+i,X,-5+5*m/6,z+s*d,1,0,{dist:39})
  }
  for(let [d,Y,k] of [[10,-5,-1],[22,0,1]]){
   const p=V(X,Y+.95,z+s*d)
   let more=s*k
   let points=[p,P(p,0,0,more*.261),P(p,0,-.026,more*.304),P(p,0,-.129,more*.307),P(p,0,-.164,more*.273),P(p,0,-.164,0)]
   g.tube(points,.048,metal,6,9)
   g.rod(P(p,0,-.164,0),P(p,0,0,0),.048,metal,6,8)
  }
  if(j!==0){
   g.rod(V(X,-4.416,z+s*10),V(X,.584,z+s*22),.034,metal,6,7)
   for(let k=0;k<6;k++){
    let a=(k+.5)/6,Y=a*5,Z=z+s*(10+a*12)
    // Datum joints across the retaining wall and a low, shielded footlight.
    let edge=x+j*5.481
    g.box(edge,-2.5+Y*.5,Z,.064,4.994-Y,.052,tint(stone,.77),13)
    g.box(edge,-4.479+Y,Z,.068,.181,.394,contrast,6)
    g.box(edge-j*.034,-4.502+Y,Z,.021,.059,.31,warm,27)
   }
   for(let k=0;k<5;k++){
    const X1=x+j*5.883,Z1=z+s*(10.351+2.364*k)
    w.instance('park','庭 · 圆壁灯',X1,.487,Z1,.946,0,{dist:124})
    const size=.647+.156*cos(3.74*k+i+s)
    w.instance('park','shrub',X1,.492,Z1+s*1.076,size,pi/2,{dist:169,show:true})
    if((i+k)%2===0)w.instance('park','三角梅 '+(i+k+1)%4,X1-j*.212,.681,Z1+s*1.084,.555,-j*pi/2,{dist:98,show:true})
   }
   g.box(x+j*5.881,.243,z+s*16,.811,.491,12,stone,13)
   g.box(x+j*5.881,.487,z+s*16,.873,.071,12,metal,6)
   g.box(x+j*5.881,.527,z+s*16,.66,.014,11.917,garden,2)
  }
 }
 // Each pair of rails has its own walking lane, from the park to the far side of the court.
 ;(w.visits??=[]).push(({run})=>{
  for(let j of [-1,1]){
   let X=x+j*(j===1?2.824:2.318)
   let path=[V(X,-5,z+s*3.46),V(X,-5,z+s*10),V(X,0,z+s*22),V(X,0,z+s*26.28)]
   let stairs={x:X,z:z+s*10,y:-5,y2:0,dx:0,dz:s,len:12}
   run(path,-5,i===0&&s===-1?4:i===3?3:2,1.578,{surface:true,stairs,name:'四庭 · 连续台阶'})
  }
 })
}
function seated(w,x,z,i){
 ;(w.visits??=[]).push(({idle})=>{
  for(let s of [-1,1])for(let t of [-1,1]){
   if(i!==0&&s*t!==1)continue
   let X=x+s*9.5,Z=z+t*5.735
   let angle=t>0?pi:0
   idle(X+.539,Z,-5,angle,'sit',{scale:.961,h:.024},false)
   if(i===0&&t<0||i===1)idle(X-.573,Z,-5,angle-.066,'sit',{scale:.998,h:.014},false)
  }
 })
}
function rain(w,g,x,z){
 // West Court. Each set of chains meets a bow rib at the actual spring height.
 for(let s of [-1,1])for(let side of [-1,1]){
  let X=x+s*19.1,Z=z+side*5.295
  g.cyl(X,-4.864,Z,1.666,.262,0x42514a,13,42,1.72,.59)
  g.cyl(X,-4.621,Z,1.721,.22,0x588a80,13,42,1.77,.59)
  g.cyl(X,-4.489,Z,1.659,.066,0x137575,11,44,1.661,.59)
  g.ring(X,-4.48,Z,1.728,.089,brass,6,42,.59,7)
  w.block(-5,X,Z,1.79,1.13)
  let j=1
  for(let m of [-1,0,1]){
   let Z0=Z+m*.476,t=(Z0-z)/29+.5,h=-5+sin(pi*t)*(10.8-.41*j)
   let u=x+s*(20-j*2.2)+s*1.28*sin(pi*t)
   let N=floor((h+4.445)/.286)
   g.cyl(u,h-.246,Z0,.137,.277,brass,6,12,.176)
   g.rod(V(u,h-.169,Z0),V(u,-4.461,Z0),.019,0xb9f3e0,31,6)
   for(let n=0;n<N;n++){
    w.instance('concourse','驳岸 · 雨链杯',u,h-.327-n*.286,Z0,1,n*pi/2,{dist:73})
   }
   for(let n=0;n<3;n++)g.ring(u,-4.451,Z0,.061+n*.073,.008,0x8bc0ab,6,17,1,4)
  }
  for(let j=0;j<13;j++){
   let p=polar(V(X,-4.445,Z),1.23,tau*j/13)
   g.ball(p.x,p.y,.573*(p.z-Z)+Z,.124,.041+.054*cos(j)**2,.105,j%2?0x625e52:0x505c60,13,9,5)
  }
 }
}
function exchange(w,g,x,z){
 // East Court. Public flower and seed exchange beside the route to Lumen Library.
 for(let s of [-1,1]){
  const X=x+s*18.91,Z=z-5.348
  let {map,box,sign}=shopFrame(g,V(X,-5,Z),0)
  w.block(-5,X,Z,2.25,.86)
  box(0,.496,0,4.42,.943,1.44,0xba8651,4)
  for(let j=-9;j<=9;j++)box(j*.23,.416,.731,.218,.747,.051,j%3?0x956142:0x825034,4)
  box(0,.938,0,4.568,.177,1.618,ivory,23)
  box(0,.839,.788,4.471,.044,.057,warm,27)
  for(let j of [-1,1]){
   box(j*1.957,1.976,-.48,.067,2.045,.067,ink,6)
   for(let l of [-1,1])g.rod(map(j*1.957,2.632,-.465),map(j*1.75,2.996,l*.76),.038,brass,6,6)
  }
  let shade=s<0?0x7d7943:0xa1502f
  for(let j=-3;j<=3;j++){
   const X0=j*.677
   g.grid(1,6,(u,v)=>map(X0+(u-.5)*.677,2.934+.19*sin(pi*v),2.013*(v-.5)),j%2?ivory:shade,28)
   box(X0,2.853,1.006,.676,.175,.047,j%2?ivory:shade,28)
  }
  box(0,.527,.781,2.061,.52,.081,ink,4)
  sign(0,.531,.831,1.96,.477,s>0?'~2 种子交换|SEED BANK':'~2 鲜花柜|FLOWERS','#ffe5bd','#233833')
  for(let j=-2;j<=2;j++){
   let p=map(j*.827,1.033,-.218)
   w.instance('concourse',s>0&&j%2?'橱窗 · 时果':'外摆 · 香草',p.x,p.y,p.z,j%2?.841:.575,j*.152,{dist:63,show:true})
   if(s<0)w.instance('concourse','flowers',p.x,p.y+.226,p.z+.333,.376,pi/2,{dist:65,show:true})
   else{
    box(j*.821,1.131,.415,.782,.17,.421,0x895334,4)
    for(let n=0;n<7;n++){
     let u=j*.821+(n-3)*.102
     box(u,1.246,.512,.092,.174,.021,n%2?ivory:0xd28454,28)
     box(u,1.248,.527,.066,.062,.009,n%2?reed:ink,28)
    }
   }
  }
  ;(w.visits??=[]).push(({idle})=>{
   idle(X,Z-1.128,-5,0,'serve')
   idle(X+.61,Z+1.224,-5,pi+.171,'shop')
  })
 }
}
function books(w,g,x,z){
 // Northwest Court. Timber stacks are free on both sides. The tall end panel is a reading lamp.
 for(let s of [-1,1])for(let t of [-1,1]){
  let X=x+19.61*s,Z=z+5.94*t
  w.block(-5,X,Z,2.139,.813)
  let {map,box,sign}=shopFrame(g,V(X,-5,Z),t<0?0:pi)
  box(0,.965,0,4.196,1.93,1.091,0x574535,4)
  box(0,1.951,0,4.421,.091,1.36,0x926341,4)
  for(let n of [-1,1]){
   box(1.922*n,.954,.6,.146,1.91,.071,ink,6)
   box(1.922*n,1.016,.641,.052,1.51,.029,warm,27)
   let p=map(.921*n,-.044,.268)
   w.instance('concourse','陈设 3',p.x,p.y,p.z,V(.749,.645,.751),t<0?0:pi,{dist:46})
   let p1=map(.77*n,2.022,.189)
   w.instance('concourse','外摆 · 香草',p1.x,p1.y,p1.z,.532,1.11,{dist:72,show:true})
  }
  box(0,2.222,0,1.789,.43,.243,ink,4)
  sign(0,2.232,.139,1.678,.41,'~7 共享书架|BOOK EXCHANGE','#fff0c2','#343931')
  if(t<0)(w.visits??=[]).push(({idle})=>idle(X+.62,Z+1.29,-5,pi,'shop'))
 }
}
function sculpture(w,g,x,z){
 // The darker stone court of the AMBRE gallery frames two casts of a split seed.
 for(let s of [-1,1]){
  let X=x+s*20.6,Z=z+s*5.93
  w.block(-5,X,Z,1.593)
  g.cyl(X,-4.783,Z,1.392,.476,ink,23,34,1.576)
  g.cyl(X,-4.522,Z,1.427,.094,0x438981,11,40)
  for(let r of [1.492,1.572])g.ring(X,-4.528,Z,r,.045,r>1.53?brass:warm,r>1.53?6:27,37)
  for(let j of [-1,1]){
   const f=(u,v,d=0)=>{
    let a=pi*(v-.5),r=.577*cos(a)**.737,twist=.7*cos(pi*v)+pi/4+.1*j
    let A=pi*u+pi*.45
    return V(X+j*(.228+.403*v+cos(A)*r)+.451*sin(twist),-4.521+v*(j<0?2.98:3.297),Z+j*.548*sin(A)*cos(a)+.364*v+d)
   }
   g.grid(24,31,(u,v)=>f(u,v),j<0?0x9a7551:0xbca264,6)
   g.grid(1,31,(u,v)=>lerp(f(0,v),f(1,v),u),0x397166,6)
   for(let u of [0,1])g.tube(samples(24,v=>f(u,v)),.019,0xdcb463,6,7)
  }
 }
}
export function courtCraft(w){
 landingKit(w)
 wells.forEach(([x,z],i)=>{
  let [stone,contrast,metal]=palette[i]
  const name=['西庭 · 雨琴','东庭 · 花种寄售','西北庭 · 共享书架','东北庭 · 种子的两面'][i]
  w.chunk('concourse',name,g=>{
   for(let s of [-1,1])steps(w,g,x,z,i,s)
   for(let r of [5.312,8.719])g.ring(x,-4.965,z,r,.018,contrast,6,64,1,5)
   for(let j=0;j<4;j++){
    let a=j*pi*.5
    for(let s of [-1,1]){
     let u=a+s*.079
     const at=r=>polar(V(x,-4.969,z),r,u)
     g.rod(at(5.514),at(8.461),.015,metal,6,5)
     let p=at(6.963)
     g.box(p.x,p.y,p.z,.153,.021,.153,metal,6,u+pi/4)
    }
   }
   ;[rain,exchange,books,sculpture][i](w,g,x,z)
   seated(w,x,z,i)
  },{dist:156,court:true})
 })
}
export {palette as courtTones}
