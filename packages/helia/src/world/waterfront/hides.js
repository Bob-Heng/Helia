import {V,P,lerp,samples,rng,sin,cos,pi,tau,mix,abs,tint,atan2,hypot,min,max} from '../../core/geo.js'
import {scopes} from '../landscape/tidal.js'
import {guard} from '../architecture/deck.js'

const iron=0x344546,plum=0x4f3829,reed=0xae7844,oak=0x845734,teak=0x956638,bamboo=0xd1a66c,bronze=0xab8049,
 sand=0xd7c8a7,green=0x3a6254,black=0x203133,lens=0x24464a,milk=0xffe8b6
function scope(w,g,q){
 const {x,y,z,dy,look}=q,d=y+dy
 const yaw=atan2(x-look[0],z-look[2]),pitch=atan2(look[1]-d,hypot(x-look[0],z-look[2]))
 w.block(y,x,z,.209)
 g.cyl(x,y+.167,z,.255,.164,iron,6,27,.223)
 g.cyl(x,y+.313,z,.182,.206,bronze,6,20,.106)
 g.cyl(x,y+.752,z,.082,.916,iron,6,15,.061)
 for(let j=0;j<6;j++){
  let a=j*pi/3
  g.cyl(x+.19*cos(a),y+.253,z+.19*sin(a),.022,.033,sand,6,6)
 }
 for(let j of [0,.097,.159]){
  g.cyl(x,d-.219-j,z,.103,.049,bronze,6,21)
  g.cyl(x,d-.249-j,z,.092,.027,black,6,21)
 }
 g.cyl(x,d-.193,z,.132,.076,green,6,23)
 const swivel=w.chunk('park',q.name+' · 万向架',b=>{
  b.box(0,-.181,0,.442,.048,.157,iron,6)
  for(let s of [-1,1]){
   let X=s*.194
   b.box(X,-.081,0,.047,.183,.134,iron,6)
   b.rod(V(.112*s,0,0),V(.247*s,0,0),.082,bronze,6,17)
   b.rod(V(.239*s,0,0),V(.266*s,0,0),.053,iron,6,17)
   for(let i=0;i<5;i++){
    const p=V(.262*s,.036*cos(i*tau/5),.036*sin(i*tau/5))
    b.rod(p,P(p,.009*s,0,0),.008,bronze,6,7)
   }
  }
 },{dist:126,dynamic:true})
 const body=w.chunk('park',q.name+' · 观鸟镜',b=>{
  const barrel=(a,c,r,col,k=6,h=r)=>b.rod(V(0,0,a),V(0,0,c),r,col,k,28,h)
  barrel(.228,.079,.063,iron,6,.127)
  barrel(.079,-.224,.127,green)
  barrel(-.224,-.387,.127,teak,6,.138)
  for(let h of [.078,-.216,-.277,-.377])barrel(h,h-.018,.138,bronze)
  barrel(-.352,-.442,.14,iron)
  b.ball(0,0,-.398,.134,.134,.027,lens,1,22,14)
  b.tube(samples(24,t=>V(.127*cos(t*tau),.127*sin(t*tau),-.409)),.009,bronze,6,6,true)
  barrel(.212,.283,.059,bronze)
  barrel(.274,.354,.067,black)
  b.ball(0,0,.328,.053,.053,.014,lens,1,19,9)
  for(let j=0;j<29;j++)b.rod(V(.064*cos(j*tau/29),.064*sin(j*tau/29),.231),V(.064*cos(j*tau/29),.064*sin(j*tau/29),.281),.0035,iron,6,5)
  for(let s of [-1,1]){
   b.rod(V(.069*s,0,.136),V(.169*s,-.056,.163),.017,bronze,6,8)
   b.rod(V(.169*s,-.054,.149),V(.173*s,-.13,.271),.026,black,6,10)
  }
 },{dist:136,dynamic:true})
 const pivot=V(x,d,z)
 swivel.position.copy(pivot);body.position.copy(pivot)
 const focus=(h=yaw,v=pitch)=>{swivel.rotation.y=h;body.rotation.set(v,h,0,'YXZ')}
 focus();w.scopes.push({...q,pivot,yaw,pitch,focus})
}
function lower(w,g){
 const x=826.42,z=219.461,L=17.573,W=9.941
 // A frayed edge of bundled split canes filters lateral views from the path.
 const sail=(u,v,h=0)=>{
  let C=(u*2-1),D=(v*2-1)
  const a=x+5.707*C-.641*D*D,y=4.37+.731*C-.468*C*C+.721*sin(4.61*v+.416*u)
  return V(a,y+h,z+10.29*D+.448*C)
 }
 g.box(x,.04,z,W,.174,L,teak,4)
 g.box(x+8.492,.051,z,7.079,.176,4.78,teak,4)
 for(let j=0;j<=61;j++){
  let q=z+L*(j/61-.5)
  g.box(x,.126,q,W,.017,.013,plum,4)
  for(let side of [-1,1])g.cyl(x+4.077*side,.136,q+.066,.016,.014,iron,6,7)
 }
 for(let i=0;i<=24;i++){
  const X=x+4.973+i*.291
  g.box(X,.141,z,.016,.018,4.779,plum,4)
  if(i%5===0&&i<=15)for(let s of [-1,1]){
   g.cyl(X,.411,z+2.299*s,.088,.833,teak,4,9)
   g.cyl(X,.811,z+2.299*s,.089,.089,bronze,6,10)
  }
 }
 for(let s of [-1,1]){
  const a=V(x+5.047,.846,z+s*2.315),b=V(x+9.361,.846,z+s*2.315)
  g.rod(a,b,.054,iron,6,8)
  w.block(0,mix(a.x,b.x,.5),a.z,(b.x-a.x)*.5+.021,.09)
 }
 // Low parapet on the water, high wind break facing the trail. Two
 // continuous viewing apertures work at both seated and standing heights.
 for(let side of [-1,1]){
  const X=x+side*(W/2-.113),half=L/2
  if(side<0){
   g.box(X,.553,z,.238,.859,L,plum,4)
   for(let i=0;i<112;i++){
    let u=z-half+(i+.5)*L/112,h=.751+.054*sin(i*.819)
    g.box(X+.148,.167+h*.5,u,.096,h,.126,i%3?teak:reed,4)
   }
   for(let h of [.241,.979,2.173])g.box(X,h,z,.389,.108,L+.17,h>2?iron:oak,h>2?6:4)
   g.box(X+.109,.976,z,.523,.117,L,reed,4)
   w.block(0,X,z,.347,half)
   for(let j=-34;j<=34;j++){
    const A=z+j*.251,t=.5+.5*(A-z+.416)/10.29
    const p=sail(.087,t,-.097)
    if(p.y>2.177)g.rod(V(X,2.174,A),p,.077,j%3?reed:teak,4,7)
   }
  }else{
   for(let s of [-1,1]){
    const Z=z+s*5.517
    w.block(0,X,Z,.217,3.218)
    for(let k=0;k<44;k++){
     let A=Z+(k-21.5)*.144,H=2.989+.416*sin(.094*k+s)+.225*cos(2.138*k)
     for(let j=0;j<2;j++)g.rod(V(X-.069*j,.167,A+.054*j),V(X-.069*j+.032*sin(k),H,A+.054*j),.04,j?oak:k%3?bamboo:reed,4,6)
    }
    for(let h of [.418,1.427,2.326])g.box(X,h,Z,.137,.096,6.459,iron,6)
    g.box(X-.147,1.301,Z,.148,1.213,3.66,oak,4)
    g.box(X-.225,1.297,Z,.037,1.171,3.586,0xdeca90,28)
    // Small brass silhouettes mark the viewing side, without a sign wall.
    for(let k=-2;k<=2;k++){
     let C=Z+.61*k,J=X-.251,H=1.314+.145*sin(1.7*k)
     for(let v of [-1,1])g.tube(samples(12,t=>V(J,H+.121*sin(pi*t*.893),C+v*t*.258)),t=>.023-.021*t,iron,6,7)
    }
   }
  }
  for(let j of [-1,-.566,.53,1]){
   let a=V(X,.109,z+j*(half-.11)),p=sail(.5+side*.418,(1+(j*(half-.11)-.387*side)/10.29)*.5,-.039)
   g.rod(a,p,.111,iron,6,8)
   g.cyl(a.x,.296,a.z,.181,.373,plum,4,10)
  }
 }
 for(let side of [-1,1]){
  const Z=z+side*(L/2-.071)
  guard(g,V(x-4.821,.137,Z),V(x+4.858,.137,Z),plum,teak)
  w.block(0,x,Z,4.897,.093)
  for(let s of [-1,1]){
   const X=x+1.078*s,K=Z-.633*side
   g.box(X,.343,K,.184,.437,.502,iron,6)
   for(let i=0;i<3;i++)g.box(x,.564,K+.129*i-.126,3.371,.094,.119,reed,4)
  }
  w.block(0,x,Z-.633*side,1.686,.232)
 }
 for(let j=0;j<19;j++){
  let v=j/19,V1=(j+1)/19
  for(let i=0;i<3;i++){
   const M=(u,t,h=0)=>sail((i+u)/3,mix(v,V1,t),h)
   g.grid(5,3,(u,t)=>M(u,t),(u,t)=>i===2?0x9a7951:j%3===0&&i===0?0xd2b278:0xc6985d,4)
   for(let n=1;n<=4;n++)g.tube(samples(6,t=>M(t,n/5,.031)),.018,teak,4,5)
   if(i===2&&j%9<7)g.grid(5,3,(u,t)=>M(.041+.914*u,.04+.912*t,.091),0x1e3943,7)
  }
  g.tube(samples(20,t=>sail(t,v,-.156)),.116,teak,4,7)
 }
 for(let i=0;i<=10;i++)g.tube(samples(32,t=>sail(i*.1,t,-.077)),i%3?.074:.121,i%2?oak:iron,6,6)
 for(let s of [0,1])g.tube(samples(24,t=>sail(t,s,-.063)),.139,green,6,7)
 // The approach label is integrated into the entry beam.
 const Q=x+W/2-.093
 g.box(Q,2.957,z,.222,.136,5.916,iron,6)
 for(let side of [-1,1])g.rod(V(Q,.116,z+2.346*side),V(Q,3.2,z+2.346*side),.092,teak,4,8)
 g.way({title:'苇窗',sub:'Reed Hide',tone:'chalk'},Q+.127,2.748,z,1.916,.538,-pi/2)
 w.visits.push(({run,idle})=>{
  for(let s of [-1,1]){
   idle(x+.533*s,z+s*(L*.5-.747),0,s>0?pi:0,'sit',{h:.061},false)
   idle(x-4.064,z+4.214*s,0,-1.475,'shop')
  }
  run([[838.14,z],[832.602,z],[827.86,z]],0,2,1.679)
 })
}
function upper(w,g){
 const x=910,z=376
 // The upper hide still uses the four legs of the old intake. Uplift braces,
 // a sand-coloured ceiling and screens on the south side make the shade readable.
 const roof=(u,v,h=0)=>V(x+24*(u-.5),9.13+1.21*sin(u*pi)+1.57*(v-.5)**2+h,z+15*(v-.5))
 for(let side of [-1,1]){
  let X=x+8.94*side
  for(let s of [-1,1]){
   let Z=z+4.73*s,p=V(X,0,Z)
   g.cyl(X,.239,Z,.524,.618,iron,6,14)
   for(let y of [.596,3.974,5.367,6.181,8.18])g.cyl(X,y,Z,y<4?.468:.371,.136,bronze,6,17)
   g.rod(P(p,0,2.538,0),V(X-side*2.768,5.741,Z),.146,iron,6,7)
   g.rod(P(p,0,3.212,0),V(X,5.694,Z-2*s),.157,oak,4,8)
   const a=.5+4.73*s/15
   g.rod(P(p,0,7.9,0),roof(.5+6.28*side/24,a,-.176),.139,oak,4,7)
   g.rod(P(p,0,7.977,0),roof(.5+side*8.94/24,a,-.049),.183,teak,4,7)
  }
  for(let h of [5.507,5.623])g.box(x,h,z+4.73*side,20.879,.164,.383,iron,6)
  g.box(X,5.502,z,.322,.273,12.777,oak,4)
  g.tube(samples(32,u=>roof(u,(side+1)*.5,-.081)),.147,iron,6,8)
  for(let k=0;k<12;k++){
   let X=x+side*(2.891+.523*k)
   g.rod(V(X,6.489,z+6.216),V(X,7.16,z+6.216),.057,teak,4,6)
   g.rod(V(X,8.289,z+6.216),roof((X-x)/24+.5,.914,-.106),.088,teak,4,6)
  }
 }
 for(let j=0;j<=22;j++){
  let u=j/22
  g.tube(samples(9,t=>roof(u,t,-.158)),.064,j%3?teak:iron,4,6)
  if(j<22){
   g.grid(2,6,(t,v)=>roof((j+t)/22,v,-.071),tint(bamboo,j%3?.923:1.092),4)
   for(let t of [1,3,5])g.tube(samples(5,v=>roof((j+v)/22,t/6,-.136)),.017,bronze,6,5)
  }
 }
 for(let y of [7.118,8.324])g.box(x,y,z+6.226,19.791,.114,.197,oak,4)
 for(let s of [-1,1]){
  // Support the existing north-facing nameplate from the roof.
  let U=x+s*2.021
  g.rod(V(U,9.672,z-7.557),roof(.5+s*.091,.053,-.119),.051,iron,6,6)
 }
 g.box(x,9.562,z-7.483,5.441,1.482,.191,green,6)
 for(let t of [-1,1]){
  const p=V(x+1.82*t,.121,z-21.2),e=V(x+1.82*t,6,z-6.472)
  g.rod(P(p,0,-.213,0),P(e,0,-.214,0),.165,iron,6,7)
  for(let j=1;j<=3;j++){
   const q=lerp(p,e,j/4)
   g.cyl(q.x,q.y/2-.113,q.z,.135,q.y-.196,iron,6,9)
   g.cyl(q.x,.211,q.z,.238,.423,sand,13,10)
   w.block(0,q.x,q.z,.132)
  }
 }
 w.visits.push(({idle})=>{
  idle(908.193,381.281,6,0,'shop')
  idle(900.516,378.091,6,-1.277)
 })
}
export function birdHides(w){
 w.scopes=[]
 w.chunk('park','芦湾 · 苇窗',g=>lower(w,g),{dist:628})
 w.chunk('park','芦湾 · 鸥亭加固构造',g=>upper(w,g),{dist:528})
 w.chunk('park','芦湾 · 观鸟镜柱',g=>{for(let q of scopes)scope(w,g,q)},{dist:158})
}
