import * as T from 'three'
import {pi,cos,sin,min,max,abs,rng} from '../core/geo.js'
import {nodes,pavilions,wells,glazedLinks} from '../world/layout/plan.js'
// One metre per texel. The four channels hold low lamps, warm shop windows,
// civic lighting and the elevated gardens. Spatially filter before tone mapping
// so neighbouring lamps, bridge decks and lobby spill remain separate.
export function lightField(world){
 const W=2304,H=1664,data=new Uint8Array(W*H*4),r=rng(5326)
 function pool(x,z,channel,radius,gain){
  x+=1152-.5;z+=1024-.5
  let rr=1/(radius*radius)
  let left=max(0,Math.floor(x-radius)),right=min(W-1,Math.ceil(x+radius))
  let bot=max(0,Math.floor(z-radius)),top=min(H-1,Math.ceil(z+radius))
  for(let j=bot;j<=top;j++){
   let b=(j-z)*(j-z)*rr,base=(j*W<<2)+channel
   for(let i=left;i<=right;i++){
    let q=b+(i-x)*(i-x)*rr
    if(q>=1)continue
    let k=base+(i<<2)
    data[k]=min(255,data[k]+Math.round(255*gain*(1-q)**2/(1+4.41*q)))
   }
  }
 }
 for(let src of world.yardLighting||[])pool(...src)
 for(let {key,locs} of world.protos.values()){
  if(!/^(lamp|橘灯|廊壁灯|灯具 · 黄铜吊灯)/.test(key))continue
  for(let l of locs){
   let y=l.m.elements[13]
   if(y<-.6||y>28)continue
   if(y>8)pool(l.x,l.z,3,11,.41)
   else if(key==='lamp')pool(l.x,l.z,0,10.73,.981)
   else if(key==='橘灯')pool(l.x,l.z,1,8.67,.514)
   else pool(l.x,l.z,1,6.57,key.startsWith('灯具')?.26:.44)
  }
 }
 for(const row of world.festoons||[])for(const {p,m} of row.lamps)pool(p.x,p.z,1,8.67,.514)
 for(let [x,z,nx,nz] of world.trailLamps||[]){
  pool(x-.81*nx,z-.81*nz,0,2.537,.36)
  pool(x-2.14*nx,z-2.14*nz,0,3.42,.17)
 }
 for(let p of world.quayLighting||[]){
  pool(p.x,p.z,1,5.75,.816)
  pool(p.x,p.z+.67,2,5.86,.484)
 }
 for(let {x,z} of world.protos.get('北埠 · 罩灯')?.locs||[])pool(x,z,1,5.58,.263)
 if(world.indigo){
  for(let [x,z] of world.indigo.lamps){
   pool(x,z,1,6.71,.717)
   pool(x,z+.7,0,5.291,.622)
  }
  for(let s of world.indigo.sheets)pool(s.p.x,s.p.z,2,4.816,.454)
 }
 if(world.tideGauge){
  const q=world.tideGauge
  // Warm reading light on the sheltered instrument and on the mending table.
  for(let dir of [-1,0,1])pool(q.x+dir*.964,q.z+.341,1,4.247,.873)
  for(let x of [1021.17,1026.8,1032.6,1045.31,1053.3]){
   pool(x,-104.52,1,7.53,.713)
   pool(x,-104.73,2,10.49,.358)
  }
  for(let j=0;j<4;j++)pool(1009.62+j*3.58,-110.619,0,6.25,.493)
 }
 for(let [x,z] of [[913.041,-111.79],[931.563,-108.783]]){
  for(let d of [-2,0,2]){
   pool(x+d,z-.86,1,6.23,.682)
   pool(x+d,z+1.62,0,7.86,.438)
  }
 }
 for(let i=0;i<5;i++)pool(925+5*i,-104.21+.41*i,1,4.69,.548)
 for(let b of world.retailers){
  let {p,a,span}=b
  if(p.y<-.28||p.y>24)continue
  const ch=p.y>7?3:b.kind===7||b.kind===4?2:1
  for(let j of [-1,0,1]){
   let x=p.x+cos(a)*j*span*.31,z=p.z+sin(a)*j*span*.31
   pool(x,z,ch,10.43,.309)
  }
  pool(p.x,p.z,ch,22,.321)
 }
 for(let n of nodes){
  pool(n.x,n.z,2,n.r*2.1,.664)
  for(let j=0;j<10;j++){
   let a=j*.2*pi
   pool(n.x+cos(a)*(n.r+.63),n.z+sin(a)*(n.r+.63),j%4===0?2:1,12.88,.49)
  }
 }
 for(let [x,z] of pavilions)pool(x,z,1,17,.78)
 for(let [x,z] of wells){
  pool(x,z,1,32,.86)
  pool(x,z,2,42,.402)
 }
 for(let [x,z,sz,heat] of [[0,222,72,.92],[0,-36,89,1.2],[-638,72,49,.655],[6,-732,168,.96],[1004,195,49,.58],[644,-133,162,.85],[910,380,19,.53],[-610,230,42,.78]]){
  pool(x,z,2,sz,heat);pool(x,z,0,sz*1.32,.43)
 }
 for(let [a,b] of glazedLinks)for(let j=0;j<=24;j++){
  let t=j/24
  pool(nodes[a].x*(1-t)+nodes[b].x*t,nodes[a].z*(1-t)+nodes[b].z*t,3,9,.608)
 }
 for(let a of world.footpaths)for(let j=0;j<a.length;j+=6)pool(a[j].x,a[j].z,3,8,.53)
 for(let a of world.crossingCurves)for(let j=0;j<a.length;j+=3)pool(a[j].x,a[j].z,0,10.4,.495)
 for(let a of world.paths){
  let last=null
  for(let p of a.pts){
   const x=p.x??p[0],z=p.z??p[1]
   if(last&&(x-last.x)**2+(z-last.z)**2<60)continue
   pool(x,z,r()<.63?0:2,16,r(.23,.495))
   last={x,z}
  }
 }
 for(let l of world.lifts){
  pool(l.x,l.z,2,22,.357)
  if(l.levels.includes(10.2)||l.levels.includes(18))pool(l.x,l.z,3,28,.53)
 }
 const t=new T.DataTexture(data,W,H)
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true
 t.needsUpdate=true
 return t
}

export const lighting=`
uniform sampler2D illumination;
vec4 distribution(vec2 xz){
 return texture2D(illumination,(xz+vec2(1152.,1024.))/vec2(2304.,1664.));
}
vec3 spill(vec3 p,vec3 n){
 vec4 q=distribution(p.xz);
 float wash=1.-smoothstep(3.48,13.7,p.y);
 float skybridge=1.-smoothstep(4.91,10.2,abs(p.y-16.21));
 float angle=.77+.213*n.y;
 vec3 rays=angle*(wash*(vec3(.68,.387,.162)*q.r+vec3(.705,.406,.202)*q.g+vec3(.331,.407,.536)*q.b)
      +skybridge*vec3(.49,.358,.198)*q.a);
 return rays/(.96+1.21*max(rays.r,rays.b));
}
// Pooled light from the crown, the eastern tea tables and the slot above
// the hotel windows. Kept analytic for the high, narrow bands of light.
vec3 terrace(vec3 p,vec3 n){
 vec3 d=p-vec3(-72.,95.,216.);
 if(abs(d.z)>15.85||abs(d.x)>25.74||d.y< -6.7||d.y>9.76)return vec3(0.);
 float edge=max(abs(d.x)-23.47,abs(d.z)-13.46);
 float stage=length(d.xz-vec2(-13.51,-2.18));
 float well=length(d.xz)-5.65;
 float a=.67+.33*n.y;
 if(d.y<-.5){
  float r=exp(-abs(edge+1.65)*.815-abs(d.y+1.65)*.623);
  return vec3(1.,.55,.27)*r*.748;
 }
 float pendant=1./(1.+.079*stage*stage+.039*abs(d.y-1.95));
 float cone=1.-smoothstep(1.734,4.249,stage);
 float apron=exp(-.298*abs(stage-4.)-.247*abs(d.y-1.));
 vec2 seat=d.xz-vec2(11.93,-2.139);
 seat.x-=3.73*clamp(floor(seat.x/3.73+.5),0.,seat.y>2.389?1.:2.);
 seat.y-=4.778*step(2.389,seat.y);
 float tea=1./(1.+.598*dot(seat,seat)+.29*pow(abs(d.y-1.31),2.));
 float lobby=.391*exp(-.433*abs(well)-.201*abs(d.y-2.96));
 float bed=.217*exp(-abs(abs(d.z)-12.38)*.851-abs(d.y-.84)*.391);
 float deck=(a*.55+.45)*(.447*pendant+.136*cone+.185*apron+.595*tea+lobby+bed);
 float ceiling=(1.-smoothstep(5.057,8.61,d.y))+.227*max(0.,-n.y);
 return vec3(1.,.763,.497)*deck*ceiling*(1.-smoothstep(.3,2.19,edge));
}

`
