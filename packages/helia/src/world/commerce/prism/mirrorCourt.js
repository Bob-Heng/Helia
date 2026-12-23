import {V,P,pi,tau,sin,cos,mix,hypot,min,max,abs,round,samples} from '../../../core/geo.js'
import {bounds,polyBlock} from '../../../core/polygon.js'
import {carve,slot} from '../../../core/carve.js'
import {poolFlight as q} from '../../layout/mallPlan.js'
import {stairFlight,stepAndRail} from '../../../transport/walking/access.js'
import {bead,rim,slab,forEdge,shopFrame,rect,roundRect,brass,cream,chalk,oak,black,glow} from '../retailKit.js'

const teal=0x246c67,clay=0xb66543,dark=0x203e3a
const west=-187.025,east=-118.825
const floor=[ [west,17.4],[-174.6,17.4],[-166,11.84],[-156.03,11.84],[-156.03,10],[-145.97,10],[-145.97,11.84],[-135.42,11.84],[-127.71,19.47],[east,19.47],[east,28.61],[-130.198,28.61],[-135.42,38.18],[-166.29,38.18],[-177.44,25.2],[west,25.2]]
const mouth=roundRect(-164.39,-137.61,15.54,36.68,6.755,8)
const deck=rect(-169.315,-132.685,10.042,39.168)
const GtoM={code:'M',title:'折光湾',sub:'Prism Bay',icon:'stairs',tone:'exit'}
const MtoG={code:'G',title:'镜池花园',sub:'Mirror pool',icon:'stairs',tone:'exit'}
// The earlier pool remains in two pieces on either side. The apron sits at
// street datum. Its opening serves two streets without entering the shop.
function groundCut(w){
 const cut=slot(-151,-.547,24.605,36.61,2.874,29.114)
 for(let m of w.chunks){
  if(m.isInstancedMesh||m.userData.citizen||m.userData.cabin)continue
  if(m.userData.layer==='land'||m.name==='镜池'||m.name==='滨水花圃与步行带'||m.name.startsWith('沿街步道'))carve(m.geometry,[cut])
 }
 w.access.inlets.push(cut)
 w.obstacles=w.obstacles.filter(o=>!(o.y===0&&o.x===-144&&o.z===24.5&&o.r>40))
 w.block(0,-177.299,24.5,7.944,11.705)
 w.block(0,-117.849,24.5,14.052,11.705)
 w.rect(0,-151,24.6,36.627,29.13)
 polyBlock(w,0,mouth)
 w.floors.push({y:-5,...bounds(floor)})
 for(const [x,z,D] of [[west,21.3,7.586],[east,24.04,8.907]])w.rect(-5,x,z,.693,D)
}
function glazedRail(w,g){
 forEdge(mouth,([x,z],[X,Z],L,a)=>{
  const down=z===36.68&&Z===36.68
  function fence(A,B){
   const l=B-A,b=shopFrame(w,g,x,0,z,a)
   b.box(A+l/2,.586,0,l,1.028,.046,0x80b6b9,25)
   for(let h of [.142,1.134,1.066])b.box(A+l/2,h,0,l,.065,.128,h===1.066?glow:brass,h===1.066?27:6)
   b.box(A+l/2,-.224,0,l,.521,.112,teal)
   b.box(A+l/2,-.473,0,l,.031,.144,glow,27)
   const n=Math.ceil(l/1.418)
   for(let i=0;i<n;i++)b.box(A+l*i/n,.586,-.024,.054,1.12,.087,brass)
  }
  if(down){fence(0,L/2-3.021);fence(L/2+3.021,L)}
  else fence(0,L)
 })
}
function colonnade(w,g){
 forEdge(floor,([x,z],[X,Z],l,a,i)=>{
  const {box,p,block}=shopFrame(w,g,x,-5,z,a)
  if(i===4||i===9||i===15)return
  block(l/2,0,l+.028,.144)
  box(l/2,2.369,0,l+.014,4.799,.147,0xc2b598,13)
  box(l/2,.228,.118,l,.336,.198,teal)
  box(l/2,3.489,.143,l,.084,.133,glow,27)
  const n=Math.ceil(l/1.267)
  for(let j=0;j<n;j++){
   box(l*(j+.5)/n,1.908,.086,l/n-.037,2.918,.056,i%3===1?0xd8b877:0xe3d9c6,i%3===1?4:23)
   box(l*(j+.5)/n,2.842,.129,l/n-.038,.253,.063,i%4===0?clay:teal,6)
  }
  if(i!==12)box(l/2,3.852,.279,l,.259,.777,oak,4)
 })
 for(let x of [-164.28,-137.72]){
  for(let z of [15.807,34.398]){
   g.cyl(x,-2.624,z,.283,4.794,0xe2d3bb,13,16,.432)
   g.cyl(x,-4.738,z,.527,.533,brass,6,16,.338)
   g.cyl(x,-.833,z,.438,.201,brass,6,16,.544)
   w.block(-5,x,z,.432)
  }
 }
 // Architectural bands widen before the public junction and change stone
 // at the interface with the private concourse.
 const line=[V(west,-4.963,21.41),V(-174,-4.963,21.41),V(-158,-4.963,21.67),V(-150,-4.963,21.815),V(-132,-4.963,23.642),V(east,-4.963,23.642)]
 for(let s of [-1,1]){
  g.strip(line,.114,brass,6,1.989*s)
  g.strip(line,.332,0x63877b,3,2.264*s)
 }
 for(let i=0;i<4;i++)g.box(-151,-4.977,10.062+i*.133,9.867,.019,.074,i===0?brass:teal,6)
}
function audience(w,g){
 stairFlight(g,q);stepAndRail(g,q)
 // The outside tiers follow the grade of the stairs. An inset tread has
 // enough depth for a seat, a foot ledge and the planted parapet behind it.
 for(let s of [-1,1]){
  const n=11
  for(let i=0;i<n;i++){
   const h=(i+1)*4.986/n,v=i*q.run/n,d=q.run/n
   const x0=2.981,x1=11.208-2.486*(i/(n-1))**3
   const x=-151+s*(x1+x0)/2,z=q.ez+v+d/2,l=x1-x0
   g.box(x,-5+h/2,z,l,h,d+.004,0xdfc9a3,13)
   g.box(x,-5+h+.033,z-.173,l-.112,.071,.542,oak,33)
   g.box(x,-5+h-.08,z-d/2-.021,l-.396,.031,.029,glow,27)
   for(let k=0;k<4;k++)g.box(x,-5+h+.073,z-.174+(k-1.5)*.126,l-.142,.024,.111,k%2?0xbc864c:0xae7440,33)
   if(!i||i===n-1||!(i%3)){
    const side=-151+s*(x1+.132)
    g.box(side,-5+h*.5+.14,z,.89,h+.258,d+.024,teal,6)
    g.box(side,-5+h+.274,z,.841,.038,d-.084,0x396348,9)
    w.instance('park','shrub',side,-5+h+.29,z,.864,s*i,{retail:'PB',dist:97})
   }
  }
  for(let side of [2.956,11.803]){
   const pt=(i,v)=>V(-151+s*side,-4.608+i*4.99+v,q.ez+q.run*i)
   if(side<3){
    g.rod(pt(0,.692),pt(1,.747),.038,brass,6,7)
    for(let j=0;j<=8;j++)g.rod(pt(j/8,-.097),pt(j/8,.706),.036,brass,6,5)
   }
  }
  const X=-151+s*9.283
  for(let a of [-1,1])g.box(X+a*2.397,1.714,37.046,.109,3.623,.136,brass,6)
  g.box(X,3.166,37.046,5.184,.281,.416,oak,4)
  g.way(GtoM,X,2.731,37.064,4.062,.619,0,MtoG)
  for(let j of [-1,1])w.block(0,X+j*2.397,37.046,.113)
 }
 w.block(-5,-151,31.945,12.138,5.991)
}
function lamp(w,g,x,z,r,s){
 const a=s*.27
 g.cyl(x,-4.693,z,r,.574,0xdfc7a4,13,24,r+.048,.593)
 g.cyl(x,-4.305,z,r+.074,.21,oak,33,24,r+.133,.593)
 g.cyl(x,-4.191,z,r-.261,.086,0x436249,9,24,r-.348,.558)
 for(let i=0;i<10;i++){
  const t=i*tau/10
  w.instance('concourse',i%3?'shrub':'flowers',x+(r-.431)*cos(t),-4.113,z+(r*.394)*sin(t),.735,i,{dist:72,retail:'PB'})
 }
 w.instance('concourse','tree'+(s>0?1:3),x,-4.094,z,.788,a,{retail:'PB',dist:123})
 polyBlock(w,-5,roundRect(x-r,x+r,z-r*.612,z+r*.612,r*.591))
}
function deckFurniture(w,g){
 for(let s of [-1,1]){
  const x=-151+s*18.287
  for(let z of [18.4,31.559]){
   g.box(x,.161,z,.562,.33,10.943,chalk,13)
   g.box(x,.357,z,.562,.074,10.862,brass,6)
   w.block(0,x,z,.27,5.486)
  }
  const X=-151+s*15.184
  // Alternating narrow and deep PV louvres cast a second, granular scale
  // of shadows on the pool walk.
  for(let z of [13.76,24.76,35.71]){
   const o=V(X+s*.96,.074,z)
   g.rod(o,P(o,s*.209,4.652,0),.182,brass,6,9,.104)
   w.block(0,o.x,z,.213)
   for(let dz of [-1,1])g.rod(P(o,0,2.784,0),P(o,-1.158*s,4.802,1.499*dz),.071,brass,6,7)
  }
  for(let i=0;i<8;i++){
   const r=i/7
   let pts=samples(30,t=>V(X+s*(r-.5)*(6.112+.685*cos(4*pi*t)),4.71+.756*sin(t*pi)+.675*sin(pi*r),12.58+t*24.448))
   g.tube(pts,.057,brass,6,6)
   g.tube(pts.map(p=>P(p,0,-.067,0)),.019,glow,27,5)
  }
  for(let i=0;i<32;i++){
   const v=(u,a)=>V(X+s*(u-.5)*(6.112+.685*cos(4*pi*a)),4.743+.756*sin(a*pi)+.675*sin(pi*u),12.58+a*24.448)
   g.grid(8,1,(u,t)=>v(u,(i+.837*t)/32),i%3?0x416975:0xa8d5d3,i%3?7:25)
  }
 }
}
export function poolCourt(w){
 groundCut(w)
 w.chunk('concourse','镜水阶庭 · 公共横街',g=>{
  slab(g,-4.989,floor,[],0xe6d6bd,23,.349)
  slab(g,-.454,floor,[mouth],cream,13,.245,0xe3d2b7,13,teal)
  colonnade(w,g)
  lamp(w,g,-162.48,17.39,2.355,-1)
  lamp(w,g,-139.377,17.373,2.30,1)
  if(!w.visitor)g.way({code:'M1',title:'千叶市集',sub:'Canopy Market',dir:'right',tone:'exit'},-150.993,-1.813,12.096,4.046,.748)
 },{mall:true,retail:'PB',court:true,dist:163})
 w.chunk('park','镜水阶庭 · 弦月台阶',g=>{
  slab(g,.064,deck,[mouth],0xe7d3b6,23,.418,chalk,13,brass)
  glazedRail(w,g)
  audience(w,g)
  deckFurniture(w,g)
 },{mall:true,retail:'PB',court:true,dist:271})
}
