// Saw the curved decks along the same cross-sections used for navigation.
// A darker carrier under each span is visible through the open drainage joints.
import {V,P,S,lerp,sin,cos,pi,rng,tint,min,max,round,floor,atan2} from '../../core/geo.js'
import {trail} from '../streets/boulevards.js'

const origin=[2,0,1,1,2,1,1,1,1,0]
const heart=[0xa07350,0xb58a61,0x986d4b,0xb9926d,0x9f7854,0x996647,0xaa7b52,0x966746,0xb68e66,0x9a6c4c]

function offset(points,j,d,dy){
 const p=points[max(0,j-1)],q=points[min(points.length-1,j+1)]
 const a=atan2(q.z-p.z,q.x-p.x)
 return P(points[j],-sin(a)*d,dy,cos(a)*d)
}
// Sample the long axis of the scan along the length of each cut piece.
// Joints interrupt the grain and neighbouring boards take different strips.
function plank(b,l,u,v,h,c,key){
 const s=((key*123.7654)%1),t=((key*47)%13+.106)/13
 const length=l.distanceTo(u)/2.86
 b.quad(l,u,v,h,c,S.deckBoard,s,t,s+length,t+.058)
}
function rivet(g,p,r,c){
 const n=g.k.length,N=V(0,1,0)
 for(let j=0;j<6;j++){
  let a=pi*j/3
  g.point(P(p,r*cos(a),0,r*sin(a)),N,c,6)
 }
 for(let i=2;i<6;i++)g.i.push(n,n+i,n+i-1)
}

export function timberTrail(w,g,route,W,index){
 const shade=heart[index],r=rng(38962+index*3421)
 const y=.058+.026*origin[index],face=.018
 const points=trail(w,g,route,W,0x583c28,4,y,0)
 const flow=w.paths.at(-1)
 flow.tread=y+face
 const stats=w.stats.boardwalk??={routes:0,span:0,boards:0,fasteners:0}
 stats.routes++
 const width=W-.318
 const edge=(j,u,dy=face)=>offset(points,j,(u-.5)*width,dy)
 for(const side of [-1,1]){
  const d=side*W*.5
  // Exposed end-grain, coping and a recessed guide line only 27 mm wide.
  const outside=points.map((_,i)=>offset(points,i,d,face))
  g.grid(1,points.length-1,(u,t,k,j)=>P(outside[j],0,-u*(y+face-.002),0),0x60412d,4)
  g.strip(points,.185,0x61442f,4,d-side*.073,face+.003)
  g.strip(points,.028,0xeed194,5,d-side*.13,face+.005)
  g.strip(points,.018,0xaf8056,6,d-side*.036,face+.004)
 }
 // Each segment is divided into a whole number of planks. Joint positions
 // follow the tangent bisector, so the outside board edge grows in bends.
 let run=0,chainage=0,items=[],len=0
 const details=()=>{
  if(!items.length)return
  w.chunk('park','芦湾 · 栈道收边与沉头钉',b=>{
   for(const [l,u,a,c,fix] of items){
    const B=P(l,0,-.006,0),C=P(u,0,-.006,0)
    b.quad(B,C,u,l,tint(c,.63),4)
    if(fix)for(let t of [.017, .983]){
     const p=P(lerp(l,u,t),a.x,.002,a.z)
     rivet(b,p,.0135,0x4c4239)
     rivet(b,P(p,0,.0017,0),.0087,0xb59a74)
     stats.fasteners++
    }
   }
  },{dist:48,noShadow:true})
  items=[];len=0
 }
 w.chunk('park','芦湾 · 耐候木面层 '+(index+1),b=>{
  for(let i=1;i<points.length;i++){
   const D=points[i].distanceTo(points[i-1])
   const n=max(1,round(D/.232)),d=.0055/D
   const a=edge(i-1,0),a1=edge(i-1,1),z=edge(i,0),z1=edge(i,1)
   for(let j=0;j<n;j++){
    const front=j/n+d,back=(j+1)/n-d
    const l=lerp(a,z,front),u=lerp(a1,z1,front),v=lerp(a1,z1,back),h=lerp(a,z,back)
    const variation=.984+.041*sin(.21*chainage+index)+.021*sin(.73*chainage)
    const tone=tint(r()<.098?0xa38766:shade,variation*r(.906,1.089))
    if(W>4.83){
     const centre=run%3===1?.429:.571,s=.005/width
     const f=lerp(l,u,centre-s),rear=lerp(h,v,centre-s)
     const e=lerp(l,u,centre+s),end=lerp(h,v,centre+s)
     plank(b,l,f,rear,h,tone,run*2)
     plank(b,e,u,v,end,tint(tone,r(.953,1.067)),run*2+1)
     stats.boards+=2
    }else{
     plank(b,l,u,v,h,tone,run)
     stats.boards++
    }
    const off=h.clone().sub(l).multiplyScalar(.39)
    items.push([l,u,off,tone,true])
    run++
    chainage+=D/n
   }
   len+=D
   if(len>48)details()
  }
 },{dist:714})
 details()
 stats.span+=chainage
 return [flow.detour?flow.pts.map(([x,z])=>V(x,y,z)):points,W]
}

export function trailLantern(w){
 w.template('芦湾 · 木路灯',g=>{
  // Shield the waterside completely. Light exits down the path-facing side.
  const stem=0x805135,zinc=0x3c4540,honey=0xb68a5a
  g.cyl(0,.096,0,.173,.16,0x76685b,13,12,.155)
  g.cyl(0,.213,0,.143,.126,zinc,6,12)
  g.cyl(0,.606,0,.121,.81,stem,4,14,.116)
  g.cyl(0,.944,0,.14,.079,zinc,6,16)
  g.cyl(0,1.072,0,.098,.179,zinc,6,16)
  const shell=(u,v,rv,y,h=0)=>V(rv*cos(pi*u),y+v*h,rv*sin(pi*u))
  g.grid(15,2,(u,v)=>shell(u,v,.132,.982,.173),0xffe09a,5)
  g.grid(15,2,(u,v)=>shell(u+1,v,.138,.976,.194),zinc,6)
  for(let a of [.12,.5,.88]){
   const p=shell(a,0,.135,1.069)
   g.cyl(p.x,p.y,p.z,.012,.183,zinc,6,5)
  }
  for(let j of [0,1,2])g.cyl(0,1.011+j*.061,0,.153,.016,zinc,6,16,.144)
  g.cyl(0,1.164,0,.166,.041,honey,6,21,.17)
  g.cyl(0,1.205,0,.178,.054,zinc,6,24,.146)
  g.cyl(0,1.234,0,.119,.009,0x203350,7,21)
  for(let j of [-1,1]){
   g.cyl(j*.138,.162,0,.018,.032,honey,6,6)
   g.rod(V(j*.092,.892,.055),V(j*.119,.892,.087),.016,honey,6,7)
  }
 })
 w.trailLamps=[]
}
