import {V,P,pi,tau,sin,cos,min,max,abs,hypot,tint,mix,rng,samples} from '../../core/geo.js'
import {shopFrame,chalk,glow,brass,oak,black,cream} from '../commerce/retailKit.js'
import {index,plantName,drawing} from './seedRegister.js'
const pine=0x225747,zinc=0x6b827a,peat=0x61473b,old=0x286156,rail=0xe4d8ba,blackwood=0x71452e
const key=k=>'东岸种苗 · '+index[k][0]
function broad(g,o,a,k,L,W,up,fall,c,r,root=0){
 const sway=r(-.136,.136)*L,s=sin(a),d=cos(a)
 const mid=t=>{
  const h=up*t-fall*t*t,wiggle=sway*sin(pi*t),x=L*t
  return P(o,d*x+s*wiggle,h,s*x-d*wiggle)
 }
 const w=(t,j)=>{
  let l=W*(.034+sin(t*pi)**(k===2?.61:.74))*(1+.118*sin(17*t+2*j))
  const tilt=.48*cos(a*3.7)
  return P(mid(t),s*l*j,l*(tilt*j-.295*abs(j)), -d*l*j)
 }
 const col=(u,v)=>tint(c,.913+.134*u+.114*v)
 g.grid(5,2,(t,j)=>w(t,j*2-1),col,9)
 if(L>.157)g.tube(samples(4,t=>P(mid(.83*t),0,.004,0)),.0029,tint(c,1.424),9,3)
 if(root)g.rod(o,mid(.26),.005,root,9,4)
}
function fruit(g,p,r,c,H){
 g.grid(9,5,(u,v)=>{
  const t=tau*u,h=pi*v,d=r*sin(h)*(1+.047*sin(t*5)*sin(h)),y=cos(h)*r*H
  return P(p,d*cos(t),y,d*sin(t))
 },(u,v)=>tint(c,1.106-.22*v),16,true)
 for(let k=0;k<5;k++){
  const a=k*tau/5,h=r*H*.97
  g.tri(P(p,0,h+.006,0),P(p,.927*r*cos(a),h*.451,.927*r*sin(a)),P(p,.348*r*cos(a+.737),h,.348*r*sin(a+.737)),pine,9)
 }
}
function plant(g,k){
 const r=rng(153213+k*11),b=r(0,tau),leaf=[0x518347,0x447443,0x4a773d,0x51814a,0x743e52,0x91a04e,0x498036,0x597e33][k]
 let N=[7,11,10,10,13,9,12,11][k],L=[1.26,1.416,.503,.939,.744,.81,.539,.438][k]
 const stem=t=>V(.031*sin(5.08*t+b),t*L,.047*cos(4.942*t+b))
 const upright=k<2||k===3||k===4
 if(upright)g.tube(samples(10,stem),.0098,tint(leaf,.893),9,5)
 for(let i=0;i<N;i++){
  const t=(i+.5)/N,a=b+i*2.39997,c=tint(leaf,r(.826,1.273)),s=sin(a),d=cos(a)
  const base=stem(upright?t*.835+.081:0)
  if(k===5){
   const u=P(base,.143*d,L*r(.85,1.056),.143*s)
   g.rod(base,u,.004,0x98a949,9,4)
   broad(g,base,a,k,.216,.017,.98,.37,c,r)
   for(let j=0;j<11;j++){
    let t=j*.018,p=P(u,t*d,-t*t*3+.018*sin(j*2),t*s)
    g.rod(p,P(p,.027*d,-.031,.052*s),.0086,j%2?0xd3ae47:0xe7c675,16,4,.0033)
    if(j<10)g.rod(p,P(u,(j+1)*.018*d,-(((j+1)*.018)**2)*3+.018*sin((j+1)*2),(j+1)*.018*s),.003,0x938043,9,3)
   }
   continue
  }
  const len=r(.133,.243)*(k===6?1.56:1),h=upright?r(.039,.148):r(.067,.21)
  const tip=P(base,len*d,h,len*s),col=k===2?0xb74e51:c
  g.rod(base,tip,.007,col,9,4,k===2?.012:.005)
  if(k===1||k===7||k===0){
   const hlf=j=>base.clone().lerp(tip,j)
   for(let q of [-1,1]){
    broad(g,hlf(.679),a+q*1.201,k,.108,.045,.091,.087,c,r)
    if(k===1)broad(g,hlf(.332),a+q*1.42,k,.082,.039,.026,.03,c,r)
   }
  }
  let w=[.052,.04,.111,.084,.079,.026,.145,.066][k]
  broad(g,tip,a,k,.144*(k===6?1.38:1),w,upright?.106:k===2?.364:.151,.147+r(.0,.059),c,r,k===2?col:0)
  if(k===1&&i%3===1){
   let n=tip
   for(let j=0;j<4;j++){
    let f=P(tip,.063*sin(j*2),-.045-j*.064,.061*cos(j*2))
    g.rod(n,P(f,0,.043,0),.004,0x698047,9,3)
    fruit(g,f,.043,r()>.737?0xf5a533:0xd64a27,.932);n=P(f,0,.041,0)
   }
  }
  if(k===7&&i%3===2)fruit(g,P(tip,0,-.052,0),.035,0xda4437,1.133)
  if(k===3&&i%3===0&&i>0)fruit(g,P(tip,0,-.121,0),.049,0x562d58,2.557)
  if(k===0&&i%2===1){
   const pod=t=>P(tip,t*d*.03,-t*.122,t*.054*s)
   g.tube(samples(6,pod),.013,0x89ac4e,9,6)
  }
  if((k===7||k===6||k===3)&&i%4===1){
   const u=P(tip,.017,.045,.043)
   for(let j=0;j<5;j++){
    const a=tau*j/5,J=k===6?.063:.024
    g.tri(u,P(u,J*cos(a),.035,J*sin(a)),P(u,J*cos(a+1.229),.038,J*sin(a+1.229)),k===6?0xeeb43c:k===7?0xf8edd3:0xa480ad,16)
   }
  }
 }
}
export function plantLibrary(w){
 for(let i=0;i<8;i++)w.template(key(i),g=>plant(g,i))
}
export function nurseryBed(w,g,x,y,z,W,D,id,rot=0){
 const F=shopFrame(w,g,x,y,z,rot),{box,p}=F
 F.block(0,0,W+.028,D+.027)
 const H=.673
 for(let s of [-1,1]){
  for(let j of [-1,1])box(s*(W*.5-.067),H*.36,j*(D*.5-.089),.074,H*.719,.074,zinc)
  box(s*(W*.5-.026),.52,.0,.072,.326,D+.033,old)
  box(s*(W*.5-.029),.702,0,.094,.033,D+.121,rail)
  box(0,.52,s*(D*.5-.016),W,.326,.083,pine)
  box(0,.695,s*(D*.5-.008),W+.084,.045,.112,oak,4)
 }
 box(0,.609,0,W-.043,.132,D-.062,peat,9)
 box(0,.389,0,W-.051,.063,D-.069,zinc)
 const r=rng(6376+id*41+Math.round(z)*171+Math.round(x))
 const nx=Math.round(W/.623),nz=Math.round(D/.71)
 for(let j=0;j<nx;j++){
  let u=W*((j+.5)/nx-.5)
  box(u,.699,0,.022,.023,D-.027,0x162831)
  for(let l=0;l<nz;l++){
   const z0=D*((l+.5)/nz-.5),b=p(u+r(-.081,.081),.663,z0+r(-.06,.06)),leaf=id===2||id===6?1:.857
   w.instance(y===0?'park':'concourse',key(id),b.x,b.y,b.z,r(.816,1.02)*leaf,r(0,tau),{retail:'SG',dist:39})
   if(id===0||id===1)g.rod(b,P(b,0,1.669,0),.004,0xd19f66,4,4)
   const t=p(u+.067,.741,z0)
   g.rod(P(t,0,-.077,0),t,.006,zinc,6,4)
   g.rod(t,P(t,.041,0,0),.008,0x343f38,6,4)
  }
  if(id===0||id===1){
   for(let s of [-1,1])box(u,1.424,s*(D/2-.062),.036,1.873,.036,old)
   box(u,2.329,0,.041,.041,D,old)
   for(let m=0;m<3;m++)box(u,1.047+m*.422,0,.007,.007,D,rail)
  }
 }
 for(let j of [1,-1]){
  let a=rot+(j>0?0:pi)
  const q=p(0,0,j*(D/2+.069)),frame=shopFrame(w,g,q.x,y,q.z,a)
  frame.box(0,.501,0,1.187,.316,.055,old)
  frame.sign(plantName(id),.133,.497,.038,.773,.181,'#fbefca','#1d4b40')
  drawing(g,frame,-.401,.501,.036,.204,id)
 }
}

// The original ridge and trusses survive. The south end of the working
// house has been taken back by two bays to leave room for the shop doors.
function greenhouse(w,g){
 const cx=221,north=-43.5,south=-8.388,L=south-north,mid=(south+north)/2
 const dome=(u,v)=>V(cx+8.4*cos(pi*u),.124+sin(pi*u)*(7.4+sin(v*pi)*2.21),north+L*v)
 g.box(cx,.006,mid,16.913,.124,L+.066,0xacc2af,13)
 g.box(cx,.069,mid,4.681,.043,L+.124,0xdac5a4,23)
 g.grid(44,28,dome,0x8fc8b9,25)
 for(let i=0;i<13;i++){
  const v=i/12,c=i%6===0?old:rail
  g.tube(samples(32,u=>P(dome(u,v),0,.031,0)),i%6===0?.144:.088,c,6,7)
  g.tube(samples(32,u=>P(dome(u,v),0,-.168,0)),.049,old,6,5)
  for(let m=1;m<24;m++){
   let p=dome(m/24,v)
   g.rod(P(p,0,.054,0),P(dome((m+.6)/24,v),0,-.184,0),.02,c,6,4)
  }
  if(i===0||i===12)continue
  const z=north+L*v
  g.rod(V(cx-6.66,5.056,z),V(cx+6.66,5.056,z),.047,old,6,7)
  for(let s of [-1,1])g.rod(V(cx+s*5.536,5.056,z),P(dome(.5,v),0,-.152,0),.04,zinc,6,5)
  for(let s of [1,-1]){
   g.rod(V(cx+s*3.64,3.11,z),V(cx+s*3.64,5.101,z),.014,zinc,6,5)
   g.box(cx+s*3.64,3.206,z,2.355,.14,.227,old)
   g.box(cx+s*3.64,3.118,z,2.237,.044,.147,glow,27)
  }
 }
 for(let j=1;j<14;j++){
  const u=j/14
  g.tube(samples(12,v=>P(dome(u,v),0,.022,0)),.053,j%2?zinc:old,6,5)
 }
 for(let s of [-1,1]){
  const x=cx+s*7.431
  w.block(0,x,mid,.892,L/2+.062)
  g.box(x,.228,mid,.211,.372,L+.098,old)
  g.box(x-s*.34,.461,mid,.477,.147,L-.326,zinc)
  g.box(x-s*.38,.555,mid,.411,.043,L-.447,0x698f8a,10)
  g.box(cx+s*2.073,.094,mid,.114,.026,L+.032,old)
  g.box(cx+s*2.231,.094,mid,.031,.024,L+.034,zinc)
  for(let yy of [1.12,1.91,2.729])g.box(x-s*.071,yy,mid,.061,.063,L,old)
  g.box(cx+s*3.861,3.54,mid,.049,.058,L-.314,rail)
  for(let i=0;i<16;i++){
   let z=mid+(i-7.5)*2.144
   g.cyl(cx+s*3.861,3.473,z,.051,.127,0xbf704e,6,6,.017)
   g.box(cx+s*2.554,.061,z,.041,.028,1.26,zinc)
  }
  for(let j=0;j<4;j++){
   const k=s>0?j:7-j,Z=mid+(j-1.5)*8.568
   nurseryBed(w,g,cx+s*3.871,0,Z,2.29,5.373,k)
   for(let m=0;m<3;m++){
    const x=cx+s*5.732,z=Z+(m-1)*1.661,T=2.663+.314*sin(.82*z)
    g.rod(V(x,5.11,z),V(x,T,z),.011,zinc,6,4)
    g.cyl(x,T,z,.246,.217,m%2?0xc38766:rail,13,12,.314)
    w.instance('park','shrub',x,T+.08,z,.377,z,{retail:'SG',dist:58})
   }
  }
 }
 for(let j of [0,1]){
  const a=j?0:pi,z=j?south:north
  const F=shopFrame(w,g,cx,0,z,a),{box,sign,p,block}=F
  const crown=t=>.124+7.4*Math.sqrt(max(0,1-t*t/(8.4*8.4)))
  for(let s of [-1,1]){
   block(s*5.189,0,6.462,.259)
   g.grid(14,1,(u,v)=>p(s*(1.934+6.466*u),mix(.061,crown(1.934+6.466*u),v),0),0x96c4bf,25)
   for(let i=0;i<5;i++){
    const u=1.933+i*1.295,h=crown(u)
    box(s*u,h*.5,0,i?.056:.155,h,.151,old)
   }
   for(let i=0;i<5;i++){
    const h=.186+1.21*i,U=8.4*Math.sqrt(1-((h-.124)/7.4)**2)
    box(s*(1.93+U)/2,h,.012,U-1.93,i?.052:.243,.103,zinc)
   }
   for(let m=0;m<4;m++)box(s*(2.061+.149*m),1.121,.103,.052,2.184,.16,oak,4)
   box(s*3.172,2.196,.096,1.451,2.17,.126,pine)
   drawing(g,F,3.172*s,2.336,.167,1.095,(j?0:3)+(s>0?1:0))
   sign(plantName((j?0:3)+(s>0?1:0)),3.172*s,1.394,.166,1.051,.219,'#fff4ce','#284538')
  }
  g.grid(15,1,(u,v)=>p((u-.5)*3.873,mix(3.326,crown((u-.5)*3.873),v),0),0x96d7c0,25)
  box(0,3.387,.027,4.168,.229,.348,old)
  box(0,4.167,.063,5.11,1.192,.224,old)
  box(0,3.652,.197,5.202,.047,.101,glow,27)
  sign('~2 东岸育苗圃|EAST    NURSERY',0,4.218,.184,4.761,.864,'#f9edd4','#214c3c')
  box(0,4.781,0,5.532,.103,.693,zinc)
  const h=5.912
  for(let s of [-1,1]){
   const q=p(s*.951,h,0)
   g.tube(samples(32,t=>p(s*.951+.717*cos(tau*t),h+.717*sin(tau*t),0)),.043,zinc,6,6)
   g.rod(P(q,0,0,-.093),P(q,0,0,.098),.129,giltTone,6,12)
   for(let k=0;k<7;k++){
    let a=tau*k/7
    g.quad(P(q,.10*cos(a),.10*sin(a),0),P(q,.677*cos(a+.335),.677*sin(a+.335),.054),P(q,.695*cos(a+.688),.695*sin(a+.688),.023),P(q,.139*cos(a+.779),.139*sin(a+.779),-.066),old,6)
   }
  }
 }
}
const giltTone=0xb88c51
export function openHouse(w){
 w.chunk('park','东岸育苗圃 · 温室和引蔓架',g=>greenhouse(w,g),{dist:358,retail:'SG'})
}

export function vine(g,a,r,L,s){
 const t=r(0,tau),sw=r(-.149,.149)
 const mid=u=>P(a,-s*(.214*(1-Math.exp(-u*19))+.027*sin(17*u+t)),L*(.093*sin(3.144*u)-.965*u),sw*u+.041*sin(t+u*14))
 const c=r()<.472?0x608d44:0x46733c
 const n=Math.ceil(8*L)
 g.tube(samples(n,mid),.007,0x608848,9,4)
 for(let k=0;k<=n;k++){
  const u=k/n,h=.113+sin(12*t+u)*.012
  broad(g,mid(u),s<0?cos(k*2.83)*1.08:pi+cos(k*2.83)*1.08,2,h,r(.048,.089),.051,r(.084,.207),tint(c,r(.913,1.306)),r)
 }
}
