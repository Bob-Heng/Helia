// M1. Local +X is the front of the car. Platforms are on local −Z.
// The two faces of each overhead strip share their coordinates with the
// illuminated stop markers. All dimensions here are relative to bogie height.
import {V,pi,sin,cos,mix,samples,tint,smooth,clamp} from '../../core/geo.js'
import {doorCentre,carPitch,trackOffset,metroDatum} from './platform.js'
const casing=0x34454a,chrome=0x98a6a4,brushed=0xb6bdb8,ivory=0xe0e2d6,tar=0x2a3639
const width=1.071,height=.236,y=2.695,z=-1.418
const stationX=i=>width*(i-2.5)/3
// Return a point on an eastbound train's interior strip. A reader can
// look at a station name below the line, or at the illuminated pip above.
export function routeMark(x,door,station,light=false){
 return V(x+door+stationX(station),metroDatum+y+height*(light?.264:-.072),
          72+trackOffset+z+(light?.007:0))
}
function paddedBench(g,x,s,k){
 const priority=Math.abs(k)===4,cloth=priority?0xd09b48:k%3?0x447675:0x4a817e
 const piping=priority?0xe8b65e:0x65928c
 const profile=[[1.187,1.084],[1.096,1.084],[1.057,1.091],[1.031,1.115],
  [1.032,1.144],[1.053,1.167],[1.104,1.174],[1.277,1.167],[1.368,1.169],
  [1.398,1.193],[1.421,1.242],[1.437,1.368],[1.449,1.458],[1.458,1.494],
  [1.479,1.507],[1.523,1.505],[1.538,1.482],[1.54,1.155],[1.493,1.089],[1.187,1.084]]
 const seat=(k,u)=>{
  const [Z,Y]=profile[k],v=u*2-1
  const edge=Math.abs(v)**5
  return V(x+v*.265,Y+(k>4&&k<9?.013*edge:0),s*(Z-(k>=9&&k<=14?.019*edge:0)))
 }
 g.grid(6,profile.length-1,(u,v,i,j)=>seat(j,u),cloth,28)
 for(let n of [0,1]){
  const strip=profile.map((_,i)=>seat(i,n))
  const centre=V(x+(n-.5)*.53,1.14,s*1.458)
  for(let j=0;j<strip.length-1;j++)g.tri(centre,strip[j],strip[j+1],tint(cloth,.843),28)
  g.tube(strip.slice(4,16),.0037,piping,28,4)
 }
 // Two rows of reinforcing stitches below the shoulder blades.
 for(let h of [1.326,1.338])g.box(x,h,s*(1.428+(h-1.326)*.138),.492,.0025,.004,piping,28)
}
export function benchRun(g,s){
 g.box(0,1.019,s*1.302,5.245,.149,.472,casing,6)
 g.box(0,1.069,s*1.069,5.225,.038,.032,brushed,6)
 g.box(0,.958,s*1.099,5.138,.018,.029,0xfce6ae,27)
 g.box(0,1.48,s*1.535,5.27,.094,.042,ivory)
 for(let j=-4;j<=4;j++)paddedBench(g,.575*j,s,j)
 for(let i of [-1,1]){
  for(let h of [.65,2.27]){
   g.box(i*h,.84,s*1.362,.077,.237,.317,casing,6)
   g.box(i*h,.728,s*1.362,.148,.018,.348,chrome,6)
  }
  g.tube([V(i*2.612,1.066,s*1.103),V(i*2.612,1.29,s*1.103),
   V(i*2.612,1.328,s*1.111),V(i*2.612,1.339,s*1.153),
   V(i*2.612,1.339,s*1.383),V(i*2.612,1.326,s*1.433),V(i*2.612,1.308,s*1.482)],.017,brushed,6,8)
  g.box(i*2.614,1.223,s*1.257,.017,.164,.258,0x719694,25)
 }
 for(let j of [-1,0,1]){
  for(let [h,r,w] of [[.729,.076,.021],[.76,.058,.036],[2.565,.058,.09],[2.829,.062,.057]])
   g.cyl(j*2.74,h,s*.74,r,w,brushed,6,10)
  for(let h of [1.023,1.344])g.cyl(j*2.74,h,s*.74,.044,.012,0x507672,28,9)
 }
}
export function saloon(g,dir,num,nose,tail,route='M1'){
 g.box(0,2.94,0,11.78,.038,2.72,ivory)
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)g.box(0,2.913,s*(.946+.044*j),11.401,.018,.021,tar)
  for(let j=-4;j<=4;j++)g.box(j*1.269,2.914,s*.437,.015,.012,.804,chrome,6)
  g.box(0,2.871,s*1.266,11.668,.126,.117,ivory)
  g.box(0,2.799,s*1.311,11.626,.011,.031,casing)
  g.box(0,.728,s*1.518,11.664,.014,.029,brushed,6)
  g.box(0,.721,s*.964,11.663,.005,.012,chrome,6)
  for(let j of [-1,1]){
   const X=j*doorCentre
   for(let end of [-1,1]){
    let x=X+.813*end
    // Tapered reveal and a replaceable strip along the door pocket.
    g.box(x,1.668,s*1.532,.128,1.925,.087,ivory)
    g.box(x-.065*end,1.659,s*1.544,.016,1.886,.09,tar)
    g.box(x+.066*end,1.676,s*1.509,.014,1.86,.031,brushed,6)
   }
   if(route!=='M1'){
    if(s===(route==='N2'?1:-1)){
     g.box(X,y,s*1.477,2.327,.317,.099,ivory)
     g.box(X,y,s*1.418,2.267,.279,.021,tar,6)
     for(let end of [-1,1]){
      g.box(X+end*.817,1.728,s*1.466,.052,1.738,.054,tar,6)
      g.box(X+end*.817,1.569,s*1.417,.059,.147,.064,0x65ce9d,5)
     }
     g.box(X,.722,s*1.242,1.585,.005,.039,0xd5a045,28)
    }
    continue
   }
   if(s>0)continue
   g.box(X,y,-1.479,2*width+.106,height+.074,.091,ivory)
   g.box(X,y,z-.013,2*width+.037,height+.031,.022,tar,6)
   for(let n of [0,1])g.sign('@I|'+dir+'|'+n,X+(n-.5)*width,y,z,width,height,0,'','')
   for(let end of [-1,1]){
    for(let k=0;k<2;k++)g.box(X+end*(.742+.042*k),1.683,-1.473,.023,1.69,.012,k?0xe5b15c:0x68877c)
    g.box(X+end*.835,1.709,-1.475,.077,.201,.022,tar,6)
    g.box(X+end*.835,1.757,-1.455,.036,.083,.011,0x9cd4ad,5)
    for(let k=-1;k<=1;k++)g.box(X+end*.835,1.664+k*.013,-1.461,.041,.005,.007,chrome)
   }
   g.box(X,.721,-1.285,1.54,.004,.027,0xc89b4c,28)
   for(let t of [1.483,1.445])g.box(X,.722,-t,1.459,.005,.016,tar)
  }
 }
 // Keep a trace of the exterior route colour in the vestibule lining.
 for(let s of [-1,1]){
  const X=s*(s===1&&nose||s===-1&&tail?4.927:5.867)
  if(s===1&&nose||s===-1&&tail)continue
  g.box(X,1.827,0,.058,2.186,3.016,ivory)
  g.box(X-.048*s,1.661,0,.051,1.889,1.112,casing,6)
  g.box(X-.082*s,1.59,0,.029,1.714,1.012,0x557171)
  for(let f of [-1,1]){
   g.box(X-.107*s,1.771,f*.251,.022,.951,.429,0x233335,6)
   g.box(X-.121*s,1.807,f*.251,.012,.822,.366,0x26383b,1)
   g.box(X-.104*s,1.481,f*.069,.029,.249,.028,brushed,6)
   g.box(X-.04*s,1.29,f*1.035,.027,.038,.893,dir>0?0xe0a848:0x24766e)
  }
  g.box(X-.101*s,1.562,0,.021,1.759,.024,tar)
  g.sign('~8 '+route+'  0'+(num+1),X-.051*s,2.718,0,.514,.118,s*pi/2,'#21353a','#dbdfd4')
 }
}
// The amber pip moves to the destination before the door starts closing.
// It holds at the stop until the end of the next boarding interval.
export function routeLights(w,s,train){
 const leds=w.chunk('metro','潮汐线 · 车内到站灯 '+s,g=>{
  for(let j=-2;j<=2;j++)for(let end of [-1,1]){
   const X=j*carPitch+end*doorCentre
   g.ball(X,0,0,.014,.014,.0047,0xffb654,5,10,5)
  }
 },{dynamic:true})
 train.marker=leds
 train.showStop=(q)=>{
  const stop=q.dest
  const index=s===1?stop:5-stop
  leds.position.set(q.x+s*stationX(index),metroDatum+y+height*.264,72+s*(trackOffset+z+.007))
 }
}
