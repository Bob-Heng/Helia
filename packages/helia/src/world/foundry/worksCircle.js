// Public space on the industrial right of way. All rail heads are inset
// in the deck. The benches sit only on dead sectors of the old turntable.
import {V,P,polar,lerp,samples,rng,tint,pi,tau,cos,sin,atan2,hypot,abs,round,floor,min,max,mix} from '../../core/geo.js'
import {turn} from '../layout/foundryPlan.js'
import {shopFrame} from '../commerce/shops.js'
import {polyBlock} from '../../core/polygon.js'
const steel=0x425251,edge=0x7e9086,oxide=0x905033,brass=0xd2a469,timber=0xb17b4a,sleeper=0x6b4632,black=0x353935,glow=0xffce7d,ivory=0xe2cfa3
const xz=p=>[p.x,p.z]
const point=(p,r,a,h=0)=>polar(p,r,a,h)
function turnout(w,g,frame){
 const {map}=frame,lane=w.heritageLanes.find(l=>l.name==='机修街').pts
 const i=lane.findIndex(([x])=>x>=-165.29),[x,z]=lane[i]
 const e=atan2(lane[i+1][1]-lane[i-1][1],lane[i+1][0]-lane[i-1][0])
 // Tangency to the pit and street at the two ends, independent of the
 // intervals on the main track. The rail heads are flush with the setts.
 const a=map(8.595),b=map(14.465),d=V(x,0,z),c=polar(d,-5.87,e)
 function at(t,v,h){
  const u=1-t
  const along=k=>u**3*a[k]+3*t*u*u*b[k]+3*u*t*t*c[k]+t**3*d[k]
  const deriv=k=>u*u*(b[k]-a[k])+2*t*u*(c[k]-b[k])+t*t*(d[k]-c[k])
  const A=atan2(deriv('z'),deriv('x'))
  return V(along('x')-sin(A)*v,h,along('z')+cos(A)*v)
 }
 for(let s of [-1,1]){
  // Taper the point blades where the paths of the two rails coincide.
  for(let j=0;j<58;j++){
   const t=j/58,T=(j+1)/58
   const q=v=>.749+.011*(1-v)
   const p=(u,v,d,h)=>at(u,s*(q(u)+v*min(1,(1-u)*5)*d*.5),h)
   for(let [width,y,col] of [[.281,.097,0x736251],[.156,.1,0x322f2d],[.08,.106,0xb2a087],[.039,.109,0xe1c5a2]]){
    if(j===57)g.tri(p(t,-1,width,y),p(t,1,width,y),p(T,0,width,y),col,6)
    else g.quad(p(t,-1,width,y),p(t,1,width,y),p(T,1,width,y),p(T,-1,width,y),col,6)
   }
  }
  for(let j=1;j<12;j++){
   const p=at(j/13,s*.929,.092)
   g.cyl(p.x,p.y,p.z,.036,.021,0x93745a,6,7)
  }
 }
}
function table(w,g,r){
 const [x,z,R]=turn,p=V(x,0,z),a=atan2(-119.35-z,-174.689-x)
 const layer=(d,b,y,c,k=6,u=0,v=tau,n=112)=>g.band(x,y,z,d,b,c,k,n,u,v)
 const xy=(d,t,y)=>point(p,d,t,y)
 // An apron of reused stone setts, cast iron ring and a concentric
 // ribbon of bricks laid on end, cut individually around the circle.
 w.worksGround.push({poly:samples(95,u=>xz(xy(R,u*tau))),fill:'#b19673'})
 g.cyl(x,.018,z,R,.069,0xb69c7e,24,112)
 layer(R-.95,R-.13,.063,0x896c57,22)
 layer(R-.137,R,.071,0xb6946b,13)
 layer(R-1.139,R-.981,.08,black)
 layer(R-1.104,R-1.036,.091,0xb69e7a)
 layer(R-1.287,R-1.154,.073,0x70432b,6)
 layer(.007,R-1.3,.062,0xc0ae96,22)
 for(let j=0;j<128;j++){
  let t=j*pi/64
  layer(R-.948,R-.146,.073,tint(0xb36644,r(.82,1.28)),19,t+.001,t+pi/64-.0016,2)
  if(j%2===0){
   const v=xy(R-1.245,t,.085)
   g.cyl(v.x,v.y,v.z,.042,.026,0xb5966f,6,6)
  }
  if(j%8===0)layer(R-1.66,R-1.324,.078,steel,6,t-.008,t+.008,1)
  if(j%16===4)layer(R-.126,R-.014,.086,glow,5,t-.067,t+.067,4)
 }
 const {map,box}=shopFrame(g,p,a)
 const len=R-1.211
 for(let j=-25;j<=25;j++){
  let u=j*2*len/51
  box(u,.056,0,2*len/51-.012,.049,min(3.155,2*Math.sqrt(len*len-u*u)),tint(timber,r(.716,1.034)),4)
 }
 for(let s of [-1,1]){
  box(0,.071,s*1.58,2*len-.494,.036,.135,black,6)
  box(0,.093,s*1.597,2*len-.494,.013,.044,edge,6)
  box(0,.087,s*.76,2*len,.03,.17,black,6)
  box(0,.102,s*.76,2*len,.016,.08,0xc59e66,6)
  box((len+8.595)*.5,.069,s*.76,8.595-len,.061,.131,steel,6)
  box((len+8.595)*.5,.104,s*.76,8.595-len,.012,.067,0xcea765,6)
  for(let j=-11;j<=11;j++){
   let t=j*.57
   for(let b of [1.443,.567,-.554,-1.411]){
    const v=map(t,.084,b)
    if(s*b>0)g.cyl(v.x,v.y,v.z,.035,.018,steel,6,6)
   }
  }
 }
 turnout(w,g,{map})
 g.cyl(x,.09,z,.515,.033,black,6,48)
 layer(.27,.441,.114,brass,6,0,tau,36)
 for(let i=0;i<10;i++){
  let c=xy(.352,i*tau/10,.124)
  g.cyl(c.x,c.y,c.z,.042,.022,steel,6,6)
 }
 // Curved seat walls. The interrupted ring leaves sightlines open
 // through the lawn and keeps both through paths clear.
 const arc=(a,b,d,bed)=>{
  const n=round((b-a)*22)
  const ring=(y,r1,r2,c,k,dy=0)=>g.band(x,y,z,r1,r2,c,k,n,a,b,dy)
  const h=.463
  ring(.014,d,d,oxide,19,h-.014)
  ring(h,d,d+.677,steel,6)
  ring(.014,d+.677,d+.677,steel,6,h-.014)
  ring(.173,d-.006,d-.006,glow,5,.047)
  if(bed){
   ring(.014,d+.607,d+.607,oxide,6,.618)
   ring(.014,d+2.021,d+2.021,oxide,6,.618)
   ring(.635,d+.604,d+2.023,oxide,6)
   ring(.645,d+.657,d+1.97,0x54633b,2)
   for(let u of [a,b]){
    g.quad(xy(d+.607,u,.014),xy(d+2.021,u,.014),xy(d+2.021,u,.631),xy(d+.607,u,.631),oxide,6)
   }
   for(let j=0;j<n*2;j++){
    let t=mix(a,b,(j+.5)/(n*2)),v=xy(d+r(.884,1.621),t,.638)
    w.instance('park',j%5===1?'shrub':'工场 · 宿根'+(j%3),v.x,v.y,v.z,r(.504,.874),t,{dist:162})
   }
  }
  // Radial slats keep the set-out uniform at the tight inner radius.
  for(let j=0;j<n*2;j++){
   const t=mix(a,b,(j+.5)/(n*2)),v=xy(d+.271,t,.487)
   g.box(v.x,v.y,v.z,.632,.081,(b-a)*(d-.11)/(2*n)-.011,tint(timber,r(.899,1.261)),4,t)
   if(j%4!==0)continue
   const s=xy(d+.061,t,.53)
   g.cyl(s.x,s.y,s.z,.021,.009,0xa68f6b,6,6)
  }
  for(let u of [a,b]){
   g.quad(xy(d,u,.014),xy(d+.677,u,.014),xy(d+.677,u,h),xy(d,u,h),oxide,19)
  }
  const M=round(n/4)
  for(let j=0;j<M;j++){
   const u=mix(a,b,j/M),v=mix(a,b,(j+1)/M),d2=d+(bed?2.025:.686)
   polyBlock(w,0,[[d,u],[d,v],[d2,v],[d2,u]].map(([r,t])=>xz(xy(r,t))))
  }
 }
 arc(.64,1.45,7.535,true)
 arc(1.631,2.786,7.555,true)
 arc(-.525,-.315,7.417,false)
 // A slender reading desk identifies the rail circle on the walk in.
 const b=xy(9.213,-.439),frame=shopFrame(g,b,pi*.5-.439)
 frame.box(0,.64,0,1.245,1.23,.192,steel,6)
 frame.box(0,.336,.071,.911,.49,.097,oxide,6)
 frame.sign(0,.977,.114,1.106,.398,'~10 机车转盘|TURNTABLE   01','#f4e4cb','#2c4a43')
 frame.box(0,1.283,.04,1.327,.072,.34,brass,6)
 for(let j=-1;j<=1;j++){const m=frame.map(j*.46);w.block(0,m.x,m.z,.231)}
}
function flywheel(w,g){
 const x=-97.03,z=-162.44,h=2.69,A=-.463
 const {map,box,sign}=shopFrame(g,V(x,0,z),A)
 // A low stone bed and the paired axle bearings are outside the clear
 // strips of the market alley and the brick walk to the school.
 for(let [y,H,d,c,k] of [[.075,.129,2.194,0x6e6658,13],[.218,.181,2.006,0x9f5237,19],[.364,.134,2.072,0xe2cca0,13],[.46,.07,1.912,black,6]])g.cyl(x,y,z,d,H,c,k,56)
 g.band(x,.504,z,1.63,1.77,brass,6,56)
 for(let j=0;j<36;j++){
  const p=polar(V(x,.517,z),1.695,j*pi/18)
  g.cyl(p.x,p.y,p.z,.033,.023,steel,6,6)
 }
 w.block(0,x,z,2.19)
 for(let side of [-1,1]){
  let f=side*.481
  box(0,.58,f,2.88,.177,.344,steel,6)
  for(let s of [-1,1]){
   box(s*1.146,.703,f,.529,.157,.347,0x49736a,6)
   const a=map(1.199*s,.77,f),b=map(s*.149,h,f)
   g.rod(a,b,.146,0x49736a,6,8,.092)
   g.rod(map(.588*s,1.857,f),map(-.617*s,1.814,f),.056,steel,6,6)
   g.rod(map(s*.372,h-.566,f),map(s*.154,h+.02,f),.113,0x6a8b78,6,5)
  }
  box(0,h-.237,f,.872,.168,.368,steel,6)
  const hub=(j,r,c,d=0)=>g.rod(map(0,h,f+side*d),map(0,h,f+side*(d+j)),r,c,6,24)
  hub(.177,.327,0x31665e,-.065);hub(.053,.282,brass,.112);hub(.041,.213,black,.165);hub(.069,.141,brass,.206)
  for(let k=0;k<8;k++){
   let u=.246*cos(k*pi*.25),v=.246*sin(k*pi*.25)
   g.rod(map(u,h+v,side*.632),map(u,h+v,side*.672),.025,steel,6,6)
  }
 }
 g.rod(map(0,h,-.725),map(0,h,.725),.112,brass,6,24)
 box(0,.709,1.416,1.529,.426,.154,0x6e563b,6)
 sign(0,.709,1.508,1.496,.396,'~10 南厂飞轮|FLYWHEEL   02','#ecd7aa','#204c48')
 const rotor=w.chunk('park','轮机工场 · 回风',b=>{
  const at=(r,t,u)=>V(r*cos(t),r*sin(t),u)
  const ring=(r1,r2,y,dy,c,n=72)=>b.grid(n,1,(u,v)=>at(mix(r1,r2,v),u*tau,mix(y,dy,v)),c,6,true)
  ring(1.917,1.917,-.133,.133,0xd38a47)
  ring(1.828,1.828,-.11,.11,steel)
  ring(1.715,1.715,-.061,.061,oxide)
  for(let s of [-1,1]){
   ring(1.917,1.816,s*.133,s*.13,0xca6a32)
   ring(1.817,1.728,s*.118,s*.056,0xaf5933)
   ring(1.713,1.742,s*.061,s*.061,brass)
   ring(1.901,1.89,s*.14,s*.14,0xf3c974)
   ring(.427,.27,s*.168,s*.211,brass,40)
  }
  b.rod(V(0,0,-.177),V(0,0,.177),.43,steel,6,32)
  b.rod(V(0,0,-.244),V(0,0,.244),.221,0xaa6d33,6,20)
  for(let j=0;j<12;j++){
   const t=j*pi/6
   b.rod(at(.317,t,0),at(1.731,t+.07,0),.086,0x377269,6,7,.062)
   b.rod(at(1.679,t+.07,-.069),at(1.679,t+.07,.069),.105,0x905133,6,7)
   b.grid(8,3,(u,v)=>at(.624+u*1.08,t+.068+u*.27+v*(.24-u*.126),(.47-v)*.367+.093*sin(u*pi)),j%3===1?0xc88448:0x5a8c79,6)
   for(let k=0;k<3;k++)b.rod(at(1.849,t+k*tau/36,-.158),at(1.849,t+k*tau/36,.158),.027,ivory,6,6)
  }
 },{dynamic:true,dist:285})
 rotor.position.set(x,h,z);rotor.rotation.order='YXZ';rotor.rotation.y=-A
 function spin(t){rotor.rotation.z=t*.223+.271*sin(t*.453)}
 spin(21);w.ticks.push(spin)
}
export function worksCircle(w){
 w.chunk('park','转车台 · 日影广场',g=>{
  table(w,g,rng(18779))
  flywheel(w,g)
 })
}
