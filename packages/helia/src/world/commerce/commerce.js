import {workshopBay,backWindow} from '../foundry/worksBays.js'
import {dialAt,tower} from '../districts/clockCourt.js'
import {annex} from './annex.js'
import {V,P,polar,lerp,samples,rng,S,white,cream,brass,pine,leaf,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {commerce} from '../layout/sites.js'
import {polyBlock,within} from '../../core/polygon.js'
import {stock,boutique,shopFrame,shopNames,retail,hex} from './shops.js'
import {volume} from '../architecture/highrise.js'
const copper=0xb27b4f,bronze=0x66503a,onyx=0x293539,cream2=0xf3ead8,limestone=0xdcc7a1,iron=0x3e4445
const profiles={
 fig:[0xe6d6bd,0x926340,0x375a51,23],heritage:[0xc3a885,0xd7bb98,0x4a5553,23],
 media:[0xb0b6b5,0x37494f,0x496879,6],works:[0xb35536,0x474743,0x5f7570,19],
 luxe:[0xe1c9a9,0xa17c49,0x48535d,23],deco:[0xdfb881,0x77402e,0x506a6a,13]
}
const names=['TERRACE','BAMBOO','CHA','GROVE','BANYAN WALK','MOSS','CENTRAL STORES','MIRROR','NANYANG','SILVER ART','HERITAGE','SOUTH ANNEX','EMPIRE','TRACERY','ENGINE HALL','WORKS Nº2','WAREHOUSE','ART LAB','MOSS GOLD','RIVERA','AMBER','PAVILION','CANOPY','CIVIC HALL','EXCHANGE']
const signStyle={fig:7,works:3,media:0,luxe:0,heritage:5,deco:5}
// Leases run from the west workshop along the old track, then round
// each return. The former repair shop and the fashion hall stay open.
const yardShops=[
 [66,36,15,0,14,8,37,87,60,80,82],
 [56,51,58,21,71,27,39,83],
 [62,85,18,50,48,63,32,29,49,23,52,9],
 [43,38,2,33,17,11,81,77,70]
]
const yardSkins=[
 [0xb35536,0x414a42,0x5f7570,19],
 [0xb66a45,0x3e5b54,0x6a8d89,19],
 [0x8d432e,0x3e4544,0x4d6669,19],
 [0xdbcbb0,0x6b5040,0x6a827d,23]
]
function local(s,i,y,d=0){
 const [x,z]=s.pts[i%s.pts.length]
 return V(s.x+(x-s.x)*(1-d/s.r),y,s.z+(z-s.z)*(1-d/s.d))
}
function outline(s,y,d=0){return s.pts.map((p,i)=>local(s,i,y,d))}
function slab(g,s,y,h,d,c,k,roof=null){
 let bottom=outline(s,y-h,d),top=outline(s,y,d)
 for(let i=0;i<s.pts.length;i++){
  let j=(i+1)%s.pts.length
  g.quad(bottom[i],bottom[j],top[j],top[i],c,k)
  g.tri(V(s.x,y-h,s.z),bottom[i],bottom[j],tint(c,.91),k)
  g.tri(V(s.x,y,s.z),top[j],top[i],roof??c,roof===null?k:g.w.visitor&&s.style==='works'?20:2)
 }
}
function fascia(g,s,y,h,d,c,k=6){
 let top=outline(s,y,d)
 for(let i=0;i<top.length;i++){
  let p=top[i],q=top[(i+1)%top.length]
  g.quad(p,q,P(q,0,h,0),P(p,0,h,0),c,k)
 }
}
function framepoint(p,q,t,y=0,off=0){
 let o=lerp(p,q,t),a=atan2(q.z-p.z,q.x-p.x)
 return P(o,-sin(a)*off,y,cos(a)*off)
}
function baseFront(w,g,s,h,r){
 const {id,pts,name,style,active,edges}=s,yard=w.visitor&&style==='works'
 const [stone,trim,gl,k]=yard?yardSkins[id-14]:profiles[style]
 let collision=[],out=outline(s,0),pool=retail[style],picks=0
 const allow=[0,1,2,4,6,7,8,10,11,12,14,16,18,19,20,23,24].includes(id)
 for(let i=0;i<out.length;i++){
  let a=out[i],b=out[(i+1)%out.length],e=edges.findIndex(t=>t[0]===i)
  let width=a.distanceTo(b),A=atan2(b.z-a.z,b.x-a.x)
  collision.push([a.x,a.z])
  let l=active.indexOf(e)
  if(l<0||width<5.1){
   const at=shopFrame(g,a,A)
   g.quad(a,b,P(b,0,h,0),P(a,0,h,0),e<0?gl:stone,e<0||width<9?1:k,0,0,max(1,round(width/1.61)),1)
   at.box(.104,h*.5,.015,.18,h,.296,trim,6)
   if(width>8){
    let n=round(width/4.2)
    for(let j=0;j<n;j++){
     let u=(j+.5)*width/n
     at.box(u,2.66,.084,width/n-.64,3.3,.187,gl,1)
     at.box(u,1,.25,width/n-.56,.24,.77,trim,k)
     at.box(u,2.62,.19,.122,3.36,.17,trim,6)
     at.box(u,2.84,.19,width/n-.61,.105,.17,trim,6)
     if(yard)backWindow(g,at,id,u,width/n,j)
    }
   }
   continue
  }
  let n=max(1,round(width/(style==='luxe'?10.6:style==='works'?6.98:8.03))),d=width/n
  for(let j=0;j<n;j++){
   let o=lerp(a,b,(j+.5)/n),walk=l===0&&j===floor(n*.5)&&allow&&d>=6.41
   let index=pool[(id*5+l*3+j+floor(r()*3))%pool.length]
   if(walk&&[2,0,4,6,14].includes(id))index=({2:0,0:3,4:17,6:20,14:14})[id]
   let cover=style==='heritage'||(style==='fig'&&j%2!==0)||style==='works'&&j%2===0
   let blade=(style==='heritage'||style==='deco'||style==='works'||style==='fig')&&j%3===0&&d>6.18&&l<2
   if(yard&&l===0&&abs(d*(j+1-n*.5)-.52)<7.68)blade=false
   const fitout={walk,style,height:h-.26,cover,blade,roofLift:id===11&&walk}
   if(yard)fitout.lease=yardShops[id-14][picks]
   index=boutique(w,g,o,A,d,index,fitout)
   w.stalls.push({kind:index,site:id,walk,x:o.x,z:o.z,a:A,w:d,pavement:fitout.pavement})
   const {box,sign,map}=shopFrame(g,o,A)
   if(walk){
    // Reserve a real recess in the site's collision polygon between the shop displays.
    for(let [u,v] of [[- .85,0],[-.85,-1.85],[.4-d*.5+1.05,-1.85],[.4-d*.5+1.05,-6.11],[d*.5-1.45,-6.11],[d*.5-1.45,-1.85],[.85,-1.85],[.85,0]]){
     let p=map(u,0,v);collision.push([p.x,p.z])
    }
   }
   if(l===0&&(j===floor(n/2))&&width>12&&id!==4&&id!==1){
    // Building logotypes are mounted on an upper coping rather than every bay.
    let y=style==='heritage'||style==='works'?h+2.44:h+1.38
    let gld=style==='heritage'||style==='deco'
    let u=-d*(j-(n-1)*.5),W=min(11.6,width*.65)
    if(yard){
     W=[9.526,9.381,6.571,9.473][id-14]
     y=h+[2.895,1.795,2.425,2.581][id-14]
    }
    let step=yard?1.022:style==='works'?.44:style==='fig'?.94:.71
    box(u,y,step,W+.31,2.25,.38,style==='fig'?bronze:trim,6)
    if(w.visitor&&style==='works'){
     let bg=['#204039','#743926','#183e46','#efe5d3'][id-14]
     for(let side of [-1,1]){
      box(u+side*W*.389,y,step-.395,.123,1.954,.581,trim,6)
      box(u+side*W*.389,y-.981,step-.434,.157,.085,.867,0xb68a51,6)
     }
     sign(u,y,step+.216,W,2.116,'~10 '+name+'|'+names[id],id===17?'#42362b':'#ffe9bc',bg)
    }else sign(u,y,step+.216,W,2.05,'~'+signStyle[style]+' '+name+'|'+names[id],gld?'#ffe8b7':'#ffedce',gld?'#6a3225':style==='works'?'#323734':style==='fig'?'#594128':'#243337')
   }
   if(j>0&&j%2===1&&d>5.81){
    let q=map(-d*.5,.084,.75)
    w.instance('park','外摆 · 香草',q.x,.08,q.z,.9,j,{dist:65})
    w.block(0,q.x,q.z,.31)
   }
   picks++
  }
 }
 polyBlock(w,0,collision)
}
function overstory(w,g,s,h,rand){
 const {style,height:H,id,pts,edges,x,z}=s
 let [stone,trim,gl,k]=w.visitor&&style==='works'?yardSkins[id-14]:profiles[style]
 const historic=style==='heritage'||style==='deco',woven=style==='fig',high=style==='luxe',factory=style==='works'
 const N=max(1,round((H-h)/4.75)),step=(H-h)/N
 let last=0
 for(let l=0;l<N;l++){
  const y=h+l*step
  const inset=woven?min(s.r*.46,s.d*.46,(id===4||id===1?5.04:1.3)+l*1.61):historic?l===N-1&&N>2?1.3:0:factory?.13:1.05+sin(l*1.84+id)*.67
  const width=woven?((id===4||id===1)&&l===0?5.48:2.31):high?1.63:factory?.48:.76
  slab(g,s,y,l===0?.52:.47,inset-width,stone,k)
  fascia(g,s,y-.51,.1,inset-width-.026,woven?copper:trim,6)
  fascia(g,s,y-.416,.044,inset-width-.034,0xffd199,5)
  if((woven||high||!historic&&!factory&&l%2===0)&&!(l===0&&(id===4||id===1))){
   fascia(g,s,y,.63,inset-width+.052,0x596b69,6)
   fascia(g,s,y+.64,.108,inset-width+.034,trim,6)
  }
  let ring=outline(s,y,inset)
  for(let i=0;i<pts.length;i++){
   const a=ring[i],b=ring[(i+1)%pts.length]
   const A=atan2(b.z-a.z,b.x-a.x),len=a.distanceTo(b),e=edges.findIndex(p=>p[0]===i)
   const count=max(1,round(len/(historic?3.4:factory?5.38:high?2.57:2.12)))
   const pitch=len/count
   let B=tint(gl,(.86+rand()*.23))
   g.quad(a,b,P(b,0,step,0),P(a,0,step,0),B,1,0,0,count*(factory?3:1),1)
   const {box,map}=shopFrame(g,a,A)
   if(e<0){
    box(0,step*.5,0,.136,step,.217,trim,6)
    continue
   }
   if(w.visitor&&factory){
    workshopBay(g,id,e,a,A,len,count,step,stone,trim,k,s.active[0]===e)
    continue
   }
   if(historic||factory){
    box(len*.5,.47,.17,len+.02,.94,.49,stone,k)
    box(len*.5,step-.42,.19,len+.015,.87,.47,stone,k)
    box(len*.5,step-.72,.39,len,.11,.29,limestone,23)
    for(let j=0;j<count;j++){
     let u=(j+.5)*pitch
     box(u-pitch*.5,step*.5,.27,factory?.77:.56,step,.88,stone,k)
     box(u,step*.51,.14,.082,step-.82,.182,iron,6)
     box(u,step*.63,.147,pitch-.36,.096,.17,iron,6)
     box(u,.91,.43,pitch-.12,.24,.64,limestone,23)
     if(historic&&l===0){
      g.tube(samples(11,t=>map(u+(pitch-.53)*.5*cos(t*pi),step-1.76+1.12*sin(t*pi),.54)),.198,limestone,23,6)
      box(u,step-.67,.51,.45,.52,.58,cream,23)
     }
     if(factory)for(let m=0;m<2;m++)box(u+pitch*(m-.5)*.41,step*.49,.151,.071,step-.95,.175,iron,6)
    }
   }else{
    for(let j=0;j<count;j++){
     const u=(j+.5)*pitch
     let blade=high&&j%4<2||woven&&j%7<3
     let c=woven?0xa56b40:high?0xaf8651:0x536571
     box(j*pitch,step*.5,.24,blade?.289:.105,step,.53,c,woven?4:6)
     if(blade)for(let m=1;m<(woven?4:3);m++){
      let p=map(u-pitch*.5+m*(pitch/(woven?4:3)),step*.5,.27)
      g.box(p.x,p.y,p.z,.117,step,.61,c,woven?4:6,A+.43*sin(id+l*1.38+j*.42+m*.18))
     }
    }
   }
   if((woven||high&&l%2===1)&&!(l===0&&(id===1&&e===0||id===4&&e===3))){
    // A planted outer edge with breaks and overhanging vines.
    for(let j=1.3;j<len-.54;j+=2.56){
     if((j+l*3.63+e*4)%12>8.12)continue
     let p=map(j,.46,width-.49),sz=rand(.79,1.29)
     box(j,.38,width-.46,2.51,.71,.83,0x62533f,13)
     w.instance('park','shrub',p.x,p.y+.17,p.z,sz,-A,{dist:170})
     let q=map(j,.7,width+.06)
     w.instance('park','垂藤',q.x,q.y,q.z,rand(.8,1.22),-A,{dist:142})
     if(l%2===0&&j>4.4&&j<len-2&&rand()<.27){
      let v=map(j,.51,width-1)
      w.instance('park','tree'+(id+l)%4,v.x,v.y,v.z,.49,e,{dist:195})
     }
    }
   }
  }
  last=inset
 }
 slab(g,s,w.visitor&&id!==11?H-.037:H,.56,last-(woven?1.56:1.07),stone,k,woven||high?0x668548:0xb7ad99)
 fascia(g,s,w.visitor&&id!==11?H-.083:H,w.visitor&&id!==11?.693:.61,last-(woven?1.49:.86),trim,6)
 if(factory){
  if(w.visitor)return
  let a=s.pts[s.edges[0][0]],b=s.pts[s.edges[0][1]],A=atan2(b[1]-a[1],b[0]-a[0])
  const {map,box}=shopFrame(g,V(x,H,z),A)
  let n=max(2,round(2*s.r/6.41)),p=s.r*1.63/n,D=s.d*.53
  for(let i=0;i<n;i++){
   let u=p*(i-n/2)
   g.quad(map(u,0,-D),map(u+p,2.71,-D),map(u+p,2.71,D),map(u,0,D),0x314b61,7,0,0,1,3)
   box(u+p,1.31,0,.118,2.71,D*2,0x606e6d,1)
   for(let m of [-1,1]){
    g.tri(map(u,0,D*m),map(u+p,2.71,D*m),map(u+p,0,D*m),stone,k)
    g.rod(map(u,0,D*m),map(u+p,2.71,D*m),.065,copper,6,5)
   }
  }
 }else if(id===11){
  // This entire deck is laid out by the South Annex garden module.
  return
 }else if(historic){
  fascia(g,s,H+.63,.31,last-1.21,limestone,23)
  volume(g,x,z,w.visitor?H-.089:H,s.r*1.28,s.d*1.19,3.71,{col:0x384f58,trim:stone,k:23,bar:.42,space:2.88})
  g.box(x,H+3.92,z,s.r*1.25,.39,s.d*1.15,0x533b32,6)
 }else{
  for(let i=0;i<7;i++){
   const [X,Z]=s.pts[(i*4+1)%s.pts.length]
   let q=woven?.52:.735,sc=rand(.46,.823),u=mix(x,X,q),v=mix(z,Z,q)
   if(woven&&abs(u-x)<7&&abs(v-z)<4.25||!woven&&!high&&abs(u-x)<12.4&&abs(v-z)<8)continue
   g.cyl(u,H+.189,v,1.131,.402,0x856e52,13,18,1.207)
   g.cyl(u,H+.397,v,1.112,.033,0x56472d,21,18)
   g.ring(u,H+.398,v,1.183,.073,0xbeaa81,13,18)
   w.instance('park','tree'+i%4,u,H+.397,v,sc,i,{dist:267})
  }
  if(!woven){
   let W=min(s.r*.87,12),D=min(s.d*.81,11.86)
   g.box(x,H+(w.visitor?.902:.95),z,W,w.visitor?1.966:1.87,D,0x4d615d,20)
   if(high)for(let j=-1;j<=1;j++)g.box(x,H+2.1+.17*j,z+j*D*.34,W+1,.21,D*.32,0x2b5061,7)
  }
 }
}

function clockHouse(w){
 w.chunk('park','东栈 · 钟楼的铜顶',g=>{
  const {x,z,H}=tower
  volume(g,x,z,w.visitor?23.928:24,11,12,w.visitor?11.072:11,{col:0x405056,trim:0xb8926b,k:23,bar:.64,depth:.73,lip:.48})
  g.box(x,H-.31,z,12.42,8.79,12.72,limestone,23)
  for(let i=0;i<4;i++){
   let a=i*pi/2,{map,box}=shopFrame(g,V(x,H,z),a)
   let at=(u,r,d=0)=>map(cos(u)*r,sin(u)*r,6.48+d)
   g.grid(48,1,(u,v)=>at(u*tau,v*3.21),0xffecb5,27,true)
   for(let r of [3.18,3.47])g.tube(samples(48,u=>at(u*tau,r,.056)),.132,bronze,6,6,true)
   for(let j=0;j<60;j++){
    const large=j%5===0,top=j%15===0
    g.rod(at(j*pi/30,top?2.41:large?2.67:2.936,.086),at(j*pi/30,3.047,.086),top?.111:large?.069:.022,ink2,6,7)
    if(top)g.rod(at(j*pi/30,2.507,.191),at(j*pi/30,2.906,.191),.024,brass,6,7)
   }
   for(let j of [1.932,2.147,3.731])g.tube(samples(80,u=>at(u*tau,j,.036)),.017,bronze,6,6,true)
   for(let j=0;j<24;j++)g.rod(at(j*pi/12,3.573,.019),at(j*pi/12,3.695,.021),.034,bronze,6,6)
   // Clock and foley strike ten together at frame 948 of the film.
   for(let [j,period] of [43200,3600,60].entries()){
    let reach=[1.93,2.609,2.848][j],radius=[.175,.109,.038][j]
    const hand=w.chunk('park','东栈 · '+['时针','分针','秒针'][j]+' '+(i+1),g=>{
     const C=j===2?0x9b3627:ink2
     g.rod(V(0,-.454,0),V(0,.947*reach,0),radius,C,6,7,radius*.463)
     g.ball(0,0,0,.283-j*.05,.283-j*.05,.067,j===2?brass:C,6,16,8)
     g.prism([V(-radius*.604,reach*.837,0),V(radius*.604,reach*.837,0),V(0,reach,0)],V(0,0,.038),C,6)
     if(j!==2)g.rod(V(0,.423,radius*.93),V(0,reach*.773,radius*.613),.025,brass,6)
     else g.ball(0,-.494,0,.134,.134,.044,C,6)
    },{dynamic:true,noShadow:true,dist:410})
    hand.position.copy(map(0,0,6.749+j*.27))
    hand.rotation.order='YXZ';hand.rotation.y=-a
    const tick=t=>{hand.rotation.z=-tau*dialAt(t,w.dial)/period}
    tick(0);w.ticks.push(tick)
   }
  }
  for(let j=0;j<3;j++)g.box(x,H+4.69+j*.35,z,13.99-.43*j,.39,13.99-.43*j,limestone,23)
  g.grid(36,12,(u,v)=>polar(V(x,H+5.83,z),6.45*cos(pi*v*.5),u*tau,7.22*sin(pi*v*.5)),0x347363,6,true)
  for(let j=0;j<8;j++)g.tube(samples(15,v=>polar(V(x,H+5.83,z),6.5*cos(pi*v*.5),j*pi/4,7.33*sin(pi*v*.5))),.124,bronze,6,6)
  g.rod(V(x,H+12,z),V(x,H+20,z),.23,brass,6,8,.04)
 })
}
const ink2=0x30271e
function office(w){
 w.chunk('towers','瑞湾中心 · 河岸总部',g=>{
  // Two offset office plates tied by a receding winter garden.
  for(let i=0;i<2;i++){
   const x=163+19*i,z=-159+6*i,h=i?154:193
   const at=(u,v,d=0)=>{
    let a=tau*u+.18,rx=(12.87+d)*(1-.43*v**5),rz=(18.72+d)*(1-.22*v**6)
    let sq=v=>Math.sign(v)*abs(v)**.43
    return V(x+rx*sq(cos(a))+5.84*v**2,(h-17.2*cos(a)*v**6)*v+38,z+rz*sq(sin(a))+4*sin(pi*v))
   }
   g.grid(32,45,(u,v)=>at(u,v),i?0x605950:0x314a5e,1,true,46,44)
   for(let j=0;j<30;j++){
    const u=(j+.26)/30
    g.grid(1,28,(m,v)=>at(u,v,.08+m*(i?.81:1.18)),j%3===0?0xb88651:0x949082,6)
    g.tube(samples(21,v=>at(u,v,.77)),.117,j%7===0?0xf7c476:0xd1b086,j%7===0?5:6,5)
   }
   for(let j=0;j<=8;j++){
    let v=j/8
    g.grid(32,1,(u,t)=>at(u,v,.06+1.35*t),bronze,6,true)
    g.grid(32,1,(u,t)=>P(at(u,v,1.38),0,t*1.16,0),j%2?0x5a773e:0xd2b67e,j%2?9:6,true)
   }
   const mid=V(x+5.84,38+h,z)
   g.grid(32,1,(u,v)=>lerp(at(u,1),mid,v),0x26384c,7,true)
  }
  for(let j of [61,116,173])volume(g,174,-156,j,11,39,5.46,{bar:.19,trim:copper,k:6,band:0})
  volume(g,110,-162,w.visitor?28.902:29,23,34,w.visitor?45.098:45,{col:0x5f6964,trim:0xc59d72,k:6,space:2.55,bar:.32,lip:.32,depth:.69})
  volume(g,108,-164,74,20.15,27,22,{col:0x455152,trim:0x8d714e,k:6,bar:.18})
  annex(w,g)
 })
}
function vineKit(w){
 w.template('垂藤',g=>{
  let r=rng(452)
  for(let i=-5;i<=5;i++){
   let x=i*.218,h=r(.35,2.3),a=r(.14,.37),u=t=>V(x+sin(t*5+i)*.1,-t*h,a*sin(pi*t*.88))
   g.rod(u(0),u(1),.016,pine,9,4,.008)
   for(let j=0;j<12;j++){
    let p=u(j/12),s=j%2?-1:1
    g.quad(p,P(p,s*.169,-.031,.07),P(p,s*.192,-.21,.09),P(p,.03,-.151,.03),tint(j%2?0x6b893a:0x43703b,r(.7,1.25)),9)
   }
  }
 })
}
export function streetMarket(w){
 stock(w);vineKit(w)
 for(let s of commerce){
  let r=rng(s.id*4853+45),h=s.style==='fig'?6:s.style==='luxe'?6.27:s.style==='works'?4.9:5.47
  w.chunk('park',s.name+' · 街边橱窗',g=>baseFront(w,g,s,h,r),{dist:208})
  w.chunk('park',s.name+' · 主体',g=>overstory(w,g,s,h,r))
 }
 clockHouse(w);office(w)
}
