// Planting follows the measured bays of each curved balcony. Guardrails and
// irrigation troughs are independent of the tapered curtain wall behind them.
import {V,P,S,lerp,rng,tint,samples,pi,tau,sin,cos,abs,min,max,hypot,round,floor} from '../../core/geo.js'
const bronze=0xb8925c,bark=0x66513c,blue=0x536660,cedar=0x946035,green=0x637d48
function trailPlant(w,k){
 w.template('塔院 · 花蔓'+k,g=>{
  const r=rng(64191+53*k)
  const foliage=[0x426831,0x507239,0x3b704b][k]
  for(let l=0;l<6;l++){
   let phase=r(0,tau),reach=r(.382,1.493),x=r(-.579,.579),dx=r(-.284,.37)
   const p=t=>V(x+t*dx+.054*sin(t*6+phase),-.04+.23*sin(t*4.27)-t*t*reach,.22+.314*sin(t*pi*.891)+.299*t)
   g.tube(samples(7,p),.011,bark,4,4)
   for(let i=1;i<=9;i++){
    let o=p(i/9),a=phase+i*2.399,w=r(.073,.149),c=tint(foliage,r(.69,1.48))
    let tip=P(o,cos(a)*.266,r(-.174,.071),sin(a)*.266)
    let m=lerp(o,tip,.52)
    for(let s of [-1,1])g.tri(o,P(m,s*w*sin(a),.021,-s*w*cos(a)),tip,c,9)
    if(k!==1||r()>.179)continue
    g.tri(P(tip,-.077,0,0),P(tip,.035,.107,.013),P(tip,.061,0,.084),r()>.5?0xf4974a:0xe9c66a,16)
   }
  }
 })
}
export function balcony(w,node,g,at,lip,j,count,N){
 const {id}=node,hospital=id===2,library=id===10
 const v=j/count,rand=rng(id*866+1929*j)
 if(!w.protos.has('塔院 · 花蔓0'))for(let i=0;i<3;i++)trailPlant(w,i)
 const tone=library?0xa77245:hospital?0x9eaeab:0x90663f
 const floorPt=(u,h=0,r=.967)=>P(lip(u,r),0,h,0)
 const rail=[...samples(N,u=>floorPt(u,1.048))]
 // Fine revolving blades in groups shade the south and west reading windows.
 if(j<count){
  for(let i=0;i<N;i++){
   const u=i/N
   const p=at(u,v,.054,.061),q=at(u,(j+1)/count,.054,-.061)
   g.rod(p,q,.083,library?0x413d34:hospital?blue:0x554f49,6,7)
   for(let t of [1/3,2/3]){
    let U=u+t/N
    const l=t=>lerp(at(i/N,t),at((i+1)/N,t),U*N-i)
    g.rod(l(v),l((j+1)/count),.034,0x515758,6,5)
   }
   let a=at(u,v,.087,2.69),b=at((i+1)/N,v,.087,2.69)
   g.rod(a,b,.054,tone,6,6)
   if(library&&i%3!==2&&sin(u*tau+v*2.019)+.32*sin(i*2.412)>-.384&&cos(i*.899+j*.833)>.11){
    const depth=rand(.25,.483)
    for(let t of [.125,.375,.625,.875]){
     const line=(f,d)=>lerp(at(u,f,.08+d),at(u+1/N,f,.08+d),t+d*.19)
     const A=line(v,0),B=line(v,depth),C=line((j+1)/count,depth),D=line((j+1)/count,0)
     g.quad(A,B,C,D,i%2?cedar:bronze,4)
     g.rod(B,C,.031,bronze,6,5)
    }
   }
  }
 }
 if(library&&j===count)return
 g.tube(rail,.049,bronze,6,6)
 for(let i=0;i<N;i++){
  const p=rail[i],q=rail[i+1]
  for(let t of [0,.5]){
   let head=lerp(p,q,t)
   g.rod(head,P(head,0,-.981,0),.032,blue,6,6)
  }
 }
 if(j>=count)return
 for(let k=0;k<(library?4:3);k++){
  let f=library?4:3,u=(k+j*.137)/f+rand(.002,.037)
  let steps=round(rand(library?3:4,library?7:9)),a=round(u*N)/N
  for(let i=0;i<steps;i++){
   let A=a+i/N,B=a+(i+1)/N
   let p=floorPt(A,.127,.923),q=floorPt(B,.127,.923)
   const len=hypot(q.x-p.x,q.z-p.z)
   const m=lerp(p,q,.5),angle=Math.atan2(q.z-p.z,q.x-p.x)+pi
   const pos=(t,h,r=0)=>{
    let p=floorPt(A,h,.923+r),q=floorPt(B,h,.923+r)
    return lerp(p,q,t)
   }
   const H=.739+.066*cos(j+k*.81)
   g.box(m.x,m.y+H/2-.083,m.z,len+.114,H,.824,tone,library?4:13,angle)
   g.box(m.x,m.y+H-.007,m.z,len+.176,.104,.875,bronze,6,angle)
   g.box(m.x,m.y+H+.063,m.z,len+.144,.055,.79,green,2,angle)
   if((i+j+k)%6===2&&len>2.26){
    const t=pos(.5,.907,-.161)
    w.instance('towers','tree'+floor(rand(0,4)),t.x,t.y,t.z,rand(.239,.313),angle,{dist:271})
   }
   for(let t=.465;t<len;t+=.879){
    let b=pos(t/len,.894)
    w.instance('towers','shrub',b.x,b.y,b.z,rand(.615,1.337),angle+rand(-.66,.66),{dist:305,show:true})
    if(rand()>.53){
     let e=pos(t/len,.923,.039)
     w.instance('towers','塔院 · 花蔓'+floor(rand(0,3)),e.x,e.y,e.z,rand(.742,1.145),-angle,{dist:262,show:true})
    }
   }
  }
 }
}
