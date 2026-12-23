import {V,P,polar,samples,pi,tau,cos,sin,tint,rng,min,max} from '../../core/geo.js'
// A repeated local motif, from the full-size wheel to the play shop. The
// street-facing window has an independent belt drive with level baskets.
const deep=0x173937,red=0xba4b31,lemon=0xf2bf41,sage=0x668b68,azure=0x317f98,
 cream=0xf4e4bc,oat=0xe2b667,pine=0x26675a,fig=0xaa5748,ink=0x292821,iron=0x58534c,
 wood=0x875032,teak=0x713f2d,bronze=0xad713b,brass=0xe5af64,glow=0xffce82,corn=0xe9b168
const flavours=[0xf6e2c2,0xcf978e,0xa6c496,0x612718,0xf5cd63,0xd9b490,0xe6995a,0xbf6673]
const flags=[red,azure,lemon,cream,pine]
export function speciality(p,t){
 if(p.y!==0||p.x<854||p.x>881||p.z< -142||p.z> -112)return ''
 for(let word of ['岛上游具','绣月坊','文记糕团','春日冰室','云织造','山野书局'])if(t.includes(word))return word
 return ''
}
const globe=(g,p,r,c)=>g.ball(p.x,p.y,p.z,r,r,r,c,0,9,5)
const disk=(g,x,y,z,r,d,c)=>g.rod(V(x,y,z-d*.5),V(x,y,z+d*.5),r,c,4,20)
function fairground(w,map,a){
 const r=.581,h=2.061,z=-.513,n=10,T=24
 let turn=(f,b,d)=>V(f*cos(b),f*sin(b),d)
 const create=(name,work)=>{
  let m=w.chunk('park','岛上游具 · '+name,work,{dynamic:true,dist:112})
  m.rotation.order='YXZ';m.rotation.y=-a
  return m
 }
 const centre=map(0,h,z)
 let rotor=create('木制日轮',g=>{
  for(let s of [-1,1]){
   let v=s*.091
   for(let [R,D] of [[r,.014],[r-.062,.011],[r*.307,.027],[r*.374,.009]]){
    g.tube(samples(80,u=>turn(R,u*tau,v)),D,R===r?red:R===r-.062?cream:brass,4,7,true)
   }
   for(let j=0;j<n;j++){
    let b=tau*j/n
    for(let f of [-1,1])g.rod(turn(.069,b+f*.34,v),turn(r,b,v),.008,lemon,6,6)
    g.rod(turn(r-.061,b+.306,v),turn(r,b,v),.007,cream,4,5)
    g.rod(turn(r-.061,b-.306,v),turn(r,b,v),.007,cream,4,5)
    disk(g,r*cos(b),r*sin(b),v,.033,.036,j%2?red:pine)
    if(s>0)globe(g,turn(r,b,.112),.015,glow)
   }
   disk(g,0,0,v,.112,.033,azure)
  }
 })
 rotor.position.copy(centre)
 const baskets=Array.from({length:n},(_,j)=>create('云舱 '+(j+1),g=>{
  const color=flags[(j*3)%5]
  g.rod(V(0,0,-.107),V(0,0,.108),.012,brass,6,9)
  for(let s of [-1,1]){
   g.rod(V(0,0,.063*s),V(0,-.083,.063*s),.01,cream,4,7)
   g.rod(V(-.088,-.081,.061*s),V(.088,-.081,.061*s),.008,cream,4,6)
   for(let k of [-1,1])g.rod(V(k*.087,-.081,.061*s),V(k*.067,-.161,.061*s),.008,cream,4,6)
  }
  g.box(0,-.167,0,.173,.078,.121,color,4)
  g.box(0,-.131,0,.186,.017,.134,lemon,6)
  for(let q of [-1,1]){
   disk(g,q*.042,-.164,.063,.018,.009,cream)
   if((j+q+3)%3)globe(g,V(q*.036,-.097,.002),.026,oat)
  }
 }))
 function update(t){
  let b=-(t/T)*tau
  rotor.rotation.z=b
  for(let j=0;j<n;j++){
   let k=b+tau*j/n
   baskets[j].position.copy(map(r*cos(k),h+r*sin(k),z))
  }
 }
 update(0);w.ticks.push(update)
 w.playClub={rotor,baskets,r,h,n,T,centre,update}
}
function toyWindow(w,g,map,box,a,side,L){
 if(side>0){
  fairground(w,map,a)
  box(0,1.165,-.517,1.539,.086,.57,azure,4)
  box(0,1.219,-.517,1.467,.026,.537,lemon,6)
  for(let z of [-.702,-.324]){
   for(let s of [-1,1])g.rod(map(0,2.061,z),map(.442*s,1.205,z),.031,red,4,9,.048)
   g.rod(map(0,2.061,z-.056),map(0,2.061,z+.056),.073,cream,4,14)
  }
  g.rod(map(0,2.061,-.769),map(0,2.061,-.243),.023,iron,6,10)
  g.rod(map(0,2.061,-.249),map(0,2.061,-.217),.047,brass,6,14)
  for(let s of [-1,1]){
   let u=s*1.03
   for(let j=0;j<(s<0?3:2);j++){
    let y=1.221+j*.204
    box(u,y,-.426,.229,.204,.204,flags[(j+2+(s+1))%5],4)
    box(u,y,-.327,.182,.149,.023,cream,4)
    g.rod(map(u,y,-.329),map(u,y,-.306),.049,flags[(j+1)%3],4,3+j)
   }
  }
 }else{
  // A little store-built model of F1, and hand-painted pull-along ducks.
  box(.487,1.624,-.879,1.27,.044,.482,iron,6)
  for(let u of [.11,.932])box(u,1.361,-1.009,.067,.48,.087,bronze,6)
  for(let b of [0,1]){
   const u=b?.488:-.461,y=b?1.794:1.265,z=b?-.883:-.498,t=b?red:azure
   box(u,y-.117,z,1.126,.063,.309,teak,4)
   for(let s of [-1,1]){
    box(u+.329*s,y-.065,z,.061,.114,.223,bronze,6)
    let p=(v,h)=>map(u+(.591+.09*h)*cos(tau*v),y-.044+h*.131,z+(.133+.054*h)*sin(tau*v))
    if(s===1)g.grid(28,1,p,t,4,true)
    if(s===1)g.tube(samples(27,k=>p(k,1)),.022,cream,0,7,true)
    box(u,y+.189,z+s*.142,.889,.171,.034,cream)
    for(let i=-3;i<=3;i++)box(u+i*.118,y+.196,z+s*.166,.09,.103,.022,0x23475b,1)
   }
   box(u,y+.103,z,1.118,.037,.319,cream)
   box(u,y+.301,z,1.008,.043,.347,t,4)
   box(u+.196,y+.396,z,.301,.169,.209,cream)
   box(u+.196,y+.398,z+.098,.279,.108,.039,deep,1)
   box(u+.196,y+.492,z,.329,.041,.249,t,4)
   for(let i of [-2,-1,0])box(u+i*.128-.076,y+.366,z,.088,.103,.151,0x355876,7)
  }
  for(let j=0;j<3;j++){
   let m=(u,h,v)=>map(.362+j*.303+u,1.119+h,-.431+v),c=flags[(j+2)%4]
   let p=m(0,.135,0);g.ball(p.x,p.y,p.z,.134,.078,.073,c,4,13,7)
   globe(g,m(-.055,.226,0),.071,c)
   globe(g,m(-.081,.244,.061),.012,ink)
   p=m(-.141,.213,0);g.ball(p.x,p.y,p.z,.047,.016,.038,red,4,10,5)
   for(let s of [-1,1])for(let u of [-.072,.072]){
    g.rod(m(u,.048,.055*s),m(u,.048,.089*s),.048,teak,4,12)
    globe(g,m(u,.048,.088*s),.016,brass)
   }
  }
 }
 for(let j=0;j<=10;j++){
  let u=(j/10-.5)*(L-.24),d=2.711+.088*(u*u-1)
  g.tri(map(u-.078,d,-.148),map(u+.077,d,-.148),map(u,d-.139,-.168),flags[j%5],28)
 }
 g.tube(samples(21,k=>{const u=(k-.5)*(L-.24);return map(u,2.711+.088*(u*u-1),-.144)}),.008,cream,28,5)
}
function ice(g,map,box,L,side){
 const tub=.188*L
 box(0,1.197,-.532,L-.153,.156,.743,0xb4ada1,6)
 box(0,1.267,-.532,L-.177,.044,.696,iron,6)
 let r=rng(625+side*11)
 for(let j=0;j<5;j++){
  let c=flavours[(j+3*(1+side)/2)%8],u=tub*(j-2)
  box(u,1.277,-.533,tub*.92,.068,.566,0xc5c7b9,6)
  for(let k=0;k<7;k++){
   let p=map(u,1.305+r(-.008,.012),-.752+k*.072)
   g.ball(p.x,p.y,p.z,tub*.416,.052+r(.01,.053),.087,tint(c,r(.889,1.093)),23,10,5)
  }
  const angle=r(-.102,.086),a=map(u+.062,1.354,-.632),b=map(u+angle,1.642,-.75)
  g.rod(a,b,.023,0xc7c8ba,6,6,.014)
  g.rod(b,P(b,0,.071,0),.024,[teak,pine,red][j%3],4,7)
  box(u,1.204,-.151,tub*.719,.089,.039,cream,13)
  box(u-.024,1.202,-.128,tub*.263,.035,.018,c)
 }
 for(let j of [-1,1]){
  box(j*(L/2-.091),1.512,-.137,.037,.622,.044,bronze,6)
  g.rod(map(j*(L/2-.091),1.794,-.14),map(j*(L/2-.091),1.962,-.679),.024,bronze,6,5)
 }
 box(0,1.797,-.142,L-.134,.033,.046,brass,6)
 box(0,1.971,-.68,L-.113,.032,.048,glow,5)
 box(0,1.525,-1.055,L-.161,.089,.382,cream,23)
 for(let x of [-1,1])box(x*L*.329,1.254,-1.066,.083,.465,.254,teak,4)
 for(let j=-4;j<=4;j++){
  let u=j*(L-.462)/8,p=map(u,1.589,-.966)
  g.cyl(p.x,p.y,p.z,.067,.036,brass,6,14)
  g.cyl(p.x,p.y+.119,p.z,.028,.217,corn,4,14,.097)
  for(let k=0;k<4;k++)g.ring(p.x,p.y+.157+.029*k,p.z,.079+.009*k,.008,oat,4,14,1,5)
  globe(g,P(p,0,.277,0),.091,flavours[(j+4)%8])
  if(j%3===0)globe(g,P(p,0,.384,0),.064,flavours[(j+6)%8])
 }
}
function bakery(g,map,box,L,side){
 const r=rng(side+93)
 // Oiled bamboo shells with staggered bands. Cakes shaped in carved flower moulds.
 for(let j=0;j<3;j++){
  let d=min(.317,L/6-.047),x=(j-1)*(2*d+.078),z=-.511
  const n=j===0&&side===-1?4:1+(j===0?1:j)
  for(let k=0;k<n;k++){
   const p=map(x,1.199+k*.163,z)
   g.cyl(p.x,p.y-.021,p.z,d,.118,tint(oat,.997-k*.038),4,32)
   g.band(p.x,p.y+.032,p.z,d,d,0xd6934b,4,30,0,tau,.049)
   for(let y of [-.064,.038,.075])g.ring(p.x,p.y+y,p.z,d,.009,0x955526,4,32,1,5)
   for(let v of [-1,1])for(let h of [-.019,.012]){
    const a=map(x+.374*v*d,p.y+h,z+.923*d)
    globe(g,a,.009,bronze)
   }
  }
  for(let k=0;k<7;k++){
   let a=k*tau/6,rad=k===6?0:d*.613
   let p=map(x+cos(a)*rad,1.193+n*.163-.09,z+sin(a)*rad)
   let c=(j===0?[0xc1d598,0x81a368]:j===1?[0xe8bbaa,0xf9dfb2]:[0xe9d8bb,0xfff1da])[(k+side+1)%2]
   g.cyl(p.x,p.y-.019,p.z,d*.299,.012,0x466742,9,8)
   g.cyl(p.x,p.y+.023,p.z,d*.251,.082,c,23,13,d*.192)
   for(let v=0;v<6;v++){
    let q=polar(p,d*.133,v*tau/6,.062)
    g.ball(q.x,q.y,q.z,d*.105,d*.063,d*.105,c,23,7,4)
   }
   globe(g,P(p,0,.072,0),.015,j===1?pine:fig)
  }
  const y=1.146+n*.163
  box(x,y-.036,z+d,.178,.068,.038,cream,23)
  box(x,y-.036,z+d+.024,.041,.033,.008,fig)
 }
 for(let k=-2;k<=2;k++)for(let j=0;j<2+((3+k)%3);j++){
  const x=k*L*.178,y=1.18+.126*j
  box(x,y,-1.108,L*.163,.122,.401,k%2?red:0x4f7869,4)
  box(x,y+.053,-1.108,L*.165,.024,.406,brass,6)
  box(x+r(-.011,.011),y,-.899,.084,.137,.027,cream,28)
 }
}
function craft(g,map,box,L,a,shop,s){
 if(shop==='山野书局'){
  for(let j=-2;j<=2;j++){
   let p=map(j*.477,1.32,-.38),c=flags[(j+2)%5]
   box(j*.477,1.32,-.38,.304,.401,.087,c,28)
   box(j*.477,1.389,-.331,.169,.012,.009,cream)
   box(j*.477,1.351,-.33,.104,.011,.009,cream)
   for(let k=0;k<j+3;k++)box(j*.477,1.145+.044*k,-.675,.301,.039,.352,c,28)
  }
 }else{
  for(let i=0;i<4;i++){
   let u=(i-1.5)*(L-.136)/4,p=map(u,1.375,-.616),c=[sage,red,0xa48baf,azure][i]
   if(shop==='绣月坊'){
    let b=map(u,1.508,-.409),circle=(v,t)=>map(u+t*cos(tau*v),1.511+t*sin(tau*v),-.386)
    g.tube(samples(36,t=>circle(t,.222)),.019,teak,4,8,true)
    for(let k of [0,1])g.rod(map(u+(k-.5)*.277,1.12,-.416),map(u+(k-.5)*.091,1.35,-.416),.014,bronze,6,6)
    for(let z=0;z<32;z++)g.tri(b,circle(z/32,.224),circle((z+1)/32,.224),cream,28)
    for(let j=0;j<6;j++){
     const q=v=>circle(j/6+v/6,.163*sin(pi*v))
     g.tube(samples(9,u=>P(q(u),0,.005,0)),.015,c,28,6)
    }
   }else{
    let length=.431+.282*((2*i+1)%3)
    g.cyl(p.x,1.134+length/2,p.z,.168,length,c,28,18)
    g.cyl(p.x,1.177+length,p.z,.116,.082,cream,28,16)
    for(let q of [.17,.74,.81])g.ring(p.x,1.137+q*length,p.z,.168,.011,0xe2c186,28,18)
   }
  }
 }
}
export function showWindow(w,g,front,a,side,L,u,name){
 const map=(x,y,z)=>front.map(u+x,y,z),box=(x,...rest)=>front.box(u+x,...rest)
 let paper=name==='岛上游具'?0x477274:name==='春日冰室'?0xdcb49c:0xc79e70
 box(0,1.937,-1.584,L-.08,1.911,.047,paper,28)
 for(let j=-5;j<=5;j++)box(j*(L-.194)/10,1.937,-1.542,.032,1.913,.065,teak,4)
 box(0,2.733,-1.12,L-.062,.047,.916,wood,4)
 box(0,2.698,-.844,L-.134,.012,.071,glow,5)
 // Recessed hinge, drip line and joints around each outward-facing window.
 box(0,.41,.006,L-.019,.036,.059,bronze,6)
 for(let d of [-1,1]){
  let U=d*(L/2-.082)
  box(U,1.607,-.033,.039,2.326,.083,bronze,6)
  for(let y of [.532,2.569]){
   box(U,y,.036,.077,.14,.035,iron,6)
   for(let h of [-.039,.039])globe(g,map(U,y+h,.057),.01,brass)
  }
 }
 if(name==='岛上游具')toyWindow(w,g,map,box,a,side,L)
 else if(name==='春日冰室')ice(g,map,box,L,side)
 else if(name==='文记糕团')bakery(g,map,box,L,side)
 else craft(g,map,box,L,a,name,side)
}
