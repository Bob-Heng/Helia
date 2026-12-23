// Longboats are district craft here. Visitors can pass from the transom rack,
// past the unfinished frame to the launching slip, without leaving ground level.
import {V,P,samples,lerp,tint,sin,cos,mix,max,abs,pi,tau} from '../../core/geo.js'
import {guard} from '../architecture/deck.js'
import {buoy} from '../../transport/ferries/berths.js'
const cedar=0xb07643,oak=0x8e582e,holly=0xe5c897,live=0x266c66,red=0xa2482b,iron=0x334844,
 bronze=0xb78b54,steel=0x899995,slate=0x373736,clay=0xb08e6b,ivory=0xede4ce,coal=0x292b27,
 glass=0x417478,cloth=0xe0d8be,ink=0x1b4a4b,poppy=0xe35b34,amber=0xffd18b
const cx=-710.2,cz=142.38
export function yawl(g,color,stage=3){
 const v=(u,t,d=0)=>{
  let x=u*2-1,k=abs(x),beam=.991*(.91+.09*cos(1.31*x))*Math.pow(max(0,1-k**2.34),.88)
  return V((4.28+.18*t*t)*x,.257*k**3+.728*abs(t)**1.81+d,Math.sign(t)*beam*(.03+.97*abs(t)**.73))
 }
 const ribs=stage===0?0x9b6539:0xbd8d51
 g.tube(samples(28,u=>v(u,0)),.087,oak,4,6)
 for(let j=0;j<15;j++){
  let u=(j+.862)/15.724
  g.tube(samples(16,t=>v(u,2*t-1,.044)),.041,ribs,4,6)
 }
 for(let side of [-1,1]){
  // Overlapping strakes with visible caulking. The boat at the keel blocks
  // has one open side so the frames and thwarts remain legible.
  for(let j=0;j<8;j++){
   let a=j*.125
   if(stage===0&&side>0&&j>1)continue
   if(stage===0&&side<0&&j>4)continue
   const c=stage===0?tint(cedar,j%2?.942:1.07):j<2?iron:j===7?ivory:tint(color,1+(j%2===0?.024:-.026))
   g.grid(26,2,(u,t)=>v(u,side*(a+.125*t)),c,4)
   g.tube(samples(27,u=>v(u,side*(a+.124))),.012,stage===0?oak:j===6?bronze:tint(c,.77),4,4)
  }
  g.tube(samples(32,u=>v(u,side,.039)),.053,stage===0?holly:oak,4,7)
  for(let i=0;i<12;i++){
   let p=v((i+.5)/12,side,.072)
   g.cyl(p.x,p.y,p.z,.021,.038,bronze,6,7)
  }
  if(stage===0)continue
  g.tube(samples(24,t=>v(t,side*.775,.058)),.029,oak,4,5)
  for(let j of [-1,1]){
   let p=v(.5+j*.158,side,.097)
   g.rod(P(p,0,-.092,0),P(p,0,.115,0),.019,bronze,6,7)
   g.tube(samples(14,t=>P(p,.053*cos(t*tau),.163+.053*sin(t*tau),0)),.012,bronze,6,6,true)
  }
 }
 for(let s of [0,1]){
  g.tube(samples(8,t=>v(s,t)),.056,oak,4,7)
  if(stage===0)continue
  let q=s===0?.141:.859
  g.tri(v(q,-1),v(q,1),v(s,1),cedar,4)
  let p=v(mix(.5,q,1.13),0,.716)
  g.cyl(p.x,p.y,p.z,.058,.191,iron,6,9)
  g.box(p.x,p.y+.079,p.z,.248,.041,.093,bronze,6)
 }
 if(stage!==0){
  for(let j=-2;j<=2;j++){
   const p=v(.5+.151*j,.838,.068)
   g.box(p.x,p.y,0,.271,.063,p.z*2+.031,0xbc8a54,4)
   for(let side of [-1,1])g.cyl(p.x,p.y+.036,p.z*side*.773,.019,.013,bronze,6,6)
  }
  for(let j=-1;j<=1;j++)g.box(0,.149,j*.181,5.308,.063,.177,tint(cedar,1-.121*abs(j)),4)
 }
 if(stage===2){
  // Two oars laid in the thwarts.
  for(let s of [-1,1]){
   let a=V(-2.61,.698,.273*s),b=V(2.97,.704,.503*s)
   g.rod(a,b,.031,holly,4,8)
   g.rod(lerp(a,b,.766),b,.039,color,6,8)
   g.box(2.672,.703,.486*s,.692,.069,.208,color,4,.046*s)
  }
 }
}
function carriage(g){
 for(let d of [-1,1]){
  const z=.664*d
  g.box(0,.334,z,7.374,.221,.156,oak,4)
  for(let x of [-2.906,-1.569,1.569,2.906]){
   if(d===1)g.box(x,.431,0,.123,.187,1.686,iron,6)
   if(d===1)g.box(x,.57,0,.227,.149,.509,holly,4)
   const q=abs(x)>2?.46:.838
   g.rod(V(x,.424,z),V(x,.871,q*d),.067,iron,6,7)
   g.rod(V(x-.191,.878,q*d),V(x+.191,.878,q*d),.067,oak,4,6)
   if(abs(x)<2)continue
   g.rod(V(x,.309,z*1.051),V(x,.309,z*1.312),.171,slate,6,13)
   g.tube(samples(17,t=>V(x+.171*cos(t*tau),.309+.171*sin(t*tau),z*1.191)),.051,iron,6,7,true)
   g.rod(V(x,.309,z*1.19),V(x,.309,z*1.389),.074,bronze,6,8)
  }
 }
}
function boatKits(w){
 for(let [i,c] of [red,live].entries())w.template('西埠 · 长艇 '+i,g=>yawl(g,c,2))
 w.template('西埠 · 肋骨',g=>yawl(g,cedar,0))
 w.template('西埠 · 胎架',carriage)
 // Inflatable floats, numbering tabs, webbing and the backplate of the rental bay.
 w.template('西埠 · 救生衣',g=>{
  g.box(0,.116,0,.517,.614,.073,0xc95532,28)
  for(let s of [-1,1]){
   g.box(s*.151,.134,.092,.238,.63,.162,poppy,28)
   g.box(s*.172,.362,.188,.119,.096,.032,ivory,28)
   g.rod(V(s*.171,.431,.117),V(s*.05,.535,0),.077,0xde662e,28,7)
  }
  for(let j=0;j<2;j++){
   g.box(0,.083-.163*j,.199,.546,.056,.027,slate,28)
   g.box(0,.078-.163*j,.221,.118,.077,.041,steel,6)
  }
 })
}

function shed(w,g){
 // Three planar sets of glulam arches are joined by tapered purlins. A long
 // slot of cool glass brings daylight to the two traditional assembly beds.
 const R=(u,v,h=0)=>{
  const rise=3.16+2.838*u**2+(u-.19)*.754
  const angle=(.5+.5*v)*pi
  const y=4.134+rise*max(0,sin(angle))**.83+.566*v+.4*sin(3.27*u-v*.93)
  return V(cx+u*17.916+1.174*(1-v*v)*u,y+h,cz+v*(10.263+1.773*u*u)+1.391*u)
 }
 g.box(cx,.005,cz,45.813,.171,28.375,0xb8a687,20)
 for(let i=-6;i<=6;i++){
  const u=i/6
  const arc=(t,h)=>R(u,t*2-1,h)
  for(let h of [-.371,-.116])g.tube(samples(32,t=>arc(t,h)),.164,h<-.3?oak:cedar,4,6)
  if(i%3===0){
   let A=R(u,-.849,-.91),B=R(u,.849,-1.008)
   g.rod(A,B,.049,steel,6,6)
   for(let j=-3;j<=3;j++){
    let t=(j+4)/8,P=lerp(A,B,t)
    g.rod(P,R(u,(2*t-1)*.849,-.329),.037,iron,6,5)
    if(abs(j)===2){
     g.rod(P,V(P.x,3.728,P.z),.021,iron,6,6)
     g.cyl(P.x,3.681,P.z,.287,.227,0x264342,6,18,.074)
     g.cyl(P.x,3.556,P.z,.233,.032,amber,27,16)
    }
   }
  }
  for(let s of [-1,1]){
   const p=R(u,s,-.159),b=V(p.x,.091,p.z)
   g.rod(b,p,.137,iron,6,9)
   g.rod(P(b,0,1.856,0),R(u,s*.781,-.273),.119,cedar,4,7)
   g.box(b.x,.515,b.z,.631,.863,.631,0x965038,19)
   g.box(b.x,.959,b.z,.766,.111,.723,0xd2bb8d,13)
   w.block(0,b.x,b.z,.391,.377)
   for(let j=0;j<2;j++)g.cyl(b.x,1.077+.441*j,b.z,.189,.099,bronze,6,9)
  }
 }
 for(let t of [-1,-.762,-.542,-.326,-.113,.113,.326,.542,.762,1]){
  g.tube(samples(22,u=>R(u*2-1,t,-.177)),.097,oak,4,6)
 }
 // Standing-seam copper on the old end. A light sail and the PV strip mark the reused half.
 for(let i=0;i<24;i++)for(let s of [-1,1]){
  const r=(u,v,h=0)=>R((u+i)/12-1,(.152+.848*v)*s,h)
  const c=i<9?tint(0x45695d,1+.042*(i%3)):i<15?0xb9834f:tint(cloth,i%2?.967:1.028)
  g.grid(2,17,(u,v)=>r(u,v),c,i<9?6:i<15?4:28)
  g.tube(samples(17,t=>r(0,t,.031)),.044,i<15?bronze:ivory,6,6)
  if(s>0&&i>=9&&i<20)for(let j=0;j<3;j++){
   let o=.08+.181*j
   g.grid(1,4,(u,v)=>r(.049+u*.902,o+.17*v,.066),0x193d55,7)
   g.rod(r(.046,o,.077),r(.956,o,.077),.027,steel,6,5)
  }
 }
 for(let s of [-1,1]){
  g.tube(samples(40,t=>R(s,2*t-1,.027)),.149,iron,6,7)
  g.tube(samples(34,t=>R(2*t-1,s,.023)),.172,0x477469,6,7)
  g.tube(samples(29,t=>R(2*t-1,.153*s,.084)),.113,bronze,6,8)
  for(let k of [-1,1]){
   const a=R(k,s)
   g.rod(a,V(a.x,.147,a.z),.081,bronze,6,7)
  }
 }
 w.chunk('park','西埠 · 造船教室高侧窗',b=>{
  b.grid(28,6,(u,v)=>R(2*u-1,.318*(v-.5),.062),0x8ebabf,25)
 },{mat:'pane',dist:386})
 for(let s of [-1,1]){
  const x=cx+s*18.816
  g.box(x,5.873,cz+1.132*s,.16,1.142,5.137,oak,4)
  g.sign('~7 木舟教室|THE   BOAT   SHED',x+.094*s,5.873,cz+1.132*s,4.92,1.041,-s*pi/2,'#ffebc2','#234943')
  for(let t of [-1,1]){
   const p=R(s,t*.187,-.209)
   g.rod(V(x,6.277,cz+1.132*s+2.09*t),p,.038,iron,6,7)
  }
 }
 // Two overhead timber gantries on a shared pair of rolling beams.
 for(let s of [-1,1]){
  const z=cz+s*5.092
  g.box(cx,4.762,z,33.316,.298,.184,0x6d513b,6)
  g.box(cx,4.927,z,33.316,.071,.359,bronze,6)
  for(let j of [-5,-3,-1,1,3,5]){
   const u=j/6,v=(s*5.092-1.391*u)/(10.263+1.773*u*u)
   const p=R(u,v,-.177)
   g.rod(p,V(p.x,4.864,z),.067,steel,6,6)
  }
 }
 for(let d of [-1,1]){
  const x=cx+5.341*d
  g.box(x,4.396,cz,.331,.469,11.44,iron,6)
  for(let s of [-1,1]){
   const z=cz+5.092*s
   g.box(x,4.72,z,.736,.506,.631,0xd49843,6)
   g.box(x,4.193,z,.359,.418,.457,0xad592a,6)
   for(let i of [-1,1]){
    let Z=z+.131*i
    g.rod(V(x,4.118,Z),V(x,2.942,Z),.019,iron,6,5)
   }
   g.tube(samples(18,t=>V(x,2.883+.131*cos(t*tau),z+.131*sin(t*tau))),.037,bronze,6,6,true)
  }
 }
}

function workshop(w,g){
 const X=cx+5.341,Z=cz+5.092
 for(let [x,z,k] of [[cx-5.341,cz-5.092,0],[cx-5.341,Z,-1],[X,cz-5.092,1]]){
  w.instance('park','西埠 · 胎架',x,.085,z,1,0,{dist:277})
  w.instance('park',k<0?'西埠 · 肋骨':'西埠 · 长艇 '+k,x,.767,z,1,0,{dist:337})
  // The end of a clinker hull narrows. The collision footprint does too.
  for(let i=-2;i<=2;i++)w.block(0,x+1.774*i,z,.883,abs(i)===2?.839:1.032)
 }
 // Overhaul bay. Shavings curl from a hand plane by the clamped rubbing strake.
 for(let j of [-1,1]){
  let x=X+j*1.676
  for(let k of [-1,1]){
   g.box(x,.586,Z+k*.446,.133,.986,.141,oak,4)
   g.box(x,.195,Z+k*.446,.16,.194,.168,iron,6)
  }
  g.box(x,.308,Z,.113,.133,1.066,cedar,4)
 }
 g.box(X,1.027,Z,4.391,.153,1.232,cedar,4)
 g.box(X,1.169,Z-.133,4.575,.133,.256,holly,4)
 g.box(X,.533,Z,3.321,.316,1.047,oak,4)
 for(let j=-2;j<=2;j++){
  const x=X+j*.633
  g.box(x,.541,Z-.537,.616,.279,.043,cedar,4)
  g.rod(V(x-.102,.544,Z-.598),V(x+.102,.544,Z-.598),.022,bronze,6,7)
  for(let s of [-1,1])g.rod(V(x+s*.102,.544,Z-.598),V(x+s*.102,.544,Z-.539),.016,iron,6,6)
 }
 for(let u of [-1,1]){
  const x=X+1.848*u
  g.box(x,1.028,Z-.679,.09,.551,.082,iron,6)
  for(let h of [.801,1.278])g.box(x,h,Z-.413,.092,.055,.591,iron,6)
  g.cyl(x,.845,Z-.223,.016,.307,steel,6,7)
  g.cyl(x,1.249,Z-.223,.068,.032,bronze,6,8)
  g.rod(V(x-.121,.757,Z-.223),V(x+.121,.757,Z-.223),.021,bronze,6,7)
 }
 for(let i of [-1,1]){
  const x=X+i*.769
  g.box(x,1.286,Z-.139,.307,.084,.094,oak,4)
  g.rod(V(x-.083,1.297,Z-.139),V(x-.113,1.404,Z-.139),.033,iron,6,6)
  g.ball(x+.094,1.355,Z-.139,.041,.043,.041,bronze,6,7,4)
  g.rod(V(x+.011,1.292,Z-.139),V(x-.047,1.384,Z-.139),.031,steel,6,5)
  for(let k=0;k<6;k++){
   const a=x-.348+.108*k,z=Z-.367-.117*cos(k*5)
   g.tube(samples(19,t=>V(a+.056*cos(t*11),1.154+.046*sin(11*t),z+t*.072)),.006,holly,4,4)
  }
 }
 for(let i=0;i<4;i++){
  let x=X-1.586+i*.327,z=Z+.293
  g.cyl(x,1.255,z,.119,.298,[live,red,ink,ivory][i],6,13)
  g.cyl(x,1.235,z,.126,.095,cloth,28,13)
  g.ring(x,1.411,z,.119,.009,bronze,6,16,1,5)
  g.tube(samples(14,t=>V(x+.122*cos(t*pi),1.329+.191*sin(t*pi),z)),.008,steel,6,4)
 }
 w.block(0,X,Z,2.29,.689)
 // The storage wall is open on both faces. Canvas and belts on one side,
 // straight-grain ash oars arranged in matched pairs on the other.
 const L=X+7.293,K=Z+1.104
 for(let i of [-1,0,1]){
  let u=L+i*3.383
  g.box(u,1.308,K,.114,2.424,.143,iron,6)
  g.box(u,.189,K,.392,.197,1.052,iron,6)
 }
 for(let h of [.501,1.012,1.648,2.379])g.box(L,h,K,6.859,.12,.097,cedar,4)
 for(let j=-4;j<=4;j++){
  const x=L+.719*j
  g.rod(V(x,1.661,K+.046),V(x,1.692,K-.308),.027,bronze,6,7)
  w.instance('park','西埠 · 救生衣',x,1.146,K-.172,1,pi,{dist:139})
 }
 for(let h of [.601,1.037,1.478,1.889]){
  for(let k of [-1,1])g.box(L+k*2.044,h,K+.193,.109,.069,.454,iron,6)
  const x=L+2.462
  g.rod(V(L-2.863,h+.086,K+.233),V(x,h+.087,K+.231),.047,holly,4,9)
  g.box(x,h+.081,K+.231,.787,.209,.092,h>1.3?live:red,4)
  g.box(x+.251,h+.081,K+.229,.102,.212,.097,ivory,4)
 }
 g.box(L,2.129,K-.031,2.514,.481,.119,ink,6)
 g.sign('~7 借  还|LOAN   &   RETURN',L,2.129,K-.097,2.463,.461,pi,'#f5e6c8','#264540')
 w.block(0,L,K,3.513,.517)
 // Piles of stock in the west bay are ordered by length, with air gaps on stickers.
 for(let k of [-1,1]){
  const A=cx-13.14,Z=cz+k*5.092
  for(let i=0;i<6;i++){
   const h=.174+i*.169
   for(let d of [-1,1])g.box(A+d*1.959,h,Z,.197,.061,1.513,oak,4)
   for(let d=-2;d<=2;d++)g.box(A+.177*sin(d*3.7+i),h+.083,Z+.297*d,5.339-.159*i,.103,.271,tint(k<0?oak:cedar,1+.076*sin(i*4+d)),4)
  }
  w.block(0,A,Z,2.867,.751)
 }
 w.visits.push(({idle,run})=>{
  for(let [x,z,a,m] of [[X-.7,Z-1.016,.15,'shop'],[X+.461,Z+.966,pi,'talk'],[X+1.216,Z+.961,-2.44,'shop'],[cx-6.196,Z-1.567,-.167,'shop'],[cx-5.349,Z-1.741,-1.086,'talk'],[L-1.431,K-1.121,.122,'shop'],[X+.671,cz-6.667,-.188,'idle']])idle(x,z,0,a,m,{h:.103})
  run([[cx-20.26,cz],[cx+1,cz],[cx+22.11,cz],[-650,142.47]],0,10,2.433)
  run([[cx+10.352,cz-9.763],[cx+10.352,cz+4.51]],0,3,1.324)
  idle(-653.731,143.882,0,0,'shop')
  idle(-654.756,143.631,0,.721,'talk')
  idle(-648.393,141.675,0,1.669,'idle')
 })
}
function slip(w,g){
 const Z=cz-5.092
 const base=-660.768,outer=-644.442
 function datum(x){let t=max(0,(x-base)/(outer-base));return .111-2.931*t*t*(2-t)}
 // Local bends in the rails ease the transition from shed floor to submerged slip.
 for(let s of [-1,1]){
  for(let [a,b,z] of [[cx-17.24,outer,Z],[cx-17.24,cx-1.152,cz+5.092]]){
   const M=x=>V(x,datum(x),z+s*.787)
   for(let h of [0,.026])g.tube(samples(b-a>20?87:2,t=>P(M(mix(a,b,t)),0,h,0)),h===0?.061:.039,h===0?iron:steel,6,6)
   for(let x=a;x<b;x+=.769){
    let y=datum(x)
    g.box(x,y-.061,z+.787*s,.193,.149,.257,iron,6)
    if(x>base)continue
    for(let k of [-1,1])g.cyl(x,y+.018,z+(.787+k*.092)*s,.023,.019,bronze,6,6)
   }
  }
 }
 for(let j=0;j<31;j++){
  let a=mix(base,outer,j/31),b=mix(base,outer,(j+.971)/31)
  g.prism([V(a,datum(a)-.046,Z-1.931),V(b,datum(b)-.046,Z-1.931),
   V(b,datum(b)-.046,Z+1.931),V(a,datum(a)-.046,Z+1.931)],V(0,-.34,0),j%2?oak:cedar,4)
  if(j%6===0)for(let s of [-1,1])g.cyl(a,(datum(a)-3.61)*.5,Z+s*1.641,.183,datum(a)+3.36,iron,6,8)
 }
 const A=-680.495,B=-646.873,Q=142.381,half=2.265
 g.box((A+base)/2,-.111,Z,base-A,.351,3.862,0xa69371,20)
 w.rect(0,(A+base)/2,Z,base-A-.741,3.606)
 for(let h of [Z-1.791,Z+1.791])g.box((A+base)/2,.072,h,base-A,.021,.102,ivory,22)
 // Recessed return walkways and piles. The slip itself is closed to walkers at its lip.
 w.rect(0,(A+B)/2,Q,B-A-.932,half*2-.934)
 const n=113
 for(let i=0;i<n;i++){
  let x=mix(A,B,(i+.5)/n)
  g.box(x,.013,Q,(B-A)/n-.009,.178,half*2,tint(cedar,.954+.109*sin(i*.867)),4)
  for(let s of [-1,1])g.cyl(x,.102,Q+(half-.338)*s,.019,.013,iron,6,6)
 }
 for(let s of [-1,1]){
  const z=Q+half*s
  guard(g,V(A,.107,z),V(B,.107,z),iron,bronze)
  g.box((A+B)/2,-.199,z-.257*s,B-A,.461,.277,iron,6)
  for(let j=0;j<=9;j++){
   const x=mix(A+.34,B-.34,j/9)
   g.cyl(x,-1.391,z-.246*s,.152,3.391,oak,4,11)
   g.cyl(x,.281,z-.246*s,.177,.089,iron,6,11)
  }
  w.block(0,(A+B)/2,z,(B-A)/2,.079)
 }
 guard(g,V(B,.107,Q-half),V(B,.107,Q+half),iron,bronze)
 buoy(g,V(B-.227,.775,Q+.857),pi/2)
 for(let j=0;j<2;j++){
  const x=-661.523+10.013*j,z=146.229
  const vessel=w.chunk('park','西埠 · 水上实习艇 '+(j+1),b=>yawl(b,j===0?0x247278:0xdf8833,2),{dynamic:true,dist:411})
  const tick=t=>{
   let phase=t*1.037+2.191*j
   vessel.position.set(x+.041*sin(.699*phase),-1.944+.035*sin(phase),z+.048*cos(phase*.719))
   vessel.rotation.set(.028*cos(phase),.019*sin(phase*.823),.008*sin(phase*1.177))
  }
  tick(0);w.ticks.push(tick)
  for(let s of [-1,1]){
   let u=x+s*3.425
   const a=V(u,.278,Q+half-.266),b=V(x+s*3.084,-.949,z-.016)
   g.cyl(a.x,.185,a.z,.092,.184,iron,6,9)
   g.box(a.x,.261,a.z,.381,.068,.128,bronze,6)
   g.tube(samples(16,t=>P(lerp(a,b,t),0,-.282*sin(pi*t),0)),.019,holly,4,5)
   for(let k=0;k<2;k++)g.ring(a.x,.159+k*.052,a.z,.123,.025,holly,4,14,1,5)
   // Fender with tapered end caps, lashed just above the normal waterline.
   g.tube([V(u,.465,Q+half),V(u,-.86,Q+half+.167)],.021,ivory,4,5)
   g.cyl(u,-1.209,Q+half+.167,.162,.72,cloth,28,10)
   for(let k of [-1,1])g.ball(u,-1.209+k*.366,Q+half+.167,.157,.13,.161,ink,6,10,6)
  }
 }
}
export function boatSchool(w){
 boatKits(w)
 w.chunk('park','西埠 · 木舟教室',g=>{shed(w,g);workshop(w,g);slip(w,g)},{dist:676})
}
