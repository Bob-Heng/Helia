import {V,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt} from '../../core/geo.js'
import {lift} from '../architecture/architecture.js'
export function lookout(w){
 const x=27,z=-22,y=165,m=-44.5
 const l={name:'日轮观景台',x,z,levels:[165,0],id:'R',r:7,landings:[V(12.48,y,m),V(x,0,z)]}
 w.lifts.push(l)
 w.block(0,x,z,3.92)
 w.chunk('park','日轮塔 · 观景专梯',g=>{
  lift(g,x,z,0,'R','日轮观景台','OBSERVATORY  /  165 M',3.44)
  g.cyl(x,4.88,z,5.31,.51,cream,0,32,5.5)
  g.cyl(x,5.23,z,5.03,.24,pine,9,32)
  g.ring(x,4.83,z,5.42,.088,gold,5)
  for(let i=0;i<10;i++){
   let p=polar(V(x,0,z),4.53,pi*i*.2)
   w.instance('park','shrub',p.x,5.14,p.z,.96,i,{dist:170})
  }
  for(let s of [-1,1]){
   let p=V(x+s*3,4,z)
   g.tube([p,P(p,0,1.11,-2),P(p,s*1.18,2.67,-4),P(p,0,3.38,-6.5)],.49,white,0,8)
  }
  g.cyl(x,.03,z,9.68,.1,0xd7c598,3,38)
  g.band(x,.092,z,7.9,8.07,brass,6,32)
 })
 w.chunk('sky','R · 日轮观景廊',g=>{
  const r=33,rz=.37
  g.cyl(0,y-.44,m,r,.85,white,0,72,r,rz)
  g.cyl(0,y-.004,m,r-.22,.037,0xefd6ac,3,72,r-.22,rz)
  g.cyl(0,y+4.99,m,r,.73,cream,0,72,r-.66,rz)
  g.ring(0,y-.44,m,r+.06,.158,gold,5,72,rz)
  g.ring(0,y+4.52,m,r-.65,.102,gold,5,72,rz)
  g.ring(0,y+4.56,m,r-5,.094,white,5,72,rz)
  g.ring(0,y+4.57,m,r-9,.13,wood,4,72,rz)
  for(let i=0;i<48;i++){
   let a=tau*i/48,p=V((r-.39)*cos(a),y,m+(r-.39)*rz*sin(a))
   g.cyl(p.x,y+.64,p.z,.072,1.28,brass,6,6)
   if(i%4===0&&abs(p.x)>7){
    g.cyl(p.x,y+2.35,p.z,.18,4.7,white,0,9,.32)
   }
  }
  for(let h of [.15,.57])g.ring(0,y+h,m,r-.39,.036,h>1?brass:steel,6,72,rz)
  lift(g,12.48,m,y,'R','观景廊','OBSERVATORY',3.28)
  for(let r of [3,4,5,6])g.band(0,y+.035,m,r,r+.096,brass,6,64)
  g.cyl(0,y+.47,m,2.62,.92,teal,0,40,2.9)
  g.cyl(0,y+.98,m,3,.13,white,0,48)
  g.cyl(0,y+1.07,m,2.9,.081,0x64abb0,6,48)
  g.box(0,y+1.18,m,3.6,.15,3.6,lime,2)
  for(let i of [-1.2,-.4,.4,1.2])for(let j of [-1.2,-.4,.4,1.2]){
   let h=.35+.43*(1.7-abs(j))+.11*sin(i*6)
   g.cyl(i,y+1.24+h*.5,m+j,.132,h,white,0,9,.089)
  }
  for(let s of [-1,1])g.rod(V(s*.17,y+1.25,m-.12),V(s*.05,y+2.78,m-.12),.118,gold,6,8,.014)
  for(let s of [-1,1]){
   g.sign(s===1?'南  ·  海湾与剧场|S   /   MIRROR BAY':'北  ·  学苑与风场|N   /   CAMPUS',0,y+3.99,m+10.15*s,5.22,.84,s===1?pi:0)
   let p=V(-11,y,m+s*4)
   g.cyl(p.x,y+.38,p.z,1.87,.76,wood,4,22)
   g.cyl(p.x,y+.82,p.z,1.76,.14,leaf,9,22)
   w.instance('sky','tree1',p.x,y+.81,p.z,.433,2.3*s)
   w.block(y,p.x,p.z,1.92)
   w.instance('sky','bench',-6,y,m+s*5,1,s===1?0:pi)
   w.block(y,-6,m+s*5,1.33,.46)
  }
 })
 w.chunk('sky','观景廊全景护栏',g=>{
  g.grid(96,1,(u,v)=>V(32.64*cos(u*tau),y+v*1.29,m+12.08*sin(u*tau)),0x90ced2,14,true)
 },{mat:'pane',noShadow:true})
 w.block(y,0,m,3.01);w.block(y,12.48,m,3.79)
 w.rect(y,0,m,31.52,19.55);w.rect(y,0,m,20,21.48);w.rect(y,0,m,9.4,23.62)
}
