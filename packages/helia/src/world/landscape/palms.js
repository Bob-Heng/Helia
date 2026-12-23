import {V,P,polar,lerp,samples,rng,pi,tau,cos,sin,min,max,tint} from '../../core/geo.js'
// Pinnate coastal palms. A tapered midrib carries separate, folded leaflets.
// The woody skirt is kept below the crown so the dead fronds can cast fine shadows.
export function palm(g,series,distant=false){
 const r=rng(807699)
 const axis=u=>V(.52*u*u+.082*sin(pi*u),-.16+8.16*u,.117*sin(tau*u))
 const top=axis(1),N=distant?6:51
 g.grid(distant?7:12,N*2,(u,v,i,j)=>{
  let ring=(.019+.007*cos(37.5*j))*(j%2)
  return polar(axis(v),.224-.076*v+.089*(1-v)**16+ring,tau*u,.024*sin(2*tau*u+v*19))
 },(u,v,i,j)=>tint(j%2?0x74604a:0x988466,.936+.091*cos(j*.316)),21,true)
 for(let i=0;i<22;i++){
  const a=i*2.39996
  let p=polar(top,.128,a,-.263-.459*(i/22)),q=polar(top,.327,a,-.16-.494*(i/22))
  if(!distant)g.rod(p,q,.117,i%3?0x625038:0x876445,21,6,.066)
  if(i%2===0){
   let t=polar(top,.407,a,-.739+r(-.111,.054))
   if(!distant)g.ball(t.x,t.y,t.z,.108,.149,.121,i%3?0x948242:0x9a5d23,0,7,5)
  }
 }
 for(let j=0;j<18;j++){
  const i=j<14?series:r
  const a=2.4*j,h=i(1,3.4),d=i(2.5,4.35)
  const height=j>14?-.64+j*.029:h-1.986
  const reach=j>14?d*.59:d
  const base=j>14?-.301:j<4?.181:-.04
  const lift=j<4?1.57:j>14?.156:.793
  const arc=t=>polar(top,reach*t,a+.061*sin(pi*t),base+t*height+lift*sin(pi*t)-.984*t*t)
  const mid=j>14?0x836336:j%3?0x607534:0x416446
  g.tube(samples(distant?6:13,arc),u=>.052-.043*u,tint(mid,1.18),9,distant?3:6)
  const count=j>14?17:26
  for(let k=0;k<count;k++)for(let s of [-1,1]){
   let u=.087+.911*(k+(s===1?.362:.074))/count
   let w=(.219+.741*sin(pi*u)**.683)*r(.894,1.087)*(j>14?.733:1)
   let b=a+s*(.903+.162*sin(3*u)+r(-.124,.122)),p=arc(u)
   let tip=polar(p,w,b,-w*(.464+r(-.113,.427)))
   let m=polar(lerp(p,tip,.547),.042,b+s*pi/2,.174*w)
   let q=P(m,0,.023,0),D=r(.034,.068)
   let col=tint(j>14?0x987443:j%3?0x658336:0x367452,r(.69,1.173))
   if(distant){
    // Keep the individual leaves and the arc of the crown. The central
    // fold and its two narrow facets are smaller than a pixel this far out.
    g.tri(p,polar(m,D*1.51,b+pi/2),tip,col,9)
    g.tri(p,tip,polar(m,D*1.51,b-pi/2),tint(col,.866),9)
    continue
   }
   for(let v of [-1,1]){
    let k=polar(m,D,b+v*pi/2)
    g.quad(p,k,tip,q,v>0?col:tint(col,.866),9)
   }
  }
 }
}
