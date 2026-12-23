import {V,pi,abs,cos,sin,samples} from '../../core/geo.js'
const cream=0xece5ce,leaf=0x385d54,gold=0xb57841,grey=0x374442,bright=0xffda8c
// Landings have open sides only where the balustrades join another
// flight. Each set can be walked all the way through with no teleport.
export function galleryHalls(w,s){
 const name=s>0?'海环南站':'海环北站'
 const green=s>0?0x336757:0x28616b
 const P=(x,y,z)=>V(-x*s,y,z*s)
 w.chunk('sky',name+' · 花园换乘廊',g=>{
  function box(x,y,z,X,H,Z,c,k=6){
   g.box(-x*s,y,z*s,X,H,Z,c,k)
  }
  function slab(x,z,X,Z,y){
   const u=(x+X)/2,v=(z+Z)/2,d=X-x,l=Z-z
   box(u,y-.246,v,d,.477,l,cream,0)
   box(u,y-.043,v,d-.02,.083,l-.022,s>0?0xcdad84:0xc9c2a8,23)
   box(u,y-.517,v,d+.033,.124,l+.033,green)
   box(u,y-.588,v,d-.082,.031,l-.103,gold)
   w.rect(y,-s*u,s*v,d,l)
   for(let a=1;a<d;a+=1.25)box(x+a,y+.002,v,.019,.006,l-.088,grey)
  }
  function rail(x,z,X,Z,y){
   const dx=X-x,dz=Z-z
   const a=P(x,y,z),b=P(X,y,Z),run=Math.hypot(dx,dz)
   const count=Math.ceil(run/1.54)
   box((x+X)/2,y+.566,(z+Z)/2,abs(dx)+.042,1.112,abs(dz)+.042,0x8eb9b4,25)
   for(let h of [.167,.959,1.183])g.rod(P(x,y+h,z),P(X,y+h,Z),h>1?.051:.024,h>1?gold:green,6,8)
   for(let i=0;i<=count;i++)g.rod(P(x+dx*i/count,y,z+dz*i/count),P(x+dx*i/count,y+1.21,z+dz*i/count),.037,green,6)
   w.block(y,(a.x+b.x)/2,(a.z+b.z)/2,abs(dx)*.5+.027,abs(dz)*.5+.027)
  }
  function column(x,z,y,r){
   const p=P(x,0,z)
   g.cyl(p.x,y*.5,p.z,r,y,grey,6,12,r*.78)
   g.cyl(p.x,.442,p.z,r*1.328,.884,green,6,12)
   for(let h of [.147,.86,y-.7])g.cyl(p.x,h,p.z,r*1.358,.062,gold,6,12)
   w.block(0,p.x,p.z,r*1.33)
  }
  // Upper switchback at 25 m.
  slab(62.006,94.177,93.049,99.169,25)
  rail(62.087,94.266,92.952,94.266,25)
  for(let x of [62.087,92.952])rail(x,94.266,x,99.128,25)
  rail(68.21,99.124,86.774,99.124,25)
  // Lower switchback at 9 m.
  slab(67.927,135.928,93.04,140.757,9)
  rail(68.004,140.673,92.959,140.673,9)
  for(let x of [68.004,92.959])rail(x,136.018,x,140.673,9)
  rail(74.168,135.994,86.781,135.994,9)
  // The bridge has clear openings in both parapets. The centre of this
  // landing is the existing 18 m promenade from one tower to the next.
  slab(62.027,115.416,68.947,126.646,18)
  rail(62.103,115.496,62.103,126.551,18)
  rail(62.103,126.551,68.709,126.551,18)
  slab(75.018,109.751,93.03,115.416,18)
  rail(75.231,109.826,92.957,109.826,18)
  rail(92.957,109.826,92.957,115.364,18)
  rail(84.36,115.351,86.826,115.351,18)
  rail(75.197,126.535,84.369,126.535,18)
  rail(84.36,126.535,84.36,115.416,18)
  // The top sill sits flush with the platform and leads onto the stairs.
  slab(86.692,115.38,92.836,115.68,32)
  box(71.22,.027,113.757,7.201,.047,4.586,0xc9bda8,23)
  for(let n of [-1,0,1]){
   box(71.22+n*.097,.055,113.866,.033,.014,4.29,0xe8b352,6)
   box(65.915,18.011,120.79+n*.097,4.883,.025,.043,0xe6ba6e,6)
  }
  for(let x of [68.582,86.148])column(x,138.242,8.67,.289)
  // Deep interlocked bracing at the inner faces of the upper landing.
  for(let x of [68.633,84.077]){
   column(x,97.421,24.66,.271)
   for(let t of [-1,1])g.rod(P(x,20.382,97.421),P(x+3.483*t,24.392,97.421),.142,green,6,8)
  }
  for(let x of [63.593,92.421])column(x,x<85?117.263:111.407,17.59,.217)
  for(let [x,z,y,k] of [[77.56,96.97,25,1],[80.544,138.081,9,-1]]){
   // A fine photovoltaic comb floats over the turn.
   const l=k>0?15.314:12.32
   const canopy=(u,t)=>P(x+l*(u*2-1),y+4.157+.27*sin(pi*u)+.224*cos(pi*t),z+2.655*k*(2*t-1))
   for(let i=0;i<19;i++){
    g.grid(1,7,(u,t)=>canopy((i+u)/19,t),i%4?0x2a575b:0x887554,i%4?7:6)
    g.tube(samples(8,t=>canopy(i/19,t)),.045,gold,6,6)
   }
   for(let t of [0,.71,1])g.tube(samples(22,u=>canopy(u,t)),.061,cream,6,6)
   for(let u of [.024,.287,.665,.973])g.rod(P(x+l*(u*2-1),y,z-2.179*k),canopy(u,.08),.083,green,6,9)
   const info={title:k>0?'海环线':'云上连廊',sub:k>0?'Solar Loop':'Skywalk',code:'S',dir:k*s>0?'right':'left',tone:'rail'}
   const back={title:k>0?'云上连廊':'花园出口',sub:k>0?'Skywalk':'Garden',code:k>0?'L5':'G',dir:k*s>0?'left':'right',tone:'lift'}
   const a=P(x,y+2.98,z)
   g.way(info,a.x,a.y,a.z,3.137,.596,s*k>0?0:pi,back)
   for(let d of [-1,1])g.rod(P(x+d,y+3.28,z),P(x+d,y+4.417,z),.021,grey,6)
  }
  // Lift, platform and street share one numbered station identity.
  for(let [x,z,y,title,sub,top,code] of [
   [71.22,113.106,0,name,s>0?'South Station':'North Station',-1,'S'],
   [65.28,116.91,18,'海环线站台','Solar Loop',1,'S'],
   [89.74,113.896,18,'花园出口','Garden',-1,'G'],
   [89.74,116.279,32,'云径 · 出站','Skywalk · Exit',1,'L5']
  ]){
   const a=P(x,y+3.221,z)
   for(let d of [-1,1]){
    const m=x===89.74?2.86:3.01
    g.rod(P(x+d*m,y,z),P(x+d*m,y+3.668,z),.061,green,6)
    w.block(y,-s*(x+d*m),s*z,.062)
   }
   g.rod(P(x-3.054,y+3.602,z),P(x+3.054,y+3.602,z),.069,gold,6)
   const depth=top*s>0?0:pi
   g.way({title,sub,code,tone:code==='S'?'rail':'lift'},a.x,a.y,a.z,3.799,.667,depth)
   box(x,y+2.844,z,3.84,.033,.077,bright,5)
  }
 },{dist:443})
}
