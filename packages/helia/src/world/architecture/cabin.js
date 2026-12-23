import {V,pi,samples,sin,cos,white,deep,teal,shell,brass,steel,gold} from '../../core/geo.js'
function shuttleWindow(g){
 const ink=0x233c40,rubber=0x13272a,metal=0x748887,leather=0x385454,honey=0xd0a478
 const screen=(u,y,z)=>V(1.01*u,y+.042*u*u,z+.22*u*u)
 function arc(y,z,a,b,c,k=0){
  g.grid(40,1,(x,v)=>screen(x*2-1,v?a:y,v?b:z),c,k)
 }
 // A bowed dash, woven recess and a fixed windscreen surround. A thin
 // gasket and broad curved corner glass open up the driver's sightline.
 arc(-1.27,-1.15,-.764,-1.139,ink)
 arc(-.764,-1.139,-.71,-1.234,leather)
 arc(-.71,-1.234,-.693,-1.241,metal,6)
 arc(-.693,-1.241,-.682,-1.255,rubber)
 arc(-.682,-1.255,-.674,-1.284,0xd5fff0,5)
 arc(-.674,-1.284,-.677,-1.308,rubber)
 arc(-.677,-1.308,-.603,-1.206,leather)
 arc(-.603,-1.206,-.592,-1.196,ink)
 arc(-.592,-1.196,-.59,-1.179,rubber)
 arc(-.59,-1.179,-.669,-.759,ink)
 arc(-.669,-.759,-.682,-.75,honey,4)
 arc(-.682,-.75,-1.21,-.757,leather)
 arc(.766,-1.069,.725,-1.052,ink)
 arc(.725,-1.052,.718,-1.021,metal,6)
 arc(.718,-1.021,.72,-.945,0x465859)
 arc(.72,-.945,.74,-.913,0xb9c9c5)
 arc(.74,-.913,.808,-.888,ink)
 g.box(0,.844,1.116,2.09,.155,4.16,0x4b6160,15)
 g.box(0,-1.285,1,2.08,.072,4.07,ink)
 for(let side of [-1,1]){
  const pillar=(d,z,r,c,k=0)=>{
   let pts=samples(15,t=>V(side*(1.009-.036*t+.012*sin(t*pi)+d),-.674+t*1.481,-.961+.185*t-.036*sin(t*pi)+z))
   g.tube(pts,t=>r*(1+.37*Math.pow(2*t-1,4)),c,k,9)
  }
  pillar(0,0,.031,rubber)
  pillar(-.014,.012,.021,metal,6)
  pillar(-.013,.027,.018,leather)
  pillar(-.032,.021,.0032,honey,6)
  g.box(side*1.002,-.919,1.014,.094,.689,3.977,leather)
  g.box(side*1.01,-.553,1.014,.122,.067,3.97,rubber)
  g.box(side*.957,-.591,1.014,.014,.024,3.979,honey,4)
  g.box(side*.972,.013,.79,.103,1.574,.113,ink)
  g.box(side*.911,-.03,.802,.028,1.586,.061,metal,6)
  g.box(side*.798,-.954,1.944,.417,.234,1.827,leather)
  g.rod(V(side*.933,-.614,.733),V(side*.933,.62,.733),.018,honey,6,9)
  for(let i=0;i<14;i++){
   const u=side*(.72+i*.013)
   g.rod(screen(u,-.602,-1.137),screen(u,-.621,-1.006),.0031,metal,6,5)
  }
  for(let j=0;j<22;j++){
   let x=(.011+.032*j)*side
   g.rod(screen(x,-.602,-1.14),screen(x+.016,-.602,-1.14),.0014,honey,0,4)
  }
 }
 g.sign('B1   ⇄   B2',0,-.757,-.741,.32,.078,0,'#ffe5a7','#143938')
}
export function cabins(w){
 w.cabs={}
 for(let k of ['sky','road','express']){
  let car=k==='road',sky=k==='sky',width=car?1.02:1.48
  const color=sky?teal:car?0x2a5556:0xcb762e
  let cab=w.chunk(k==='road'?'roads':k==='express'?'sky':k,'前窗 · '+k,g=>{
   if(car)return shuttleWindow(g)
   const depth=1.41,base=-.94,top=1.1
   g.box(0,base-.21,-depth,width*2+.07,.44,.44,0x15333b)
   g.box(0,base+.015,-depth,width*2+.08,.075,.48,0x2a464c,6)
   g.box(0,base+.044,-depth-.177,width*2,.025,.041,color,6)
   g.box(0,base-.117,-depth+.22,width*2,.061,.028,color)
   g.box(0,top+.123,-depth+.12,width*2,.26,.38,white,0)
   g.box(0,top+.056,-depth+.32,width*2,.094,.024,color)
   g.box(0,top+.2,1,width*2,.23,5,0x4f6967,15)
   g.box(0,base-.55,1,width*2,.12,5,0x354c4d)
   for(let s of [-1,1]){
    let a=V(s*width,base,-depth-.18),b=V(s*(width-.075),top+.12,-depth+.21)
    g.rod(a,b,car?.051:.069,white,0,8)
    g.rod(V(a.x,a.y,a.z+.086),V(b.x,b.y,b.z+.086),.032,color,6,7)
    g.box(s*width,base-.24,1,.15,.57,5,0x285654)
    g.box(s*width,base+.06,1,.135,.086,5,steel,6)
    for(let d of [.63,2.08]){
     g.box(s*width,0,d,.13,2.5,.124,white)
     g.box(s*(width-.076),.09,d,.041,2.11,.13,color)
    }
    if(!car){
     g.rod(V(s*width,-.64,-1.37),V(s*width,-.64,2.6),.036,brass,6,8)
     g.box(s*(width-.32),-.76,1.99,.58,.21,1.92,color)
    }
   }
   if(!car)g.rod(V(-width,-.841,-depth+.18),V(width,-.841,-depth+.18),.036,brass,6,8)
   g.sign(k==='express'?'N2   星弦快线':sky?'S   海环线':'B1   ⇄   B2',0,base-.059,-depth+.246,car?.39:.64,car?.098:.137,0,'#ffe5a7','#143938')
   for(let s of [-1,1])for(let i=0;i<3;i++)g.box(s*(width*.63+.051*i),base-.048,-depth+.237,.023,.014,.026,i===0?gold:teal,5)
  },{cabin:true,dynamic:true,noShadow:true})
  cab.rotation.order='YXZ'
  w.cabs[k]=cab
 }
}
