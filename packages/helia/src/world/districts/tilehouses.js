// The rebuilt middle bays, older tiled roofs, and copper repairs all follow
// the survey of each plot. All dimensions below are in metres.
import {V,P,polar,lerp,rng,tint,samples,pi,tau,sin,cos,hypot,min,max,abs,floor,round,clamp} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const wood=0x754728,ink=0x323334,cedar=0x9c6938,zinc=0x505b58,copper=0xa76b45,
 dark=0x453127,reed=0xbb945d,brass=0xb88345,white=0xecd2a1,moss=0x3b6458,clay=0x924934
const tiles=[0x594d45,0x394542,0x424349,0x6f5141,0x45433b,0x395055,0x504949,0x514c4a]
const timber=[0x69452b,0x286357,0x603228,0x7d4b32,0x406572,0x583e32,0x784331,0x57362c]
function axes(g,q){
 return shopFrame(g,V(q.x,.01,q.z),q.angle)
}
function survey(q){
 const {T,H,W,D,fabric:{WW,HH,DD,biz,bar,pitch}}=q
 const y=H/HH,x=W/WW,z=D/DD
 const height=min(T==='temple'?9.12:5.6,min(DD,WW)*.31)*y
 const start=biz?4.58:0,levels=round((HH-start)/3.65)
 const n=max(2,round(WW/pitch)),step=W/n
 return {x,y,z,a:W/2+.74*x,d:D/2+.88*z,height,levels,start:start*y,
  storey:(HH-start)*y/levels,n,step,hole:step-bar*x}
}
function roofs(w,q,id,kind){
 const {H,W,D,T,x,z}=q,{a,d,height,y}=survey(q)
 const r=rng(9123+id*1e4+x),tone=tiles[kind],paint=timber[kind]
 const N=max(28,round(2*a/.348)),dx=2*a/N,run=hypot(d,height)
 const clerestory=[902,912,852,819,894,922,851,957,877].includes(x)&&z!==-26
 const solar=(!clerestory&&(kind===1||kind===3||kind===6||x===931||x===843))||x===831
 const temple=T==='temple'
 const side=cos(q.angle)>0?1:-1
 w.chunk('park','泊月津 · 叠瓦 '+id,g=>{
  const {map,box}=axes(g,q)
  for(let sign of [1,-1]){
   const over=(u,t,off=0)=>map(u,H+height*t+off,sign*d*(1-t))
   // Alternating curved pans and covers start on the rafter line.
   const colors=Array.from({length:N+1},()=>tint(tone,r(.908,1.092)))
   const relief=[.118,.053,.036,.059]
   g.grid(N*4,1,(u,v,i)=>over((2*u-1)*a,v,relief[i%4]),
     (u,v,i)=>tint(colors[floor(i/4)],(.74+relief[i%4]*2.67)*(.89+.11*v)),28)
   const end=sign*(d+.139)
   g.rod(map(-a-.092,H-.087,end),map(a+.092,H-.087,end),.151,zinc,6,9)
   g.rod(map(-a-.098,H+.034,end),map(a+.098,H+.034,end),.033,paint,4,7)
   box(0,H-.319,end-sign*.117,2*a+.286,.173,.31,paint,4)
   for(let s of [-1,1]){
    const x=a*s
    g.rod(over(x,0,.096),over(x,1,.096),.146,paint,4,8)
    g.rod(over(x,0,.213),over(x,1,.213),.079,temple?clay:ink,28,7)
    const endCap=over(x,0,.006)
    g.cyl(endCap.x,endCap.y,endCap.z,.134,.35,temple?clay:paint,4,9,.186)
    const p=map(s*(a-.034),H-.184,end)
    g.rod(p,P(p,0,-.271,0),.099,copper,6,9,.156)
   }
   if(solar&&sign===side){
    // Solar shingles are fixed in small groups between standing seams.
    const columns=clamp(round(W/4.2),3,8)
    const end=.693*a,span=2*end/columns
    for(let i=0;i<columns;i++)for(let j=0;j<2;j++){
     const x=-end+span*i
     const A=over(x+.072,.292+.239*j,.248),B=over(x+span-.072,.292+.239*j,.248)
     const C=over(x+span-.072,.519+.239*j,.248),E=over(x+.072,.519+.239*j,.248)
     g.quad(A,B,C,E,i%3?0x274862:0x325566,7)
     for(let [p,q] of [[A,B],[B,C],[C,E],[E,A]])g.rod(p,q,.045,zinc,6,5)
     for(let l of [.15,.85]){
      const p=lerp(A,B,l),q=lerp(C,E,l)
      g.rod(p,P(p,0,-.216,0),.038,zinc,6,5)
      g.rod(q,P(q,0,-.216,0),.038,zinc,6,5)
     }
    }
   }
   if((kind===0||kind===4||x===813||x===894)&&!temple&&sign===-side){
    // One repaired chase and its wind hood, rising through the back slope.
    const X=a*(kind===4?-.679:.701)
    const Y=H+height*.73,Z=d*sign*.276
    box(X,Y+.321,Z,1.183,2.664,1.05,clay,19)
    box(X,Y+1.642,Z,1.312,.174,1.139,ink,6)
    for(let j of [-1,1]){
     const p=map(X+j*.251,Y+1.998,Z)
     g.cyl(p.x,p.y,p.z,.167,.677,zinc,6,12)
     g.cyl(p.x,p.y+.341,p.z,.217,.09,ink,6,12)
     g.cyl(p.x,p.y+.544,p.z,.248,.106,zinc,6,12,.057)
    }
   }
  }
  let h=H+height+.168
  g.rod(map(-a-.346,h,0),map(a+.346,h,0),.224,temple?0x61433a:0x3c3b39,28,11)
  for(let sign of [-1,1]){
   let p=map(sign*(a+.32),h,0)
   g.rod(p,P(p,.12*sign*cos(q.angle),.326,.12*sign*sin(q.angle)),.173,paint,4,9,.111)
   g.ball(p.x,p.y+.31,p.z,.111,.137,.111,temple?brass:zinc,6,10,6)
  }
  if(clerestory){
   const A=a*(temple?.594:.421),B=min(1.893,d*.219)
   const Y=h+.563,depth=height*B/d,nt=round(A*2/.864)
   for(let s of [-1,1]){
    box(0,Y-.612-depth*.52,s*B,2*A,depth+1.217,.125,0x384745,1)
    for(let j=0;j<=nt;j++)box(-A+j*2*A/nt,Y-.441-depth*.553,s*(B+.073),.068,depth+1.233,.156,paint,4)
    for(let n=0;n<4;n++)box(0,Y-.247*n,s*(B+.135),2*A+.186,.06,.183,kind%2?zinc:cedar,6)
    box(s*A,Y-.798,0,.151,2.201,B*2,paint,4)
    g.tri(map(s*A,Y+.277,-B),map(s*A,Y+.277,B),map(s*A,Y+.797,0),paint,4)
    let p=(u,v)=>map((2*u-1)*(A+.357),Y+.232+.531*(1-v)+.118*(2*u-1)**4,s*v*(B+.384))
    g.grid(16,1,p,temple?0x483b2d:moss,6)
    g.tube(samples(17,t=>p(t,1)),.088,paint,4,6)
    for(let i=0;i<7;i++)g.rod(p(i/6,0),p(i/6,1),.055,zinc,6,6)
   }
   g.rod(map(-A-.51,Y+.794,0),map(A+.51,Y+.794,0),.111,ink,6,7)
  }
 },{dist:618})
 w.chunk('park','泊月津 · 瓦当与挑檐 '+id,g=>{
  const {map,box}=axes(g,q)
  for(let s of [-1,1]){
   let end=d*s
   const n=round(run/.423)
   for(let k=1;k<n;k++){
    let h=H+height*k/n+.065,z=end*(1-k/n)
    box(0,h,z,2*a,.021,.042,tint(tone,.691),28)
   }
   for(let j=0;j<=N;j++){
    let x=-a+dx*j
    g.rod(map(x,H+.084,end),map(x,H+.084,end+s*.261),.076,tint(tone,1.31),28,8)
    if(j%3===0){
     const base=map(x,H-.898,s*(D/2+.14)),tip=map(x,H-.368,s*(d-.084))
     g.rod(base,tip,.083,paint,4,6)
     box(x,H-.494,end-s*.392,.163,.161,.885,paint,4)
    }
   }
  }
 },{dist:197})
 if(clerestory)w.stats.harbourHouses.monitors++
 if(solar)w.stats.harbourHouses.solar++
}
function windowGarden(w){
 for(let k=0;k<4;k++)w.template('泊月 · 窗下 '+k,g=>{
  const r=rng(1208+k*4069),terra=[0x97553a,0x5e774e,0x964734,0x644831][k]
  const ivy=[0x668243,0x3d6637,0x69854b,0x4d712c][k]
  g.box(0,.122,0,1.41,.206,.366,terra,k===3?4:28)
  g.box(0,.224,0,1.454,.07,.394,tint(terra,1.173),28)
  g.box(0,.253,0,1.387,.024,.332,0x463824,13)
  for(let a of [-.536,.536]){
   g.box(a,.113,.198,.068,.292,.041,zinc,6)
   g.box(a,-.035,-.076,.069,.056,.589,zinc,6)
   g.rod(V(a,-.035,.169),V(a,-.241,-.286),.032,zinc,6,5)
  }
  for(let j=0;j<16;j++){
   const a=r(0,tau),p=V(r(-.67,.67),.242,r(-.134,.134)),h=r(.098,.556)
   const top=polar(p,.106,a,h)
   for(let n=0;n<8;n++){
    const dir=a+2.41*n,l=lerp(p,top,n/9)
    const tip=polar(l,.158,dir,.097),mid=lerp(l,tip,.46)
    let A=polar(mid,.051,dir+pi/2,.034),B=polar(mid,-.057,dir+pi/2,.021)
    const c=tint(ivy,r(.77,1.45))
    g.tri(l,A,B,c,9);g.tri(B,A,tip,tint(c,1.155),9)
   }
   if(j%5===0&&k!==1){
    for(let i=0;i<6;i++){
     const b=a+tau*i/6
     g.tri(top,polar(top,.069,b+.46,.056),polar(top,.079,b-.46,.056),[0xeea181,0xe5ae67,0xeac896,0xe3b3ac][k],16)
    }
   }
   if(j%6===0&&k!==0){
    const base=P(p,0,0,.294-p.z)
    g.rod(p,base,.011,ivy,9,5)
    let end=P(base,.176,-r(.424,.917),.006)
    g.rod(base,end,.012,ivy,9,4)
    for(let i=0;i<9;i++){
     let v=lerp(base,end,i/9)
     g.tri(P(v,-.018,0,0),P(v,.018,0,.024),P(v,i%2?.096:-.096,-.115,.019),tint(ivy,1+.26*sin(i)),9)
    }
   }
  }
 })
}
function openings(w,q,id,kind){
 const {T,H,W,D,x,z,fabric:{biz}}=q
 const {start,n,step,hole,storey,levels,y}=survey(q)
 const r=rng(429086+id*29),paint=timber[kind]
 const isHall=T==='temple',faceZ=D*.5
 const rel=p=>[(p.x-x)*cos(q.angle)+(p.z-z)*sin(q.angle),-(p.x-x)*sin(q.angle)+(p.z-z)*cos(q.angle)]
 const sockets=w.festoons.flatMap(({a,b})=>[a,b]).map(rel).filter(([,f])=>abs(f-faceZ)<1.384)
 w.chunk('park','泊月津 · 楼窗与细木作 '+id,g=>{
  const {map,box}=axes(g,q),front=faceZ+.363
  const bar=(u,h,z,d,dd,t,k=4)=>box(u,h,z,d,dd,.101,t,k)
  const slats=(p,h,t,hw,hh,count,color,metal=false)=>{
   for(let j=0;j<count;j++)box(p,h-.5*hh+(j+.5)*hh/count,t,hw,hh/count*.712,.08,tint(color,j%2?.94:1.034),metal?6:4)
  }
  for(let j=0;j<levels;j++){
   const Y=start+j*storey,upper=j===levels-1
   const edge=Y+(upper?.733:.699)*y,lintel=Y+storey-(upper?.663:.775)*y
   const height=lintel-edge,h=(lintel+edge)/2
   const span=hole+.073
   if(!biz&&!j)continue
   const beam=front+.132
   if(isHall||kind===2||kind===5||kind===6){
    bar(0,edge-.21,beam,W+.313,.178,paint)
    bar(0,lintel+.137,beam,W+.27,.134,paint)
   }
   for(let i=0;i<n;i++){
    let u=(i+.5)*step-W*.5
    if(q.name&&abs(u)<min(5.55,W*.433)&&abs(h-(biz?min(H-1.14,7.71):4.19))<2.41)continue
    const anchored=h<8&&sockets.some(([m])=>abs(m-u)<span*.51+.18)
    const style=isHall?2:kind
    const oriel=!anchored&&((style===0&&(i===1||i===n-2))||(style===6&&(i+j)%3!==0))
    const shade=r(),closed=shade<.228
    const ledge=front+(oriel?.684:0)
    if(oriel){
     box(u,h,ledge-.089,span,height,.13,0x455650,1)
     for(let v of [-1,1]){
      box(u+v*span*.49,h,front+.308,.061,height,.662,0x476968,1)
      box(u+v*span*.49,h,front+.363,.089,height,.051,paint,4)
      g.rod(map(u+v*span*.381,edge-.511,front),map(u+v*span*.381,edge-.096,ledge-.063),.044,paint,4,7)
     }
     box(u,edge-.086,front+.309,span+.178,.166,.932,paint,4)
     box(u,lintel+.111,front+.321,span+.223,.196,.949,zinc,6)
     w.stats.harbourHouses.oriels++
    }
    for(let s of [-1,1]){
     bar(u+.5*span*s,h,ledge,.099,height+.168,paint)
     bar(u,h+.5*height*s,ledge,span,.105,paint)
    }
    if(isHall||style===2||style===7){
     // Lattice transom above a pair of opening lights.
     bar(u,h+.211*height,ledge+.02,span,.083,paint)
     for(let l of [-1,0,1])bar(u+span*l*.236,h,ledge+.012,.054,height,paint)
     for(let s of [-1,1]){
      let f=u+s*.236*span,w0=span*.17,hh=height*.105
      let Y=h+height*.353
      let v=[map(f-w0,Y,ledge+.059),map(f,Y+hh,ledge+.059),map(f+w0,Y,ledge+.059),map(f,Y-hh,ledge+.059)]
      for(let l=0;l<4;l++)g.rod(v[l],v[(l+1)%4],.017,reed,4,4)
     }
    }else{
     bar(u,h,ledge,.102,height,paint)
     bar(u,lintel-.461,ledge,span,.062,paint)
     if(style===3||style===6)for(let s of [-1,1])bar(u+s*span*.245,h,ledge,.059,height,paint)
    }
    if(!anchored&&!oriel&&(style===1||style===4)){
     // Each shutter leaf rotates on its jamb, leaving its neighbour independent.
     for(let s of [-1,1]){
      const b=(closed?.039:r(.498,1.227))*s
      const leaf=span*.45
      const face=shopFrame(g,map(u-s*span*.5,0,ledge+.13),q.angle+b)
      face.box(s*leaf*.5,h,0,leaf,height-.046,.065,paint,4)
      for(let end of [-1,1]){
       face.box(s*leaf*.5,h+end*(height*.42),.051,leaf,.081,.057,tint(paint,1.148),4)
       face.box(s*.057,h+end*(height*.333),.047,.091,.176,.075,brass,6)
      }
      for(let k=0;k<9;k++)face.box(s*leaf*.5,h+(k-4)*height*.081,.038,leaf*.812,.079,.058,tint(paint,k%2?1.147:.867),4)
     }
     w.stats.harbourHouses.shutters+=2
    }else if(!anchored&&!oriel&&shade<.633){
     // One continuous woven sun screen or a softer paper light in an upper room.
     const spanY=height*r(.22,.878)
     if(style===5||shade<.257){
      box(u,lintel-.5*spanY,ledge-.121,span-.083,spanY,.041,tint(reed,r(.74,1.151)),28)
      slats(u,lintel-.5*spanY,ledge-.096,span-.096,spanY,max(4,round(spanY/.11)),reed)
      bar(u,lintel-spanY-.039,ledge-.077,span,.05,dark)
     }else if((j+i+id)%3===0){
      box(u,h,ledge-.232,span,height,.07,0xc29260,27)
     }
    }
    if(!anchored&&(![1,4].includes(style))&&((i+id+j)%3===1||oriel&&j===0)){
     const p=map(u,edge+.036,ledge+.247)
     w.instance('park','泊月 · 窗下 '+(i+j+id)%4,p.x,p.y,p.z,V(min(1.43,span*.59),1,1),-q.angle,{dist:136,show:true})
     w.stats.harbourHouses.boxes++
    }else if(style===3&&!anchored){
     const top=edge+height*.38
     box(u,top,ledge+.371,span+.19,.077,.091,wood,4)
     box(u,edge-.054,ledge+.213,span+.19,.107,.516,paint,4)
     for(let t=0;t<=8;t++)box(u+span*(t/8-.5),.5*(top+edge),ledge+.371,.031,top-edge,.036,ink,6)
     for(let s of [-1,1])box(u+s*span*.5,top,ledge+.138,.071,.078,.489,wood,4)
    }
    if((i+id*3+j)%5===1&&style!==6&&style!==4&&!anchored){
     const a=map(u+.5*step,h+.242,front+.233)
     g.rod(P(a,0,.086,-.007),P(a,0,-.167,.002),.074,0xffcd91,5,9)
     for(let k of [1,-1])g.cyl(a.x,a.y-.041+k*.143,a.z,.092,.062,ink,6,10)
     box(u+.5*step,h+.351,front-.01,.078,.129,.61,paint,4)
    }
    w.stats.harbourHouses.windows++
   }
  }
 },{dist:163})
}
// Street ends of the transverse roofs. The bearing wall stops at the
// tie beam and a black reveal separates the inset lattice from plaster.
function gableEnds(w,q,id,kind){
 const {height,d,y,z}=survey(q),{x,z:Z,W,D,H}=q
 const c=timber[kind],f=W*.5,frame=kind%3===0?cedar:c
 const vent=q.T==='temple'?2:(id*7+q.fabric.i)%4
 const centres=vent===2&&d>8.7?[-.211*d,.211*d]:[0]
 w.chunk('park','泊月津 · 山墙风窗 '+id,g=>{
  for(let s of [-1,1]){
   let a=q.angle-s*pi/2
   let {map,box}=shopFrame(g,V(x,.01,Z),a)
   box(0,H-.197,f+.494,d*2,.323,.492,c,4)
   box(0,H-.49,f+.454,d*2-.084,.107,.577,ink,6)
   for(let j of [-1,1]){
    g.rod(map(0,H+height-.125,f+.481),map(j*(d+.081),H-.159,f+.481),.179,frame,4,7)
    g.rod(map(0,H+height-.398,f+.283),map(j*(d-.34),H-.132,f+.283),.067,wood,4,7)
    for(let k of [.31,.56,.805]){
     let u=j*k*d,h=(1-k)*height
     box(u,H+h*.5-.161,f+.139,.153,h+.254,.247,c,4)
     g.rod(map(u,H+h-.189,f-.112),map(u,H+h-.189,f+.811),.134,ink,4,9)
     g.rod(map(u,H+h-.189,f+.796),map(u,H+h-.189,f+.854),.087,brass,6,8)
     if(k>.5)g.rod(map(u,H-.719,f+.234),map(u+j*.281,H-.068,f+.643),.116,c,4,6)
    }
   }
   for(let u of centres){
    const cy=H+height*(centres.length===2?.36:.414)
    const r=min(height*(centres.length===2?.188:.223),d*.154)
    const pane=vent===1||vent===2
    if(!pane){
     const C=(t,k=1,o=.115)=>map(u+r*k*cos(t*tau),cy+r*k*sin(t*tau),f+o)
     g.rod(map(u,cy,f+.02),map(u,cy,f+.149),r*1.151,c,4,24)
     for(let j=0;j<24;j++){
      g.tri(map(u,cy,f+.107),C(j/24),C((j+1)/24),0x283531,1)
     }
     for(let i of [1.121,1,.863])g.tube(samples(24,t=>C(t,i,i===1?.18:.139)),r*.069,i===1?wood:c,4,6,true)
     for(let j=-3;j<=3;j++){
      const dx=r*j*.216,dy=Math.sqrt((.846*r)**2-dx**2)
      box(u+dx,cy,f+.168,r*.048,dy*2,.088,c,4)
      if(vent!==3||!j)box(u,cy+dx,f+.198,dy*2,r*.048,.075,c,4)
     }
    }else{
     const X=r*(centres.length===2?1.275:1.591),Y=r*.84
     box(u,cy,f+.057,X*2,Y*2,.082,ink,1)
     for(let j of [-1,1]){
      box(u+j*X,cy,f+.157,.141,Y*2+.246,.277,c,4)
      box(u,cy+j*Y,f+.182,X*2+.438,.139,.373,c,4)
     }
     const n=max(4,round(2*Y/.216))
     for(let j=1;j<n;j++){
      const v=cy-Y+2*Y*j/n
      g.quad(map(u-X,v+.071,f+.093),map(u+X,v+.071,f+.093),map(u+X,v-.042,f+.249),map(u-X,v-.042,f+.249),frame,4)
      box(u,v-.052,f+.232,2*X,.04,.061,wood,4)
     }
     for(let j=-1;j<=1;j++)box(u+j*X*.53,cy,f+.253,.077,Y*2,.103,c,4)
    }
    w.stats.harbourHouses.windWindows++
   }
   const n=max(2,round(q.fabric.DD/q.fabric.pitch)),span=D/n
   const low=q.fabric.biz?4.58*y:0
   const m=max(1,round((H-low)/3.65/y)),level=(H-low)/m
   for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const u=-D/2+span*(i+.5),cy=low+level*(j+.5)
    if(!low&&j===0&&abs(u)<2.61)continue
    let a=(span-z*q.fabric.bar)*.447,b=level*.306,style=(i+id*3+j*5)%7
    box(u,cy-b-.108,f+.357,a*2+.531,.137,.592,frame,4)
    for(let k of [-1,1])box(u+k*a,cy,f+.243,.09,b*2,.144,c,4)
    box(u,cy+b,f+.243,a*2+.119,.093,.133,c,4)
    if(style===4||style===0){
     for(let k=0;k<8;k++)box(u,cy-b+.13+2*b*k/8,f+.395,a*2,.149,.245,tint(frame,.86+.019*k),4)
    }else{
     for(let k of [-1,0,1])box(u+.472*a*k,cy,f+.202,.044,b*2,.093,c,4)
     box(u,cy+b*.47,f+.207,2*a,.066,.111,c,4)
    }
    if((style===5||style===6)&&!q.fabric.biz){
     let p=map(u,cy-b+.033,f+.594)
     w.instance('park','泊月 · 窗下 '+(i+j+id)%4,p.x,p.y,p.z,V(min(1.124,.983*a),.834,.807),s*pi/2-q.angle,{dist:144,show:true})
     w.stats.harbourHouses.boxes++
    }
   }
  }
 },{dist:357})
}
export function harbourHouses(w){
 windowGarden(w)
 w.stats.harbourHouses={lots:0,windWindows:0,monitors:0,solar:0,windows:0,boxes:0,oriels:0,shutters:0}
 for(let q of w.districts){
  if(!q.fabric||q.x<798||q.z< -220||q.z>132||!['village','lane','temple'].includes(q.T))continue
  const n=w.stats.harbourHouses.lots++
  // The guildhall is earlier than the shop houses on its west side.
  const kind=({846:2,871:1,898:3,922:4,950:7,842:5,868:6,894:0,902:2,831:7,931:4,912:7,877:3})[q.x]??(n*3+q.fabric.i+5)%8
  roofs(w,q,n,kind)
  gableEnds(w,q,n,kind)
  openings(w,q,n,kind)
 }
}
