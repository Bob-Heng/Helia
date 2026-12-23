import {volume} from './highrise.js'
import {V,P,polar,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
// Two low plots, each accessed directly from the public realm without a tower lobby or basement.
export function shore(w,n){
 const {x,z,id}=n
 if(id===3){
  w.chunk('park','东岸循环工房 · 南北两列厂房',g=>{
   for(let [i,X,Z,W,D,h,r] of [[0,x-11,z-20,62,23,10.7,6],[1,x+8,z+11,49,20,8.2,5],[2,x-24,z+23,12,32,6,2]]){
    volume(g,X,Z,0,W,D,h,{trim:i===0?0x854329:i===1?0x9e6a43:0x435858,k:i===2?6:19,bar:.81,depth:.52,lip:.7,band:4.51,col:0x477178,space:6.36})
    w.block(0,X,Z,W/2+.63,D/2+.61)
    for(let j=0;j<r;j++){
     let a=X-W*.5+W/r*j
     let at=(u,v,e=0)=>V(a+W/r*u,h+3.96*u+e,Z+D*(v-.5))
     g.quad(at(0,0),at(1,0),at(1,1),at(0,1),0x25495f,7,0,0,3,5)
     g.quad(at(1,0,-4),at(1,1,-4),at(1,1),at(1,0),0x6a8890,1,0,0,11,1)
     for(let s of [0,1]){
      g.tri(at(0,s),at(1,s),at(1,s,-4),0xb76a42,19)
      g.rod(at(0,s),at(1,s),.18,0xc0b098,6,5)
     }
    }
    g.sign(i===0?'东岸工坊|TIDAL WORKS  •  03':i===1?'再造材料库|REUSE LAB':'木作|WOOD',X,4.14,Z+D*.5+.75,10,2.24,0,'#f9e4bb','#763c2b')
    for(let j of [-1,1]){
     let X0=X+j*W*.29
     g.box(X0,2.34,Z+D*.5+.64,W*.18,4.62,.17,0x354c4e,6)
     for(let v=0;v<10;v++)g.box(X0,.55+.42*v,Z+D*.5+.79,W*.18,.047,.06,0xb1a58e,6)
    }
   }
   for(let i=0;i<3;i++){
    let X=x-38+6*i,Z=z+11,H=23+i*6
    g.cyl(X,H*.5,Z,2.34,H,0x994f32,19,18,1.88)
    g.cyl(X,H+.08,Z,2,.21,0x342e2b,6,18)
    for(let y=4;y<H;y+=5)g.ring(X,y,Z,2.54-.46*y/H,.1,0x3e4443,6,16)
    w.block(0,X,Z,2.43)
   }
   g.box(x-3,.011,z,100,.08,85,0xb5a492,22)
  })
 }else{
  w.chunk('park','海风客运港 · 通廊与遮雨帆',g=>{
   for(let s of [-1,1]){
    let X=x-6+s*21
    volume(g,X,z,0,s<0?21:25,35,9.36,{trim:0xcbc4ab,k:13,bar:.286,depth:.5,lip:.29,space:3.3,band:5.21})
    w.block(0,X,z,s<0?11:13,18.13)
    g.way(s===1?{title:'海风客运港',sub:'Ferry Terminal',icon:'ferry',tone:'ink'}:{title:'离岛船票',sub:'Tickets',icon:'tickets',tone:'ink'},X,5.18,z+18.16,4.86,.973,0)
   }
   for(let i=-3;i<=3;i++){
    const shape=(u,v)=>V(x-6+i*11+(u-.5)*11.09,9.5+sin(pi*u)*5.24+(v**4)*(9+5*cos(i*1.23))+3.6*sin(pi*v),z+52*(v-.5)+cos(i*1.34)*5)
    g.grid(12,20,shape,i%2?0xe8ede2:0xc9dfdd,13)
    for(let j of [0,1])g.tube(samples(26,v=>shape(j,v)),.372,0xc7a05c,6,7)
    for(let j of [0,1])g.tube(samples(15,u=>shape(u,j)),.31,white,0,7)
    for(let j=0;j<6;j++){
     let p=shape(0,(.5+j)/6),q=V(p.x,0,p.z)
     g.rod(q,p,.33,white,0,7,.18)
     g.rod(P(q,0,5,0),P(p,2.7,.9,0),.14,wood,4,5)
     if(i===0||i===1||i===-3||j===0||j===5)w.block(0,q.x,q.z,.36)
    }
   }
   g.box(x-6,.01,z,89,.107,61,0xd4ccaf,22)
   g.box(212,.007,272,10,.12,62,0xba905c,4)
   for(let k of [-1,1])for(let j=0;j<4;j++){
    let X=212+k*4.44,Z=257+j*9.72
    w.instance('park','bench',X,.04,Z,1,-k*pi*.5)
    w.block(0,X,Z,.38,1.31)
   }
  })
 }
}
