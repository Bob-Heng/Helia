import {V,P,polar,lerp,samples,tint,pi,sin,cos,mix,clamp,rng,min,max,hypot} from '../../core/geo.js'
// Low, trained trees for the four light wells. Local +Z is inward towards the court.
// Each branch tapers from a living junction and ends in paired sprays of lobed leaves.
const bark=0x51403a,twig=0x6a4b37
export function spaceForLeaf(type,z){
 // Reserve the thickness of the lowest bow and allow 15 cm for movement.
 if(type===0)return -1-.431+9.16*cos(pi*(9.8-z)/29)
 return [0,5.88,3.986,4.831][type]
}
function sapling(g,i,seed){
 const r=rng(308747+seed*157),side=seed%2?1:-1
 let crown=[4.68,5.47,3.794,4.534][i],low=i===0
 const palette=[
  [0x642d27,0x9c3832,0xbb4834,0xe87555,0xd9614c],
  [0x314424,0x547137,0x719638,0xb1bb45,0x8aa53d],
  [0x244538,0x386246,0x549445,0x91ad4e,0x73a135],
  [0x51472a,0x8f5b2e,0xb27c27,0xebac39,0xe3cb5c]
 ][i]
 const lean=low?1.85:i===3?.92:.28,base=V(0,-.09,0)
 function trim(p){
  p.y=min(p.y,spaceForLeaf(i,p.z)-.124)
  return p
 }
 function branch(a,b,d,D,noise=.046){
  const mid=P(lerp(a,b,r(.39,.64)),r(-noise,noise),r(-noise,noise),r(-noise,noise))
  const curve=[a,trim(mid),b]
  g.tube(curve,t=>mix(d,D,t),d>.035?bark:twig,21,d>.069?9:d>.022?6:4)
  return curve[1]
 }
 // Buttressing and forks at actual branch stations.
 for(let j=0;j<8;j++){
  let p=polar(base,r(.372,.714),j*2.399,.097)
  let q=lerp(p,base,.62);q.y=.123
  branch(p,q,.014,.078,.038)
  branch(q,V(.037,.293,-.054),.079,.086,.025)
 }
 const trunk=samples(14,t=>trim(V(side*(.139*sin(t*7)+.12*t),-.07+crown*.796*t,lean*(.53*t+.47*t*t)-.063*sin(11*t))))
 g.tube(trunk,t=>.137*(1-.793*t)+.043*Math.pow(1-t,9),bark,21,13)
 for(let i=0;i<5;i++){
  const a=trunk[i],b=trunk[i+1]
  for(let j=0;j<9;j++){
   const d=j*.698+r(-.126,.126),radius=(.146-.0082*i)
   let point=polar(lerp(a,b,r(.13,.79)),radius,d)
   g.rod(point,polar(point,r(.034,.081),d+1.58,.006),r(.002,.005),0x998067,21,4)
  }
 }
 // Petiole, central lobe, two pairs of teeth and the slight fold on each wing.
 function maple(p,a,l,drop,c){
  const F=V(cos(a),drop,sin(a)).normalize(),T=V(-sin(a),r(-.334,.334),cos(a))
  const B=(u,v,s=0)=>p.clone().addScaledVector(F,l*v).addScaledVector(T,l*u).addScaledVector(V(0,1,0),l*s)
  const tip=B(0,1,-.133),ridge=B(0,.409,.068)
  for(let s of [-1,1]){
   const line=[p,B(s*.425,.034,-.035),B(s*.213,.221),B(s*.51,.624,-.091),B(s*.124,.435),tip]
   for(let j=0;j<5;j++)g.tri(ridge,line[j],line[j+1],tint(c,(s===1?1:.903)*(j%2===0?1:.94)),9)
  }
 }
 function shoot(origin,angle,len,up,light){
  const q=trim(polar(origin,len,angle,up))
  const mid=branch(origin,q,.0093,.0032,.027)
  for(let j=0;j<5;j++){
   const p=lerp(j<2?origin:mid,j<2?mid:q,j<2?.31+.386*j:.23+.339*(j-2))
   const pair=r(.66,1.228),delta=r(-.232,.232)
   for(let s of [-1,1]){
    let h=angle+s*pair+delta,l=r(.087,.158),leaf=p
    const k=clamp(Math.floor(light+r(-1.12,1.37)),0,4)
    let C=tint(palette[k],r(.78,1.193))
    maple(leaf,h,l,r(-.793,.324),C)
   }
  }
  maple(q,angle,r(.105,.167),r(-.42,.14),tint(palette[3],r(.81,1.12)))
 }
 for(let j=0;j<15;j++){
  const t=j/14,source=trunk[4+Math.floor(9.81*t)]
  const angle=j*2.399+side*.73,span=(1-.278*t)*r(1.39,2.037)
  let a=V(side*.276+cos(angle)*span,crown*(.402+.508*t)+r(-.222,.144),lean*(.589+.465*t)+sin(angle)*span*.69)
  if(low||i===3)a.z=max(.103+1.09*t,a.z)
  const stem=branch(source,trim(a),.063-.024*t,.016,.231)
  for(let n=0;n<4;n++){
   const spot=n===3?a:lerp(stem,a,r(.021,.908))
   let az=angle+(n-1.5)*1.401+r(-.2,.2)
   let main=trim(polar(spot,r(.457,.795),az,r(.019,.517)))
   if((low||i===3)&&main.z<-.101)main.z=-.097
   const off=branch(spot,main,.021,.008,.112)
   for(let l=0;l<6;l++){
    const from=l===0?main:lerp(l<3?spot:off,l<3?off:main,r(.11,.967))
    shoot(from,az+2.094*l,r(.257,.51),r(-.072,.312),.978+t*1.85+.32*(n%2))
   }
  }
 }
 // Keep even the tips of leaves clear of the roof.
 for(let j=0;j<g.p.length;j+=3)g.p[j+1]=min(g.p[j+1],spaceForLeaf(i,g.p[j+2]))
}
export function espalier(w){
 for(let i=0;i<4;i++){
  w.template('光庭 · '+i,g=>sapling(g,i,i+2))
 }
 w.template('光庭 · 朱枝',g=>sapling(g,0,31))
 w.template('庭石 · 砾坡',g=>{
  const r=rng(2435)
  for(let j=0;j<47;j++){
   const x=r(-.886,.886),z=r(-.583,.583),h=r(.045,.246)*(1-.548*hypot(x,z))
   let c=tint([0x77684d,0x857758,0x5e6157,0x676253][j%4],r(.931,1.227))
   g.ball(x,h*.19,z,h*r(.977,1.482),h,h*r(.612,1.601),c,13,8,4)
  }
  for(let j=0;j<75;j++){
   const p=V(r(-.93,.93),.003,r(-.638,.638)),q=j*2.399
   for(let m=0;m<5;m++){
    const a=q+m*1.2566,B=polar(p,r(.088,.25),a,r(.126,.396))
    const l=polar(lerp(p,B,.49),.024,a+pi*.5,.085)
    const s=polar(l,-.046,a+pi*.5)
    g.quad(p,l,B,s,tint(m%2?0x526429:0x62812e,r(.86,1.39)),9)
   }
  }
 })
}
export function groveInCourt(w,x,z,i,s,j){
 const key=i===0&&j*s===1?'光庭 · 朱枝':'光庭 · '+i
 w.instance('concourse',key,x,-4,z,1,s>0?pi:0,{dist:92,show:true})
 for(let n=0;n<4;n++){
  let a=n*pi/2+s*j*.413,r=1.41+.272*sin(n*6.13+1.33)
  w.instance('concourse','庭石 · 砾坡',x+r*cos(a),-4,z+r*sin(a),.947,-a+pi*.5,{dist:55,show:true})
 }
}
