import {V,P,polar,lerp,path,samples,rng,S,white,cream,brass,pine,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot} from '../../core/geo.js'
import {terminals} from '../../world/layout/delta.js'
import {deck,guard,flight} from '../../world/architecture/deck.js'
import {lift} from '../../world/architecture/architecture.js'
import {boutique} from '../../world/commerce/shops.js'
const copper=0xb57842,black=0x37393a,ivory=0xded6bc,burgundy=0x9d4831
export function stations(w){
 for(let {x,z,id,code,name,en} of terminals){
  const east=id===17,y=10.2,W=east?90:144,D=east?26:30,c=east?0xd2e0de:0xbd854e,col=east?0x427e80:0x90482c
  w.lifts.push({x,z,id:code,name,levels:[y,0,-29],r:8.86})
  w.block(0,x,z,5.83);w.block(y,x,z,5.83)
  w.chunk('park',name+' · 地面站厅',g=>{
   lift(g,x,z,0,'M1',name,en)
   g.cyl(x,7.04,z,5.38,4.84,col,6,32)
   g.box(x,.04,z,W+4,.08,D+7,0xc2b497,22)
   for(let s of [-1,1]){
    for(let j=-4;j<=4;j++){
     let X=x+.109*W*j,Z=z+s*(.5*D-1.55)
     let p=V(X,0,Z)
     for(let k of [-1,1])g.rod(p,P(p,3.62*k,y-.41,0),.39,east?white:black,6,6,.28)
     g.cyl(X,.41,Z,.72,.82,c,6,9,.59)
     w.block(0,X,Z,.61)
    }
    g.way({title:name+'站',sub:en,code:'M1',station:east?'06':'01',tone:'rail'},x,5.728,z+s*(D*.5-.16),6.588,1.119,s===1?0:pi,
     {title:'地面出口',sub:'Street',tone:'exit',code:'G',dir:'up'})
    for(let i of [-1,1])g.rod(V(x+i*2.41,6.27,z+s*(D*.5-.22)),V(x+i*2.41,10.2,z+s*(D*.5-.22)),.039,black,6,6)
    g.box(x,9.56,z+s*(.5*D-1.56),W-.37,.61,.74,c,6)
    g.box(x,9.19,z+s*(.5*D-1.56),W-.54,.12,.28,0xffe5b8,5)
   }
   if(!east){
    for(let s of [-1,1]){
     for(let j=0;j<3;j++){
      let X=x+s*(35+j*9)
      boutique(w,g,V(X,.058,z-5.1),0,9,30+(j+1)*(s===1?1:3),{height:4.79,style:'works',cover:true})
      g.box(X,5.18,z-6.08,9,.46,4.92,black,6)
      w.block(0,X,z-5.93,4.55,1.21)
     }
    }
   }
  })
  w.chunk('sky',name+' · 换乘平台',g=>{
   deck(w,g,x,y,z,W,D,east?ivory:0xb77e51,east?22:4)
   lift(g,x,z,y,code,name,en)
   for(let s of [-1,1]){
    let lx=x-W*.5,rx=x+W*.5,t=z+s*(D*.5-.27)
    if(east&&s===-1){
     guard(g,V(lx,y,t),V(x-7.7,y,t));guard(g,V(x+7.7,y,t),V(rx,y,t))
    }else guard(g,V(lx,y,t),V(rx,y,t))
    let X=x+s*(W*.5-.12)
    for(let m of [-1,1])guard(g,V(X,y,z+m*2.76),V(X,y,z+m*(D*.5-.22)))
    flight(w,g,V(X+s*25.34,0,z),V(X,y,z),5.47,east?22:23,black)
    for(let m of [-1,1]){
     let p=V(X+4.2*s,0,z+m*1.86)
     g.rod(p,P(p,0,8.09,0),.31,metal,6,7)
     w.block(0,p.x,p.z,.33)
    }
    g.way({title:east?'会展连桥':'百草廊',sub:east?'Expo Link':'Botanic Walk',tone:'stone',code:'L3'},X+1.53*s,7.54,z,4.46,.842,-s*pi/2)
   }
   if(east){
    deck(w,g,x,y,29,15.65,63,ivory,22)
    w.rect(y,x,59,14.91,6)
    for(let s of [-1,1]){
     guard(g,V(x+s*7.64,y,-1.96),V(x+s*7.64,y,58.92))
     for(let j=0;j<4;j++){
      let X=x+s*7.37,Z=j*16.34+2.86
      g.cyl(X,5.1,Z,.58,10.22,white,13,10,.41);w.block(0,X,Z,.61)
      g.rod(V(X,y,Z),V(X+s*2.67,y+6.62,Z),.148,white,6,6)
     }
    }
    for(let i=-3;i<=3;i++){
     let span=7.36+2.77*cos(i)
     let f=(u,v)=>V(x+i*12+(u-.5)*11.91,y+3.6+span*.42*sin(u*pi)+4.4*v*v,z+34*(v-.5))
     g.grid(8,6,f,i%2?white:0x98bbc4,13)
     for(let s of [0,1])g.tube(samples(16,u=>f(u,s)),.126,copper,6,5)
     for(let j of [-1,1])g.rod(V(x+i*12,y,z+11.76*j),V(x+i*12-5.7,y+(j===1?6.58:3.66),z+13*j),.175,0x667e88,6,5)
    }
   }else{
    // The cargo shed's curved lattice carries a public winter garden over the station.
    for(let s of [-1,1]){
     for(let j=-4;j<=4;j++){
      if(j===0)continue
      let X=x+14.67*j,Z=z+10.89*s+1.29*sin(j+s)
      g.cyl(X,y+.37,Z,3.75,.71,0xb3a489,23,18,4,.64)
      g.cyl(X,y+.74,Z,3.85,.07,0x65834c,2,18,3.85,.65)
      w.block(y,X,Z,4.11,2.73)
      w.instance('sky',j%2===0?'palm':'tree'+abs(j)%5,X,y+.77,Z,.82,j,{dist:332})
      for(let k=0;k<7;k++){
       let t=polar(V(X,y+.84,Z),1.71,k*2*pi/7)
       w.instance('sky','shrub',t.x,t.y,t.z,1.26,k,{dist:123})
      }
      if(j%2){
       w.instance('sky','bench',X+5.28,y,Z-s*1.17,1,s>0?pi:0)
       w.block(y,X+5.28,Z-s*1.17,1.32,.37)
      }
     }
    }
    for(let i=-7;i<7;i++){
     let t=(u,v)=>V(x+(i+v)*9.71,y+.6+sin(u*pi)*(12.33+2.68*sin(i*.41+v*.41)),z+14.4*cos(u*pi))
     g.tube(samples(22,u=>t(u,0)),.188,0x865732,4,7)
     for(let j=0;j<12;j++){
      let u=j/12,v=(j+1)/12
      g.rod(t(u,0),t(v,1),.086,ivory,6,5)
      g.rod(t(v,0),t(u,1),.086,ivory,6,5)
      if(j===3||j===8)g.rod(t(u,0),t(u,1),.063,0xf6cc7b,5,5)
     }
    }
   }
  })
  if(!east)w.chunk('sky','百草廊 · 采光板',g=>{
   const roof=(u,v)=>V(x+(v-.5)*136,y+.61+sin(u*pi)*(12.42+2.68*sin((v*14-7)*.41)),z+14.44*cos(u*pi))
   for(let i=0;i<14;i++)if(i%5!==3)g.grid(28,3,(u,v)=>roof(u,(i+v)/14),0xafc9bd,25)
  },{mat:'pane',noShadow:true})
 }
}
const metal=0xa79679
