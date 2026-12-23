import {V,P,polar,path,lerp,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {shopFrame} from '../../world/commerce/shops.js'
const inherited={
 '1.2':[0,4.42,0xe1e5df,0x196660,'光谱廊','SPECTRUM',[[.29,4],[.54,12],[.81,5]]],
 '1.5':[1,4.1,0xca9b74,0x433b39,'科技展廊','LAB GALLERY',[[.24,0],[.52,-14.32],[.8,-12.4]]],
 '4.8':[2,3.12,0xacc5b9,0x256c55,'邻里通廊','COMMUNITY WALK',[[.19,-6],[.38,-15],[.56,-14],[.77,-3]]],
 '9.13':[3,4.33,0xab835e,0x523d38,'镜湾长廊','HOTEL ARCADE',[[.17,2],[.34,13],[.68,23],[.85,6]]],
 '5.9':[4,5.01,0x92b1ba,0x255774,'西湾影廊','GALLERY M',[[.2,7],[.43,16],[.64,11],[.76,-3]]]
}
export const windingLink=(a,b)=>!!inherited[Math.min(a,b)+'.'+Math.max(a,b)]
export function curveFor(a,b){
 const row=inherited[a.id+'.'+b.id]
 if(!row)return null
 const dx=+(a.x!==b.x),dz=1-dx
 const at=(f,s)=>V(a.x+dx*(19+106*f)-dz*s,-5,a.z+dz*(19+106*f)+dx*s)
 return path([at(0,0),at(.052,0),...row[6].map(([f,s])=>at(f,s)),at(.948,0),at(1,0)],122)
}
export function mLink(w,a,b){
 const curve=curveFor(a,b)
 if(!curve)return false
 let [id,W,c,t,title,en]=inherited[a.id+'.'+b.id],ang=a.x!==b.x?0:pi/2
 const aNode=a
 w.passages.push({a:a.id,b:b.id,curve,W})
 function offset(i,d,y=0){
  let p=curve[i],t=curve[min(122,i+1)].clone().sub(curve[max(0,i-1)]).normalize()
  return P(p,-t.z*d,y,t.x*d)
 }
 for(let p of curve)w.disk(-5,p.x,p.z,W-.29)
 w.chunk('concourse',title+' · '+a.code+'–'+b.code,g=>{
  g.strip(curve,W*2,c,id===3?4:id===2?22:23)
  for(let s of [-1,1]){
   g.strip(curve,.106,t,6,s*(W-.86),.021)
   g.grid(122,1,(u,v,i)=>offset(i,s*W,-.31+v*4.65),id===3?0x855537:id===4?0x415561:id===1?0xa86951:0xe2dfd2,id===3?4:id===1?19:13)
   for(let h of [.108,1.11,3.48])g.tube(curve.map((v,i)=>offset(i,s*(W-.04),h)),h===1.11?.059:.089,h>3?0xffecba:t,h>3?5:6,4)
   for(let i=3;i<122;i+=6)g.rod(offset(i,s*(W-.1),.05),offset(i,s*(W-.1),4.11),id===1?.151:.081,t,6,6)
   for(let r=12;r<118;r+=12){
    let p=offset(r,s*(W-.23)),q=offset(r+1,s*(W-.23)),A=atan2(q.z-p.z,q.x-p.x)+(s>0?pi:0)
    let {map,box,sign}=shopFrame(g,p,A)
    box(0,2.18,0,3.86,1.83,.115,0x553d2c,6)
    if((r===24||r===96)&&s===1)sign(0,2.21,.084,3.65,1.45,'~7 '+title+'|'+en,'#fff7cc','#265050')
    else{
     box(0,2.17,.083,3.68,1.68,.036,id%2===0?0x144a53:0x8f4637,27)
     for(let j=-5;j<=5;j++){
      let u=.295*j,x=mix(1.54,2.12,.5+.5*cos(j*.58+r))
      box(u,x,.128,.251,.17+abs(.53*sin(j*.37+r)),.024,j%2?0xcb8a4b:0xe9d196,27)
      box(u,2.784,.124,.23,.075,.02,0xffedbf,5)
     }
     let d=map(.13,2.14,.168)
     g.rod(d,P(d,-.019*sin(A),0,cos(A)*.019),.333,0xe0a75a,6,24)
    }
   }
  }
  for(let i of [0,122]){
   for(let s of [-1,1]){
    g.quad(offset(i,s*W),offset(i,s*8),offset(i,s*8,4.17),offset(i,s*W,4.17),c,13)
   }
  }
 },{dist:190})
 w.chunk('concourse',title+' · 顶',g=>{
  g.strip(curve,W*2+.47,0x414d4d,15,0,4.12)
  for(let j=-2;j<=2;j++)g.strip(curve,j%2?.18:.29,j%2?0xffedcc:id%2?wood:t,j%2?5:id%2?4:6,j*W*.33,3.955)
  for(let i=0;i<122;i+=id===1?3:6)g.rod(offset(i,W,3.84),offset(i,-W,3.84),.06,id===3?wood:c,6,5)
  if(!w.visitor)for(let i of [8,109]){
   let p=curve[i],q=curve[i+1],a=atan2(q.z-p.z,q.x-p.x)
   let info=n=>({code:n.code,title:n.name,sub:n.en,tone:id===3?'wood':'ink',dir:'up'})
   let v=offset(i,0,3.269)
   g.way(info(b),v.x,v.y,v.z,3.623,.64,a+pi/2,info(aNode))
   for(let j of [-1,1])g.rod(offset(i,j*1.31,3.57),offset(i,j*1.31,4.05),.022,steel,6)
  }
 },{dist:195,cover:true})
 return true
}

export function lightwell(w,g,x,z,i,s){
 if(i===0){
  for(let j=0;j<5;j++){
   let a=x+s*(20-j*2.2)
   const rib=t=>V(a+s*1.28*sin(t*pi),-5+sin(pi*t)*(10.8-.41*j),z+(t-.5)*29)
   g.tube(samples(28,rib),.28,j===4?brass:white,0,8)
   if(j<4)g.grid(1,27,(u,t)=>P(rib(t),-s*u*2.2,-.41*u*sin(pi*t),0),j%2?0x81b9b3:0x478685,6)
  }
 }else if(i===1){
  for(let j=-1;j<=1;j++){
   const a=x+s*(16.2+5.1*j)
   const f=(u,v)=>V(a+(v-.5)*5.3,2.43+3*sin(pi*u)+2*abs(v-.5),z-13+u*26)
   g.grid(12,5,f,j===0?0xe0c79c:0xf2e6cc,28)
   for(let k of [0,1])g.tube(samples(18,t=>f(t,k)),.148,0x826b51,6,6)
  }
  for(let k of [-1,1]){
   g.box(x+s*21.7,-.24,z+k*12.54,.35,9.76,.38,0xaf783d,6)
   w.block(-5,x+s*21.7,z+k*12.54,.24)
  }
 }else if(i===2){
  for(let j=0;j<4;j++){
   let a=x+s*(10+j*4.02)
   g.box(a,1.85,z,.42,.41,29,0x543e2c,6)
   for(let k of [-1,1]){
    g.box(a,-1.54,z+k*13.81,.49,7.29,.58,0x55413a,6)
    w.block(-5,a,z+k*13.81,.4)
    g.rod(V(a,.78,z+k*13.81),V(a,1.85,z+k*8.42),.16,0xac6542,6,6)
   }
   for(let l=-4;l<=4;l++){
    let p=V(a,1.75,z+l*3.01)
    g.rod(p,P(p,0,-1.28,0),.014,0x3b3826,6,4)
    g.cyl(p.x,.48,p.z,.35,.37,0x333d44,6,10,.156)
    g.cyl(p.x,.265,p.z,.29,.063,0xffb256,5,10)
   }
   if(j<3)for(let k=-4;k<=4;k++)g.box(a+s*2.01,1.96,z+3.33*k,4.2,.22,.19,0x795342,6)
  }
 }else if(i===3){
  for(let j=0;j<6;j++){
   let y=1.8+j*.37
   const curve=samples(38,u=>polar(V(x,y,z),19.7-j*.63,pi*(u-.5)+(s<0?pi:0),.69*sin(u*pi*3+j*.12)))
   g.tube(curve,.202,j%2===1?0xffdd99:0xaa7e4d,j%2===1?5:6,7)
  }
  for(let k of [-1,1]){
   let p=V(x+s*14,-5,z+k*12)
   for(let j of [-1,1])g.rod(p,P(p,-s*1.35*j,7.23,j*1.97),.373,0xc09155,6,8,.167)
   w.block(-5,p.x,p.z,.47)
  }
 }
}
