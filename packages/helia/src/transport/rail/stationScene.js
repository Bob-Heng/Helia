import {V,P,lerp,samples,path,pi,tau,abs,min,max,sin,cos,atan2,hypot,floor,rng,clamp,mix,brass,steel,gold,wood,white,cream,teal,deep} from '../../core/geo.js'
import {stationPlans,lobbyLevel as H,atAccess} from './stationMap.js'
import {frame,palette} from '../walking/access.js'
import {hallBays} from './halls.js'
const black=0x223837,satin=0xbba273,amber=0xffd698,ivory=0xe3d8bf,blue=0x264966
function approach(w,o){
 const {p,box,way}=frame(o.a),[accent,tint,metal,pale,oak]=palette[o.k]
 const side=-Math.sign(o.offset)*o.s
 const s=o.s
 const mode=o.k===0?19:o.k===2?3:23
 w.chunk('park','潮汐线 · 站前铺装 '+o.k+o.key,g=>{
  const K=o.outer?3.697:6.589,h=o.outer?.113:.092
  box(g,0,-K*.5,h-.063,10.663,K+.041,.103,pale,mode)
  for(let j=-4;j<=4;j++){
   box(g,j*1.113,-K*.5,h-.008,.016,K,.008,0x7f806d,6)
   if(j===0)for(let i=1;i<=7;i++)box(g,0,-K*i/7,h-.011,10.664,.012,.006,0xaa9e7b,6)
  }
  if(!o.outer){
   const radius=6.034,dist=20.318
   for(let t of [-1,1]){
    let W=t===side?3.875:2.316,U=3.21+W*.5
    box(g,U*t,(dist-2.73)*.5,h-.071,W,dist+2.73,.117,pale,22)
    for(let i=0;i<14;i++)box(g,U*t,i*1.426,h-.011,W,.022,.011,0x7b7966,6)
    box(g,(U+W*.5-.14)*t,(dist-2.73)*.5,h-.003,.091,dist+2.73,.014,accent,6)
   }
   box(g,0,14.778,h-.083,7.769,7.728,.141,pale,22)
   for(let i=0;i<7;i++)box(g,i*.832-2.493,14.716,h-.011,.017,7.55,.011,0x7c8161,6)
   for(let i=-1;i<=1;i++){
    box(g,side*(5.003+.089*i),8.143,h,.039,21.202,.016,0xcca251,6)
    box(g,side*3.472,-2.379+.097*i,h+.002,3.103,.043,.017,0xd6a75a,6)
   }
   for(let m=0;m<5;m++)for(let n=0;n<5;n++){
    const q=p(side*(4.843+m*.084),-2.218-n*.086,h+.021)
    g.cyl(q.x,q.y,q.z,.025,.012,0xe3bc70,6,7)
   }
   // Timber edges double as seating. No planting bed narrows the landing.
   for(let [a,b] of [[1.76,4.286],[6.371,9.304]]){
    const u=-side*5.974,v=(a+b)*.5
    box(g,u,v,.342,1.326,b-a,.522,metal,13)
    box(g,u,v,.611,1.355,b-a+.042,.091,ivory,13)
    box(g,u,v,.642,1.072,b-a-.173,.054,0x584738,4)
    for(let i=0;i<5;i++){
     let q=p(u+.12*sin(i),mix(a+.247,b-.237,i/4),.652)
     w.instance('park','shrub',q.x,.625,q.z,.714+.12*cos(1.942*i),.383*i,{dist:113})
    }
    for(let i=0;i<5;i++)box(g,u+side*(.69+i*.094),v,.536,.082,b-a-.102,.071,wood,4)
    box(g,u+side*.817,v,.424,.52,b-a-.119,.056,amber,27)
    const a0=p(u,v)
    w.block(0,a0.x,a0.z,.875,(b-a)*.5)
   }
  }
  for(let m=-1;m<=1;m++){
   let U=m===0?.62:2.691*m
   for(let j=0;j<3;j++)box(g,U,-.932-.092*j,h+.016,m===0?1.091:1.03,.029,.013,satin,6)
  }
  const lbl=side*4.397
  const v=-1.943
  box(g,lbl,v,1.851,.811,.489,3.571,metal,6)
  box(g,lbl,v,.271,.878,.568,.372,black,6)
  box(g,lbl,v,3.692,.883,.528,.179,amber,27)
  for(let t of [-1,1]){
   const loc=p(lbl,v+.262*t,3.112)
   g.way({title:o.key,code:'M1',tone:'rail'},loc.x,loc.y,loc.z,.773,.512,t===s?pi:0,null,false)
   box(g,lbl,v+t*.259,2.717,.767,.033,.036,tint,6)
   box(g,lbl,v+t*.256,1.877,.742,.031,1.075,amber,27)
   const map=p(lbl,v+.281*t,1.834)
   g.sign('@M'+o.k+(t>0?'N':'S'),map.x,map.y,map.z,.707,.213,t===s?pi:0)
   for(let j=0;j<4;j++)box(g,lbl,v+t*.281,2.059+j*.079,.49-(j%3)*.062,.036,.025,metal,6)
   for(let i=0;i<3;i++)box(g,lbl,v+t*.281,1.461+i*.068,.545-(i%3)*.062,.036,.016,metal,6)
  }
  const Q=p(lbl,v)
  w.block(0,Q.x,Q.z,.408,.237)
 },{dist:158})
}
// Low relief on the sides of the upper escalator houses. The passenger can
// read the motif from a moving stair and from the stationary ticket counter.
function frieze(w,g,b){
 const {stair,sign,d,at,k,end,port}=b
 const [accent,trim,metal,pale,oak]=palette[k]
 const Z=(end+12.26)/2,W=end-13.074,X=stair-3.341
 const p=(u,v,h)=>at(X-u*.97,Z+v,h)
 const box=(u,v,h,D,L,Y,c,m=6)=>{const a=p(u,v,h);g.box(a.x,a.y,a.z,D,Y,L,c,m)}
 const rod=(a,b,r,c,m=6)=>g.rod(p(...a),p(...b),r,c,m,8)
 const rnd=rng(k*2517+5318)
 box(-.087,0,2.296,.187,W+.384,4.565,metal)
 box(.017,0,.772,.13,W,.319,accent)
 box(.061,0,4.21,.224,W,.066,amber,27)
 box(.092,0,.898,.057,W,.042,amber,27)
 if(k===0){
  // A maritime mural of port cranes and original riveted trusses.
  for(let i=0;i<8;i++){
   let a=-W/2+i*W/8,c=a+W/8
   box(.032,(a+c)/2,2.509,.091,W/8-.11,3.03,0x705b46,19)
   rod([.198,a,.517],[.198,a,4.48],.059,trim)
   rod([.114,a,1.017],[.114,c,4.062],.035,gray())
   rod([.114,a,4.062],[.114,c,1.017],.035,gray())
   const w=rnd(.509,.886)
   rod([.258,(a+c)*.5,1.371],[.258,(a+c)*.5,3.324],.034,satin)
   rod([.258,a+.21,2.695],[.258,c-.28,3.48],.038,amber,27)
   rod([.258,c-.284,3.476],[.258,c-.284,2.129],.013,gray())
   box(.24,c-.284,2.037,.137,w,.299,accent,6)
  }
 }else if(k===1||k===2){
  for(let j=0;j<38;j++){
   const v=W*((j+.5)/38-.5),h=2.49+.619*cos(.443*j)+.4*sin(.831*j)
   box(.007,v,2.581,.091,W/38-.013,3.11,k===2?0x624a37:0x204338,4)
   box(.062,v,2.372,.061,.077,3.123,satin)
   if(k===2){
    for(let r=0;r<3;r++){
     const a=.023+j*.241-.54*r
     const q=p(.16,v+.12*sin(a),h+r*.29-.229)
     g.ball(q.x,q.y,q.z,.115,.206,.261,[0x60914f,0x9aaf66,0x408164,0xb89547][(j+r)%4],6,10,6)
    }
   }else{
    for(let r=0;r<4;r++){
     const q=p(.177,v+rnd(-.117,.117),1.342+r*.666+rnd(-.207,.197))
     g.ball(q.x,q.y,q.z,.241,.471,.437,[0x39714f,0x5b823a,0x77995a,0x326853][(r+j)%4],9,9,5)
    }
   }
  }
  for(let t of [-1,1])g.tube(samples(82,u=>p(.387,u*W-W/2,2.379+sin(tau*u*2)*.769+.307*t)),.019,amber,5,6)
 }else if(k===3){
  // Ceramic spines in the rhythm of the reference library above.
  for(let i=0;i<6;i++){
   const h=1.069+i*.513
   box(.106,0,h,.232,W,.041,oak,4)
   box(.225,0,h+.041,.024,W,.019,amber,27)
   let z=-W*.5+.097
   while(z<W*.5-.201){
    let v=rnd(.086,.213),L=rnd(.277,.46)
    box(.103,z+v*.5,h+L*.5+.019,.209,v-.016,L,[0xba834b,0xb39968,0x47585c,0x894f36,0x658978,0xddd4b7][floor(rnd(0,6))],6)
    if(rnd()>.632)box(.218,z+v*.5,h+.106,.021,v*.728,.021,satin)
    z+=v
   }
  }
  for(let v=-W/2;v<W*.5;v+=2.688)box(.238,v,2.502,.123,.096,3.054,satin)
 }else if(k===4){
  for(let i=0;i<16;i++){
   const a=.249*i
   g.tube(samples(59,t=>p(.101+.051*cos(t*8+a),W*(t-.5),1.33+.15*i+.251*sin(t*11+a)+.199*cos(t*18-a))),.041,i%4===1?0xa3d1ca:i%3?trim:0xb7b9a3,6,6)
  }
  for(let j=-4;j<=4;j++){
   const x=p(.209,j*W*.099,2.494+.501*sin(j*.947))
   g.ball(x.x,x.y,x.z,.112,.128,.117,amber,27,10,7)
  }
 }else{
  for(let i=0;i<43;i++){
   const z=W*((i+.5)/43-.5)
   const a=p(.126,z,1.047),b0=p(.179,z+.411,4.067),c=p(.492,z+.197,1.675+.899*sin(.294*i))
   g.tri(a,b0,c,i%6?i%3?trim:accent:0xecd095,6)
   g.rod(a,b0,.019,silver(),6,6)
   if(i%5===1)g.rod(a,c,.029,amber,5,6)
  }
 }
 const face=sign*pi/2
 for(let z of [-.372,.372]){
  const q=p(.434,z*W,2.32)
  g.box(q.x,q.y,q.z,.18,1.482,3.784,black,6)
  g.box(q.x,q.y-.756,q.z,.244,.054,3.837,amber,27)
  g.sign('@M'+k+(z>0?'S':'N'),q.x-.103*sign,q.y,q.z,3.656,.994,face)
  g.way({title:'潮汐线',sub:'Tide Line',code:'M1',station:'0'+(k+1),tone:'rail'},q.x-.104*sign,q.y+.586,q.z,2.094,.289,face,null,false)
 }
}
const gray=()=>0x918f7d,silver=()=>0xb7bbaf
export function stationCharacter(w){
 for(let p of stationPlans)for(let q of hallBays(p)){
  approach(w,q.port)
  w.chunk('metro',w.metro.stops[p.k].name+'站 · 当地工艺',g=>frieze(w,g,q),{station:p.k,passage:3,dist:71})
 }
}
