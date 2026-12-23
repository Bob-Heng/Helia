import {standAside} from '../../people/animation/standAside.js'
import {handhold} from '../../people/animation/strap.js'
import {axisM} from '../../world/layout/delta.js'
import {V,P,pi,cos,sin,clamp,mix,smooth} from '../../core/geo.js'
// One setting-out grid for platform shutters, car bodies, loading lanes, door numbers and people.
// Five 12.09 m centres. Every car has two sets of double doors on each side.
export const carPitch=12.09,doorCentre=3.681,trackOffset=9.562,metroDatum=-29.711
export const portals=Array.from({length:10},(_,n)=>({n,car:Math.floor(n/2),x:(2-Math.floor(n/2))*carPitch+(n%2?-1:1)*doorCentre}))
export const metroSegment=21
const period=147,segment=metroSegment,dwell=7.35,offset=12.249,headStart=34.8
const dark=0x264345,ink=0x182c30,rail=0x19675f,gray=0x9ea395,light=0xffe0a2,matte=0x517475
// Retain the approaching train's timing in the market sequence, with a longer dwell for boarding.
export function linePosition(t,s=1){
 let u=((t+offset+(s<0?headStart:0))%period+period)%period
 const i=Math.floor(u/segment),clock=u-segment*i
 let route=s>0?[-798,...axisM,798]:[798,...axisM.slice().reverse(),-798]
 let a=route[i],b=route[i+1],f=smooth(clamp((clock-dwell)/(segment-dwell)))
 let x=mix(a,b,f),stop=clock<dwell&&i>0?s>0?i-1:6-i:-1
 let doors=stop<0?0:smooth(clamp(Math.min((clock-.273)/.916,(dwell-clock-.278)/.914)))
 const dest=stop>=0&&clock<5.75?stop:clamp(s===1?i:5-i,0,5)
 return {x,stop,clock,doors,s,dest}
}
export function stationTime(index,s=1,now=0){
 const base=(s===1?index+1:6-index)*segment-offset-(s<0?headStart:0)
 return base+period*Math.round((now-base)/period)
}
// All passengers see the same nose and doors as the camera. Allow each
// person a different reaction time and a small retreat from the yellow line.
export function lookForTrain(o,p,t){
 const a=p.action,s=o.platform.side,x=o.platform.station
 const delay=.153+.136*sin(a.seed*5.91)
 const service=linePosition(t-delay,s),ahead=(service.x-p.x)*s+28.931
 const near=(service.x-x)*s
 const gate=(x,u,v)=>smooth(clamp((x-u)/(v-u)))
 const follow=gate(ahead,-56,-26)*gate(ahead,18.16,2.81)
 const dock=gate(near,-41,-18)*gate(near,23,3)
 const first=Math.atan2(ahead,10.75)*(.722+.079*sin(a.seed*3.971))
 let door=999
 for(const stop of portals){
  let d=x+stop.x-p.x
  if(Math.abs(d)<Math.abs(door))door=d
 }
 const before=p.x
 const site=axisM.indexOf(x)
 standAside(o,p,t-stationTime(site,s,t),door)
 door+=before-p.x
 const orient=first*follow+.679*dock*Math.atan2(s*door,4.042)*(1-follow)
 const attend=Math.max(follow,dock)
 const catchUp=gate(near,-58,-27)*gate(near,-4,-21)
 a.gaze=orient+.481*a.gaze*(1-.846*attend)
 a.turn=.379*orient+.057*a.transfer
 a.nod+=.072*attend-.054*catchUp
 a.transfer=.62*a.transfer+.31*Math.tanh(orient*3.48)
 a.adjust=catchUp
 a.watch=attend
 a.incline+=.034*service.doors-.026*catchUp
 a.foldR=clamp(a.foldR+.163*catchUp)
 a.foldL=clamp(a.foldL-.128*catchUp)
 // The gaze picks up motion ahead of the larger neck rotation.
 a.contactYaw=.077*follow*Math.cos(first)
 if(o.wearable){
  // Look up as the leading car reaches the near end of the platform.
  // Eyes leave the dial before the arm swings back to the side.
  // On longer runs the train is moving faster when it passes the
  // platform edge. Give the forearm time to lower before stepping aside.
  const run=(x-(axisM[site-s]??-798*s))*s
  const notice=ahead*Math.min(1,205/run)
  const read=gate(notice,-51,-37)*gate(notice,-14,-26)
  a.hour=gate(notice,-61,-39)*gate(notice,-4,-22)
  a.gaze=mix(a.gaze,.073,read)
  a.nod=mix(a.nod,.617,read)
  a.dropEyes+=.116*read
  a.contactYaw*=1-read
  a.incline+=.081*read
  a.turn=mix(a.turn,.144,a.hour)
  a.transfer=mix(a.transfer,.693,a.hour)
  a.foldL=mix(a.foldL,.746,a.hour)
 }
}

function fixedPane(g,a,b,y,z,s){
 let span=b-a,N=Math.max(1,Math.ceil(span/2.178))
 let d=span/N
 for(let i=0;i<N;i++){
  let x=a+(i+.5)*d
  g.box(x,y+1.301,z,d-.03,2.362,.029,0x769898,25)
  g.box(x,y+.302,z,d,.317,.068,matte,6)
  g.box(x-d*.5,y+1.266,z,.057,2.476,.084,dark,6)
  for(let k of [0,1])g.box(x,y+1.426+k*.09,z,d,k?.072:.02,.039,k?rail:0xc99038)
  let n=Math.round(d/.326)
  for(let h=0;h<n;h++)g.box(a+i*d+(h+.5)*d/n,y+1.159,z-.024*s,.064,.059,.01,0xe4dfc8)
 }
 g.box(b,y+1.264,z,.055,2.421,.08,dark,6)
 g.box((a+b)/2,y+.071,z,span,.135,.166,ink,6)
}
function slidingPane(g,x,s,t){
 let u=x+t*.432
 g.box(u,1.257,0,.829,2.342,.037,0x749ea1,25)
 for(let j of [-1,1])g.box(u+j*.414,1.25,0,.038,2.406,.074,j===t?dark:ink,6)
 g.box(u,.259,0,.829,.356,.065,matte,6)
 g.box(u,1.509,0,.823,.086,.051,rail)
 g.box(u,1.425,0,.823,.022,.044,0xd3a551)
 g.box(u,2.368,0,.846,.086,.084,gray,6)
 g.box(u,.089,0,.812,.031,.072,ink,6)
 for(let k of [-1,0,1])g.box(u+k*.264,1.159,0,.072,.072,.051,0xf4efcf)
 for(let h of [1.893,2.121])g.box(x+t*.073,h,.034*s,.074,.084,.041,gray,6)
 g.box(x+t*.073,2.005,.051*s,.032,.218,.027,gray,6)
 g.box(x+t*.019,1.901,-s*.041,.026,.226,.012,gray,6)
}
export function screenLine(w,g,x,z,k,s){
 const y=-29,Z=z+7.682*s
 const slots=portals.map(p=>x+p.x).sort((a,b)=>a-b)
 let low=x-37.706
 for(let xx of slots){
  fixedPane(g,low,xx-.883,y,Z,s)
  low=xx+.883
  for(let j of [-1,1]){
   let X=xx+.924*j
   g.box(X,y+1.237,Z,.098,2.472,.144,dark,6)
   g.box(X,y+2.375,Z-.089*s,.156,.218,.048,gray,6)
   g.box(X,y+.089,Z-.085*s,.099,.166,.044,0xb9bda9,6)
   g.box(X,y+1.309,Z-.081*s,.082,.102,.017,light)
  }
  // Rubber threshold meets the car sill. Drainage and platform face stay outside the vehicle envelope.
  g.box(xx,y+.007,Z+s*.093,1.782,.014,.263,gray,6)
  for(let d of [.073,.152,.215])g.box(xx,y+.014,Z+s*d,1.729,.0025,.013,ink,6)
  g.box(xx,y+2.431,Z,2.139,.056,.269,0xfee8b7,27)
 }
 fixedPane(g,low,x+37.707,y,Z,s)
 g.box(x,y+2.638,Z,75.46,.36,.236,rail,6)
 g.box(x,y+2.828,Z,75.44,.047,.267,gray,6)
 for(let j=-15;j<=15;j++)g.box(x+j*2.418,y+2.65,Z-.119*s,.014,.319,.007,dark,6)
 const group=[]
 for(let t of [-1,1]){
  let leaf=w.chunk('metro','潮汐线 · '+(k+1)+' 站滑门 '+s+' '+t,Q=>{
   for(let {x} of portals)slidingPane(Q,x,s,t)
  },{dynamic:true,dist:96})
  leaf.position.set(x,y,Z-.145*s)
  group.push(leaf)
 }
 w.metro.screens[s].push({group,x,k,s})
}
export function rollingDoors(w,s,train,color){
 // All five units run on this straight alignment. Combined leaves use one transform per side.
 let pair=[]
 for(let t of [-1,1]){
  const leaf=w.chunk('metro','潮汐线 · 同步车门 '+s+' '+t,g=>{
   for(let {x:m} of portals){
    let x=m*s+t*.371
    g.box(x,.981,0,.732,.581,.063,color,6)
    g.box(x,2.627,0,.733,.182,.074,color,6)
    g.box(x,1.892,0,.637,1.318,.029,0x658e95,25)
    for(let k of [-1,1]){
     g.box(x+.33*k,1.864,0,.082,1.451,.068,k!==t?ink:dark,6)
     g.box(x,1.864+.641*k,0,.678,.081,.067,ink,6)
    }
    g.box(x-t*.354,1.682,0,.028,2.001,.088,ink,6)
    g.box(x,1.166,-s*.039,.661,.037,.023,0xd4b487,6)
    g.box(x+t*.268,.99,-s*.047,.058,.174,.026,matte,6)
    g.box(x,1.579,0,.603,.061,.042,0x21907d)
   }
  },{dynamic:true,railCar:true})
  pair.push(leaf)
 }
 const update=train.update
 train.leaves=pair
 train.update=(d,doors=0,stop=-1)=>{
  const x=s*(d-2*carPitch)
  train.centre=x
  update(d)
  for(let [i,t] of [-1,1].entries())pair[i].position.set(x+t*doors*.794,metroDatum,72+s*(trackOffset-1.707))
  for(let obj of w.metro.screens[s])for(let [j,t] of [-1,1].entries()){
   obj.group[j].position.x=obj.x+(obj.k===stop?doors*t*.895:0)
  }
 }
}

// Two streams behind the queues. They bow out round the lift and turn
// through the quieter space at either end of each island. Sample in metres
// so the footfall clock can follow the longer arc through a bend.
export function platformAisles(people,x,s,access=false){
 const r=[]
 const add=(u,z)=>{
  const p=V(x+u,-29,72+s*z),q=r.at(-1)
  p.d=q?q.d+p.distanceTo(q):0
  r.push(p)
 }
 const range=35.62
 const offset=(u,outer)=>{
  const a=Math.abs(u)
  const lift=smooth(clamp((a-(outer?1.76:1.429))/(outer?6.95:6.696)))
  const room=smooth(clamp((a-18.74)/8.43))
  const loop=smooth(clamp((a-30.118)/5.14))
  if(access)return mix(outer?7.081:6.251,(outer?4.966:3.852)+.588*loop,lift)
  return mix(outer?7.081:6.251,(outer?4.129:3.022)+room*.653+loop*(outer?.592:-.013),lift)
 }
 const arc=u=>{
  const a=offset(range,false),b=offset(range,true)
  for(let j=1;j<=31;j++){
   const t=Math.PI*j/31
   add(u*(range+.5*(b-a)*sin(t)),mix(a,b,.5-.5*u*cos(t)))
  }
 }
 const steps=177
 for(let j=0;j<=steps;j++){const u=range*j/steps;add(u,offset(u,false))}
 arc(1)
 for(let j=steps-1;j>=-steps;j--){const u=range*j/steps;add(u,offset(u,true))}
 arc(-1)
 for(let j=1-steps;j<=0;j++){const u=range*j/steps;add(u,offset(u,false))}
 const length=r.at(-1).d
 const index=axisM.indexOf(x),passAt=stationTime(index,s)+4.446
 const spacing=length/people.length
 for(let [i,o] of people.entries()){
  const j=(3*index+(s>0?2:7)*i)%people.length
  // Keep the two paths across the island clear just after each arrival.
  // Different walks have different cadences but meet this interval every
  // service, without queuing at the edge or jumping to an entrance.
  const a=o.phase*2.131,b=o.speed*13.82,c=o.s*2.761
  const stagger=j===8?4.682+.376*sin(b):j===1?-2.375+.72*cos(a):1.631*sin(1.93*a)+1.46*sin(b+2*c)
  let start=j*spacing+stagger
  if(j===4||j===5)start=j*spacing+(j===4?-1:1)*(5.063+.719*sin(a+b))
  o.travel=length;o.radius=43
  o.loop=true;o.p=V(x,-29,72+4.7*s);o.route=r
  o.start=start;o.speed=length/period
  o.island={x,s,a,b,c,passAt}
 }
}
export function aisleDistance(o,t){
 const {a,b,c,passAt}=o.island
 const dt=t-passAt,f=2*Math.PI*dt/period
 return o.start+o.speed*dt+.582*(sin(f*9+a)-sin(a))+
  .573*(sin(f*4+b)-sin(b))+.117*(sin(f*17+c)-sin(c))
}

// Invert the varying pace to find the exact midpoint of a planted step.
// The same absolute support time is recovered anywhere in the stance.
export function aisleInterval(o,t,distance){
 const target=aisleDistance(o,t)+distance
 let time=t+distance/o.speed
 const {passAt,a,b,c}=o.island,rate=2*Math.PI/period
 for(let i=0;i<3;i++){
  const f=rate*(time-passAt)
  const speed=o.speed+rate*(.582*9*cos(f*9+a)+.573*4*cos(f*4+b)+.117*17*cos(f*17+c))
  time-=(aisleDistance(o,time)-target)/speed
 }
 return time-t
}

// Keep passengers in one continuous simulation when the visitor is watching a platform.
// Two accessible crossings pass between the lift and the exhibition at every island.
const crossing=carPitch-doorCentre
const mod=(x,m)=>((x%m)+m)%m
export function passengerTimetables(w,idle){
 let n=0
 for(let [i,j,lane] of [[0,1,1],[1,2,1],[2,4,1],[4,5,1],[0,3,-1],[3,5,-1]]){
  const first=(i+1)*segment-offset,flight=(j-i)*segment
  let east=mod((6-j)*segment-offset-headStart-first,period),loop=period
  while(east<flight+17)east+=period
  while(loop-east<flight+17)loop+=period
  for(let start=first;start<first+loop-.01;start+=period){
   const spectacles=i===2&&j===4&&start===first
   const commute={start,flight,east,loop,i,j,lane,spectacles}
   idle(axisM[i]+lane*crossing,72+5.55,-29,0,'walk',{commute,principal:spectacles?10:undefined,s:[2,0,8,11,1,12,6,10,5,3,13][n++%11],radius:1508,h:0},false)
  }
 }
 for(let s of [-1,1])for(let j=-2;j<=2;j++){
  for(let i of [-1,1]){
   let d=j*carPitch+i*(j%2===0?1.146:1.738)
   idle(0,72+s*(trackOffset+1.165),-29,s===1?pi:0,'sit',{saloon:{s,d},radius:907,h:.008,scale:.965},false)
  }
  if(j!==0)idle(0,72+s*(trackOffset-handhold.setback),-29,(s===1?pi:0)-handhold.lean,'idle',{saloon:{s,d:j*carPitch+4*handhold.pitch+handhold.dx},radius:907,h:.009,scale:.988},false)
 }
}
// Position follows the integral of a smooth step in speed. A half step
// at each end leaves a planted shoe on the platform while the other moves.
const transit=(n,N,r=.97,stop=r)=>{
 const x=clamp(n,0,N),a=Math.min(x,N-x),b=x<.5*N?r:stop,u=a/b
 const d=(a<b?b*u**3*(1-.5*u):a-.5*b)/(N-.5*(r+stop))
 return x<.5*N?d:1-d
}
const arc=x=>x-sin(2*pi*x)/(2*pi)
// Reparameterise the two bends by distance. Otherwise the lateral component
// would briefly double step length under the quickest part of a turn.
function distanceTable(X,Z,start,span){
 const samples=[0],N=192
 let x=0,z=0,d=0
 for(let i=1;i<=N;i++){
  const t=i/N,u=X*arc(clamp((t-start)/span)),v=Z*t
  samples.push(d+=Math.hypot(u-x,v-z));x=u;z=v
 }
 return t=>{
  const r=t*d
  let a=0,b=N
  while(a+1<b){
   let m=(a+b)>>1
   if(samples[m]>r)b=m
   else a=m
  }
  return (a+(r-samples[a])/(samples[b]-samples[a]))/N
 }
}
const inCurve=distanceTable(1.173,4.027,0,.468),outCurve=[1.173,1.836].map(X=>distanceTable(X,15.355,.729,.271))
const liftOff=(n,N)=>smooth(clamp(Math.min(n,N-n)*1.396))
export function commuteAt(o,t,p){
 const {start,flight,east,loop,i,j,lane}=o.commute
 const time=mod(t-start,loop),s=time<east?1:-1,u=time<east?time:time-east
 const origin=s===1?i:j,end=s===1?j:i
 const span=s===1?east:loop-east,arrival=span-u
 const queueX=lane*(crossing+1.173)
 const stagger=sin(o.phase*3.17+s*1.495),lead=lane*s
 const enter=3.037+.049*stagger,leave=flight+1.123+.031*stagger
 const inStep=.418+.003*sin(o.phase*2.91),outStep=.461+.006*sin(o.phase+.533)
 const depart=period-6.434,clear=span-leave-26*outStep>period-1
 let X=axisM[origin],x=queueX,z=5.664,angle=0,stride=0,phase=.5*pi
 p.pivot=0;p.platformStep=null
 const walk=(clock,N,period,side,amount)=>{
  const b=p.platformStep=p.crossing??={}
  b.clock=clock;b.N=N;b.period=period;b.pace=N===26?.627:N===10?.658:.374;b.first=side>0?0:1
  phase=pi*(.5+clock+b.first)
  stride=amount*liftOff(clock,N)
 }
 if(u>=enter&&u<enter+10*inStep){
  const n=(u-enter)/inStep,f=inCurve(transit(n,7.82))
  const v=clamp(f/.468)
  x=mix(queueX,lane*crossing,arc(v))
  z=mix(5.664,9.691,f)
  const turn=clamp((n-6.24)/3.76)
  angle=-lane*Math.atan(1.213*sin(pi*v)**2)+lane*pi*smooth(turn)
  p.pivot=lead*sin(pi*turn)**2*(1.145-.773*turn)
  walk(n,10,inStep,lead,1-.537*smooth(clamp((n-6.231)/1.779)))
 }else if(u>=enter+10*inStep&&u<leave){
  X=linePosition(t,s).x;x=lane*crossing;z=9.691;angle=pi*lane
 }else if(u>=leave){
  X=axisM[end];angle=pi
  const n=(u-leave)/outStep,f=outCurve[+clear](transit(n,26,.928,1.66))
  const v=clamp((f-.729)/.271)
  let rear=clear?1:0
  if(n<26){
   walk(n,26,outStep,-lead,1)
   angle-=lane*(clear?.635:.481)*sin(pi*v)**2
  }else if(clear){
   const step=(depart+1.68-arrival)/0.42
   rear=1-transit(step,4)
   if(step>0&&step<4){
    walk(step,4,0.42,-lead,.512)
    angle+=lane*0.934*sin(pi*step/4)**2
   }
  }
  z=mix(9.691,-5.664,f)+.438*rear*arc(v)
  x=mix(lane*crossing,queueX+lane*rear*.663,arc(v))
 }
 p.set(X+x,-29,72+s*z)
 p.rot=s>0?angle:pi-angle
 p.swing=stride;p.wave=phase
 // The rubber edge of a platform door is proud of the finished floor.
 const r=Math.abs(z)
 p.sillY=.009*smooth(clamp((r-6.5)/.21))+.006*smooth(clamp((r-7.4)/.272))*smooth(clamp((8.207-r)/.284))
}
