// 南船坞 · 帆鱼市. The line of the old fish quay turns into the station forecourt.
// No posts in the two lanes between the fish counters and the cycle parking.
import {V,P,polar,lerp,samples,rng,tint,pi,tau,sin,cos,mix,abs,min,max,clamp,round,floor,hypot,atan2} from '../../core/geo.js'
import {shopFrame} from '../commerce/shops.js'
const iron=0x2e3936,oak=0x9e6442,cedar=0xbe8352,beech=0xd7ae72,
 brass=0xaf7748,paint=0x156053,cream=0xf4e4c6,steel=0x97a09a,
 zinc=0x61716f,sea=0x315e70,rust=0xb15739,warm=0xffd79a,leaf=0x477735
const piers=[[-656,10.56,4.51],[-643.82,5.01,13.41],[-632.11,13.3,5.72],[-621.13,5.91,15.78],[-609.905,12.41,5.62],[-596.2,4.61,10.71]]
const foot=(i,s)=>V(piers[i][0],.068,s===1?102.638:91.494)
const pin=(i,s)=>{
 const h=piers[i][s===1?2:1]
 return P(foot(i,s),.508*sin(i*1.457+s),h,s*(h>9?1.213:.58))
}
export function skin(k,u,v){
 const a=lerp(pin(k,-1),pin(k+1,-1),u),b=lerp(pin(k,1),pin(k+1,1),u)
 const e=sin(u*pi),f=sin(v*pi)
 const p=lerp(a,b,v)
 return P(p,(1-2*u)*(.834*f+.072),-.126-.45*e-.412*f-.354*e*f+.018*sin(u*pi*12)*f,(1-2*v)*(1.271*e+.068))
}
function davit(w,g,i,s){
 const a=foot(i,s),t=pin(i,s),high=t.y>9
 const top=P(t,0,high?1.176:.491,0),c=high?0xb26935:0x43655c
 g.cyl(a.x,.323,a.z,.612,.588,0xb29c7d,20,22,.494)
 g.cyl(a.x,.618,a.z,.469,.087,iron,6,18)
 for(let n=0;n<8;n++){
  let p=polar(a,.389,n*tau/8)
  g.cyl(p.x,.699,p.z,.047,.151,steel,6,6)
  g.cyl(p.x,.718,p.z,.078,.067,brass,6,6)
 }
 const shaft=h=>lerp(a,t,(h-a.y)/(t.y-a.y))
 g.rod(shaft(.66),t,.238,c,6,16,.123)
 g.rod(t,top,.132,zinc,6,14,.079)
 g.ball(top.x,top.y,top.z,.147,.156,.147,brass,6,11)
 for(let h of [1.52,2.73,3.483,t.y-.41,t.y]){
  g.rod(shaft(h-.068),shaft(h+.061),h<3?.261:.188,iron,6,13)
  g.rod(shaft(h-.046),shaft(h+.031),h<3?.266:.192,brass,6,13)
 }
 for(let j of [-1,1]){
  let q=P(shaft(2.747),.774*j,.082,0)
  g.rod(shaft(2.695),q,.04,iron,6,6)
  g.rod(shaft(2.419),P(q,-.216*j,-.02,0),.019,iron,6,6)
  g.cyl(q.x,q.y-.182,q.z,.052,.352,iron,6,9)
  g.cyl(q.x,q.y-.354,q.z,.213,.18,paint,6,16,.062)
  g.cyl(q.x,q.y-.441,q.z,.193,.021,warm,5,16)
 }
 if(high){
  for(let j of [-1,1]){
   let d=piers[i+j]?pin(i+j,s):pin(i,-s)
   g.rod(top,d,.023,iron,6,5)
   g.rod(lerp(top,d,.047),lerp(top,d,.102),.049,steel,6,8)
  }
  // Pulley, twin halyards and line cleat align with the mast rake.
  g.tube(samples(18,t0=>P(shaft(1.476+(t.y-1.848)*t0),.289,.119,0)),.019,0x5a5341,4,6)
  for(let h of [1.493,t.y-.312]){
   let j=shaft(h)
   g.rod(j,P(j,.308,0,0),.046,iron,6,6)
   for(let k=-3;k<=3;k++){
    let p=P(j,.279,k*.033,.003)
    g.ring(p.x,p.y,p.z,.053,.013,oak,4,12,1,5)
   }
  }
 }else{
  let base=P(a,0,0,0)
  for(let n of [-1,1]){
   let b=P(base,n*1.263,0,0)
   g.cyl(b.x,.391,b.z,.511,.669,0x8f6646,23,16,.71)
   g.cyl(b.x,.719,b.z,.677,.071,0x524c2c,2,16)
   g.ring(b.x,.756,b.z,.702,.063,brass,6,16,1,6)
   w.block(0,b.x,b.z,.662)
   w.instance('park','shrub',b.x,.831,b.z,1.137,i*1.31,{dist:157})
   for(let h=0;h<5;h++){
    let o=polar(b,.515,h*tau/5)
    w.instance('park','flowers',o.x,.816,o.z,.654,h,{dist:89})
   }
  }
 }
 w.block(0,a.x,a.z,.604)
}
function canvas(w,g,k){
 const c=[0xf3e4bb,0xf6efdc,0xf7dfac,0xf9e7be,0xf1e4c9][k],edge=[sea,paint,rust,sea,paint][k]
 const p=(u,v,h=0)=>P(skin(k,u,v),0,h,0)
 const hem=(u,v,col=c)=>g.tube(samples(21,t=>p(u(t),v(t),.009)),.023,col,28,5)
 for(let i=0;i<12;i++){
  let col=(i===0||i===11)?edge:tint(c,i%2?.988:1)
  g.grid(3,26,(u,v)=>p((i+u)/12,v),col,28)
  if(i>0)hem(()=>i/12,t=>t,0xdfcdab)
 }
 for(let v of [0,1]){
  g.grid(32,2,(x,t)=>p(x,abs(v-.027*t),-.023),edge,28)
  g.tube(samples(28,u=>p(u,v)),.063,iron,6,7)
  g.tube(samples(28,u=>p(u,v,-.038)),.049,brass,6,7)
  g.tube(samples(28,u=>p(v,u)),.057,iron,6,7)
  for(let j of [0,1]){
   const top=pin(k+v,j*2-1),m=p(v,j)
   g.rod(top,m,.081,brass,6,10)
   for(let s of [-1,1]){
    const tab=s===1?p(abs(v-.192),j):p(v,abs(j-.191))
    g.rod(top,tab,.043,iron,6,7)
    g.rod(lerp(top,tab,.164),lerp(top,tab,.31),.091,steel,6,8)
   }
  }
 }
 // Narrow inlaid collectors run down one south-facing edge.
 for(let n=0;n<9;n++){
  const u=.175+n*.072
  g.grid(4,2,(s,t)=>p(u+.061*s,.813+.102*t,.031),0x28425a,7)
 }
 for(let v of [.164,.843]){
  const cable=t=>p(t,v,-.779-.354*sin(pi*t))
  g.tube(samples(24,cable),.016,iron,6,5)
  for(let t of [0,.5,1])g.rod(p(t,v),cable(t),.013,iron,6,5)
  for(let j=1;j<9;j++){
   let b=cable(j/9)
   g.cyl(b.x,b.y-.065,b.z,.049,.153,iron,6,6)
   g.ball(b.x,b.y-.178,b.z,.069,.101,.069,warm,5,10,6)
  }
 }
}
// Reusable display trays. All the small merchandise is individual geometry.
const snow=0xe5e8dc,white=0xffefcf,lemon=0xedb933
function catchOfDay(g,p,a,id,s){
 const long=id===0
 const {map:m}=shopFrame(null,p,a)
 let length=(long?.282:.214)*s,radius=(long?.036:.053)*s
 const dark=long?0x235564:0x983728,mid=long?0x89a9a8:0xde795b,light=long?0xc7d4ca:0xedbc94
 // Fish lie on one flank. The tail narrows before the two caudal lobes.
 const vertex=(u,v)=>{
  let k=v*tau,q=sin(pi*(.038+u*.935))**.68*(1-.71*u**3)
  return m((u-.5)*length,q*radius*.504*sin(k),q*radius*cos(k))
 }
 g.grid(16,12,vertex,(u,v)=>{
  let c=cos(v*tau)
  return c<-.55?dark:c<-.39?mid:c<.31?light:snow
 },6)
 const tip=vertex(1,.214)
 for(let j of [-1,1]){
  let b=m(length*.661,.002,j*.048*s),t=m(length*.588,.004,0)
  g.tri(tip,b,t,mid,0)
  let x=vertex(.269,.245),end=vertex(.451,.21-.096*j)
  g.tri(P(x,0,.002,0),end,vertex(.478,.241),mid,6)
 }
 let eye=vertex(.113,.277)
 g.ball(eye.x,eye.y+.002,eye.z,.011,.008,.01,cream,6,9,4)
 g.ball(eye.x,eye.y+.008,eye.z,.007,.004,.007,iron,6,9,4)
 g.tube(samples(11,u=>P(vertex(.205+.036*sin(pi*u),.119+u*.291),0,.0017,0)),.0019,dark,6,4)
 if(long){
  for(let i=4;i<13;i++){
   let f=i/16
   g.rod(P(vertex(f,.313),0,.002,0),P(vertex(f+.021,.391),0,.002,0),.0018,dark,6,4)
  }
 }
}
function oyster(g,p,a,R,r){
 let {map:m}=shopFrame(null,p,a)
 let wave=r(0,tau)
 const lip=(t,k)=>{
  let h=tau*t,x=(.047*cos(h)-.008)*R,z=.068*sin(h)*R
  const d=1+.022*sin(h*13)+.074*sin(h*3+wave)
  return m(d*x*k,.01+R*(k**3*.023+k*k*(.005*sin(h*9+wave)+.004*cos(h*3))),d*z*k)
 }
 g.grid(27,4,(u,v)=>lip(u,.027+.973*v),(u,v)=>v<.91?0xe4deca:0x716557,0,true)
 g.grid(27,3,(u,v)=>P(lip(u,.99-v*.387),0,-.004-.027*v,0),(u,v)=>tint(0x83786a,.912+.087*sin(tau*u*11)),23,true)
 g.tube(samples(27,t=>lip(t,1)),.0029,0xa99d84,6,5,true)
 g.ball(p.x,p.y+.018,p.z,.027*R,.012*R,.036*R,0xc8ae81,0,8,4)
 g.ball(p.x,p.y+.026,p.z,.016*R,.007*R,.014*R,0xf2dfb9,0,7,4)
}
function trays(w){
 for(let k=0;k<8;k++)w.template('帆市 · 档口 '+k,g=>{
  const r=rng(32412+k*412),size=.986
  const cold=k<3,tray=cold?zinc:cedar
  g.box(0,.021,0,size,.042,.671,cold?0x7f9190:oak,cold?6:4)
  for(let s of [-1,1]){
   g.box(0,.072,s*.329,size,.113,.021,tray,cold?6:4)
   g.box(s*.483,.071,0,.024,.117,.649,tray,cold?6:4)
   g.box(0,.129,s*.328,size,.012,.023,cold?steel:beech,cold?6:4)
  }
  if(cold){
   g.box(0,.067,0,.952,.043,.638,snow,23)
   for(let i=0;i<139;i++){
    const x=r(-.448,.448),z=r(-.302,.302)
    const a=r(0,tau),size=r(.011,.029)
    const p=V(x,r(.095,.109),z),m=P(p,.013,r(.006,.021),-.007)
    for(let t=0;t<5;t++){
     const q=u=>polar(p,size*(1+.34*cos(4*tau*u/5)),a+u*tau/5,-.008)
     g.tri(q(t),m,q(t+1),(i+t)%4===0?0xbacfd2:0xedeedb,6)
    }
   }
   if(k===2){
    for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)oyster(g,V(i*.119,.097,j*.173),r(-.481,.524),r(.879,1.167),r)
    for(let k of [-1,1])halfFruit(g,V(.226*k,.127,.211),.051)
   }else{
    let n=k===0?5:4
    for(let i=0;i<n;i++)for(let j of [-1,1]){
     let p=V((i+.5-n/2)*.194+r(-.036,.018),.122,j*.142+r(-.021,.013))
     catchOfDay(g,p,pi/2+.377+r(-.158,.121),k,r(.794,.962))
    }
   }
  }else if(k===3){
   for(let i=-2;i<=2;i++)for(let j of [-1,1]){
    let x=.173*i,y=.134,z=.154*j
    g.ball(x,y,z,.079,.076,.137,0xb76729,0,12,7)
    for(let s=-1;s<=1;s++)g.tube(samples(5,t=>V(x+.049*(t*2-1),y+.036+.037*sin(t*pi),z+.059*s+.036*(t-.5))),.012,0xf1c681,0,6)
   }
  }else if(k===4||k===5){
   const R=k===4?.067:.074
   for(let level=0;level<=1;level++)for(let i=0;i<6-level;i++)for(let j=0;j<4-level;j++){
    let p=V((i-2.5+.5*level)*.15,.112+.109*level,(j-1.5+.5*level)*.151)
    let c=k===4?0xe69a1e:0x8aab44
    g.ball(p.x,p.y,p.z,R,R*.97,R,tint(c,r(.879,1.089)),0,9,6)
    if(j%2===0||i%2===1){
     let h=P(p,0,R,0),a=r(0,tau)
     g.rod(h,P(h,0,.018,0),.005,oak,4,4)
     g.tri(h,polar(h,.071,a,.027),polar(h,.038,a+.624,.037),leaf,9)
    }
   }
  }else if(k===6){
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    let p=V(i*.173,.101,j*.163)
    for(let l=0;l<8;l++){
     let a=tau*l/8+i*.173
     g.grid(2,5,(u,v)=>polar(polar(p,.071*v,a,.186*v-.15*v*v),(.002+.06*sin(pi*v))*(.5-u),a+pi/2,.021*v*abs(u-.5)),tint(0x589046,r(.791,1.258)),9)
    }
    g.ball(p.x,p.y,p.z,.043,.067,.056,0x8eb451,9,8,6)
   }
  }else{
   for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++){
    let x=i*.169,z=j*.189
    g.cyl(x,.087,z,.058,.091,0xead8b3,13,13,.085)
    g.cyl(x,.133,z,.073,.011,0x74462c,0,13)
    for(let n=0;n<3;n++){
     let a=n*2.1
     g.ball(x+.036*cos(a),.159,z+.036*sin(a),.029,.036,.031,[0xe7b567,0xf1d293,0xf0bc84][n],0,9,5)
    }
   }
  }
 })
}
function halfFruit(g,p,r){
 g.cyl(p.x,p.y,p.z,r,.046,lemon,0,14)
 g.cyl(p.x,p.y+.025,p.z,r*.906,.006,cream,0,14)
 for(let i=0;i<8;i++)g.tri(P(p,0,.029,0),polar(p,r*.79,i*tau/8+.057,.029),polar(p,r*.79,(i+1)*tau/8-.023,.029),0xf2bd43,0)
}
const cards=[
 '@T|青花鱼|近海 · 冰鲜|24|500g','@T|真鲷|海湾 · 冰鲜|46|500g','@T|岩牡蛎|芦湾 · 半壳|12|只',
 '@T|海盐卷|每日现烤|8|个','@T|蜜橘|南岸果园|7|500g','@T|青梨|庭兰北圃|12|500g',
 '@T|青梗菜|庭兰 · 水培|6|份','@T|南瓜小点|三枚一碟|16|碟'
]
const stalls=[
 [-650.09,96.413,-.068,sea,'~2 洄游鲜鱼|THE   MORNING   CATCH','#174055',[1,0,1,0,0]],
 [-638.071,95.977,.071,paint,'~1 青礁贝行|OYSTER    HOUSE','#1e4a3c',[2,2,0,2,1]],
 [-626.594,96.136,-.042,rust,'~4 浪头烘房|TIDE    BAKERY','#903e27',[3,3,7,3,3]],
 [-615.593,96.735,-.116,0x725338,'~6 南岸果园|CITRUS   &   LEAF','#74401f',[5,6,5,4,4]],
 [-603.371,96.168,.135,0x294652,'~5 泊舟食堂|GALLEY   No.5','#234551',[7,7,6,3,7]]
]
function scale(g,frame){
 const {box:b,map:m}=frame
 b(0,.036,0,.513,.073,.35,paint,6)
 b(0,.223,-.077,.067,.391,.072,zinc,6)
 b(0,.161,.024,.437,.028,.274,steel,6)
 const hub=m(0,.423,-.044)
 g.rod(P(hub,0,0,-.086),P(hub,0,0,.068),.183,paint,6,28)
 g.rod(P(hub,0,0,.061),P(hub,0,0,.074),.161,white,0,28)
 for(let j=0;j<19;j++){
  let a=-pi*.748+1.496*pi*j/18
  const q=r=>m(r*sin(a),.423+r*cos(a),.032)
  g.rod(q(j%3===0?.118:.131),q(.151),.0037,iron,6,4)
 }
 const needle=m(0,.423,.037)
 g.rod(needle,m(.092,.496,.037),.005,0xb4372f,6,5)
 g.rod(needle,m(0,.423,.058),.022,brass,6,12)
}
function stall(w,g,k){
 const [x,z,a,c,logo,bg,types]=stalls[k],cold=k<2
 const origin=V(x,.087,z),frame=shopFrame(g,origin,a),{map:m,box:b,sign}=frame
 w.block(0,x,z,3.928,1.135)
 // Rebuilt hulls laid on wooden chocks with a wipe-clean apron.
 for(let side of [-1,1]){
  b(side*2.072,.139,0,.258,.276,1.538,oak,4)
  for(let j of [-1,1]){
   g.rod(m(2.071*side,.096,j*.671),m(2.071*side,.433,.341*j),.089,oak,4,5)
   b(2.06*side,.214,.476*j,.331,.249,.132,iron,6)
  }
 }
 g.grid(56,10,(u,v)=>{
  let l=3.29+.635*v
  return m(l*cos(u*tau),.182+v*.699+.121*cos(tau*u)**8*v,.531*sin(u*tau)*(.773+.971*v))
 },(u,v)=>v>.83?cream:v<.26?tint(c,.611):c,6,true)
 for(let h of [.327,.584,.795]){
  let v=(h-.183)/.699
  g.tube(samples(56,t=>m((3.31+v*.635)*cos(t*tau),h+.12*cos(t*tau)**8*v,.536*(.774+.971*v)*sin(t*tau))),.0166,h===.795?brass:tint(c,.74),6,6,true)
 }
 g.grid(54,4,(u,v)=>m(3.961*cos(u*pi),.896+.117*cos(u*pi)**8,.971*sin(u*pi)*(v*2-1)),beech,4)
 g.tube(samples(56,t=>m(3.982*cos(t*tau),.921+.115*cos(t*tau)**8,.977*sin(t*tau))),.061,oak,4,7,true)
 b(0,.93,.118,6.751,.108,1.483,cold?steel:cedar,cold?6:4)
 b(0,.962,-.652,5.78,.059,.331,oak,4)
 for(let j=0;j<types.length;j++){
  let p=m((j-2)*1.035,.989,.322)
  w.instance('park','帆市 · 档口 '+types[j],p.x,p.y,p.z,1,-a,{dist:74})
  // Small chalk boards are angled at hand height rather than enlarged signs.
  let u=(j-2)*1.035+.188
  b(u,1.065,.727,.39,.113,.032,iron,6)
  sign(u,1.065,.746,.365,.091,cards[types[j]],'#193e42','#fcf3d8')
  for(let s of [-1,1])b(u+s*.142,1.006,.719,.018,.078,.044,brass,6)
 }
 for(let s of [-1,1]){
  let X=s*2.693
  g.rod(m(X,.968,.026),m(X,3.632,.026),.052,zinc,6,10)
  g.rod(m(X,2.887,.026),m(X,3.46,1.018),.026,brass,6,7)
  g.rod(m(X,3.509,-.926),m(X,3.509,1.32),.052,steel,6,8)
  for(let y of [1.017,2.718,2.79,3.478])g.rod(m(X,y,.026),m(X,y+.047,.026),.082,brass,6,9)
  b(X-.251*s,3.525,.119,.391,.119,1.161,paint,6)
  b(X-.251*s,3.411,.119,.333,.067,1.101,warm,5)
 }
 // Fascia, ties, domed track lights and retractable split valance.
 b(0,3.591,.183,5.937,.112,2.228,cream,28)
 for(let j=-6;j<=6;j++){
  let X=j*.454
  b(X,3.668,.184,.447,.036,2.218,j%2?tint(c,1.231):white,28)
  if(abs(j)>3){
   g.grid(6,5,(u,v)=>m(X+(u-.5)*.449,3.649-v*(.472+.13*sin(u*pi)),1.305+.014*sin(tau*u)+.022*v),j%2?c:cream,28)
  }
 }
 for(let y of [2.933,3.582])b(0,y,1.189,3.186,.082,.131,cedar,4)
 b(0,3.249,1.152,3.095,.649,.137,oak,4)
 sign(0,3.248,1.233,3.01,.556,logo,'#fff0ca',bg)
 for(let x of [-1.377,1.377])g.rod(m(x,3.517,1.186),m(x,3.517,.065),.038,steel,6,6)
 for(let u of [-1.695,0,1.695]){
  let q=m(u,2.635,.481)
  w.quayLighting.push(q)
  g.rod(m(u,3.59,.481),q,.011,iron,6,6)
  g.cyl(q.x,q.y,q.z,.21,.153,c,6,16,.05)
  g.cyl(q.x,q.y-.072,q.z,.182,.025,warm,5,15)
 }
 // A hand scale at the end of the counter, utility shelf and crates behind.
 scale(g,shopFrame(g,m(-2.944,.995,.374),a))
 b(0,.811,-2.21,5.165,.143,.563,c,6)
 for(let s of [-1,1]){
  b(s*2.322,.364,-2.209,.108,.809,.416,zinc,6)
  for(let j=0;j<2;j++){
   let u=s*(j*.89+.584)
   b(u,.345,-2.213,.841,.531,.517,j?cedar:oak,4)
   for(let h=0;h<4;h++)b(u,.137+h*.134,-2.477,.809,.081,.034,j?oak:cedar,4)
   for(let l of [-1,1])b(u+.366*l,.344,-2.491,.067,.554,.036,zinc,6)
  }
 }
 if(cold){
  for(let s of [-1,1]){
   let u=s*1.054
   b(u,.891,-2.196,1.002,.036,.45,zinc,6)
   g.tube(samples(21,t=>m(u+.174*cos(t*pi),.898+.309*sin(t*pi)+.112*t,-2.252)),.022,steel,6,9)
   g.rod(m(u+.171,.941,-2.249),m(u+.164,1.027,-2.083),.013,paint,6,5)
  }
 }else{
  for(let i=-4;i<=4;i++){
   let p=m(i*.418,.888,-2.215),r=i%2?.116:.087,h=.207+.036*(i%3)
   g.cyl(p.x,p.y+h/2,p.z,r,h,i%3?cream:brass,0,12)
   g.cyl(p.x,p.y+h+.025,p.z,r+.009,.053,c,6,12)
   g.cyl(p.x,p.y+h+.069,p.z,.031,.042,oak,4,10)
  }
 }
 const shelf=m(0,0,-2.214)
 w.block(0,shelf.x,shelf.z,2.604,.598)
 const counter=m(k%2?-.304:.454,0,-1.356)
 w.visits.push(({idle})=>{
  idle(counter.x,counter.z,0,-a+.12*sin(k*2.69),'serve',{scale:.961+.051*sin(k*2.17),h:.044,s:[1,8,12,11,0][k],duty:"counter"},false)
  for(let i of k===0||k===4?[-.66,.523]:[-1.734,.059,1.414]){
   const q=m(i,.0,1.711+.257*sin(i*3+k))
   idle(q.x,q.z,0,pi-a+.153*i,'shop')
  }
 })
}
function floorwork(w,g){
 // The station's granite apron meets an old strip of end-grain blocks.
 // Inset drain and expansion strips keep the shop floor flush.
 const L=63.71,X=-626.151,Z=96.917
 g.box(X,.027,Z,L,.063,12.491,0xccc0a2,22)
 for(let s of [-1,1]){
  g.box(X,.061,Z+6.217*s,L,.013,.129,0x90826b,23)
  for(let j=0;j<2;j++){
   let z=s<0?92.722-.069*j:100.077+.069*j
   g.box(X,.072,z,L,.021,.032,steel,6)
  }
 }
 for(let [i,[x,z,a]] of stalls.entries()){
  let {box:b}=shopFrame(g,V(x,.069,z),a)
  b(0,.004,-1.007,8.497,.012,3.683,i%2?0x9c7959:0xac8863,4)
  b(0,.019,1.166,6.993,.028,.126,iron,6)
  for(let j=-41;j<=41;j++)b(j*.083,.036,1.166,.037,.014,.141,zinc,6)
 }
 for(let i=1;i<5;i++)for(let s of [-1,1]){
  let a=foot(i,s)
  g.ring(a.x,.082,a.z,.933,.023,brass,6,32)
  g.ring(a.x,.077,a.z,1.099,.031,iron,6,32)
 }
}
export function sailMarket(w){
 trays(w)
 w.quayLighting=[]
 w.stats.sailMarket={masts:2*piers.length,awnings:piers.length-1,stalls:stalls.length}
 w.chunk('park','南船坞 · 帆鱼市',g=>{
  for(let i=0;i<piers.length;i++){
   for(let s of [-1,1])davit(w,g,i,s)
   if(i<piers.length-1)canvas(w,g,i)
  }
 },{dist:728})
 w.chunk('park','南船坞 · 木艇摊档',g=>{
  floorwork(w,g)
  for(let k=0;k<stalls.length;k++)stall(w,g,k)
 },{dist:328})
 w.visits.push(({run,idle})=>{
  run([[-657.68,99.607],[-647.173,99.942],[-625,100.37],[-613.52,100.142],[-597.159,100.47],[-588.368,98.069]],0,16,1.44)
  run([[-653.14,92.943],[-640.581,92.604],[-608.79,93.135],[-595.171,92.836]],0,5,.426)
  run([[-620,86.761],[-618.181,91.061],[-618.417,92.912],[-620.713,94.502],[-620.205,98.381],[-617.937,104.868],[-617.54,110.717]],0,4,.377)
  idle(-643.686,97.773,0,-.637,'talk')
  idle(-644.375,98.375,0,2.707,'talk')
 })
}
