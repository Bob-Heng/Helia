import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const metal=0x5a5142,dove=0xf0e5cd,oak=0xb78051,pearl=0xc0b29c
// Continuous collision surface follows the slope of the visible treads.
export function flight(w,g,p,q,width=3.3,material=23,trim=metal,rail=.98){
 const dx=q.x-p.x,dz=q.z-p.z,len=hypot(dx,dz),a=atan2(dz,dx),dh=q.y-p.y,N=round(abs(dh)/.16667)
 const {map,box}=shopFrame(g,p,a)
 w.steps.push({x:p.x,y:p.y,z:p.z,y2:q.y,dx:dx/len,dz:dz/len,len,half:width*.5-.21})
 for(let j=0;j<N;j++){
  let y=(j+1)*dh/N,u=(j+.5)*len/N
  box(u,y-.18,0,len/N+.004,.37,width,dove,material)
  box(u-len/N*.44,y+.011,0,.04,.027,width-.07,oak,6)
  if(j%4===0)box(u-len/N*.506,y-.049,0,.016,.031,width-.48,0xffce78,5)
 }
 g.quad(map(0,-.3,-width/2),map(len,dh-.3,-width/2),map(len,dh-.3,width/2),map(0,-.3,width/2),pearl,material)
 for(let s of [-1,1]){
  let d=(width*.5-.074)*s
  for(let h of [rail,.24])g.rod(map(0,h,d),map(len,dh+h,d),h===rail?.063:.09,trim,6,6)
  for(let n=0;n<=N;n+=3)g.rod(map(n*len/N,dh*n/N,d),map(n*len/N,dh*n/N+rail,d),.044,trim,6,5)
  g.quad(map(0,-.34,d),map(len,dh-.34,d),map(len,dh+.08,d),map(0,.08,d),metal,6)
 }
}
export function guard(g,a,b,metal=0x81643b,post=0xc4a471){
 let d=a.distanceTo(b),count=max(1,round(d/1.62))
 for(let y of [.19,.57,1.12])g.rod(P(a,0,y,0),P(b,0,y,0),y>1?.067:.037,y>1?metal:post,6,6)
 for(let j=0;j<=count;j++){
  let p=lerp(a,b,j/count)
  g.rod(p,P(p,0,1.12,0),.063,metal,6,6)
 }
}
export function deck(w,g,x,y,z,W,D,c=pearl,k=4){
 g.box(x,y-.185,z,W,.37,D,c,k)
 g.box(x,y-.396,z,W+.08,.103,D+.08,metal,6)
 g.box(x,y-.456,z,W,.036,D,0x74503b,4)
 for(let s of [-1,1])g.box(x+s*(W/2-.09),y-.481,z,.096,.033,D,0xffc572,5)
 w.rect(y,x,z,W-.24,D-.24)
}
export function terrace(w){
 w.chunk('park','榕屿里 · 双环步廊',g=>{
  for(let z of [135.65,152.35]){
   let s=z>144?-1:1
   w.rect(6,-115.3,z,34,3.75)
   let side=z+2.175*s
   for(let [a,b] of [[-132,-128.7],[-124.9,-102],[-98.1,-94]]){
    guard(g,V(a,6,side),V(b,6,side))
   }
   for(let x of [-132,-114,-96]){
    w.instance('park','外摆 · 香草',x,6,z+s*1.354,1.23,x,{dist:112})
    w.fixture(6,x,z+s*1.354,.697)
   }
   for(let x of [-118,-109]){
    w.instance('park','bench',x,6,z-1.8*s,1,s===1?0:pi,{dist:160})
    w.block(6,x,z-1.78*s,1.22,.29)
   }
  }
  for(let x of [-126.8,-100]){
   deck(w,g,x,6,144,3.83,12.46,oak,4)
   for(let d of [-1,1])guard(g,V(x+1.86*d,6,137.91),V(x+1.86*d,6,150.09))
   w.rect(6,x,144,3.48,19.74)
   if(x===-126.8){
    for(let s of [-1,1]){
     let p=V(x+s*2.02,5.5,144)
     g.sign('~7 榕屿里|BANYAN WALK',p.x,5.25,p.z,6.26,1.21,-s*pi/2,'#fff4c7','#58482a')
    }
   }
  }
  for(let [x,z,dir,ep] of [[-144,135.75,1,-130.7],[-76,152.25,-1,-94.6]]){
   let a=x===-144?1:-1
   deck(w,g,(x+ep-2.11*a)/2,6,z,abs(ep-x)+2.11,4.39,oak,4)
   w.rect(6,(x+ep)/2,z,abs(ep-x)+7,3.94)
   let end=z-2*dir
   flight(w,g,V(x,0,end-dir*14.4),V(x,6,end),3.73,23)
   for(let t of [-1,1])guard(g,V(x+(t===dir?-1.92:2)*a,6,z+t*2.08),V(ep,6,z+t*2.08))
   guard(g,V(x-2*a,6,z-2),V(x-2*a,6,z+2))
   for(let t of [-1,1]){
    g.cyl(x+t*1.31,2.85,z,.148,5.7,metal,6,9)
    w.block(0,x+t*1.31,z,.157)
   }
  }
  // shade sails are stretched between attachment points rather than suspended over the roof
  for(let i=0;i<5;i++){
   let X=-118+i*3.31
   const f=(u,v)=>V(X+3.12*(u-.5)+.66*sin(v*pi),8.94+2.04*(v-.47)*(u-.5)+1.49*(1-sin(pi*v))+.46*sin(i),135+18*v)
   g.grid(3,14,f,i%2?0xdcb575:0xffe6b9,28)
   for(let s of [0,1]){
    g.tube(samples(18,t=>f(s,t)),.039,0x70543a,6,4)
    for(let end of [0,1]){
     let p=f(s,end)
     g.rod(p,P(p,0,1.83,end===1?2.45:-2.45),.056,metal,6,5)
    }
   }
  }
 })
}
