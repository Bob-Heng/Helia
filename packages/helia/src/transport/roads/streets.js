// Ground network, from the old wharf blocks to the narrow island shuttle.
import {V,P,pi,sin,cos,atan2,hypot,mix,max,min,abs,round,smooth,clamp,rng,steel,teal,brass,white,deep,wood,pine} from '../../core/geo.js'
import {polyBlock} from '../../core/polygon.js'
import {ridePosters} from '../../ui/signage/ridePosters.js'
import {outletSigns,entryDirectory,exitBoard} from './tunnelGuide.js'
import {arrow,bore,gantry} from './roads.js'
import {bayBridge} from './bayBridges.js'
import {buildStreets,extraWidth,recess,edgeLane} from './streetgraph.js'
import {roadLevel} from './corridors.js'
import {clearReservation} from './rightway.js'
import {sides,roadNames,laneWidth} from './interchange.js'

import {rejoin,shoulders,setBack} from '../../world/streets/footways.js'
import {hasZebra,curbHeight,warning,startCrossings} from './crosswalks.js'
import {Walker} from '../walking/walk.js'
const paint=0xe8e5d2,ochre=0xefbb50,kerb=0xbab8a9,basalt=0x657473,iron=0x475559
const grain={W:[0x585657,0x97503b,0xd2bb99],N:[0x45515a,0x316c63,0xd1cbb9],E:[0x525d5c,0x257e88,0xd4ccb5]}
const dress=l=>l.id[0]==='E'&&l.at(l.length*.5).z>140?[0x756b59,0x457765,0xd9c7a8]:grain[l.id[0]]
const norm=t=>V(-t.z,0,t.x)
const angle=t=>atan2(t.z,t.x)
const above=(p,h)=>P(p,0,h,0)
function trim(g,seq,a,b,h,y,c,k=0){
 const n=seq.length-1
 g.grid(1,n,(f,v,i,j)=>seq[j](i?b:a,i?y:h),c,k)
}
function corner(w,j){
 const [tar,accent,stone]=grain[j.prefix],p=P(j.p,0,roadLevel,0)
 w.chunk('park',j.district+' · 街口 '+j.name,g=>{
  // At the short one-way landing both paths turn together. Keep a
  // broken guide between them through the shared curve.
  const ramp=j.arms.find(a=>a.leg.portal&&a.inR)
  if(ramp&&j.arms.some(a=>a.leg.pair&&!a.leg.portal&&a.outR)){
   const [L,R]=[ramp.in,ramp.inR].map(n=>n.edges[0].curve)
   const centre=Array.from({length:29},(_,i)=>{
    const lerp=c=>{const q=i*(c.length-1)/28,u=Math.floor(q);return c[u].clone().lerp(c[min(c.length-1,u+1)],q-u)}
    return lerp(L).lerp(lerp(R),.5)
   })
   for(let i=1;i<27;i+=6)g.strip(centre.slice(i,i+4),.123,paint,0,0,.014)
  }
  for(let {a,b,pts} of j.corners){
   g.tri(p,a.tail(a.half),a.tail(-a.half),tar,8)
   let seq=pts.map((q,i)=>{
    let t=pts[min(i+1,pts.length-1)].clone().sub(pts[max(0,i-1)]).normalize()
    let n=i===0?a.head(a.half):i===pts.length-1?b.head(-b.half):t
    n=norm(n).multiplyScalar(i===0?1:-1)
    return (v,h)=>above(q,h).addScaledVector(n,v)
   })
   for(let i=0;i<pts.length-1;i++)g.tri(p,pts[i+1],pts[i],tar,8)
   trim(g,seq,0,.34,.059,.105,kerb,13)
   trim(g,seq,0,0,-.18,.064,kerb,20)
   trim(g,seq,.34,1.92,.105,.047,stone,22)
   trim(g,seq,1.92,1.92,.047,-.20,stone,20)
   trim(g,seq,-.16,-.062,.012,.012,paint)
  }
 },{street:true,roadbed:'surface'})
}
function crosswalk(g,end){
 const {leg:l,half,cut}=end
 if(!hasZebra(end))return
 // Stripes run parallel to travel. Leave a break at each drainage slot.
 const num=Math.floor((half*2-.88)/.79),d=cut+1.83
 for(let t=0;t<num;t++){
  const side=.79*(t-.5*(num-1))
  const band=(u,v)=>end.at(d+u,side+v,.016)
  g.quad(band(0,-.225),band(0,.225),band(3.46,.225),band(3.46,-.225),paint)
 }
 if(!end.in)return
 const row=(d,u)=>end.at(cut+d,u,.015),right=l.one?half-.298:-.106
 g.quad(row(6.51,-half+.298),row(6.51,right),row(6.88,right),row(6.88,-half+.298),paint)
}
// Turn arrows are drawn on the graded slab. The stem and both
// arrowheads use the same stationing as the lane to avoid floating paint.
function laneArrows(g,l,d,v,sign,node){
 const point=(a,b)=>l.at(d+sign*a,v+sign*b,.024)
 const strip=(a,b,y,z)=>g.quad(point(a,y),point(a,z),point(b,z),point(b,y),paint)
 const turns=node.edges.map(e=>e.kind),through=turns.includes('直行')
 strip(-1.91,through?1.02:.55,-.09,.09)
 if(through)g.tri(point(.96,-.48),point(.96,.48),point(2.02,0),paint)
 for(const s of [-1,1])if(turns.includes(s<0?'左转':'右转')){
  const y=through?-.26:.46
  strip(y-.09,y+.09,s*.09,s*.68)
  g.tri(point(y-.48,s*.61),point(y+.48,s*.61),point(y,s*1.365),paint)
 }
}
function road(w,l){
 const [tar,accent,stone]=dress(l),h=l.width*.5,start=l.a.cut,end=l.length-l.b.cut
 const N=max(2,Math.ceil((end-start)/1.54)),basic=l.width<6.1
 const curb=(d,s)=>s*(h+extraWidth(l,d,s))
 const edge=(d,s,x,y)=>l.at(d,curb(d,s)+s*x,y)
 const bridge=!!l.bridge
 function selector(j,s){
  const d=mix(start,end,j/N),r=curb(d,s),{p,n}=l.frame(d)
  p.y=l.profile(d)
  const kerb=curbHeight(l,d)
  return (x,y)=>{
   let dy=y
   if(!bridge&&x>=0&&y>.039&&kerb<1)dy=mix(.021+.018*clamp(x/1.81),y,kerb)
   return above(p,dy).addScaledVector(n,r+s*x)
  }
 }
 const left=[],right=[]
 for(let i=0;i<=N;i++){left.push(selector(i,-1));right.push(selector(i,1))}
 w.chunk('park',l.region+' · '+l.name,g=>{
  g.grid(1,N,(u,v,i,j)=>(i?right:left)[j](0,0),tar,8)
  if(bridge)g.grid(1,N,(u,v,i,j)=>(i?right:left)[j](1.31,-.524),basalt,20)
  for(let s of [-1,1]){
   const seq=s<0?left:right,wide=bridge?1.31:basic?1.695:2.275
   trim(g,seq,-.248,-.145,.011,.011,paint)
   trim(g,seq,-.111,0,.007,.007,basalt,6)
   trim(g,seq,0,0,bridge?-.52:-.186,.081,kerb,20)
   trim(g,seq,0,.232,.081,.104,kerb,13)
   trim(g,seq,.232,wide,.104,.047,stone,22)
   trim(g,seq,wide,wide,.047,bridge?-.52:-.243,basalt,20)
   if(bridge){
    for(let y of [.33,.53,.73,1.046]){
     trim(g,seq,1.09,1.09,y,y+.072,y>1?brass:steel,6)
     trim(g,seq,1.013,1.17,y+.072,y+.072,kerb,6)
    }
    for(let d=start;d<end;d+=2.47)g.rod(edge(d,s,1.084,.04),edge(d,s,1.084,1.062),.068,steel,6,5)
    trim(g,seq,1.32,1.32,-.389,-.327,0xffe3aa,5)
    for(let d=start+14;d<end-7;d+=18){
     const p=edge(d,s,-.85,-.49)
     g.cyl(p.x,p.y-2.1,p.z,.418,4.2,basalt,20,10,.72)
    }
   }
  }
  if(!l.one){
   const a=start+.56,b=end-.56
   if(l.width>=7.51){
    const v=l.samples(a,b,1.32)
    for(let k of [-1,1])g.strip(v,.101,ochre,0,k*.129,.013)
   }else for(let d=a;d<b-1;d+=6.51)g.strip(l.samples(d,min(b,d+2.75),1.14),.124,ochre,0,0,.013)
  }
  if(l.pair){
   g.strip(l.samples(start,end,1.1,0,.014),.122,paint)
   laneArrows(g,l,(start+end)/2,-laneWidth/2,1,l.b.in)
   laneArrows(g,l,(start+end)/2,laneWidth/2,1,l.b.inR)
  }
  for(let s of l.one?[1]:[-1,1]){
   const a=s>0?start:end,D=end-start
   for(let j=16;j<D-10;j+=75){
    const d=a+j*s,k=s*edgeLane(l)
    if(!l.bay||abs(l.bay.d-d)>18)arrow(g,l.at(d,k),l.at(d+1*s,k),basic?.747:.946)
   }
  }
  crosswalk(g,l.a);crosswalk(g,l.b)
 },{street:true,roadbed:'surface'})
 w.chunk('park',l.name+' · 路缘与排水',g=>{
  warning(g,l.a);warning(g,l.b)
  for(let s of [-1,1])for(let d=start+2;d<end-.6;d+=2.84){
   if(curbHeight(l,d)<.99)continue
   const p=edge(d,s,.003,.087),q=edge(d,s,.24,.112)
   g.rod(p,q,.012,basalt,6,4)
   if((d-start)%17.04>2.9)continue
   const frame=l.frame(d),angle=atan2(frame.t.z,frame.t.x),pos=edge(d,s,-.079,.014)
   g.box(pos.x,pos.y,pos.z,.71,.023,.164,iron,6,angle)
   for(let i=-3;i<=3;i++){
    const l=pos.clone().addScaledVector(frame.t,i*.096)
    g.box(l.x,l.y+.017,l.z,.027,.015,.135,0x879590,6,angle)
   }
  }
 },{street:true,dist:61})
 if(bridge){
  const points=l.samples(start,end,1.31)
  for(let p of points)p.y-=roadLevel
  const p=points[Math.floor(points.length/2)]
  w.slopes.push({name:l.name,road:true,route:points,half:h+1.08,box:{x:p.x,z:p.z,d:l.length*.56+8}})
 }
 if(l.bay)shelter(w,l)
}
// Confirmation across the T-junction, facing drivers as they finish the
// paired left turn. The pole is behind the far sidewalk, clear of both arms.
function forkPost(w,l){
 const a=l.b,t=a.t,centre=a.joint.p.clone().addScaledVector(t,-5.85)
 const lanes=[a.in,a.inR].map((v,i)=>({dir:i?'right':'left',title:v.edges[0].title,zones:''}))
 const {x,z}=centre
 w.chunk('park',l.name+' · 出地分向',g=>{
  g.cyl(x,1.72,z,.098,3.44,iron,6,9)
  g.cyl(x,.317,z,.155,.614,steel,6,9)
  g.way({title:l.name,tone:'road',routes:true,lanes},x+t.x*.14,3.12,z+t.z*.14,5.72,1.114,atan2(-t.x,t.z))
 },{street:true,dist:128})
 w.block(0,x,z,.18)
}
function shelter(w,l){
 const b=l.bay,{name,en,code,d,sign,p,tangent:t,normal:n}=b
 const [,accent,stone]=dress(l),a=angle(t),frame=atan2(-n.x,n.z)
 const m=(x,y,z)=>above(p,y).addScaledVector(t,x).addScaledVector(n,z)
 w.chunk('park',code+' · '+name+' · 电动接驳',g=>{
  const f=(x,y,z,u,v,d,c,k=0)=>{let q=m(x,y,z);g.box(q.x,q.y,q.z,u,v,d,c,k,a)}
  f(0,-.064,0,13,.344,3.58,stone,22)
  f(0,.115,-1.414,12.8,.021,.27,0xd3a552,13)
  for(let j=-14;j<=14;j++)f(j*.437,.135,-1.414,.036,.013,.22,0xb99341,13)
  for(let s of [-1,1]){
   f(s*3.2,1.555,1.11,.097,2.96,.123,iron,6)
   f(s*3.2,.231,1.11,.25,.26,.275,kerb,13)
   f(s*2.48,1.06,1.17,1.32,1.421,.053,0x7dabad,25)
   g.rod(m(s*3.19,2.3,1.095),m(s*3.19,2.91,-.92),.065,steel,6,6)
  }
  f(0,3.018,.174,7.74,.15,2.98,accent,6)
  f(0,3.12,.174,7.61,.068,2.81,0x16435a,7)
  f(0,2.859,-.953,6.372,.064,.074,0xffebb2,5)
  f(0,1.37,1.21,3.62,2.348,.082,0x91b8b6,25)
  for(let j=-1;j<=1;j++)f(-1.43,.548,.73+j*.168,2.426,.079,.13,wood,4)
  for(let x of [-2.46,-.49])f(x,.32,.731,.089,.414,.447,iron,6)
  const q=m(0,2.368,1.095)
  g.way({title:name,code,sub:en,tone:'ink'},q.x,q.y,q.z,3.52,.772,frame+pi,{title:name,code,sub:en,tone:'ink'})
  const post=m(4.6,0,.049)
  g.cyl(post.x,post.y+1.597,post.z,.064,3.02,steel,6,8)
  const board={title:name,code,sub:'EV · '+en,tone:'road'}
  g.way(board,post.x,post.y+2.68,post.z,2.337,.563,atan2(t.x,-t.z),board)
  for(let i=-5.4;i<=5;i+=1.27)f(i,.016,-4.36,.735,.025,.11,ochre)
  arrow(g,m(-3.7,0,-3.18),m(-2.7,0,-3.18),.68,ochre)
 },{street:true,dist:208})
 polyBlock(w,0,[[-3.238,1.059],[3.238,1.059],[3.238,1.253],[-3.238,1.253]].map(([x,z])=>{const q=m(x,0,z);return [q.x,q.z]}))
 for(let [x,z,r] of [[-3.2,1.11,.16],[3.2,1.11,.16],[4.6,.05,.14],[-1.94,.74,.64],[-.93,.74,.64]]){
  const v=m(x,0,z);w.block(0,v.x,v.z,r)
 }
}
// Daylight cuts end exactly at the bored section. A continuous paved seam
// at -5.6 metres separates the exposed wall from the submerged lining.
function outlet(w,l){
 const {into,id,name,en,lip,flat,k}=l
 const [tar,accent,stone]=dress(l)
 const first=l.a.cut,h=l.width*.5,dual=l.pair,frame=l.frame(0),t=frame.t,n=frame.n
 const rot=angle(t),s=into?1:-1,head=t.clone().multiplyScalar(s)
 const heading=atan2(head.x,-head.z)
 const m=(d,u,y)=>l.at(d,u,y)
 const fixed=(d,u,y)=>{let p=m(d,u,0);p.y=y;return p}
 const headingData={...(w.visitor?{portal:true}:{}),title:into?'中央岛':name,code:id,sub:into?'Central Island':en,dir:'up',tone:'road'}
 const noreturn={title:'禁止驶入',sub:'No entry',tone:'ink'}
 w.chunk('park',id+' · '+name+' · 敞口段',g=>{
  const p=l.samples(first,lip,1.02)
  g.strip(p,l.width,tar,8)
  g.strip(p,l.width,basalt,20,0,-.258)
  const band=(a,b,fx,fy,c,k=0)=>{
   const N=Math.ceil(abs(b-a)/2.05)
   g.grid(1,N,(u,v,i,j)=>(i?fy:fx)(mix(a,b,v)),c,k)
  }
  for(let side of [-1,1]){
   const v=side*h
   const wall=(u,y)=>d=>m(d,v-u*side,y)
   const level=(u,y)=>d=>fixed(d,v-u*side,y)
   band(first,lip,wall(0,-.37),level(0,.53),0x939a91,20)
   band(first,lip,wall(.305,.291),wall(.305,-.02),kerb,13)
   band(first,lip,wall(0,.291),wall(.305,.291),stone,13)
   band(first,lip,wall(.54,.012),wall(.431,.012),paint)
   band(flat,lip,wall(-.599,-.27),level(-.599,.54),basalt,20)
   band(flat,lip,level(-.599,.54),level(.032,.54),stone,13)
   band(flat,lip,level(.032,.435),level(.032,.545),accent,6)
   band(flat+23,lip,wall(.025,.772),wall(.025,1.003),accent,6)
   band(flat+23,lip,wall(.029,.703),wall(.029,.763),0xffebbe,5)
   band(first,flat,level(0,.43),level(-.46,.43),kerb,13)
   for(let y of [.74,1.126]){
    g.rod(fixed(flat,v+side*.326,y),fixed(lip,v+side*.326,y),y>1?.055:.032,y>1?steel:iron,6,7)
   }
   for(let d=flat;d<lip;d+=2.5){
    g.rod(fixed(d,v+side*.326,.485),fixed(d,v+side*.326,1.139),.041,steel,6,5)
    g.rod(m(d,v-side*.018,.307),fixed(d,v-side*.018,.456),.018,0x465554,20,4)
   }
   for(let d=flat+6;d<lip-2;d+=8.28){
    g.rod(m(d,v-side*.308,.194),m(d+1.3,v-side*.308,.194),.042,0xffecbc,5,4)
    const r=fixed(d,v+side*.418,.594)
    g.cyl(r.x,.655,r.z,.128,.29,steel,6,7)
    if((d-flat)%16.56<8.28){
     const u=fixed(d,v+side*.422,5.25)
     g.rod(r,u,.068,iron,6,7,.041)
     g.rod(u,fixed(d,v-side*.58,5.25),.074,steel,6,5)
     g.rod(fixed(d,v-side*.13,5.184),fixed(d,v-side*.58,5.184),.049,0xfff6c1,5,6)
    }
   }
   const nose=fixed(flat,v+side*.31,.58)
   g.cyl(nose.x,.59,nose.z,.288,1.075,0xe6ab43,13,9)
   for(let i=0;i<3;i++)g.cyl(nose.x,.361+i*.3,nose.z,.292,.135,white,0,9)
   g.rod(fixed(flat,v+side*.31,1.121),fixed(flat,v+side*.31,5.872),.084,steel,6,8)
   if(side===1)for(let i=0;i<6;i++){
    const d=lip-i*2.24
    g.rod(fixed(d,v+side*.196,.36),fixed(d,-v-side*.196,.36),.117,steel,6,6)
    band(d-1.18,d-.17,u=>fixed(u,v,.423),u=>fixed(u,-v,.423),0x2c5362,7)
   }
  }
  const stripe=!into&&dual?flat+32:first+.5
  if(dual&&!into)g.strip(l.samples(first,stripe-.35,1,0,.014),.124,paint)
  if(dual)for(let d=stripe;d<lip-1;d+=6){
   g.strip(l.samples(d,min(d+2.85,lip-.25),.9,0,.014),.124,paint)
  }
  for(let i=flat+7;i<lip-4;i+=31)for(const v of dual?[-laneWidth/2,laneWidth/2]:[0]){
   if(dual&&!into)laneArrows(g,l,i,v,s,v>0?l.a.in:l.a.inR)
   else arrow(g,m(i,v,0),m(i+s,v,0),1.04)
  }
  const banner=fixed(flat,0,5.25),across=fixed(flat,h+.473,5.786)
  if(dual&&!into){
   g.way(exitBoard(l),banner.x,5.046,banner.z,7.54,1.47,heading,noreturn)
  }else g.way(headingData,banner.x,banner.y,banner.z,dual?5.67:4.83,dual?1.192:.986,heading,into?null:noreturn)
  g.rod(across,fixed(flat,-h-.473,5.786),.11,steel,6,7)
  if(dual&&!into){
   for(const d of [first+4,first+4.35])g.strip([m(d,-h+.54,.023),m(d,h-.54,.023)],.171,paint)
  }
  if(dual&&into){
   // Mount the directory on the second roof beam. The first lane selection
   // gantry is a further 54 m into the bore, a separate reading task.
   const d=lip-5.5-4.83,p=m(d,0,0),heading=l.frame(d).t
   const board={title:'停车分区',tone:'road',parkingDirectory:entryDirectory(k)}
   const width=7.94,h=1.48
   gantry(g,p,heading,board,width,h,.282-p.y,4.105)
   ;(w.roadSigns??=[]).push({label:id+' · '+name,stage:'directory',board,p,heading,i:0,x:0,width,h})
  }
  const face=fixed(lip,0,0)
  g.box(face.x,-.148,face.z,.48,.829,l.width+1.27,stone,13,rot)
  g.box(face.x,.527,face.z,.427,.65,l.width+1.335,accent,6,rot)
  for(let d=lip-5.5;d>lip-37;d-=4.83){
   g.rod(fixed(d,h+.028,.282),fixed(d,-h-.028,.282),.102,0xfbe6be,5,6)
  }
 },{street:true,portal:id,roadbed:'portal'})
 const obj=l.samples(lip,l.length,1.79)
 if(!into)obj.reverse()
 const j=obj.length
 const markers=w.visitor?outletSigns(l,obj):[
  [round(j*.24),into?{title:roadNames[k],sub:'Central Island',code:k%2?'B2':'B1',dir:'up',tone:'road'}:headingData],
  [j-34,into?{title:sides[k]+'主路',sub:'Through',code:k%2?'B2':'B1',dir:'up',tone:'road'}:headingData]
 ]
 const expand=()=>dual?laneWidth*.5:0
 const twin=g=>{
  for(let d=lip+1;d<l.length-1;d+=6){
   g.strip(l.samples(d,min(d+2.85,l.length-.28),.75,0,.014),.124,paint)
  }
  for(let d=lip+16;d<l.length-5;d+=52)for(let v of [-laneWidth*.5,laneWidth*.5]){
   arrow(g,m(d,v,0),m(d+s,v,0),.916)
  }
 }
 bore(w,id+' · '+name+' · 联络隧道',obj,{portal:id,accent:k%2?0x46b5ae:0xefaa5f,signs:markers,dist:238,expand,dual,mark:dual?twin:null})
}
export function outerStreets(w){
 const s=w.streets=buildStreets(w.network,w.coastSurvey)
 clearReservation(w,s)
 for(const p of s.segments)if(p.portal)outlet(w,p);else if(p.coast)bayBridge(w,p);else road(w,p)
 for(const j of s.nodes)corner(w,j)
 for(const l of s.segments)if(l.landing&&l.pair)forkPost(w,l)
 ridePosters(w)
 if(w.folk){
  const walker=new Walker(w)
  rejoin(w,walker)
  setBack(w,walker,true)
  shoulders(w,walker,extraWidth)
  startCrossings(w,walker)
 }
}
