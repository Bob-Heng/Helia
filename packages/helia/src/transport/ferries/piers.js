import {bayConnections} from './waterbus.js'
import {V,P,polar,path,samples,lerp,tint,pi,tau,sin,cos,min,max,abs,mix,hypot,atan2,sqrt,round,smooth,clamp} from '../../core/geo.js'
import {ports,legs,berthFor,seaLevel} from './bayline.js'
import {guard} from '../../world/architecture/deck.js'
import {buoy} from './berths.js'
import {ferries} from './tern.js'
const al=0xbec5b9,slate=0x283030,warm=0xf7d391,ivory=0xece7d6,steel=0x788785,iron=0x334442,moss=0x34635f,ink=0x203c3b,
 bronze=0xbb8c52,linen=0xd9cab0,teak=0xab7247,walnut=0x755136,red=0xb45332,signal=0xffd089

function rail(g,a,b,c,step=1.965){
 let n=Math.max(1,round(a.distanceTo(b)/step))
 for(let h of [.203,.521,.837,1.152]){
  g.rod(P(a,0,h,0),P(b,0,h,0),h>1?.065:.026,h>1?teak:c,h>1?4:6,8)
 }
 for(let j=0;j<=n;j++){
  let p=lerp(a,b,j/n)
  g.cyl(p.x,.677,p.z,.068,1.135,c,6,8)
  g.cyl(p.x,.175,p.z,.131,.163,c,6,8)
  g.ball(p.x,1.237,p.z,.079,.079,.079,bronze,6,8,5)
  if(j%4===0){
   g.cyl(p.x,1.338,p.z,.092,.153,warm,27,9)
   g.cyl(p.x,1.431,p.z,.121,.053,c,6,9)
  }
 }
}
function stem(w,g,p){
 const {x,z,width,edge,start,span,id}=p
 const L=z-2.91-edge+2.39,c=id===2?walnut:id===1?steel:iron
 // Complete the existing landward walk and give the footbridge a continuous surface.
 const link=V(x,.07,start),end=V(x,.07,edge+.31)
 let B=id===1?11.81:id===0?8.17:3.71
 const walk=(u,t,h=0)=>P(lerp(link,end,t),(u-.5)*mix(B,width,t),h,0)
 g.grid(1,1,(u,v)=>walk(u,v),id===0?0xb39370:0xb18456,id===0?24:4)
 for(let s of [0,1])g.rod(walk(s,0),walk(s,1),.051,bronze,6,6)
 for(let s of [-1,1]){
  g.rod(walk(.5,0,.01).add(V(s*.318,0,0)),walk(.5,1,.01).add(V(s*.318,0,0)),.026,linen,6,5)
  let X=x+s*(width*.5+.01)
  if(id===0)for(let v of [319,331]){
   g.cyl(X,.811,v,.116,1.624,iron,6,11)
   g.cyl(X,1.671,v,.198,.164,signal,27,12)
   g.cyl(X,1.756,v,.224,.051,iron,6,12)
   w.block(0,X,v,.211)
  }
 }
 const from=edge-2.368,to=z-3
 g.box(x,-.146,.5*(from+to),width,.481,to-from,teak,4)
 w.rect(0,x,.5*(from+to),width-.996,to-from+1.77)
 w.paths.push({pts:[[x,start],[x,to+.241]],width:B})
 for(let k=0;k<round(L/.421);k++){
  const t=from+.418*k
  g.box(x,.093,t,width,.013,.017,walnut,4)
 }
 for(let s of [-1,1]){
  let u=x+(width*.5-.114)*s
  g.box(u,-.253,.5*(from+to),.217,.701,L+.294,c,6)
  rail(g,V(u,.096,from),V(u,.096,to),c)
  w.fixture(0,u,(from+to)*.5,.118,(to-from)*.5)
  g.box(u-.188*s,.113,.5*(from+to),.119,.034,L,bronze,6)
  g.box(u-.369*s,.118,.5*(from+to),.038,.019,L,linen,6)
  for(let j=0;j<5;j++){
   let a=V(u-.389*s,.076,mix(from,z-3.53,j/4))
   g.cyl(a.x,-1.662,a.z,.32,3.12,c,6,12)
   g.cyl(a.x,-.667,a.z,.394,.244,bronze,6,12)
   if(j<4)g.rod(P(a,0,-2.54,0),P(a,0,-.423,L/4),.121,steel,6,6)
  }
 }
 let A=span/2
 g.box(x,-.183,z,span,.532,6.006,id===2?0x97724c:0x96603e,4)
 w.rect(0,x,z,span-1.036,5.128)
 for(let j=0;j<round(span/.527);j++){
  let u=x-A+(j+.5)*.527
  g.box(u,.087,z,.017,.012,5.914,walnut,4)
 }
 for(let s of [-1,1]){
  const X=x+s*(A-.132)
  g.box(x,-.529,z+s*2.786,span,.396,.373,c,6)
  rail(g,V(x+(width*.5-.114)*s,.09,z-2.911),V(X,.09,z-2.911),c)
  rail(g,V(X,.09,z-2.911),V(X,.09,z+2.862),c)
  for(let h of [-.653,-1.241])g.box(x,h,z+s*2.816,span,.167,.34,ink,6)
  for(let j=0;j<=round(span/3.608);j++){
   let U=mix(x-A+.39,x+A-.39,j/round(span/3.608))
   g.cyl(U,-1.498,z+s*2.371,.278,2.764,c,6,11)
   g.box(U,-.532,z+s*2.968,.394,1.059,.181,slate,6)
  }
  g.box(x,.103,z+s*2.228,span-.581,.031,.089,0xdfb766,6)
  buoy(g,V(X-.103*s,.846,z-1.172),s===1?pi/2:-pi/2)
 }
 w.paths.push({pts:[[x-A,z],[x+A,z]],width:6})
 const stops=id===1?[0,1]:[id===2?1:0]
 let left=x-A+.133
 for(let k of stops){
  const U=berthFor(id,k)
  rail(g,V(left,.09,z+2.86),V(U-1.493,.09,z+2.86),c)
  gate(w,g,p,k)
  left=U+1.493
 }
 rail(g,V(left,.09,z+2.86),V(x+A-.133,.09,z+2.86),c)
}
function gate(w,g,p,k){
 const {x,z,id}=p,U=berthFor(id,k),dest=ports[id+(id===k?1:-1)]
 const color=id===0?red:id===1?ivory:moss
 for(let s of [-1,1]){
  const u=U+1.538*s
  g.box(u,1.989,z+2.841,.181,3.819,.182,color,6)
  g.box(u,.986,z+2.691,.319,1.827,.352,ink,6)
  for(let j=0;j<4;j++)g.box(u,.312+j*.105,z+2.478,.247,.06,.038,steel,6)
  g.box(u,1.693,z+2.487,.217,.16,.051,0x8ae6b9,5)
  g.box(u,1.343,z+2.401,.204,.299,.232,slate,6)
  g.box(u,1.422,z+2.272,.171,.087,.044,warm,27)
  // Sliding half-gates open only during the matching berth's dwell.
  const panel=w.chunk('park','湾线 · 候船栅',b=>{
   b.box(0,.644,0,1.446,1.036,.089,ink,6)
   for(let j=-6;j<=6;j++)b.box(j*.108,.603,-.049,.071,.812,.039,teak,4)
   b.box(0,1.164,0,1.512,.091,.149,bronze,6)
   b.box(0,1.049,-.079,1.394,.034,.05,signal,27)
   b.box(s*.709,.645,0,.05,1.128,.149,iron,6)
  },{dynamic:true,dist:333})
  w.ticks.push(()=>{
   const f=w.ferries[k],t=((f.phase+(id===k?0:legs[k].interval))%(2*legs[k].interval)+2*legs[k].interval)%(2*legs[k].interval)
   const opening=t<legs[k].interval?f.open:0
   panel.position.set(U+(.743+1.681*opening)*s,0,z+2.402)
  })
 }
 g.box(U,3.759,z+2.791,3.713,.177,.326,iron,6)
 g.box(U,3.87,z+2.509,3.996,.087,1.231,color,6)
 w.block(0,U,z+2.612,1.674,.363)
 g.way({title:'往'+dest.name,sub:dest.en,code:'F1',tone:'ink'},U,3.428,z+2.683,2.918,.638,pi,{title:p.name,sub:p.en,code:'F1',station:p.code,tone:'chalk'})
 g.box(U,.084,z+3.1,2.921,.189,.582,al,6)
 for(let j=-4;j<=4;j++)g.box(U+j*.311,.189,z+3.058,.053,.023,.483,bronze,6)
}
function shelter(w,g,p){
 const {id,x,z,width,edge,start}=p
 const C=id===0?red:id===1?ivory:teak,metal=id===1?ink:iron
 const N=id===1?6:5,a=width*.5-.826,far=z-3.934,near=far-(id===2?13.64:17.432)
 const ridge=(u,v,h=0)=>{
  // Silo-side warehouse roof, asymmetric oyster shell, timber bird hide.
  let H=id===0?4.257+1.985*(1-abs(u)):id===1?4.661+1.353*u*u+1.359*v*v+1.417*sin(2.51*v)*u:
     4.571+.793*u+.672*(1-u*u)+.187*sin(v*pi)
  return V(x+u*(width*.5+.528),H+h,mix(near,far,v)+u*u*(id===1?1.678:0))
 }
 for(let j=0;j<=N;j++){
  const t=j/N
  for(let s of [-1,1]){
   const q=ridge(s*a/(width*.5+.528),t,-.164),f=V(q.x,.096,q.z)
   const z=f.z
   g.rod(f,q,id===0?.122:.107,C,id===2?4:6,10)
   g.cyl(f.x,.308,z,.199,.461,metal,6,10)
   g.cyl(f.x,.611,z,.131,.121,bronze,6,10)
   g.rod(P(q,0,-1.258,0),ridge(.35*s,t,-.149),.083,C,id===2?4:6,8)
   g.rod(P(q,0,-.796,0),ridge(s,t,-.19),.073,C,id===2?4:6,7)
   if(id===0)for(let x of [-1,1])g.box(q.x+x*.091,(q.y+.13)*.5,z,.052,q.y-.091,.264,iron,6)
   w.block(0,q.x,z,.166)
  }
  let arch=v=>ridge(v*2-1,t,-.113)
  g.tube(samples(28,arch),.139,C,id===2?4:6,7)
  if(id===0){
   let a=arch(.106),b=arch(.894)
   g.rod(P(a,0,-.379,0),P(b,0,-.379,0),.068,iron,6,5)
   const pt=(u,s)=>s?arch(u):P(lerp(a,b,(u-.106)/.788),0,-.379,0)
   for(let i=0;i<14;i++){
    let u=.106+i*.788/14
    g.rod(pt(u,i%2),pt(u+.788/14,1-i%2),.055,iron,6,5)
   }
  }
 }
 // Ridge lights and rain gutters beneath the skin.
 for(let i of [-1,1]){
  g.tube(samples(21,t=>ridge(.986*i,t,-.051)),.137,bronze,6,8)
  g.tube(samples(21,t=>ridge(.517*i,t,-.242)),.082,metal,6,7)
  g.tube(samples(21,t=>ridge(.517*i,t,-.331)),.054,signal,27,6)
  for(let k of [0,1]){
   let src=ridge(.985*i,k,-.051),f=ridge(i*a/(width*.5+.528),k,-.098)
   g.tube([src,P(src,0,-.345,0),P(f,.214*i,-.618,0),V(f.x+.214*i,.213,f.z)],.067,bronze,6,8)
  }
 }
 if(id===2){
  for(let j=0;j<=36;j++)g.tube(samples(12,t=>ridge(j/18-1,t)),.082,j%4?0xac7a4a:0xd8ac74,4,6)
  // Reed screen on the exposed side retains framed views of the salt pool.
  for(let j=0;j<23;j++){
   const Z=mix(near+.151,(near+far)/2,j/22)
   g.box(x+a+.042,1.439,Z,.117,2.71,.119,teak,4,.351)
  }
  for(let y of [.392,2.732])g.box(x+a+.076,y,mix(near,far,.251),.123,.151,(far-near)*.52,iron,6)
  g.grid(6,4,(u,v)=>ridge(u*2-1,v,-.052),0xd5c6a3,28)
 }else{
  const n=id===1?8:6
  for(let k=0;k<n;k++)for(let j=0;j<N;j++){
   let u=k/n*2-1
   const position=(a,b,h=0)=>ridge(u+a*2/n,(j+b)/N,h)
   const sun=id===0?(k<3&&j!==0):k>3&&(k+j)%4<3
   g.grid(4,3,(a,b)=>position(a,b,-.031),id===0?0x8d6444:0xf0e5ce,id===0?4:28)
   if(sun){
    g.grid(4,5,(a,b)=>position(.025+.95*a,.018+.964*b,.048),0x203e56,7)
    for(let i of [.25,.5,.75])g.tube(samples(5,t=>position(i,t,.059)),.016,al,6,4)
   }
   g.tube(samples(4,t=>position(0,t,.056)),.053,al,6,6)
   g.tube(samples(4,t=>position(t,0,.042)),.047,al,6,6)
  }
 }
 // Two-sided station blade; plain exit face towards disembarking passengers.
 const mount=near+.032
 g.way({code:'F1',title:p.name,sub:p.en,station:p.code,icon:'ferry',tone:'ink'},x,3.121,mount,2.926,.632,pi,
  {tone:'exit',title:id===1?'海风客运厅':id===0?'造物中庭':'湿地栈道',sub:id===1?'Terminal':id===0?'Craft hall':'Wetland',dir:'up'})
 for(let i of [-1,1])g.rod(V(x+i*1.33,3.274,mount+.037),ridge(i*1.33/(width*.5+.528),0,-.027),.023,iron,6,7)
 if(id===1){
  for(let [s,k,d] of [[-1,0,'right'],[1,2,'left']]){
   const target=ports[k],u=x+2.436*s
   g.way({title:target.name,sub:target.en,tone:'chalk',dir:d,icon:'ferry'},u,3.313,z-6.416,3.891,.624,pi)
   for(let j of [-1,1]){
    const dx=u+1.417*j-x
    g.rod(V(x+dx,3.602,z-6.36),ridge(dx/(width*.5+.528),.858,-.118),.032,iron,6,7)
   }
  }
 }
 // Coordinated timber benches, protected clear path down the middle.
 for(let side of [-1,1]){
  const U=x+side*(a-.632)
  for(let j of [1,3]){
   const Z=mix(near,far,(j+.5)/N)+(id===1?.87:0)
   for(let m of [-1,1]){
    g.box(U,.331,Z+m*.84,.517,.504,.143,iron,6)
    g.rod(V(U+.183*side,.327,Z+m*.84),V(U+.329*side,.999,Z+m*.84),.056,metal,6,5)
   }
   for(let i=0;i<4;i++)g.box(U+(i-1.5)*.133,.584,Z,.124,.078,2.438,teak,4)
   for(let i=0;i<3;i++)g.box(U+(.232+i*.047)*side,.742+i*.117,Z,.089,.104,2.438,teak,4)
   w.block(0,U,Z,.322,1.233)
   const shift=side===1?-.53:.443
   w.visits.push(({idle})=>{
    if(id!==2||side===1)idle(U-side*.054,Z+shift,0,side<0?pi/2:-pi/2,'sit',{h:.098},false)
   })
  }
 }
 w.visits.push(({idle,run})=>{
  for(let side of [-1,1]){
   let Q=side<0?0:1
   if(id===0&&Q||id===2&&!Q)continue
   let u=berthFor(id,Q)
   for(let [i,k] of [[-1,-.17],[1,-.43],[2,.64],[3,-.32]])idle(u+side*i*1.211,z+k,0,-side*.411,'idle')
  }
  const gap=id===1?2.811:1.577
  run([[x,start+3.81],[x,edge-1.4],[x,z-4.81]],0,id===1?11:6,gap)
 })
}
export function bayTransit(w){
 ferries(w)
 if(w.visitor)bayConnections(w)
 for(const p of ports){
  w.chunk('park',p.name+' · 候船廊',g=>{stem(w,g,p);shelter(w,g,p)},{dist:975})
 }
}
