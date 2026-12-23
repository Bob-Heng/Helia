import {ShapeUtils,Vector2} from 'three'
import {V,P,pi,tau,sin,cos,hypot,atan2,abs,min,max,mix,round,samples} from '../../core/geo.js'
import {bounds,polyBlock,perimeter} from '../../core/polygon.js'
import {sill} from '../../core/carve.js'
import {frame,stairFlight,stepAndRail} from '../../transport/walking/access.js'
import {prism,atriumSteps} from '../layout/mallPlan.js'
export const chalk=0xeee9da,cream=0xf0d7aa,oak=0xb87547,
 brass=0xac8358,pale=0xdbbc8c,glow=0xffedc2,black=0x243339,
 inkBlue=0x25283d,plum=0x55356a,soda=0x70d5ed,melon=0xfa7666,peach=0xffd28f
export const rect=(a,b,c,d)=>[[a,c],[b,c],[b,d],[a,d]]
export const roundRect=(a,b,c,d,r,n=6)=>perimeter(rect(a,b,c,d),r,n).pts
export const circle=(x,z,r,d=r,n=48)=>Array.from({length:n},(_,i)=>[x+cos(i*tau/n)*r,z+sin(i*tau/n)*d])
export function forEdge(poly,fn){
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],dx=b[0]-a[0],dz=b[1]-a[1]
  fn(a,b,hypot(dx,dz),atan2(dz,dx),i)
 }
}
// Coordinates on a shopfront. U runs along the front, V points towards the aisle.
export function shopFrame(w,g,x,y,z,a=0){
 const c=cos(a),s=sin(a)
 const p=(u,h,v)=>V(x+u*c-v*s,y+h,z+u*s+v*c)
 const box=(u,h,v,W,H,D,col,k=6,t=0)=>{
  const q=p(u,h,v)
  g.box(q.x,q.y,q.z,W,H,D,col,k,a+t)
 }
 const sign=(msg,u,h,v,W,H,fg,bg,back=false)=>{
  const q=p(u,h,v)
  g.sign(msg,q.x,q.y,q.z,W,H,a+(back?pi:0),fg,bg)
 }
 const way=(msg,u,h,v,W,H,back=false,r=null)=>{
  const q=p(u,h,v)
  g.way(msg,q.x,q.y,q.z,W,H,a+(back?pi:0),r)
 }
 const block=(u,v,W,D=W,t=0)=>{
  const q=p(u,0,v)
  if(abs(s)<.0001&&t===0)w.block(y,q.x,q.z,W*.5,D*.5)
  else if(abs(c)<.0001&&t===0)w.block(y,q.x,q.z,D*.5,W*.5)
  else polyBlock(w,y,rect(-W*.5,W*.5,-D*.5,D*.5).map(([i,j])=>[q.x+i*cos(a+t)-j*sin(a+t),q.z+i*sin(a+t)+j*cos(a+t)]))
 }
 return {p,box,sign,way,block}
}
// The same loops define the rendered slab edge, opening trim and walkable boundary.
// Keeping holes as loops also avoids the coplanar seams of rectangular infill.
export function slab(g,y,poly,holes,col,k=23,h=.334,soffit=chalk,f=13,edge=brass){
 const loops=[poly,...holes],v=loops.flat()
 const [contour,...voids]=loops.map(r=>r.map(([x,z])=>new Vector2(x,z)))
 const faces=ShapeUtils.triangulateShape(contour,voids)
 const points=v.map(([x,z])=>V(x,y,z))
 const bottom=v.map(([x,z])=>V(x,y-h,z))
 for(const [a,b,c] of faces){
  g.tri(points[a],points[c],points[b],col,k)
  if(h)g.tri(bottom[a],bottom[b],bottom[c],soffit,f)
 }
 if(h)for(let ring of loops)forEdge(ring,([x,z],[X,Z])=>{
  g.quad(V(x,y,z),V(X,y,Z),V(X,y-h,Z),V(x,y-h,z),edge,6)
 })
}
export function rim(g,poly,y,dy,col,k=6){
 forEdge(poly,([x,z],[X,Z])=>g.quad(V(x,y,z),V(X,y,Z),V(X,y+dy,Z),V(x,y+dy,z),col,k))
}
export function bead(g,poly,y,r,c,k=6,n=6){
 g.tube([...poly,poly[0]].map(([x,z])=>V(x,y,z)),r,c,k,n,true)
}
export function glazedEdge(g,poly,y,trim=brass,light=glow){
 rim(g,poly,y+.112,.994,0x83b9bf,25)
 bead(g,poly,y+.096,.093,trim)
 bead(g,poly,y+1.143,.046,trim)
 bead(g,poly,y-.219,.037,light,27,5)
 let prev=2
 forEdge(poly,([x,z],[X,Z],l,a,i)=>{
  if(prev>1.9){
   g.rod(V(x,y+.128,z),V(x,y+1.138,z),.017,trim,6,5)
   prev=0
  }
  prev+=l
 })
}
export const stairHole=q=>rect(q.x-3.012,q.x+3.012,min(q.z,q.ez)-.016,max(q.z,q.ez)+.016)
export const storey=(p,y)=>{
 const i=p.levels.indexOf(y),[code,title,en]=p.index[i]
 return {p,i,y,code,title,en,layer:y<0?'concourse':'park',
  H:(p.levels[i+1]??y+(p===prism?4.82:11.93))-y,
  qs:atriumSteps.filter(q=>q.y===y&&q.code===p.code)}
}
export function elevator(w,p){
 const {lx:x,lz:z}=p
 w.lifts.push({id:p.code,name:p.name,x,z,r:3.48,levels:[...p.levels].reverse(),
  portal:y=>({x,z:z+2.882,tx:p.x,tz:p.z,eye:2.35}),
  directory:p.levels.map((y,i)=>({y,code:p.index[i][0],title:p.index[i][1]}))})
}
export function landing(w,g,t){
 const {p,H,code,title,en,y}=t,{lx:x,lz:z}=p
 const bay=p===prism,tone=bay?black:inkBlue,trim=bay?pale:soda,accent=bay?oak:plum
 const {box}=shopFrame(w,g,x,y,z)
 box(0,(H-.073)*.5-.049,0,3.51,H-.073,2.79,tone,13)
 w.block(y,x,z,1.764,1.409)
 sill(g,x,y,z+1.608,0,x,z)
 box(0,1.37,1.415,2.24,2.744,.118,accent,bay?4:6)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)box((1.192+j*.144)*s,H*.5,1.424,.081,H-.111,.081,j===0?trim:accent,bay?4:6)
  box(.958*s,1.282,1.512,.087,2.607,.081,trim)
  box(1.745*s,H*.5,0,.084,H-.248,2.656,accent,bay?4:6)
  box(1.806*s,H*.5,1.273,.022,H-.291,.037,trim,27)
 }
 box(1.357,1.317,1.51,.238,.589,.086,tone)
 for(let s of [-1,1])g.cyl(x+1.36,y+1.311+s*.124,z+1.558,.051,.049,trim,27,8)
 box(0,2.646,1.523,2.14,.051,.136,trim,27)
 const wayTone=bay?'bronze':'ink'
 g.way({title:'客梯',sub:'Lifts',code,icon:'lift',tone:wayTone},x,y+2.994,z+1.551,2.673,.524)
 g.way({code,title,sub:en,tone:wayTone},x,y+2.298,z-1.432,3.254,.642,pi)
}
// On intermediate floors the guard continues down as the glass escalator
// return. Only the top has a closed end. The bottom seals the undercroft.
export function flights(w,g,t){
 const {qs,p,y}=t,trim=p===prism?brass:inkBlue,wash=p===prism?glow:soda
 for(let q of qs){
  let {box,way}=frame(q),L=q.run
  stairFlight(g,q);stepAndRail(g,q)
  for(let s of [-1,1]){
   box(g,s*3.036,L*.5,.561,.045,L,1.052,0x8cbec6,25)
   box(g,s*3.028,L*.5,-.108,.132,L,.438,trim)
   for(let d of [1.136,1.053,.124])box(g,s*3.03,L*.5,d,.09,L,.053,d===1.053?wash:trim,d===1.053?27:6)
   for(let i=0;i<=6;i++)box(g,s*3.024,i*L/6,.557,.037,.057,1.148,trim)
  }
  if(!q.above){
   box(g,0,L,.554,6.044,.062,1.135,0x95bcb9,25)
   for(let d of [.121,1.146])box(g,0,L,d,6.105,.115,.083,trim)
   w.block(y,q.ex,q.ez,3.047,.072)
  }
  if(!q.below){
   box(g,0,L*.5,-q.depth-.147,6.04,L,.23,trim,13)
   for(let s of [-1,1]){
    g.quad(V(q.x+s*3.006,q.end,q.z),V(q.x+s*3.006,q.y-.222,q.z),V(q.x+s*3.006,q.end+.184,q.ez),V(q.x+s*3.006,q.end,q.ez),trim,13)
   }
   box(g,0,.025,-q.depth*.5,6.047,.091,q.depth-.315,trim)
   w.block(q.end,q.x,(q.ez+q.z)/2,3.014,L/2-.007)
  }
  const lower=p.index[t.i-1],tone=p===prism?'bronze':'ink'
  for(let dir of [-1,1]){
   if(dir===1&&!q.above)continue
   const [code,title,en]=dir===1?p.index[t.i+1]:lower
   const v=dir>0?L+.798:-.798
   way(g,{code,title,sub:en,tone,icon:'stairs'},0,v,2.974,3.571,.539,dir>0)
   for(let s of [-1,1])box(g,s*1.417,v,(3.193+t.H-.213)/2,.023,.023,t.H-3.406,trim)
  }
 }
}
