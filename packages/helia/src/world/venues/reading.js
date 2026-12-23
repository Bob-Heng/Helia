// Lumen Library. The oculus, diaphragm, gallery and public lift all share
// the actual centre of C3. The existing meridian ribs land on the edge beam.
import {Batch,V,P,polar,samples,rng,lerp,sin,cos,pi,tau,tint,min,max,abs,floor,hypot,round} from '../../core/geo.js'
import {journal} from './journal.js'
import {boxFoot} from '../architecture/blocks.js'
import {polyBlock} from '../../core/polygon.js'
import {shopFrame} from '../commerce/shops.js'
import {lift} from '../architecture/architecture.js'
const X=72,Z=72,Y=64,O=V(X,Y,Z),step=pi/4,half=pi/2
const walnut=0x69442f,oak=0xaf7241,wood=0x995c37,brass=0xbe9154,paper=0xeee1c6,
 green=0x386458,ink=0x263332,rail=0x416468,mint=0x739383,soft=0xffdb92,slate=0x505753
const point=(r,a,h=0)=>polar(O,r,a,h)
const edge=(u,v,d=0)=>point((26.4-d)*cos(v*half),u*tau,.35+(19-d)*sin(v*half))
function vault(w,g,fine=g){
 // A stepped ring resolves the change from the undulating facade to the sphere.
 g.cyl(X,Y-.523,Z,25.65,.924,0xf4eddc,13,96,26.67)
 g.cyl(X,Y-.067,Z,26.632,.116,brass,6,96)
 g.cyl(X,Y-.05,Z,26.221,.10,0xc0ae8c,4,96)
 for(let [r,c,f] of [[6.14,0xcdbd9d,23],[15.94,0xb18358,4],[17.83,0x9a6f51,4],[23.74,0xcaab7d,4]]){
  const rr=r===6.14?9.879:r===15.94?17.83:r===17.83?18.028:25.937
  g.band(X,Y+.021,Z,r,rr,c,f,116)
 }
 g.cyl(X,Y-.008,Z,6.5,.039,0xe1d6bb,23,56)
 for(let d of [6.05,8.588,8.685,9.719,10.142,12.92,16.02,17.837,23.697,25.916]){
  g.band(X,Y+.029,Z,d,d+.041,brass,6,128)
 }
 for(let i=0;i<120;i++){
  const a=tau*i/120
  const k=i%15===0?0:i%5===0?1:2
  const s=k===0?.624:k===1?.37:.166
  g.rod(point(8.716,a,.025),point(8.716+s,a,.025),k?.017:.027,k===1?walnut:green,6,5)
  if(k===0){
   const t=point(9.69,a,.036)
   for(let j of [-1,1])g.tri(point(9.181,a,.035),point(9.303,a+.012*j,.036),t,j===-1?brass:walnut,6)
   for(let q of [-1,1])g.rod(point(9.81,a+q*.047,.024),point(25.35,a+q*.023,.026),.023,brass,6,6)
  }
 }
 for(let [r,h,t,c,k] of [[26.264,.228,.143,green,6],[26.08,1.062,.061,brass,6],[26.57,.047,.158,rail,6],[26.37,-.598,.086,soft,5]]){
  g.ring(X,Y+h,Z,r,t,c,k,114,1,9)
 }
 g.band(X,Y+.031,Z,26.136,26.064,green,6,108,0,tau,.489)
 for(let i=0;i<96;i++){
  const a=i/96
  const p=(f,r=0)=>edge(a,f,.122+r)
  // A deeper laminated rib every 15 degrees, alternating steel mullions in between.
  if(i%4===0){
   const A=t=>p(t*.894,.162)
   const B=t=>p(t*.894,.586)
   for(let s of [-1,1])g.grid(1,32,(u,v)=>{
    const q=u===0?A(v):B(v)
    return P(q,-sin(a*tau)*s*.152,0,cos(a*tau)*s*.152)
   },wood,4)
   g.tube(samples(38,B),.156,oak,4,8)
   for(let f of [.286,.539,.821]){
    let v=B(f)
    const dt=V(-sin(a*tau),0,cos(a*tau))
    g.rod(v.clone().addScaledVector(dt,-.25),v.clone().addScaledVector(dt,.25),.083,brass,6,10)
   }
   if(i%8===0)g.tube(samples(32,t=>p(.241+t*.488,.72)),.03,soft,5,6)
  }else g.tube(samples(14,t=>p(.314*t)),.054,rail,6,7)
  g.rod(point(26.051,a*tau,.276),point(26.031,a*tau,1.053),.037,rail,6,7)
  if(i%2===0)g.rod(point(26.021,a*tau,1.34),point(26.378,a*tau,1.34),.08,brass,6,7)
  if(i%4===0)for(let s of [-1,1]){
   let a=i/96
   g.tube(samples(27,t=>edge(a+s*t/24,.314+.438*t,.39)),.073,brass,6,7)
  }
 }
 for(let f of [.048,.179,.316,.425,.537,.69,.808,.906]){
  const p=edge(0,f,.438)
  g.ring(X,p.y,Z,p.x-X,.093,f<.3?rail:oak,6,96)
 }
 // Panels just inside the photovoltaic shell. Short copper inlays form
 // abstract constellations around the ventilated lantern.
 const r=rng(740921)
 for(let j=0;j<24;j++){
  const col=[0xc49259,0xa56842,0xd59d64,0xb47d4f,0x936141][j%5]
  const polarAt=(a,b,d=0)=>edge((a+j)/24,.316+.593*b,.517+d)
  g.grid(9,18,(u,v)=>polarAt(.022+.956*u,v),tint(col,.88),4)
  for(let n=0;n<=5;n++){
   fine.tube(samples(16,t=>polarAt(.03+n*.188,t,.047)),n%3?.022:.039,walnut,4,5)
  }
  for(let k=0;k<4;k++){
   let a=.466+.211*sin(k*2.7+j),b=.125+k*.203,c
   for(let n=0;n<7;n++){
    const p=polarAt(a,b,.089)
    const t=r(.022,.083)
    fine.ball(p.x,p.y,p.z,t,t,t,0xffeabd,5,6,4)
    if(c&&n<5)fine.rod(c,p,.014,brass,6,5)
    c=p;a=.5+.394*cos(n*2.33+j);b+=r(.017,.035)
   }
  }
 }
 g.cyl(X,82.631,Z,3.77,.406,green,6,68,4.15)
 for(let i of [0,1,2]){
  g.ring(X,82.286-.121*i,Z,1.267+i*.904,.085,soft,5,66)
 }
}
function lantern(w,g){
 lift(g,X,Z,Y,'C3','穹顶图书馆','LUMEN LIBRARY')
 w.block(Y,X,Z,5.821)
 for(let [y,r,h,c,k] of [[4.354,5.551,.187,brass,6],[4.573,5.984,.256,walnut,4],[4.909,6.131,.356,oak,4],[5.192,5.649,.167,rail,6]])g.cyl(X,Y+y,Z,r,h,c,k,64)
 for(let i=0;i<64;i++){
  let a=i*tau/64
  if(i%16>=5&&i%16<12){
   g.rod(point(5.343,a,.169),point(5.343,a,4.314),.094,i%2?wood:oak,4,7)
  }
 }
 for(let i=0;i<24;i++){
  let a=i*tau/24
  // Bent glulam spreads from the service core to a ring on the ceiling.
  const P=(u,d=0)=>point(5.1+5.08*u*u+d,a,5.19+1.67*u+4.791*Math.sin(.513*pi*u))
  const Q=(u,d=0)=>point(5.1+1.57*u*u+d,a,5.19+7.31*u)
  g.tube(samples(28,t=>P(t)),u=>.204-.086*u,oak,4,8)
  g.tube(samples(28,t=>Q(t)),u=>.137-.049*u,brass,6,7)
  if(i%2)g.tube(samples(31,t=>P(t,.187)),.031,0xffedbd,5,6)
  for(let t of [.37,.698,.91])g.rod(P(t),Q(t),.058,brass,6,6)
  const end=P(1)
  g.rod(end,edge(i/24,.735,.521),.038,rail,6,6)
 }
 for(let [r,h] of [[5.877,4.698],[6.672,12.512],[10.18,11.663],[16.46,4.566]]){
  g.ring(X,Y+h,Z,r,.124,brass,6,96)
  g.ring(X,Y+h-.12,Z,r,.051,soft,5,96)
 }
 for(let k=0;k<24;k++){
  let a=k/24
  g.rod(point(16.46,a*tau,4.616),edge(a,.556,.536),.021,rail,6,6)
 }
 const mobile=w.chunk('towers','星图阅览厅 · 黄道环',b=>{
  const core=V()
  for(let i=0;i<12;i++){
   const a=i*tau/12
   let p=polar(core,8.817,a,.672*sin(2*a)),s=polar(core,6.26,a)
   b.rod(s,p,.043,brass,6,7)
   const d=p.y+.331+.384*(1+sin(3*a))
   b.rod(p,V(p.x,d,p.z),.017,ink,6,6)
   b.ball(p.x,d,p.z,.347,.347,.347,i%3?brass:soft,i%3?6:5,18,12)
   b.ring(p.x,d,p.z,.434,.036,brass,6,26,1)
  }
  b.ring(0,0,0,6.289,.072,walnut,4,68,1)
  b.tube(samples(144,t=>polar(core,8.817,t*tau,.672*sin(2*t*tau))),.057,brass,6,8,true)
 },{dist:292,dynamic:true})
 mobile.position.set(X,Y+7.748,Z)
 w.ticks.push(t=>{mobile.rotation.y=t*.071})
 w.disk(Y,X,Z,25.413)
}
const covers=[0x7a433a,0xc2773d,0x99604b,0xc29c52,0x375046,0x3e5a5d,0x52798a,0x223e4a,0x794137,0x544444,0xe0cdac,0xefe6d9,0x476d68,0x8a8158,0xb18a46,0x894133]
function shelf(w,k){
 const r=rng(48762+921*k),count=k<5?6:4,thick=.032
 let books=0
 w.template('书架 · 文库 '+k,g=>{
  const H=.152+count*.311
  for(let t of [-1,1])g.box(.573*t,H/2,0,.044,H,.616,walnut,4)
  g.box(0,H/2,0,1.14,H,.036,oak,4)
  g.box(0,.094,0,1.151,.181,.532,walnut,4)
  for(let j=0;j<=count;j++)g.box(0,.152+j*.311,0,1.171,.034,.623,k%3===2?oak:wood,4)
  for(let j=0;j<count;j++){
   const y=.169+.311*j
   for(let s of [0,1]){
    const {map,box}=shopFrame(g,V(),s*pi)
    let x=-.531,C,series=0,width,h
    const gap=r()<.59?r(.01,.151):.013
    while(x<=.515-gap){
     if(series<=0){
      C=covers[floor(r(0,covers.length))];series=r()<.33?floor(r(3,10)):1
      width=r(.022,.057);h=r(.171,.269)
     }
     const m=min(.536-x,width),u=x+m/2,z=.298-r(.016,.052)
     const front=tint(C,r(.856,1.103))
     // Recessed pages, projecting cover boards and the paper call strip.
     box(u,y+h/2,z-.104,m,h,.189,front,28)
     if(h<.243)box(u,y+h-.002,z-.114,m*.81,.009,.168,tint(paper,r(.81,.999)),28)
     box(u,y+.053,z-.008,m*.956,.021,.006,j===1?0xe9bf73:paper,28)
     if(r()<.72)box(u,y+h-.044,z-.009,m*.737,.011,.006,C===0xefe6d9?green:brass,28)
     if(series>1)box(u,y+h-.059,z-.009,m*.74,.005,.006,paper,28)
     books++
     x+=m+r(.0006,.0021);series--
    }
    if(gap>.106){
     box(x+.013,y+.081,.139,.014,.162,.176,rail,6)
     box(x+.046,y+.014,.139,.089,.021,.176,rail,6)
    }
   }
  }
  g.box(0,H+.041,0,1.189,.098,.657,oak,4)
  for(let s of [-1,1])g.box(0,H-.037,.306*s,1.156,.032,.03,0xffe2b1,5)
 })
 return books
}
function shelving(w,g){
 const counts=Array.from({length:9},(_,i)=>shelf(w,i))
 for(let i=0;i<8;i++){
  const a=(i+.5)*step
  for(let r of [11.545,14.971]){
   const n=r<12?5:i%2===0?6:7
   for(let j=0;j<n;j++){
    const t=a+1.224*(j-(n-1)/2)/r,p=point(r,t,.027)
    const angle=t-half,outer=r>12,k=outer?5+(j+2*i)%4:(2*j+3*i)%5
    w.instance('towers','书架 · 文库 '+k,p.x,p.y,p.z,1,-angle,{dist:142})
    w.stats.reading.books+=counts[k]
    polyBlock(w,Y,boxFoot(p.x,p.z,1.198,.657,angle))
    if(j===0||j+1===n){
     const end=shopFrame(g,p,angle),s=j===0?1:-1
     const height=.152+(outer?4:6)*.311
     end.box(.597*s,height/2,0,.042,height,.645,wood,4)
     for(let z of [-1,1]){
      end.box(.621*s,height/2,z*.298,.045,height,.04,brass,6)
     }
     end.box(.634*s,1.126,0,.035,.233,.463,[ink,green,rail,walnut][i>>1],6)
     for(let k=0;k<=i%4;k++){
      let u=end.map(.651*s,1.126,(k-i%4*.5)*.103)
      g.ball(u.x,u.y,u.z,.012,.035,.034,paper,0,9,5)
     }
    }
   }
   const limit=n*.612/r
   const base=r>12?1.504:2.127
   for(let s of [-1,1]){
    const led=t=>point(r+s*.263,a+(2*t-1)*limit,base)
    g.tube(samples(n*2,led),.038,brass,6,6)
   }
  }
 }
}
function book(g,p,a,k){
 const {map,box}=shopFrame(g,p,a)
 for(let s of [-1,1]){
  box(.128*s,.009,0,.249,.017,.328,covers[k%16],28)
  const f=(u,v,d=0)=>map((.008+.233*u)*s,.041+.035*sin(pi*u*.763)+d,.157*(v*2-1))
  g.grid(8,2,(u,v)=>f(u,v),paper,28)
  for(let z of [0,1])g.grid(8,1,(u,v)=>{
   const p=f(u,z)
   if(v===0)p.y-=.023+.031*sin(pi*u*.763)
   return p
  },0xd0bd9d,28)
  const l=f(1,0),r=f(1,1)
  g.quad(l,r,P(r,0,-.046,0),P(l,0,-.046,0),paper,28)
  for(let j=1;j<=14;j++){
   const left=s===-1?.824:.136,end=s===-1?.161:.837
   const rule=(u,v)=>f(left+(end-left)*u*(j%7===0?.58:1),.051+.055*j+v*.009,.002)
   if(j<6&&s===1)continue
   g.grid(5,1,rule,0x846f55,28)
  }
  if(s===1)g.grid(6,1,(u,v)=>f(.139+.701*u,.068+v*.241,.002),k%2?green:0x806349,28)
 }
}
function readingKit(w){
 w.template('星图 · 书椅',g=>{
  for(let s of [-1,1])for(let z of [-1,1]){
   g.rod(V(.243*s,.011,.232*z),V(.198*s,.433,.188*z),.023,walnut,4,9,.034)
   if(z<0)g.rod(V(.198*s,.387,-.188),V(.216*s,.966,-.29),.025,oak,4,7)
  }
  g.box(0,.441,0,.511,.054,.464,oak,4)
  g.box(0,.488,0,.512,.065,.485,green,28)
  g.grid(12,4,(u,v)=>V(.487*(u-.5),.627+v*.352,-.24+.049*cos(u*tau)-.048*v),green,28)
  for(let y of [.636,.961]){
   g.tube(samples(12,u=>V(.487*(u-.5),y,-.24+.049*cos(u*tau)-.048*(y-.627)/.35)),.021,oak,4,7)
  }
 })
 for(let id=0;id<4;id++)w.template('星图 · 双人书桌 '+id,g=>{
  for(let s of [-1,1]){
   g.box(.973*s,.392,0,.082,.713,.627,wood,4)
   g.box(.973*s,.052,0,.147,.066,.798,rail,6)
  }
  g.box(0,.682,0,2.214,.108,.259,walnut,4)
  g.box(0,.764,0,2.364,.082,1.043,oak,4)
  for(let s of [-1,1]){
   let x=s*.595
   const b=V(x+.347,.811,.273)
   g.cyl(b.x,b.y,b.z,.109,.041,brass,6,13)
   const m=P(b,0,.357,0),h=P(m,-.214,.103,-.078)
   g.rod(b,m,.013,green,6,9)
   g.rod(m,h,.018,brass,6,9)
   g.ball(m.x,m.y,m.z,.029,.029,.029,rail,6,9)
   g.cyl(h.x,h.y,h.z,.122,.109,green,6,16,.059)
   g.cyl(h.x,h.y-.057,h.z,.109,.017,soft,5,16)
   if(id===2&&s>0){
    g.cyl(x-.329,.949,.21,.056,.261,green,6,16)
    g.cyl(x-.329,1.086,.21,.05,.031,brass,6,12)
   }
  }
 })
}
function benches(w,g){
 readingKit(w)
 w.desks=[]
 let readers=[]
 for(let k=0;k<8;k++){
  const a=(k+.5)*step
  for(let j of [-1,1]){
   const t=a+.124*j,x=point(22.10,t,.03),angle=t-half
   const {map}=shopFrame(null,x,angle)
   w.instance('towers','星图 · 双人书桌 '+((k+j+5)%4),x.x,x.y,x.z,1,-angle,{dist:196})
   polyBlock(w,Y,boxFoot(x.x,x.z,2.44,1.104,angle))
   for(let i of [-1,1]){
    const c=map(i*.595,0,-.876)
    const taken=(i+j===0&&k!==4)
    w.instance('towers','星图 · 书椅',c.x,c.y,c.z,1,-angle,{dist:182})
    polyBlock(w,Y,boxFoot(c.x,c.z,.554,.563,angle))
    if(taken){
     const d=map(i*.595,0,-.844)
     readers.push([d.x,d.z,-angle])
     book(g,map(.595*i,.806,-.058),angle-.121*i+.037*j,3+k)
    }else journal(w,c,map(i*.595,.806,-.105),angle,[0,2,5,4,1,6,7,3][k])
    w.stats.reading.seats++
   }
   const edge=point(24.731,a+.239*j,.011)
   g.cyl(edge.x,Y+.31,edge.z,.571,.578,k%2?rail:green,6,20,.665)
   g.cyl(edge.x,Y+.615,edge.z,.611,.09,walnut,21,20)
   w.block(Y,edge.x,edge.z,.665)
   w.instance('towers','tree'+(k%3),edge.x,Y+.639,edge.z,.507+.056*cos(k*7+j),t,{dist:264})
   for(let i=0;i<6;i++){
    const p=polar(edge,.374,tau*i/6,.638)
    w.instance('towers','shrub',p.x,p.y,p.z,.43,i,{dist:129})
   }
  }
  const bench=t=>point(18.861,a+(t-.5)*.337,.039)
  const pts=samples(28,bench)
  for(let [w1,c,f,h] of [[.785,green,0,.142],[.743,oak,4,.452],[.644,k%2?green:0x70513a,28,.516]]){
   g.strip(pts,w1,c,f,0,h)
   for(let s of [-1,1])g.strip(pts,.031,c,f,w1*.5*s,h+.022)
   for(let s of [-1,1])g.grid(1,28,(u,v)=>{
    let r=18.861+w1*s*.5
    return point(r,a+(v-.5)*.337,.039+h-(h>.5?.071:h-.032)*u)
   },c,f)
   for(let s of [-1,1]){
    const p=point(18.861,a+s*.1685,h+.037)
    g.box(p.x,p.y-(h>.5?.038:.159),p.z,.058,h>.5?.083:.34,w1,c,f,a+s*.1685-half)
   }
  }
  for(let i=0;i<=8;i++){
   const p=bench(i/8)
   w.block(Y,p.x,p.z,.507)
  }
  for(let i of [-1,0,1]){
   const t=a+i*.073,p=point(18.58,t,0)
   if(k%2===0&&i===0){
    book(g,P(p,0,.555,0),t-half,k)
   }else if((k+i+10)%3===1){
    const d=point(18.69,t)
    readers.push([d.x,d.z,-t-half])
   }
   w.stats.reading.seats++
  }
 }
 w.stats.reading.journals=w.desks.length
 w.readingVisitors=readers
}
export function readingRoom(w){
 w.stats.reading={books:0,seats:0}
 const fine=w.visitor?new Batch(w):null
 w.chunk('towers','穹顶图书馆 · 天窗木构',g=>vault(w,g,fine||g))
 if(fine)w.addBatch('towers','穹顶图书馆 · 星象镶嵌',fine,{dist:128,noShadow:true})
 w.chunk('towers','穹顶图书馆 · 中庭天仪',g=>{
  lantern(w,g)
  for(let i=0;i<12;i++){
   const a=i*tau/12
   g.rod(point(5.357,a,7.367),point(6.262,a,7.544),.073,brass,6,7)
   g.rod(point(5.815,a,7.367),point(6.262,a,7.544),.038,rail,6,7)
   g.rod(point(5.524,a,8.69),point(6.184,a,7.538),.037,brass,6,7)
  }
  g.ring(X,Y+7.55,Z,6.28,.131,rail,6,72)
 },{dist:460})
 w.chunk('towers','穹顶图书馆 · 开架阅览',g=>{shelving(w,g);benches(w,g)},{dist:206})
 ;(w.visits??=[]).push(({run,idle})=>{
  for(let [i,[x,z,a]] of w.readingVisitors.entries())idle(x,z,Y,a,'sit',{scale:.911+.049*sin(i*7),h:.022},false)
  // Ring route between the high and low shelves. Every radial aisle stays unobstructed.
  for(let k of [-1,1]){
   const line=samples(92,u=>point(13.19+.446*k,u*k*tau,.0))
   run(line,Y,4,.22,{loop:true,h:.041,name:'穹顶书廊'})
  }
  for(let i=0;i<8;i++){
   let a=(i+.5)*step
   const q=point((i%2?14.17:12.47),a+.086*sin(i*1.63))
   idle(q.x,q.z,Y,i%2?half-a:-half-a,'shop',{h:.023})
  }
 })
}
