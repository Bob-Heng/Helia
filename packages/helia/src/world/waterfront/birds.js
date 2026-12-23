// Egrets at two feeding scrapes. Neck segments, head and the ripple left by a
// strike are separate transforms, so the same poses play in WebGL and Cycles.
import {V,P,polar,samples,rng,mix,tint,cos,sin,min,max,abs,clamp,tau,pi,smooth,round} from '../../core/geo.js'
const white=0xfaf9ed,wing=0xedeedc,grey=0x8b9b9e,gold=0xd8a439,beak=0xe8a037,
 dark=0x31342c,ink=0x202428,tip=0x5a5545
const start=V(.141,.567,0),segments=[.276,.269]
const colours=k=>k===2?[grey,0xc5c9b9,0x47535a,gold]:k===1?[0xf1ecdb,0xf8f5e7,0xe9dcc8,ink]:[white,wing,0xe1e2d8,beak]
function back(g,k){
 const [mantle,chest,primaries]=colours(k)
 // A single folded mantle, with overlapped round-tipped primaries under the
 // scapular feathers. The narrow streamers spring from the back.
 const torso=(t,u)=>{
  let a=t*tau,f=.96*sin(pi*u)**.677*(.821+.316*u)
  return V(mix(-.271,.237,u),.506+.055*u+.137*cos(a)*f,.129*sin(a)*f)
 }
 g.grid(28,23,torso,(s,v)=>cos(tau*s)>.21?mantle:chest,28,true)
 g.ball(.129,.557,0,.094,.097,.095,chest,28,22,14)
 for(let s of [-1,1]){
  const fold=(t,h,l=0)=>{
   const d=h-.5
   const u=t*(1-.027*cos(2*pi*d))
   const span=max(0,sin(u*pi))**.69
   return V(.143-u*.485+.018*d,.555-.094*t+.139*span*d+.059*span+.048*t*h,
    s*(.051+.114*span*(1-.691*d*d)-.033*t-.041*h+l))
  }
  g.grid(24,11,(u,v)=>fold(u,v),mantle,28)
  for(let j=0;j<12;j++){
   const y=j/12
   const feather=(u,v)=>{
    const d=v-.5,t=.061+.954*u*(1-.184*y*y-.037*d*d-.008*cos(1.3*j))-.052*abs(d)**2
    return fold(t,y+.153*v*max(0,sin(pi*u))**.432,.0046+.003*sin(pi*v)+.00036*j)
   }
   g.grid(14,4,feather,tint(j<6?primaries:mantle,.991+.024*sin(j*1.135)),28)
  }
  for(let j=0;j<10;j++){
   const b=j/9
   g.tube(samples(10,t=>V(.063-t*(.28+.137*b),.631+.063*sin(t*pi)-.087*t+.035*b*t-.081*t*t*t,s*(.038+.047*sin(t*pi)-.028*t+.028*b))),t=>.0062*(1-.972*t),tint(mantle,.891+.096*b),28,5)
  }
  const c=k===2?0x7d643d:dark
  const hip=V(-.044,.486,s*.051),heel=V(-.069+.035*s,.231,s*.059),foot=V(-.037+.048*s,.013,.064*s)
  g.rod(hip,heel,.017,c,28,8,.01)
  g.rod(hip,hip.clone().lerp(heel,.368),.044,chest,28,10,.018)
  g.ball(heel.x,heel.y,heel.z,.014,.022,.014,c,28,9,4)
  g.rod(heel,foot,.009,c,28,7,.008)
  for(let j of [-1,0,1,2]){
   let dist=j===2?-.063:j===0?.136:.101,d=j===2?0:.551*j
   g.rod(foot,polar(foot,dist,d,-.009),.007,k===1?gold:tip,28,6,.004)
  }
 }
}
function neck(g,k,j){
 const color=k===2?0xdccfb1:colours(k)[1],L=segments[j]
 const r=j===0?.077:.034,end=j===0?.034:.029
 const axis=t=>{
  // Shoulder, folded nape and throat follow one S curve at rest.
  const h=j===0?t*(1-t)*(.239*t-.318*(1-t)):t*(1-t)*(.207-.279*t)
  return V(L*t,h,0)
 }
 const width=t=>mix(r,end,1-(1-t)**1.47)
 g.tube(samples(24,axis),width,color,28,19)
 g.ball(0,0,0,r,.986*r,r,color,28,17,9)
 g.ball(L,0,0,end,.994*end,end,color,28,17,9)
 if(k===2)for(let f of [-1,1]){
  g.tube(samples(16,t=>P(axis(t),0,0,f*width(t))),.004,0x564741,28,5)
 }
}
function face(g,k){
 const [,chest,,bill]=colours(k)
 g.grid(24,21,(u,v)=>{
  const a=u*tau
  const r=.048*sin(pi*v)**.649*(1-.225*v)
  return V(-.087+.176*v,.004+.013*v+r*1.127*cos(a),r*sin(a))
 },(u,v)=>k===2&&cos(u*tau)>.33&&v<.62?0x39444a:chest,28,true)
 for(let s of [-1,1]){
  const pale=k===1?0xa7a33e:gold
  // Narrow lore runs from the iris to the upper mandible.
  g.grid(11,3,(t,v)=>{
   const h=(v-.5)*(.008+.021*t)
   return V(.007+.071*t,.015-.004*t*t+h,s*(.042-.021*t**1.695-.0016*cos(v*tau)))
  },pale,28)
  g.ball(.009,.018,.040*s,.012,.011,.0062,pale,28,16,9)
  g.ball(.009,.018,.045*s,.008,.008,.0047,ink,0,16,9)
  g.ball(.012,.021,.049*s,.002,.002,.0016,white,0,9,5)
  g.tube(samples(16,t=>V(-.014-.171*t,.042+.027*sin(t*pi)-.062*t*t,s*(.019+.009*t))),t=>.0049*(1-.945*t),k===2?ink:chest,28,6)
 }
 g.rod(V(.058,.006,0),V(.238,-.007,0),.022,bill,28,19,.001)
 for(let side of [-1,1]){
  g.tube(samples(11,t=>V(.066+.171*t,.003-.01*t-.003*sin(t*pi),side*(.021*(1-t)))),t=>.00191*(1-.841*t),tip,28,6)
  g.ball(.089,.012,.015*side,.009,.0021,.0028,tip,28,9,5)
 }
}
function birdKits(w){
 for(let k=0;k<3;k++){
  w.template('滩涂 · 羽翅 '+k,g=>back(g,k))
  w.template('滩涂 · 守候 '+k,g=>{
   const A=start,B=P(A,-.061,.249,0),C=P(B,.193,.138,0),p=colours(k)
   back(g,k)
   g.tube(samples(22,t=>A.clone().lerp(C,t).add(V(-.128*sin(t*pi),.048*sin(t*pi),0))),t=>mix(.057,.033,t),p[1],28,12)
   g.ball(C.x,C.y,C.z,.071,.057,.047,p[1],28,16,9)
   for(let s of [-1,1])g.ball(C.x+.026,C.y+.014,C.z+.042*s,.009,.01,.006,ink,28,10,5)
   g.rod(P(C,.038,.009,0),P(C,.225,-.062,0),.023,p[3],28,9,.001)
  })
 }
}
export function feeding(time,phase){
 // A long pause as the bird watches the shallows, a gradual extension, then
 // a quick downstroke. The bill enters the water just before the disturbance.
 const t=(time+phase*3.679)%(11.748+phase*.796)
 const pulse=(a,b,c,d)=>smooth(clamp((t-a)/(b-a)))*(1-smooth(clamp((t-c)/(d-c))))
 const wait=pulse(1.342,3.696,5.069,6.832),strike=pulse(4.136,4.433,4.569,5.042)
 const j=(1-strike)*sin(phase+.923*time)
 const long=mix(1.89-.055*j,.791,wait),short=mix(.529+.029*j,-.678,wait)
 const angles=[mix(long,-.481,strike),mix(short,-1.158,strike),mix(-.164+.077*j-.435*wait,-1.137,strike)]
 let now=start.clone(),points=[now]
 for(let i=0;i<3;i++){
  const L=i<2?segments[i]:.238
  now=P(now,L*cos(angles[i]),L*sin(angles[i]),0);points.push(now)
 }
 return {points,angles,ring:clamp((t-4.413)/1.532)}
}
function feedingBird(w,x,y,z,a,h,k,phase){
 w.instance('park','滩涂 · 羽翅 '+k,x,y,z,h,-a,{dist:261,show:true})
 const limbs=[0,1,2].map(j=>w.chunk('park','滩涂 · '+['曲颈','伸颈','冠羽'][j],g=>{
  if(j===2)face(g,k);else neck(g,k,j)
 },{dist:262,dynamic:true}))
 const wave=w.chunk('park','滩涂 · 啄水',g=>{
  for(let R of [1,.779,.413])g.band(0,0,0,R-.011,R,0xcee3d4,0,44,.173,tau-.36)
 },{dist:151,dynamic:true,noShadow:true})
 const toe=feeding(4.452,0).points[3].x
 const tick=t=>{
  const {points,angles,ring}=feeding(t,phase)
  for(let j=0;j<3;j++){
   const p=points[j],o=limbs[j]
   o.position.set(x+h*p.x*cos(a),y+h*p.y,z+h*p.x*sin(a))
   o.rotation.set(0,-a,angles[j],'YXZ');o.scale.setScalar(h)
  }
  const hide=ring<=0||ring>=1
  wave.position.set(x+h*toe*cos(a),hide?-.167:.074,z+h*toe*sin(a))
  wave.scale.setScalar(hide?.011:.076+Math.pow(ring,.67)*1.271)
  wave.rotation.y=phase+.228*ring
 }
 tick(0);w.ticks.push(tick)
 ;(w.waders??=[]).push({x,y,z,a,h,k,phase,limbs})
}
// Two sheltered bars, rooted at their high ends and sloping into water.
// Drainage notches expose a varied mudline to the close view from each scope.
function bar(w,g,r,x,z,a,R,K,number){
 const p=(u,v,h=0)=>{
  const f=v*(1+.11*sin(3*u+.6*number)+.117*cos(5*u))
  let X=R*f*cos(u),Z=K*f*sin(u)+.308*sin(X*.778)
  return V(x+X*cos(a)-Z*sin(a),.069+.314*max(0,1.042-v*v)**1.36+.043*sin(7*u)*v*(1-v)+h,z+Z*cos(a)+X*sin(a))
 }
 g.grid(58,9,(u,v)=>p(u*tau,.001+v*1.143,-.067*v**7),(u,v)=>tint(v>.74?0x938465:v>.53?0xa59463:0x85863d,1+.079*cos(23*u+v)),2,true)
 for(let j=0;j<62;j++){
  const q=p(r(0,tau),r(.672,1.031),-.091),m=r(.106,.329)
  g.ball(q.x,q.y,q.z,m,r(.131,.267),m*.686,tint(0x776e59,r(.69,1.393)),13,7,4)
 }
 for(let j=0;j<13;j++){
  let q=p(r(0,tau),r(.02,.597),-.056),s=r(.344,.813)
  w.instance('park',j%3?'潮滩 · 茳芏':'潮滩 · 香蒲',q.x,q.y,q.z,s,r(0,tau),{dist:247,show:true})
 }
 for(let j=0;j<3;j++){
  const q=p(j*.841+.988,.726)
  w.instance('park','滩涂 · 守候 '+((number+j)%3),q.x,q.y-.019,q.z,r(.753,1.062),r(0,tau),{dist:196,show:true})
 }
}
function stake(g,x,z,h){
 const pine=0x745438
 g.cyl(x,h*.5,z,.087,h+.042,pine,21,9,.068)
 for(let j=1;j<round(h*10);j++)g.box(x+.088,j*.1,z,.017,.023,j%5?.054:.13,j%5?0xeee8c4:0xb94223,6)
 g.cyl(x,h+.043,z,.097,.071,tip,6,9)
}
export function shoals(w){
 birdKits(w)
 const r=rng(2717)
 w.chunk('park','芦湾 · 退潮沙洲',g=>{
  for(let [i,args] of [[788.21,214.929,1.21,7.761,2.344],[956.087,306.622,.711,8.978,3.092],
   [782.631,195.971,.449,5.802,1.862],[794.218,327.31,2.768,6.442,2.02],[903.91,229.83,-.481,8.617,2.415],
   [840.612,509.801,.317,4.662,1.39]].entries())bar(w,g,r,...args,i)
  for(let [x,z,a] of [[798.347,219.163,-.761],[959.248,321.319,-.462],[787.13,331.192,.297],[903.726,232.451,-.662]]){
   stake(g,x,z,1.374)
   for(let j=0;j<6;j++){
    let q=polar(V(x,0,z),.57+.659*j,a+pi,.83*cos(j*.464))
    g.cyl(q.x,.091,q.z,.091,.376+.253*q.y,0x665040,21,9,.086)
    if(j!==5)g.rod(P(q,.021,-q.y+.193+.086*q.y,0),polar(V(q.x,.161,q.z),.763,a+pi,.103*cos((j+1)*.464)),.019,0x846d48,4,6)
   }
  }
 },{dist:735})
 for(let row of [
  [796.773,.041,213.851,1.392,1.107,0,0],[794.161,.048,215.709,-1.118,.961,1,1.084],
  [797.536,.026,211.751,.218,.887,1,2.277],[783.815,.038,222.517,-.154,1.256,2,2.926],
  [958.481,.036,316.778,.671,1.193,2,.638],[956.677,.048,314.032,-2.824,1.067,0,1.829],
  [960.854,.054,318.531,-2.561,.973,0,2.037],[894.48,.031,224.191,-1.323,.964,0,2.9],
  [806.091,.056,339.172,-1.681,1.271,2,.213]
 ])feedingBird(w,...row)
 w.chunk('park','芦湾 · 细涟',g=>{
  for(let {x,z,a,phase} of w.waders){
   for(let j=0;j<4;j++){
    const R=.117+.093*j,S=.0045-j*.00067,u=a+.33*j+phase
    g.band(x-.021,.069+j*.0009,z,R-S,R,j%2?0xbebd9f:0x87ae9a,0,27,u,u+3.162)
    g.band(x,.068+j*.0009,z,R-.026-S,R-.026,0x629889,0,24,u+3.214,u+5.176)
   }
  }
 },{dist:174,noShadow:true})
 for(let [x,z,a,k] of [[799.51,216.926,4.338,0],[797.272,210.699,1.363,1],[788.644,206.241,2.732,2],
  [781.394,204.619,1.734,0],[786.718,202.886,-.354,0],[953.851,318.283,.431,1],[963.756,319.124,3.224,2],
  [964.771,314.898,-2.574,0],[964.201,311.634,-2.308,0],[943.043,323.534,-2,1],[881.671,328.93,1.715,0],
  [781.179,335.692,-.86,1],[789.351,317.73,1.818,1],[911,235.717,-1.329,2],[929.016,211.079,2.712,0],
  [574.26,318.998,1.492,2],[684.45,231.234,2.818,2],[843.75,506.35,3.11,0],[845.732,507.331,2.93,1]]){
  w.instance('park','滩涂 · 守候 '+k,x,.021,z,r(.713,1.191),a,{dist:208,show:true})
 }
}
