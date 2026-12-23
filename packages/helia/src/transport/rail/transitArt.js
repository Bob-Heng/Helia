// Each station keeps the 15.3 m island and the platform door clearance of the Tide Line.
// Decorative work stops at the smoke baffles. Heights are measured from finished platform level.
import {V,P,polar,lerp,path,samples,rng,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
const iron=0x273940,patina=0x306155,bronze=0xbb8a51,ivory=0xf2ecd7,lamp=0xffeac2,gray=0x889396
const stations=[
 // Name, floor colour, accent, lift trim, wall.
 ['船肋',0xbfbbb0,0xc66232,0x5a6865,0x893c2a],
 ['竹里',0xc3beac,0x729243,0xad8b5b,0x6a9254],
 ['花市',0xb2c1be,0x318c77,0xaa6334,0x1b6657],
 ['书页',0xdbd9cf,0x216676,0x90603f,0x254554],
 ['潮痕',0xb3c8d3,0x3373af,0x405a6b,0x214067],
 ['折光',0xe3e0d8,0xe57542,0x959898,0x875443]
]
export const metroFloor=i=>stations[i][1]
function kiosk(w){
 // Dual-sided wayfinding kiosk. The perforations under the map are an integral inlet.
 w.template('换乘 · 导览台',g=>{
  for(let s of [-1,1]){
   g.box(s*1.439,1.201,0,.087,2.38,.261,bronze,6)
   g.box(s*1.437,.09,0,.237,.138,.417,iron,6)
   g.box(s*1.46,1.837,0,.031,1.351,.291,lamp,5)
   g.box(0,2.387,s*.153,2.812,.067,.063,lamp,5)
   for(let i=-21;i<=21;i++){
    g.box(i*.064,.74,s*.151,.034,.414,.026,0x647472,6)
   }
  }
  g.box(0,1.26,0,2.871,2.328,.263,iron,6)
  g.box(0,1.54,0,2.78,.849,.293,bronze,6)
  g.box(0,.426,0,2.796,.18,.298,0x9a734e,6)
 })
 // Drinking fountain in satin metal with a refill recess and activation button.
 w.template('饮水 · 直饮机',g=>{
  g.box(0,.926,0,.601,1.81,.527,0xd8d3c8,6)
  g.box(0,.346,0,.623,.629,.551,0x3f5d62,6)
  for(let s of [-1,1]){
   g.box(0,1.297,.259*s,.548,.787,.035,iron,6)
   g.box(0,1.226,.273*s,.51,.537,.022,0x7399a1,6)
   g.box(0,.916,.35*s,.579,.104,.291,0xb7beb7,6)
   for(let i=-6;i<=6;i++)g.box(i*.034,.971,.376*s,.014,.018,.167,iron,6)
   g.box(0,1.52,.329*s,.532,.061,.177,steel,6)
   g.cyl(0,1.466,.389*s,.048,.059,0xcfcec4,6,12,.041)
   g.box(0,1.62,.323*s,.134,.051,.041,0x5af5e1,5)
   for(let i=-6;i<=6;i++)g.box(0,.519+i*.024,.288*s,.447,.013,.016,iron,6)
  }
 })
 // Used in the old port only. The face is finished in enamel, hands mark a ten-past-ten position.
 w.template('船坞 · 珐琅钟',g=>{
  g.rod(V(0,0,-.121),V(0,0,.121),.532,0x47372d,6,48)
  g.rod(V(0,.51,0),V(0,1.717,0),.039,bronze,6,8)
  for(let s of [1,-1]){
   let p=(t,r,a)=>V(s*r*sin(t),r*cos(t),a*s)
   let center=V(0,0,s*.125)
   for(let j=0;j<48;j++)g.tri(center,p(j*tau/48,.483,.125),p((j+1)*tau/48,.483,.125),ivory,27)
   g.tube(samples(48,t=>p(t*tau,.49,.131)),.026,bronze,6,6,true)
   for(let j=0;j<60;j++){
    let a=tau*j/60
    g.rod(p(a,j%5?.431:.384,.135),p(a,.46,.135),j%5?.005:.015,iron,6,5)
   }
   for(let [a,r,b] of [[-1.,.253,.022],[1.052,.371,.014],[3.21,.391,.006]])
    g.rod(p(a,-.08,.15),p(a,r,.15),b,b<.01?0xc74720:iron,6,8,.013)
   g.rod(center,p(0,0,.18),.037,bronze,6,12)
  }
 })
}
function maps(w,g,x,k){
 const [name,stone,c,metal]=stations[k]
 for(let s of [-1,1]){
  let X=x+s*(w.visitor?34.211:15.18)
  w.instance('metro','换乘 · 导览台',X,-29,72,1,0,{dist:67})
  w.block(-29,X,72,1.59,.278)
  w.instance('metro','饮水 · 直饮机',X+2.13*s,-29,72,1,0,{dist:38})
  w.block(-29,X+2.13*s,72,.339,.475)
  for(let t of [-1,1]){
   // The sequence reverses when the passenger faces the other way.
   let q='@M'+k+(t===1?'N':'S')
   g.sign(q,X,-27.432,72+.164*t,2.716,.73,t<0?pi:0)
   g.way({title:'潮汐线',sub:'Tide Line',code:'M1',station:String(k+1).padStart(2,'0'),tone:'rail'},X,-26.863,72+.154*t,1.92,.304,t<0?pi:0,null,false)
   g.box(X,-26.997,72+.163*t,2.69,.023,.014,c,6)
  }
  const X1=x+s*21
  // Stainless plinths, accent bands and interlocking flutes on the two platform piers.
  g.cyl(X1,-28.852,72,.897,.307,iron,6,36,.864)
  g.ring(X1,-28.698,72,.855,.029,bronze,6)
  for(let j=0;j<32;j++){
   const a=tau*j/32
   if(abs(sin(a))>.829)continue
   let p=polar(V(X1,-28.73,72),.792,a)
   g.rod(p,polar(V(X1,-25.143,72),.936,a),.054,j%8?metal:lamp,j%8?6:5,7,.061)
  }
  for(let h of [2.417,2.521])g.ring(X1,-29+h,72,.89,.038,metal,6)
  for(let t of [-1,1]){
   g.box(X1,-27.235,72+.923*t,3.287,.753,.107,metal,6)
   g.box(X1,-27.236,72+.982*t,3.25,.706,.014,c,6)
   for(let d of [-1,1]){
    const a=V(X1+d*1.197,-26.866,72+.904*t)
    g.rod(a,P(a,0,2.32,0),.024,iron,6,6)
   }
  }
  if(k===0)w.instance('metro','船坞 · 珐琅钟',x+s*29.5,-25.871,72,1,pi/2,{dist:73})
  for(let t of [-1,1]){
   const H=x+16*t,Z=72+s*5.03
   g.box(H,-26.233,Z,4.099,.018,.084,c,6)
   for(let i of [-1,1]){
    g.rod(V(H+1.544*i,-25.52,Z),V(H+1.544*i,-24.062,Z),.024,gray,6,8)
    g.box(H+1.544*i,-25.487,Z,.153,.07,.109,gray,6)
   }
  }
 }
}
// Outer faces above a high-backed mosaic plinth. All tile relief lives outside the train gauge.
function panorama(g,x,k){
 const r=rng(9318+837*k),[,,paint,metal,col]=stations[k]
 for(let s of [-1,1]){
  const P=(a,h,d=0)=>V(x+a,-29+h,72+(12.405-d)*s)
  function panel(a,h,d,w,H,z,c,m=6){g.box(x+a,-29+h,72+(12.405-d)*s,w,H,z,c,m)}
  // Long enamel dado. A slot down the centre of every panel allows for movement.
  for(let j=0;j<24;j++){
   let u=(j-11.5)*3.14
   panel(u,1.78,-.047,3.122,5.01,.066,tint(col,r(.82,1.09)),k===0?19:13)
  }
  for(let h of [.31,3.86,4.04])panel(0,h,.019,75.19,.071,.129,h>4?lamp:metal,h>4?5:6)
  for(let t of [-1,1]){
   const A=t*16.1
   panel(A,2.356,.089,8.673,1.674,.201,metal)
   panel(A,2.362,.185,8.588,1.597,.059,iron)
   // Wall-mounted light boxes at the old platform number alignments.
   for(let u of [-3.97,3.97])panel(A+u,3.537,.107,.048,.759,.068,metal)
  }
  if(k===0){
   // Reused mooring eyes and the diagonal bracing of a warehouse crane.
   for(let j=-6;j<=6;j++){
    let a=j*5.89
    for(let t of [-1,1])g.rod(P(a,3.829,.069),P(a+2.93*t,.368,.069),.067,iron,6,6)
    panel(a,.64,.124,.465,1.03,.039,0x633a27)
    for(let t of [-1,1])for(let h of [.36,.95])
     g.rod(P(a+.154*t,h,.14),P(a+.154*t,h,.202),.037,bronze,6,6)
    g.tube(samples(18,u=>P(a+.173*cos(tau*u),.719+.173*sin(tau*u),.17)),.036,bronze,6,6)
   }
  }else if(k===1){
   // Botanical line drawing in low relief behind the train.
   for(let i=0;i<39;i++){
    let a=r(-36,36),b=r(-1.14,1.41),c=i%2?0x9eb863:0x477843
    const stalk=u=>P(a+b*u+.29*sin(3*u+i),.29+3.53*u,.069)
    g.tube(samples(9,stalk),.038,c,6,5)
    for(let j=0;j<5;j++){
     let p=stalk(r(.12,.86)),d=j%2?1:-1
     g.grid(7,2,(u,v)=>V(p.x+d*u*.991,p.y+u*.147+.243*sin(u*pi)+(v-.5)*sin(pi*u)*.236,
       p.z-s*(.013+sin(pi*v)*sin(pi*u)*.032)),j%3?0xa4c576:ivory,6)
    }
   }
  }else if(k===2){
   // A low band of glazed green fish-scale tiles, in three different firings.
   const colors=[0x4d9181,0x71b99f,0x75a340,0x254f42,0xb7cd7d]
   for(let j=-66;j<=66;j++){
    let a=j*.557,h=1.782+.432*sin(a*.355)+.821*cos(a*.51)
    for(let i=0;i<h/.37;i++){
     let b=a+(i%2?.27:0),y=.34+i*.366
     let c=colors[floor(r(0,colors.length))]
     g.grid(6,1,(u,v)=>P(b+(u-.5)*.54,y+v*.353+.211*cos(pi*(u-.5)),.042+.034*sin(u*pi)),c,6)
    }
   }
  }else if(k===3){
   // A book spine frieze in walnut, numbered by a brass stripe on the headband.
   const paint=[0xaa7043,0x8f4a26,0x44747e,0x1a434b,0xcead67,0x314943]
   for(let j=-98;j<=98;j++){
    let a=j*.377,h=r(1.58,3.34)
    panel(a,h*.5+.298,.066,.352,h,.107,paint[floor(r(0,paint.length))],j%2?4:6)
    for(let d of [.49,.574,h+.033])panel(a,d,.125,.334,.04,.015,bronze)
   }
  }else if(k===4){
   // Whitecaps run all the way along the platform as visible ribbons.
   for(let j=0;j<19;j++){
    const f=(u,v)=>P(mix(-37.33,37.33,u),.563+.147*j+.141*v+.21*cos(11*tau*u+j*.13)+.11*sin(71*u),.058+.034*sin(u*21+j*.43))
    g.grid(164,1,f,j%6===0?ivory:j%2?0x5598a4:0x83b9ca,j%6===0?27:6)
    if(j%6===1)g.tube(samples(164,t=>f(t,0)),.021,bronze,6,4)
   }
  }else{
   let colors=[0x795c52,0xc98550,0xcb6333,0xf9c686,0x6caaa8,0xd88f6a,0xffedc4]
   for(let j=0;j<48;j++){
    let a=(j-24)*1.56
    for(let n=0;n<3;n++){
     let z=.51+n*1.065
     let pa=P(a,z,.028),pb=P(a+1.54,z,.028),pc=P(a+1.54,z+1.044,.028),pd=P(a,z+1.044,.028)
     let pt=P(a+r(.48,1.09),z+r(.35,.69),r(.064,.172))
     let vs=[pa,pb,pc,pd,pa]
     for(let i=0;i<4;i++)g.tri(vs[i],vs[i+1],pt,colors[(i+floor(r(0,7)))%colors.length],i===3&&j%6===3?27:6)
    }
   }
  }
 }
}
function canopy(g,x,k){
 const [,,c,metal]=stations[k]
 const p=(a,h,b)=>V(x+a,h-29,72+b)
 const box=(a,h,b,W,H,D,t,m=0,ang=0)=>g.box(a+x,h-29,b+72,W,H,D,t,m,ang)
 // Uninterrupted services along the rail side, typical fittings remain in the same position at all stations.
 for(let s of [-1,1]){
  for(let h of [6.07,7.07]){
   box(0,4.593,s*h,75.91,.35,.372,iron,6)
   box(0,4.381,s*h,75.9,.067,.219,lamp,5)
  }
  for(let h of [8.4,8.86,9.29,11.85])g.rod(p(-37.96,4.52,s*h),p(37.96,4.52,s*h),h<9.1?.074:.124,h===8.86?0xab4726:0x697574,6,9)
  box(0,4.206,s*10.56,75.94,.195,.31,ivory,5)
  for(let i=-6;i<=6;i++){
   const a=i*6.1
   box(a,4.232,s*9.2,.097,.119,6.14,iron,6)
   for(let j of [7.5,11.6])box(a,4.461,s*j,.093,.74,.074,steel,6)
   if(abs(i)>=2){
    for(let z of [4.1,5.51]){
     g.cyl(a+x,-25.39,72+s*z,.213,.179,iron,6,12)
     g.cyl(a+x,-25.488,72+s*z,.169,.03,lamp,5,12)
    }
    box(a,3.739,s*4.814,.17,.12,1.95,metal,6)
    box(a,4.24,s*4.814,.084,1,.078,metal,6)
   }
  }
 }
 if(k===0){
  // The station in the former ship shed. Curved steel ribs, gusset plates and a warm inner liner.
  for(let i=-8;i<=8;i++){
   const a=i*4.4
   if(abs(a)<6)continue
   const arch=(u,d=0)=>p(a,4.535-1.036*(2*u-1)**2+d,14.82*(u-.5))
   g.tube(samples(20,t=>arch(t)),.131,iron,6,7)
   g.tube(samples(20,t=>arch(t,-.209)),.054,bronze,6,6)
   for(let j=0;j<=14;j++){
    const n=arch(j/14)
    g.rod(n,P(n,0,-.233,0),.041,iron,6,5)
   }
   for(let s of [-1,1]){
    box(a,3.389,7.593*s,.274,1.418,.247,0x914c32,6)
    box(a,3.754,7.338*s,.44,.651,.149,iron,6)
    for(let t of [-1,1])for(let f of [3.554,3.926])g.rod(p(a+t*.137,f,7.37*s),p(a+t*.137,f,7.197*s),.046,bronze,6,7)
    g.rod(p(a,3.126,s*7.544),p(a,3.955,s*5.287),.094,iron,6,7)
   }
  }
  for(let j=-19;j<=19;j++){
   let z=j*.317
   for(let s of [-1,1])box(s*21.89,4.747-.862*(z/7.44)**2,z,31.89,.164,.294,j%2?0x92613b:0xa47449,4)
  }
 }else if(k===1){
  // A pale bamboo soffit. The weave sags over the benches and lifts over the walking line.
  let h=(a,b)=>4.388-.245*cos(.402*a)-.286*cos(b*.835)
  for(let side of [-1,1]){
   for(let j=-28;j<=28;j++){
    let b=j*.225
    const contour=(t,v)=>p(side*(6.36+31.52*t),h(6.36+31.52*t,b)+v,b)
    g.grid(35,1,(t,v)=>contour(t,.24*v),j%3?0xad8346:0xd9b16c,4,false,9,1)
    g.tube(samples(36,t=>contour(t,0)),j%5?.058:.04,j%5?0xdfb977:lamp,j%5?4:5,6)
   }
   for(let a=8;a<38;a+=4.71){
    for(let s of [-1,1])g.tube(samples(28,t=>p(a*side,h(a,t*6.64)-.086,s*t*6.64)),.074,patina,6,6)
   }
  }
 }else if(k===2){
  // Two fluted market columns branch into a crown of overlapping, backlit metal leaves.
  for(let j of [-1,1]){
   const a=21*j
   for(let i=0;i<18;i++){
    const theta=tau*i/18,tip=4.01+.78*cos(3*theta)
    let base=p(a,0,0)
    const petal=(u,v)=>polar(base,.84+u*tip,theta+(v-.5)*.432*sin(pi*u)**.596,
       2.677+1.657*Math.sqrt(u)-.33*u*u+.071*cos(2*theta)+.088*sin(pi*v)*sin(pi*u))
    g.grid(13,5,petal,[0xb79749,0x539274,0x6b9364][i%3],6)
    g.tube(samples(14,t=>petal(t,.5)),.037,i%3===0?lamp:bronze,i%3===0?5:6,6)
    if(i%2)g.rod(petal(.91,.5),P(petal(.91,.5),0,.954,0),.019,iron,6,5)
   }
   for(let rr of [1.43,3.97]){
    g.ring(x+a,-24.895,72,rr,.064,bronze,6,48)
    g.ring(x+a,-24.938,72,rr-.073,.042,lamp,5,48)
   }
   for(let d of [-32,-10,10,32]){
    if(j*d<0)continue
    for(let u of [-1,1]){
     for(let b of [1.31,2.91]){
      let q=V(x+d,-25.573-(b===1.31?.124:0),72+b*u)
      g.rod(q,P(q,0,1.54,0),.021,iron,6,6)
      g.cyl(q.x,q.y+.141,q.z,.197,.171,bronze,6,13,.082)
      g.ball(q.x,q.y-.114,q.z,.326,.23,.326,0xffd794,27,16,9)
      g.ring(q.x,q.y-.186,q.z,.329,.026,metal,6,20)
     }
    }
   }
  }
  for(let j=-10;j<=10;j++)box(0,4.613,.51*j,76,.364,.146,j%2?0xa75626:wood,4)
  for(let j=-6;j<=6;j++)box(j*6,4.348,0,.16,.147,13.62,ivory,6)
  for(let s of [-1,1])box(0,4.26,s*2.043,76,.096,.201,lamp,5)
 }else if(k===3){
  // Folded pages form a sawtooth vault; a fine illuminated edge follows each raised fold.
  for(let j=-11;j<=11;j++){
   const a=j*3.259
   if(abs(a)<7)continue
   for(let s of [-1,1]){
    const profile=(u,v)=>p(a+(v-.5)*3.194,3.989+.504*sin(pi*u)+.294*(v-.5),6.47*u*s)
    g.grid(14,2,profile,ivory,13)
    g.tube(samples(16,t=>profile(t,.026)),.081,metal,4,6)
    g.tube(samples(16,t=>profile(t,.967)),.036,lamp,5,6)
    if(j%3===0){
     let b=2.67*s
     g.rod(p(a,3.827,b),p(a,4.739,b),.038,metal,6,6)
     g.cyl(x+a,-25.451,72+b,.562,.561,0xffe3b4,27,26)
     for(let h of [3.28,3.66,3.824])g.ring(x+a,h-29,72+b,.565,.035,bronze,6,29)
    }
   }
  }
 }else if(k===4){
  // Striated fins read as a single travelling crest when the passenger walks along the platform.
  for(let j=-10;j<=10;j++){
   let b=j*.53
   for(let t of [-1,1]){
    const f=(u,v)=>p(t*(6.03+u*31.843),4.814-v*(.799+.371*sin(u*13.96+b*.639)+.267*sin(3*u-b*.47)),b)
    g.grid(44,1,f,j%3===0?ivory:0x6da8bc,6)
    g.tube(samples(44,u=>f(u,1)),j%3?.057:.064,j%3?0xabcbd4:lamp,j%3?6:5,6)
   }
  }
 }else{
  // Expo: folded sheets carried on offset triangular cassettes.
  for(let i=0;i<20;i++){
   const a=(i-10)*3.76
   if(abs(a+1.88)<6.)continue
   for(let j=0;j<4;j++){
    let b=j*3-6
    let P=p(a,4.68,b),Q=p(a+3.72,4.68,b),R=p(a+3.72,4.68,b+2.96),S=p(a,4.68,b+2.96)
    let T=p(a+1.3+.49*(j%2),3.628+.341*sin(j+i),b+1.74)
    let vs=[P,Q,R,S,P]
    for(let n=0;n<4;n++){
     g.tri(vs[n],vs[n+1],T,[ivory,0xc7dbd8,0xa5b5ba,0xf4c9a8][n],n===0&&i%3===0?27:6)
     if(n===0||n===3)g.rod(vs[n],T,.046,n===0?lamp:gray,n===0?5:6,6)
    }
   }
  }
 }
}
export function sideRooms(w){
 kiosk(w)
 for(let [i,{x,code,name}] of w.metro.stops.entries()){
  const title=code+' · '+name+'站 · '+stations[i][0]
  w.chunk('metro',title+' / 站台设施',g=>{maps(w,g,x,i);room(w,g,x,i)},{dist:122})
  w.chunk('metro',title+' / 站墙',g=>panorama(g,x,i),{dist:128})
  w.chunk('metro',title+' / 吊顶',g=>canopy(g,x,i),{dist:130,cover:true})
 }
}
// Independent hardware family for each island. All backs face away from the nearest service lane.
const rows=[
 [[10.93,-1.31,1],[25.7,.48,-1],[33.47,.48,-1]],
 [[11.8,.94,-1],[24.69,-.95,1],[31.56,-.87,1]],
 [[10.33,0,-1],[29.31,.37,1],[33.49,-.53,-1]],
 [[10.48,-1.48,-1],[24.28,-1.91,-1],[33.33,1.63,1]],
 [[11.34,0,1],[28.22,-.98,-1],[31.11,1.43,1]],
 [[11.62,.67,1],[26.25,-1.83,-1],[26.25,1.83,1]]
]
export function waiting(w,x,z,k,s){
 const key='候车椅 · '+stations[k][0]
 if(!w.protos.has(key))w.template(key,g=>{
  const [,,,metal]=stations[k],paint=stations[k][2]
  if(k===1||k===4){
   // Island seating wraps a planter in West Bay and a ceramic plinth at the coast.
   g.cyl(0,.183,0,.98,.37,metal,6,40,1.04,.571)
   g.cyl(0,.417,0,1.369,.118,k===1?0xb68a60:ivory,k===1?4:13,42,1.342,.542)
   g.ring(0,.401,0,1.375,.024,bronze,6,40,.539)
   for(let d of [-1,1]){
    g.cyl(.731*d,.568,-.266,.091,.259,iron,6,8)
    g.cyl(.731*d,.739,-.261,.106,.091,bronze,6,9)
   }
   g.box(0,.822,-.277,1.975,.294,.115,paint,6)
   g.box(0,.827,-.201,1.937,.229,.047,k===1?0x7b9654:0x6995b0,28)
  }else{
   for(let a of [-.93,.93]){
    g.box(a,.051,0,.136,.071,.562,iron,6)
    g.rod(V(a,.053,-.191),V(a,.374,0),.06,metal,6,9)
    g.rod(V(a,.053,.196),V(a,.374,0),.059,metal,6,9)
   }
   g.box(0,.361,0,2.451,.086,.172,iron,6)
   const p=(d,t,q)=>V(d,.43+.529*clamp((t-.552)/.448)**1.6+q,.316-.603*clamp(t/.707)-.108*clamp((t-.551)/.449))
   if(k===0||k===3){
    for(let i=0;i<12;i++){
     let a=i/12
     g.grid(1,3,(u,v)=>p(2.483*(u-.5),a+v*.073,0),i%4===1?0x965634:0xb47746,4,false,2,1)
     g.grid(1,1,(u,v)=>p(2.483*(u-.5),a,-v*.038),0x81512d,4)
    }
    for(let a of [-1.081,1.081])g.tube(samples(19,t=>p(a,t,-.054)),.038,metal,6,7)
   }else{
    for(let j=-1;j<=1;j++){
     let offset=.828*j
     const surface=(u,v,h=0)=>p(offset+.768*(u-.5),v,h+.183*(u-.5)**2)
     g.grid(8,13,(u,v)=>surface(u,v),j===0?paint:k===2?0x98ac87:0xe1ded4,6)
     g.grid(8,13,(u,v)=>surface(u,v,-.051),0x344649,6)
     for(let s of [0,1]){
      g.tube(samples(17,t=>surface(s,t,-.027)),.028,gray,6,6)
      g.tube(samples(8,t=>surface(t,s,-.027)),.028,iron,6,6)
     }
     for(let a of [-.226,-.082,.082,.226])for(let d of [.854,.91])g.ball(offset+a,p(0,d,0).y,p(0,d,0).z+.017,.047,.016,.021,iron,6,8,5)
    }
   }
   for(let s of [-1,1]){
    const rail=path([V(1.26*s,.447,.264),V(1.26*s,.604,.209),V(1.26*s,.65,-.207),V(1.26*s,.605,-.307)],12)
    g.tube(rail,.031,metal,6,8)
   }
  }
 })
 for(let [a,b,face] of (w.visitor?[[19.817,2.106,1],[19.817,-2.106,-1]]:rows[k])){
  w.instance('metro',key,x+s*a,-29,z+s*b,1,face*s===1?0:pi,{dist:84})
  w.block(-29,x+s*a,z+s*b,1.37,k===1||k===4?.709:.428)
 }
}

// Site-specific uses of the space past the centre of each station.
function room(w,g,x,k){
 const [,,c,trim]=stations[k]
 const r=rng(20851+k)
 for(let s of [-1,1]){
  const center=[29.71,28.04,25.579,28.51,19.09,w.visitor?28.606:32.683][k]
  const z0=[-.487,1.26,-.237,.026,0,0][k]
  const p=(a,h,b)=>V(x+s*(center+a),-29+h,72+s*(z0+b))
  const box=(a,h,b,W,H,D,t,m=6,tau=0)=>g.box(x+s*(center+a),h-29,72+s*(z0+b),W,H,D,t,m,tau)
  const solid=(a,b,u,d)=>w.block(-29,x+s*(center+a),72+s*(z0+b),u,d)
  const sign=(a,h,b,q,d,id,t=1,bg='#26423c')=>g.sign(id,x+s*(center+a),h-29,72+s*(z0+b),q,d,t*s>0?0:pi,'#ffedcd',bg)
  if(k===0){
   // Parcel lockers retained at the ferry end.
   solid(0,0,1.705,.589)
   box(0,1.12,0,3.38,2.234,.882,iron)
   box(0,2.342,0,3.53,.282,1.031,0x753526)
   for(let b of [-1,1]){
    box(0,2.198,b*.479,3.431,.053,.055,lamp,5)
    for(let i=-3;i<=3;i++)for(let j=0;j<4;j++){
     let t=.478*i,y=.352+j*.509
     box(t,y,b*.471,.451,.483,.072,(i+j)%3?0x637377:0xb76b36)
     if(i===0&&(j===1||j===2)){
      box(t,y,b*.527,.356,.348,.069,0x16292e)
      box(t,y,b*.565,.303,.226,.012,0x7dc2cb,27)
      box(t,y-.083,b*.575,.212,.036,.012,ivory,27)
     }else{
      box(t+.149*b,y,b*.518,.046,.223,.021,iron)
      box(t+.149*b,y+.069,b*.537,.023,.026,.021,lamp,5)
      for(let v=0;v<3;v++)box(t-.071*b,y+.16-.029*v,b*.52,.143,.014,.025,iron)
     }
    }
    g.way({icon:'lockers',title:'行李寄存',sub:'Lockers',tone:'wood'},x+s*center,2.34-29,72+s*(z0+b*.526),1.81,.303,s*b>0?0:pi)
   }
  }else if(k===1){
   // Indoor planting bed with light bar, drip irrigation and a wide, slatted sill.
   solid(0,0,4.824,.576)
   box(0,.149,0,9.367,.271,.884,iron);box(0,.548,0,9.544,.684,1.096,0xc2965a,4)
   box(0,.911,0,9.307,.055,.966,0x48372a,20)
   for(let b of [-1,1]){
    box(0,.376,.553*b,9.576,.056,.07,bronze)
    box(0,.914,.567*b,9.672,.053,.11,bronze)
    box(0,.976,.355*b,9.357,.056,.048,iron)
    box(0,2.781,.351*b,9.64,.189,.219,patina)
    box(0,2.676,.351*b,9.592,.026,.171,0xf5ffca,5)
    for(let i of [-1,1])g.rod(p(4.681*i,.929,b*.373),p(4.681*i,4.787,b*.373),.031,trim,6,7)
   }
   for(let i=-7;i<=7;i++){
    let q=p(.601*i,.956,r(-.257,.257))
    w.instance('metro','shrub',q.x,q.y,q.z,r(.83,1.491),i,{dist:59})
   }
  }else if(k===2){
   // Self-service flower stand beside the exit for the market.
   solid(0,0,1.79,.891)
   box(0,.347,0,3.591,.644,1.44,0x7d5838,4)
   for(let b of [-1,1]){
    box(0,2.747,.55*b,3.825,.372,.305,patina)
    box(0,2.496,.578*b,3.688,.063,.178,lamp,5)
    sign(0,2.67,.715*b,2.526,.451,'~1 今朝花信|FRESH   FLOWERS',b)
    for(let i of [-1,1])g.rod(p(i*1.761,.436,.621*b),p(i*1.761,2.716,.621*b),.043,bronze,6,8)
    for(let j=0;j<2;j++){
     let y=.71+j*.475,z=(.543-j*.373)*b
     box(0,y-.023,z,3.631,.141,.388,patina)
     for(let i=-4;i<=4;i++){
      let a=.399*i,q=p(a,y+.166,z)
      if(j===1&&Math.abs(i)===4)continue
      g.cyl(q.x,q.y,q.z,.126,.302,i%2?ivory:0xb1603d,13,12,.171)
      w.instance('metro','flowers',q.x,q.y+.111,q.z,V(.185,r(.54,.939),.273),r(-.23,.23),{dist:49})
     }
    }
   }
   box(0,2.96,0,3.91,.189,1.783,0xb58042,4)
  }else if(k===3){
   // A library reserve shelf behind glass, a scanner and a return flap on each side.
   solid(0,0,3.141,.743)
   box(0,1.339,0,6.135,2.612,.263,0x513825,4)
   box(0,.217,0,6.198,.377,1.349,iron)
   box(0,2.712,0,6.293,.321,1.46,trim,4)
   for(let b of [-1,1]){
    sign(0,2.58,.747*b,3.52,.497,'~1 借阅驿站|LIBRARY   PICKUP',b,'#162e35')
    for(let j=-3;j<=3;j++)box(j*1.006,1.47,.365*b,.068,2.24,.635,trim,4)
    for(let j=0;j<5;j++){
     let h=.374+.382*j
     box(0,h,.389*b,6.128,.049,.631,0x795433,4)
     box(0,h+.319,.631*b,6.096,.031,.071,0xffd5a4,5)
     for(let d=-3;d<3;d++){
      if(d===-1&&j>0)continue
      let i=d*1.006+.058
      while(i<(d+1)*1.006-.145){
       let H=r(.17,.299),W=r(.035,.092)
       const tint=[0xb15132,ivory,patina,0x2c657c,0xac7843,0x55443a]
       box(i+W/2,h+.026+H*.5,b*.392,W,H,.344,tint[floor(r(0,tint.length))],28)
       if(r()<.27)box(i+W/2,h+.039+H*.781,b*.567,W*.78,.015,.017,0xb69358)
       i+=W+.014
      }
     }
    }
    box(0,1.34,b*.73,6.044,1.913,.024,0x91a3a1,25)
    box(-.51,1.525,b*.712,.967,1.57,.164,iron)
    box(-.51,1.76,b*.798,.705,.668,.023,0xbcdcd4,27)
    for(let j=0;j<6;j++)box(-.51,1.924-j*.075,b*.815,r(.265,.64),.027,.017,steel)
    box(-.51,1.122,b*.819,.697,.184,.077,trim)
    box(-.51,1.132,b*.865,.604,.111,.039,iron)
   }
  }else if(k===4){
   // Stainless turn of a wave wraps around the plinth. A blue disk is set in the floor.
   for(let t of [-1,1]){
    let X=x+s*(t===-1?24.995:w.visitor?29.72:34.84)
    g.cyl(X,-28.826,72,1.38,.348,metalBlue,6,42,1.23)
    g.ring(X,-28.68,72,1.283,.042,0x93edfc,5)
    w.block(-29,X,72,1.318)
    for(let n=0;n<17;n++){
     const a=tau*n/17
     const line=u=>polar(V(X,-28.674,72),.54+.54*cos(u*tau),a+u*1.43,u*(1.95+.944*cos(a)))
     g.tube(samples(21,line),.052,n%4?0x6c9da5:bronze,6,7)
     if(n%3===0)g.tube(samples(13,u=>line(.4+.59*u)),.055,lamp,5,6)
     let q=line(1)
     g.ball(q.x,q.y,q.z,.089,.092,.09,n%2?lamp:0x8ab9ca,27,9,5)
    }
   }
  }else{
   // Free-standing illuminated truss at the timed exhibition entrance.
   solid(0,0,3.06,1.081)
   box(0,.19,0,6.06,.364,2.027,ivory,13)
   for(let t of [-1,1]){
    g.rod(p(-2.81,.36,.78*t),p(2.54,3.31,.41*t),.077,gray,6,8)
    g.rod(p(2.82,.36,.77*t),p(-2.421,3.31,.41*t),.099,0xbf7751,6,7)
    box(0,1.886,.809*t,5.238,1.68,.223,iron)
    box(0,.992,.84*t,5.4,.064,.113,lamp,5)
    sign(0,1.889,.928*t,5.118,1.596,'~3 再生材料展|MATERIALS',t,'#a54022')
   }
  }
  // Different stone inlays continue along the floor and around the furniture.
  for(let a of [10.4,29.4]){
   let X=x+s*a,d=k===5?1.89:k===0?1.43:1.67
   for(let j=0;j<3;j++){
    let R=d+j*.153
    if(k===3||k===0||k===5){
     for(let t of [-1,1]){
      g.box(X+.988*t*R,-28.978,72,.054,.013,2*R,j===0?trim:c,6)
      g.box(X,-28.978,72+t*R,R*2,.013,.054,j===0?trim:c,6)
     }
    }else g.band(X,-28.978,72,R,R+.051,j===1?trim:c,6,54)
   }
  }
 }
}
const metalBlue=0x244b69
