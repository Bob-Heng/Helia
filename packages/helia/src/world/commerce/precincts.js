import {V,P,pi,tau,sin,cos,hypot,atan2,abs,min,max,mix,round,samples} from '../../core/geo.js'
import {carve,slot} from '../../core/carve.js'
import {prismAteliers} from './prism/prismAteliers.js'
import {shopAssets} from './exhibition/studioKit.js'
import {inkTide} from './exhibition/inkTide.js'
import {movePublicWalk} from '../../people/crowd/mallLife.js'
import {shoppingVoids,prismGarden} from './prism/prismGarden.js'
import {envelope} from './shopEnvelope.js'
import {seedCourt} from '../venues/seedCourt.js'
import {poolCourt} from './prism/mirrorCourt.js'
import {bounds,polyBlock} from '../../core/polygon.js'
import {prism,ink,precincts,sideDoors} from '../layout/mallPlan.js'
import {frame} from '../../transport/walking/access.js'
import {shopFrame,storey,elevator,landing,flights,slab,roundRect,rect,circle,stairHole,glazedEdge,
 chalk,cream,brass,oak,black,glow,inkBlue,soda} from './retailKit.js'
// Walkways run in the available bays between the sunken courts, the two
// metro entrances, the garage cores and the collector beneath the pond.
const galleries=[
 {x:-190.41,a:10,b:64,W:6.77,code:'C1',name:'西湾社区',en:'West Bay'},
 {x:-114.12,a:10,b:64,W:9.41,code:'C2',name:'千叶市集',en:'Canopy Market',stair:1},
 {x:-114.32,a:-43.5,b:-64,W:9.02,code:'B2',name:'云帆中心',en:'Cloudsail'},
 {x:216,a:40,b:53,W:9.54,code:'C4',name:'望海住区',en:'Ocean Residence'}
]
const skyLinks=[
 {x:-126.5,s:-1,a:-43.5,b:-68.53,W:4.68,code:'B2',name:'云帆中心',en:'Cloudsail'},
 {x:-126.5,s:1,a:10,b:68.53,W:4.68,code:'C2',name:'千叶市集',en:'Leaf Market'},
 {x:216,s:1,a:40,b:50.41,W:5.84,code:'C4',name:'望海住区',en:'Ocean Residence'}
]
const parks=[[-99.632,-56.57,'B2','云帆车库','Cloudsail'],[-99.632,56.57,'C2','千叶车库','Leaf Market'],[243.632,56.57,'C4','望海车库','Ocean Residence']]

function retrofit(w){
 const paving=[slot(-144,.04,-17,95.9,.198,44.4),slot(230,.04,18.5,35.42,.198,38.8)]
 const clear=[slot(-144,-.43,-24.51,68.5,2.477,20.621),slot(216.6,-.414,18.5,6.032,2.299,10.806)]
 const services=[slot(-145,-5.932,-27.62,98.04,1.826,31.85)]
 const gates=galleries.map(({x,a,b,W})=>slot(x,-3.194,b+Math.sign(b-a)*1.398,W-.144,3.649,8.89))
 const garage=parks.map(([x,z])=>slot(x,-10.383,z,1.713,3.34,3.179))
 const sky=skyLinks.map(({x,b,W,s})=>slot(x,19.571,b+s*.788,W-.141,3.176,5.16))
 for(let q of sideDoors.slice(1))services.push(slot(q.x,-6.03,(q.ez+q.z)*.5,2.63,1.98,q.run+.08))
 for(let m of w.chunks){
  const l=m.userData
  if(m.isInstancedMesh||l.dynamic||l.cabin||l.citizen)continue
  if(l.layer==='land'||l.layer==='park')carve(m.geometry,clear)
  if(m.name.startsWith('沿街步道'))carve(m.geometry,paving)
  if(l.layer==='concourse'&&!l.passage&&!l.garageLink)carve(m.geometry,gates)
  if(l.layer==='garage')carve(m.geometry,garage)
  if(l.layer==='sky')carve(m.geometry,sky)
  if(m.name==='设备层背景')carve(m.geometry,services)
 }
 w.access.inlets.push(...clear,...services.map(d=>slot(d.x,-5,d.z,d.w,1,d.d)))
 const garden=(x,z,pad=0)=>x> -194.1-pad&&x< -93.9+pad&&z>-43.54-pad&&z<10.1+pad||
  x>209.94-pad&&x<250.06+pad&&z>-3.06-pad&&z<40.06+pad
 const inGate=(x,z,r)=>gates.some(t=>abs(x-t.x)<t.w/2+r&&abs(z-t.z)<t.d/2+r)
 const old=new Set()
 for(let [key,t] of w.protos)t.locs=t.locs.filter(o=>{
  const y=o.m.elements[13],r=key.startsWith('tree')?2.82:.494
  const remove=o.layer==='park'&&abs(y)<2&&garden(o.x,o.z,r)||
   o.layer==='concourse'&&y> -5.28&&y<-.739&&inGate(o.x,o.z,.55)
  if(remove)old.add(o)
  return !remove
 })
 w.benches=w.benches.filter(o=>!old.has(o))
 w.trees=w.trees.filter(o=>!garden(o.x,o.z,2.82))
 w.obstacles=w.obstacles.filter(o=>!(o.y===0&&o.r<.96&&garden(o.x,o.z,2.82)||
  o.y===-5&&inGate(o.x,o.z,.06)&&o.r<1.53&&o.d<2))
}
const passage=(g,x,X,z,Z,y,h,c,k=6)=>g.box((x+X)/2,y,(z+Z)/2,abs(X-x),h,abs(Z-z),c,k)
function garageDoors(w,inclinedRoom,gateFrame){
 for(const [i,q] of sideDoors.entries()){
  const [X,Z,code,name,en]=parks[i],s=Math.sign(X-q.x),d=q.dz
  const bay=i!==2,trim=bay?brass:inkBlue,light=bay?glow:soda
  w.chunk('garage',q.name+' · '+name+'步厅',g=>{
   inclinedRoom(w,g,q)
   const {box,way}=frame(q)
   const lift={code:i?'M':'M2',title:q.name,sub:bay?prism.en:ink.en,tone:'exit',icon:'stairs'}
   const down={code:'P1',title:name,sub:en,tone:'ink',icon:'stairs'}
   for(let [v,h,rev] of [[-.185,0,false],[q.run+.19,-q.depth,true]]){
    box(g,0,v,h+2.962,2.854,.291,.642,trim)
    way(g,rev?lift:down,0,v+(rev?.152:-.152),h+2.937,2.668,.499,rev)
   }
   const x0=q.x-1.402*s,x1=q.x+1.402*s,z1=Z-1.83*d,z2=Z+1.83*d
   const A=X+.54*s
   const lane=(x,a,z,b)=>{
    passage(g,x,a,z,b,-12.126,.248,0xacc3c0,23)
    passage(g,x,a,z,b,-8.318,.162,0xcfc7b1,15)
    w.rect(-12,(x+a)/2,(z+b)/2,abs(x-a)+.051,abs(z-b)+.052)
   }
   lane(x0,x1,q.ez,z2);lane(x1,A,z1,z2)
   const wall=(x,a,z,b)=>{
    const u=(x+a)/2,v=(z+b)/2,h=abs(a-x)+.129,l=abs(b-z)+.126
    g.box(u,-10.413,v,h,3.216,l,0xe7dfc8,13)
    g.box(u,-10.795,v,h+.027,.39,l+.027,trim)
    w.block(-12,u,v,h*.5,l*.5)
   }
   wall(x0,x0,q.ez,z2);wall(x1,x1,q.ez,z1)
   wall(x0,X,z2,z2);wall(x1,X,z1,z1)
   for(let t of [-1,1]){
    const x=q.x+t*.961,z=Z+t*1.312
    passage(g,x-.047,x+.047,q.ez,Z,-8.443,.082,light,27)
    passage(g,q.x,X,z-.047,z+.047,-8.443,.082,light,27)
   }
   gateFrame(w,g,X,-12,Z,-s,lift,down,trim,1.655)
   for(let j=0;j<7;j++)g.box(X+s*2.346,-11.983,Z+(j-3)*.394,3.257,.018,.136,j===0||j===6?trim:cream,6)
  },{mall:true,garageLink:true,dist:104})
 }
}

// A stair takes only the outer portion of the connecting gallery. Keep
// the remaining floor continuous so changing lines never requires a lift.
function stairEnclosure(w,g,q,tone,bright){
 const {box}=frame(q),L=q.run
 for(let s of [-1,1]){
  const u=s*1.336
  box(g,u,L/2,1.639,.129,L,3.697,tone,13)
  for(let i=0;i<13;i++)box(g,u+s*.097,.32+i*1.156,1.664,.083,.102,3.448,i===0?bright:brass,i===0?27:6)
  box(g,u+s*.071,L/2,1.127,.029,L,.093,bright,27)
  w.block(q.y,q.x+u,(q.z+q.ez)/2,.179,L/2)
 }
 box(g,0,L-.037,1.771,2.657,.106,3.617,tone,13)
 box(g,0,L/2,3.557,2.754,L,.192,tone,15)
 w.block(q.y,q.x,q.ez,1.377,.094)
}
const brand=(o,tone='ink')=>({code:o.code,title:o.name,sub:o.en,tone,dir:'up'})
function shoppingStreet(w,o){
 const {a,b,W,x,stair}=o,pc=x>0?ink:prism
 const za=min(a,b),zb=max(a,b),L=zb-za,v=(a+b)/2,h=W/2,s=Math.sign(b-a)
 const t=stair?sideDoors[stair]:null,trim=pc===prism?brass:inkBlue,light=pc===prism?glow:soda
 w.chunk('concourse',pc.name+' · '+o.name+'步廊',g=>{
  const holes=t?[rect(t.x-1.295,t.x+1.295,t.z-.017,t.ez+.014)]:[]
  slab(g,-4.992,rect(x-h,x+h,za,zb),holes,0xd5cab3,23,.317)
  w.rect(-5,x,v+s*.191,W-.156,L+.473)
  g.box(x,-1.185,v,W,.198,L,0xd1c8b7,15)
  const bands=round(L/2.734)
  for(let i=0;i<bands;i++){
   const z=za+(i+.5)*L/bands
   g.box(x,-1.324,z,W-.142,.101,.066,trim,6)
   for(let j of [-1,1])g.box(x+j*(h-1.173),-1.403,z,.153,.058,L/bands-.144,light,27)
  }
  for(let j of [-1,1]){
   const X=x+j*h
   const breakAt=o.code==='C1'&&j===1?[17.4,25.2]:o.code==='C2'&&j===-1?[19.47,28.61]:null
   for(const [lo,hi] of (breakAt?[[za,breakAt[0]],[breakAt[1],zb]]:[[za,zb]])){
    const vz=(lo+hi)/2,sz=hi-lo
    g.box(X,-3.08,vz,.184,3.762,sz,0xcac8b7,13)
    w.block(-5,X,vz,.087,sz/2)
    g.box(X-.126*j,-4.926,vz,.152,.211,sz,trim)
   }
   for(let z of [0,.136])g.box(X-j*(.72+z),-4.986,v,.046,.014,L,trim,6)

   const slots=round(L/6.672)
   for(let i=0;i<=slots;i++){
    const z=za+L*i/slots
    if(breakAt&&z>breakAt[0]-.14&&z<breakAt[1]+.14)continue
    g.box(X-j*.151,-3.065,z,.258,3.781,.326,trim,6)
    g.box(X-j*.299,-3.093,z,.071,3.118,.079,light,27)
   }
  }
  if(t)stairEnclosure(w,g,t,trim,light)
  const angle=s>0?0:pi
  if(!w.visitor)for(let [z,ax] of [[a+s*1.8,x],[b-s*1.426,x]]){
   g.way(brand(pc),ax,-2.097,z,3.502,.633,angle,brand(o))
   for(let d of [-1,1])g.box(ax+1.422*d,-1.515,z,.027,.55,.027,trim)
  }
 },{mall:true,retail:pc.code,dist:106})
}
function skyBridge(w,o){
 const {x,a,b,W,s}=o,pc=x>0?ink:prism
 const A=(a+b)/2,L=abs(b-a),h=W/2,trim=x>0?inkBlue:brass,light=x>0?soda:glow
 w.chunk('sky',pc.name+' · '+o.name+'飞廊',g=>{
  g.box(x,17.684,A,W,.54,L,0xe3e0d3,13)
  g.box(x,17.964,A,W-.19,.084,L,0xc6a887,33)
  w.rect(18,x,A+s*.202,W-.12,L+.59)
  for(let i of [-1,1]){
   const X=x+i*(h-.073)
   g.box(X,18.574,A,.068,1.089,L,0x9abcc1,25)
   g.box(X,18.089,A,.147,.214,L,trim)
   g.box(X,19.143,A,.126,.089,L,trim)
   g.box(X,19.057,A,.103,.074,L,light,27)
   g.box(X,17.451,A,.121,.121,L,trim)
   w.block(18,X,A,.108,L/2)
   const pieces=round(L/2.17)
   for(let j=0;j<=pieces;j++)g.box(X,18.575,mix(a,b,j/pieces),.092,1.193,.069,trim)
   for(let z of [-.116,.116])g.box(X-i*(.601+z),18.016,A,.074,.018,L,0xc7b695,6)
  }
  const bays=max(2,round(L/4.01))
  const f=(t,v)=>V(x+(t-.5)*(W+.32),21.71+.753*sin(pi*t)+.224*sin(pi*2*v),mix(a,b,v))
  for(let j=0;j<=bays;j++){
   let v=j/bays
   for(let s of [-1,1]){
    const p=f(s>0?1:0,v)
    g.rod(P(p,-s*.219,-(p.y-17.85),0),p,.084,trim,6,7,.141)
   }
   g.tube(samples(12,t=>f(t,v)),.075,0xeee7d2,6,6)
   g.tube(samples(12,t=>P(f(t,v),0,-.073,0)),.021,light,27,5)
  }
  for(let j=0;j<7;j++){
   const band=j===2||j===4
   g.grid(bays*2,2,(v,t)=>f((j+t)/7,v),band?0x4d6b78:0xa1c2c0,band?7:25)
  }
  for(let v of [.014,.971]){
   const z=mix(a,b,v)
   g.way(brand(pc),x,21.037,z,3.329,.599,s>0?0:pi,brand(o))
   for(let d of [-1,1])g.rod(V(x+d*1.187,21.33,z),f(.5+d*1.187/(W+.32),v),.024,trim,6,6)
  }
  if(L>41){
   const z=mix(a,b,.426)
   const base=z>12&&z<37?.296:0
   g.cyl(x,base/2+8.67,z,.623,17.44-base,0xe3dac2,13,12,.316)
   for(let side of [-1,1])g.rod(V(x,12.45,z),V(x+side*(h-.391),17.51,z),.207,trim,6,9,.189)
   if(!base)w.block(0,x,z,.637)
  }
 },{retail:pc.code,dist:365})
}

export function outline(t){
 const {p,y,i}=t
 if(p===ink){
  if(y<0)return rect(210,250,-3,40)
  return roundRect(210,250,-3,40,2.81)
 }
 if(y===-9.5)return rect(-194,-96,-43.5,-11.65)
 if(y===-5)return rect(-194,-94,-43.5,10)
 const high=max(0,i-6),u=high*1.85
 return roundRect(-194+u*.6,-94-u*.64,-43.5+.41*high,10-u,y>18?10.14:7.52,9)
}
export function oculus(t){
 const {p,y,i}=t
 if(p===ink)return y>0&&y<18?circle(229.3,18.41,5.06+(i-2)*.266,9.11,56):null
 if(y===-9.5)return null
 const n=88
 return Array.from({length:n},(_,j)=>{
  const a=tau*j/n,r=1+.086*sin(a*3+i*.78)+.098*cos(a*2-i*.36)
  return [-144+1.056*cos(i*1.41)+15.641*r*cos(a),-24.5+6.316*r*sin(a)+.672*sin(2*a+i*.876)]
 })
}
function newStorey(w,p,y){
 const t=storey(p,y),{i,code,title,layer,qs,H}=t
 const bay=p===prism,edge=t.edge=outline(t),voids=qs.map(stairHole),hole=t.hole=oculus(t)
 t.extra=shoppingVoids(t)
 for(let a of t.extra){
  voids.push(a);polyBlock(w,y,a)
 }
 const top=t.top=y===0?.052:y+.008
 const trim=bay?brass:inkBlue
 ;(w.shopSlabs??={PB:[],IT:[]})[p.code].push({y:top-.139,edge:bounds(edge),holes:voids.map(bounds)})
 w.floors.push({y,...bounds(edge)})
 if(hole){
  voids.push(hole);polyBlock(w,y,hole)
  const {x,z,r,d}=bounds(hole)
  w.access.inlets.push(slot(x,y,z,2*r,.672,2*d))
 }
 for(const q of qs)w.access.inlets.push(slot(q.x,y,(q.ez+q.z)/2,6.043,.624,q.run+.043))
 if(!bay&&y===-5)voids.push(rect(245.176,247.784,22.988,37.791))
 w.chunk(layer,p.name+' · '+code+' '+title,g=>{
  slab(g,top,edge,voids,bay?i%3===0?0xe2d7bf:0xece3d3:i===5?0x7c8391:0xc6c1c8,bay?23:3,.36,bay?0xd6c8ad:0x535469,bay?13:15,trim)
  if(!bay&&y===-5)stairEnclosure(w,g,sideDoors[2],inkBlue,soda)
  if(hole)glazedEdge(g,hole,top,trim,bay?glow:soda)
  for(let a of t.extra)glazedEdge(g,a,top,brass,glow)
  landing(w,g,t)
 },{retail:p.code,mall:true,dist:bay?408:335})
 w.chunk(layer,p.name+' · '+code+' 上下行',g=>flights(w,g,t),{retail:p.code,mall:true,dist:131})
 return t
}
export function neighbours(w,inclinedRoom,gateFrame){
 retrofit(w)
 movePublicWalk(w)
 garageDoors(w,inclinedRoom,gateFrame)
 for(let o of galleries)shoppingStreet(w,o)
 for(let o of skyLinks)skyBridge(w,o)
 poolCourt(w)
 shopAssets(w)
 for(const p of precincts){
  elevator(w,p)
  const floors=p.levels.map(y=>newStorey(w,p,y))
  envelope(w,p,floors)
  if(p===prism){prismGarden(w,floors);prismAteliers(w,floors)}
  else inkTide(w,floors)
 }
 seedCourt(w)
}
