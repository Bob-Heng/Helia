import {V,P,polar,rng,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import {trimShadows} from '../../transport/roads/rightway.js'
import {nodes,pavilions,axis} from '../layout/plan.js'

// Inset shaded bases put small objects in contact with the paving even when the sun is hidden.
export function groundShadows(w){
 let groups=new Map()
 function add(layer,x,y,z,r,d=r,k=17){
  if(!groups.has(layer))groups.set(layer,[])
  groups.get(layer).push({x,y,z,r,d,k})
 }
 for(let o of w.obstacles){
  let {x,y,z,r,d}=o
  if(y===0){
   if(o.planes||d>5&&r>6)continue
   if(r>4&&d===0)add('park',x,.091,z,r*1.46)
   else if(r<5)add('park',x,.076,z,r*2.15+.24,(d||r)*2+.3)
  }else if(y===18||y===32||y===165)add('sky',x,y+.04,z,r*1.83,(d||r)*1.67)
  else if(y===-5)add('concourse',x,y+.037,z,r*1.89,(d||r)*1.71)
  else if(y===-12)add('garage',x,y+.046,z,r*1.92,(d||r)*1.68)
  else if(y===-29)add('metro',x,y+.062,z,r*1.84,(d||r)*1.72)
 }
 for(let obj of w.protos.get('lamp').locs)add('park',obj.x,.067,obj.z,6.47,6.47,18)
 for(let n of nodes){
  for(let a=0;a<8;a++){
   let p=polar(V(n.x,0,n.z),8.5,a*pi/4)
   add('park',p.x,.067,p.z,5.89,5.89,18)
  }
 }
 for(let [x,z] of pavilions)add('park',x,.094,z,12,12,18)
 for(let [layer,items] of groups)trimShadows(w,w.chunk(layer,'铺地光影',g=>{
  for(let {x,y,z,r,d,k} of items)g.quad(V(x-r,y,z-d),V(x+r,y,z-d),V(x+r,y,z+d),V(x-r,y,z+d),white,k)
 },{mat:'shade',noShadow:true}))
}

function greenhouses(w){
 w.chunk('park','东岸种苗温室',g=>{
  for(let m of [-1,1]){
   if(w.visitor&&m===1)continue
   let x=210+11*m,z=-24
   const dome=(u,v)=>V(x+8.4*cos(pi*u),sin(pi*u)*(7.4+sin(v*pi)*2.21),z+39*(v-.5))
   g.grid(15,26,dome,0x569e8b,1,false,18)
   for(let k=0;k<=13;k++)g.tube(samples(18,t=>P(dome(t,k/13),0,.08,0)),.149,white,0,6)
   for(let j=1;j<8;j++)g.tube(samples(14,t=>P(dome(j/8,t),0,.09,0)),.092,j%2?white:brass,0,5)
   for(let j of [0,1]){
    g.grid(16,1,(u,v)=>V(x+8.4*cos(u*pi),sin(pi*u)*7.4*v,z+(j-.5)*39),teal,10)
    g.sign(m===1?'育 苗 圃|SEED HOUSE':'屋 顶 菜 园|FRESH HARVEST',x,3.29,z+(j-.5)*39.41,5.38,1.16,j===1?0:pi)
   }
   w.block(0,x,z,8.51,19.58)
  }
 })
}
function courts(w){
 w.chunk('park','西湾球场',g=>{
  for(let i of [-1,1]){
   let x=-212+i*12,z=158
   g.box(x,.063,z,23,.14,38,0x4f9983,13)
   g.box(x,.136,z,15,.01,28,0xbf6650)
   for(let s of [-1,1]){
    g.box(x+7.5*s,.15,z,.146,.027,28,white)
    g.box(x,.15,z+14*s,15,.027,.15,white)
    g.box(x,.15,z+11*s,5,.023,6,0x336464)
    g.band(x,.179,z+8*s,1.79,1.91,white,0,26)
    let base=V(x,0,z+15*s)
    g.rod(base,P(base,0,3.54,0),.121,deep,0,7)
    g.rod(P(base,0,3.43,0),P(base,0,3.43,-1.8*s),.101,white,0,7)
    g.box(x,3.48,z+13.23*s,1.85,1.15,.096,cream)
    g.ring(x,3.05,z+12.9*s,.265,.04,0xff6411,6,12)
    w.block(0,base.x,base.z,.19)
   }
   g.band(x,.172,z,1.71,1.83,white,0,22)
   g.box(x,.15,z,15,.022,.12,white)
  }
 })
}
function market(w){
 const n=nodes[9],x=n.x,z=n.z
 w.chunk('towers','千叶 · 螺旋遮阳带',g=>{
  for(let j=0;j<3;j++){
   let wave=(v,u)=>polar(V(x,26,z),26+1.13*sin(tau*v*1.5)+2.4*u,tau*(1.3*v+j/3),46*v+u*1.5)
   g.grid(72,2,(v,u)=>wave(v,u),white)
   g.grid(72,1,(v,u)=>P(wave(v,1),0,-1.21*u,0),white)
   g.tube(samples(86,t=>P(wave(t,1),0,-1.21,0)),.21,brass,6,6)
   for(let i=0;i<15;i++){
    let t=i/15,p=wave(t,0)
    g.rod(p,P(p,(x-p.x)*.44,-2,(z-p.z)*.44),.25,cream,0,6)
    let q=wave(t,.35)
    w.instance('towers','shrub',q.x,q.y+.06,q.z,1.8,t*6,{dist:224})
   }
  }
 })
}
function library(w){
 let x=72,z=72
 w.chunk('towers','穹顶图书馆 · 星图穹顶',g=>{
  let p=(u,v)=>polar(V(x,64.35,z),26.4*cos(v*pi/2),tau*u,19*sin(v*pi/2))
  // The equatorial belt is clear. A deep photovoltaic cap shades the stacks.
  g.grid(72,12,(u,v)=>p(u,.314+.653*v),0x38617a,7,true,24,6)
  w.chunk('towers','星图阅览厅 · 环窗',b=>b.grid(96,8,(u,v)=>p(u,.314*v),0x91b6af,25,true,24),{mat:'pane'})
  for(let j=0;j<24;j++){
   g.tube(samples(18,v=>P(p(j/24,v),0,.15,0)),.188,j%4===0?brass:white,0,6)
   let f=u=>polar(V(x,23.84,z),27.4-.51*u,tau*j/24+.26*sin(pi*u),40.94*u)
   if(j%2===0)g.tube(samples(25,f),.317,white,0,8)
  }
  for(let j=0;j<6;j++){
   let p1=p(0,j/6)
   g.ring(x,p1.y+.116,z,p1.x-x,.178,j===0?gold:white,j===0?5:0,50)
  }
  g.cyl(x,83.39,z,4.16,.75,white,0,28)
  g.cyl(x,83.89,z,3.64,.34,0x277886,7,24)
 })
}
function coastalWind(w){
 w.chunk('park','滨海供能 · 太阳花园',g=>{
  for(let sign of [-1,1])for(let k=0;k<4;k++){
   const x=sign*(86+40*k),z=302
   g.cyl(x,4,z,.35,8,white,0,12,.25)
   g.cyl(x,.42,z,.86,.83,brass,6,10)
   w.block(0,x,z,.89)
   for(let j=0;j<10;j++){
    let p=(u,v)=>polar(V(x,8,z),.62+v*8,tau*j/10+(u-.5)*.58*(1-.66*v**4)+v*.22,2.18*sin(v*pi*.65)-1.1*v)
    g.grid(3,6,p,0x325e7a,7)
    g.tube(samples(8,t=>p(0,t)),.054,white,0,5)
    g.tube(samples(8,t=>p(1,t)),.054,white,0,5)
    g.rod(V(x,5.8,z),p(.5,.56),.1,cream,0,6)
   }
   g.ball(x,8.34,z,1.27,.89,1.27,gold,6,10,5)
  }
 })
}
export function landmarks(w){
 greenhouses(w);courts(w);market(w);library(w);coastalWind(w)
}
