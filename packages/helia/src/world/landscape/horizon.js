import {relief} from './terrain.js'
import {V,P,polar,rng,samples,lerp,white,cream,wood,steel,gold,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,floor,round,smooth} from '../../core/geo.js'
// The island basin opens to the south. Shoreline, skyline and ridge line are modelled at three distinct depths.
const n=(a,k=1)=>sin(a*5*k+2.9*k)*.51+sin(a*7*k+2.21)*.32+sin(a*17*k-.84*k)*.173
const ocean=a=>smooth(clamp((sin(a)-.574)*5.3))
export const coast=a=>1576+92*n(a)+68*n(a,3)+29*n(a,7)+13*n(a,19)+4*n(a,45)+668*ocean(a)
const steel0=0x406575
export function horizon(w){
 const r=rng(13584)
 relief(w,coast,ocean)
 w.distantQuays=[]
 w.chunk('offshore','北湾 · 远岸聚落',g=>{
  function building(x,z,y,W,D,H,A,colour,kind=1){
   const local=(u,v,d)=>V(x+u*cos(A)-d*sin(A),y+v,z+u*sin(A)+d*cos(A))
   for(let s of [-1,1]){
    let w=W*.5,d=D*.5
    g.quad(local(-w,0,d*s),local(w,0,d*s),local(w,H,d*s),local(-w,H,d*s),colour,kind,0,0,W*.52,H/3.57)
    g.quad(local(w*s,0,d),local(w*s,0,-d),local(w*s,H,-d),local(w*s,H,d),tint(colour,.841),kind,0,0,D*.52,H/3.57)
   }
   g.box(x,y+H,z,W+.68,.76,D+.68,r()>.5?0x75827b:0x5e685c,6,A)
  }
  const village=rng(814739)
  const clusters=[-.259,.139,.481,.816,2.43,2.846,3.17,3.812,4.38,4.746,5.083,5.497]
  for(let [j,theta] of clusters.entries()){
   let span=r(4,13),scale=r(.758,1.14),bay=coast(theta)-68,axis=theta+pi*.5+village(-.09,.09)
   const centre=polar(V(),bay,theta),n0=r(.31,1.)
   function place(u,v){return P(centre,u*cos(axis)+v*sin(axis),0,u*sin(axis)-v*cos(axis))}
   let length=span*36.61+13
   // Fill the landward edge. Interrupted seawalls, ferry stages, shade trees
   // and smaller shop houses step down to each waterfront.
   const deck=(u,v,H,W,D,Y,col,k)=>{
    const p=place(u,v)
    g.box(p.x,Y,p.z,W,H,D,col,k,axis)
   }
   const sills=[0x9c7962,0x796852,0x51646a,0xc4ae8a,0x935938]
   const slabs=[0x555b5b,0x877263,0x4f6564,0x416f73,0x625658]
   w.distantQuays.push({r:length*.5,dx:cos(axis),dz:sin(axis),xblock:centre.x*cos(axis)+centre.z*sin(axis),zblock:centre.x*sin(axis)-centre.z*cos(axis)})
   const fill=0x766f5c,wall=0x675c50
   deck(0,117,7,length,416,-1.529,fill,20)
   deck(0,164,7.01,length*1.063,325,-1.56,0x406141,9)
   for(let q=-length/2+19;q<length/2;q+=42.5){
    let d=village(5,42)
    deck(q,-89-d*.48,6.01,42.84,d+4,-1.42,wall,20)
    deck(q,-91-d,.42,42.69,2.1,1.666,0xb6a68a,13)
    if(village()<.16){
     deck(q,-100-d,.845,9.1,34.21,.23,0x835441,4)
     deck(q,-115-d,2.42,11.1,8,2.06,0x99694a,4)
     deck(q,-115-d,.633,12.9,9.9,3.549,0x3e625c,6)
     let p=place(q+5,-115-d)
     g.cyl(p.x,4.5,p.z,.192,9,0xebdcb2,6,5)
     g.cyl(p.x,8.86,p.z,.459,1.01,0xff7536,5,5)
    }else if(d>23){
     const a=place(q,-83-d*.5)
     let H=village(4.37,12.07)
     building(a.x,a.z,1.57,30,d*.53,H,axis,slabs[j%5])
     deck(q,-83-d*.5,.93,31.5,d*.55,1.99+H,sills[j%5],13)
    }
    for(let i=0;i<3;i++){
     let p=place(q-12+i*13,-89-d+4),D=village(2.61,5.33)
     g.ball(p.x,3.726,p.z,D+1.16,D,D*.927,tint(0x365638,village(.8,1.42)),9,5,3)
    }
   }
   for(let q=-length/2+10;q<length/2;q+=26.38){
    let t=105+village(-9.3,7),p=place(q,t),H=village(8.17,28.13)
    building(p.x,p.z,1.97,20.8,19.4,H,axis,slabs[(j+2)%5])
    if(village()<.7)deck(q,t,1.18,14,9.84,H+2.517,sills[j%5],6)
   }
   for(let q=0;q<span;q++){
    for(let l=0;l<4;l++){
     if(r()>.806)continue
     let p=place((q+.5-span*.5)*36.6+r(-1.4,1.4),l*42-58)
     let h=min(154,7+scale*(6+11*l+58*n0*r()+26*r())*(1.-.093*abs(q-span*.5)))
     if(l===0)h*=village(.373,.789)
     if(l===2&&q===floor(span*.5)&&j%3===1)h*=1.68
     let w=r(13,27),d=r(16,31)
     let col=[steel0,0x879390,0x577381,0x707573,0x41787e,0x8a7e64,0x755e4e][floor(r(0,7))]
     building(p.x,p.z,1.9,w,d,h,axis,col)
     if(h>62||r()>.59){
      let t=place((q+.5-span*.5)*36.6,l*42-58)
      building(t.x,t.z,h+2,w*r(.34,.73),d*r(.54,.79),r(4,27),axis,col)
     }
     if(village()<.57){
      let t=place((q+.5-span*.5)*36.6,l*42-58)
      g.box(t.x,h+2.846,t.z,w*.71,1.37,d*.546,0x304c58,7,axis)
      if(village()<.25)g.cyl(t.x,h+7.96,t.z,.203,11.3,cream,6,6,.096)
     }
     const trim=r()>.5?0xa69271:0xa5b7ae
     if(h>25){
      let v=j%3===0?3:2
      for(let t=1;t<=v;t++)g.box(p.x,2+h*t/v,p.z,w+.85,.95,d+.85,trim,6,axis)
      if(q%3!==0)for(let a of [-1,1]){
       let b=place((q+.5-span*.5)*36.6+a*w*.32,l*42-58-d*.5)
       g.box(b.x,2+h*.5,b.z,1.41,h,2.27,trim,0,axis)
      }
     }
    }
   }
   let quay=place(0,-86)
   g.box(quay.x,2.56,quay.z,length+1,1.29,2.4,cream,13,axis)
   for(let k=-length/2+7;k<length/2;k+=r(7,15)){
    let p=place(k,-81)
    g.ball(p.x,5.5,p.z,r(5,9),r(3.6,6.73),4,0x3e6841,9,5,3)
    if(r()>.51)g.cyl(p.x,4.81,p.z,.294,6,0xffbf75,5,5)
   }
  }
 })
}
