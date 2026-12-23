// R · Daylight gallery. A fixed annular way, 12 gravity-levelled bays.
// Work in the same clock and coordinate frame in the browser and in Cycles.
import {V,P,samples,rng,tint,pi,tau,abs,sin,cos,mix,min,max,clamp,smooth,round,floor,hypot} from '../../core/geo.js'
import {lift} from '../architecture/architecture.js'

const enamel=0xf0e8d3,pearl=0xd0d9cc,gold=0xd59b44,saffron=0xe7aa38,copper=0xa86534,
 graphite=0x253941,iron=0x3c5458,light=0xffdb91,teak=0xab693a,sage=0x296552,
 glass=0xa1cccc,ceramic=0x246660
export const radius=29.4,hub=111,base=80,depth=-26.98,rail=-30.163
export const cabins=12,interval=12,lap=cabins*interval
const circle=(a,r=radius,z=rail)=>V(r*sin(a),hub-r*cos(a),z)
const taper=2.2,dwell=1.29,runtime=interval-2*dwell
const soft=t=>smooth(clamp(t))
// Trapezoidal speed, cosine ease at departure and arrival. Both the speed
// and the acceleration go to zero in the boarding interval.
function startArea(s){return .5*s-.5*taper/pi*sin(s*pi/taper)}
export function orbitAt(t){
 const n=floor(t/interval),phase=t-n*interval
 let u=clamp(phase-dwell,0,runtime),L=runtime-taper
 const a=u<taper?startArea(u):u>runtime-taper?L-startArea(runtime-u):u-taper*.5
 return {phase:phase<=interval*.5?phase:phase-interval,theta:(n+a/L)*tau/cabins}
}
export function orbitPoint(t,j=0){
 return circle(orbitAt(t).theta+j*tau/cabins,radius,depth)
}
function tracks(w){
 // Each spine is supported from the existing ring on the tower. Stagger
 // joints to read as two rails from a distance and a truss up close.
 w.chunk('towers','日轮 · 双轨与桁架',g=>{
  const N=144
  for(let s of [-1,1]){
   const R=radius+s*.632
   const line=(r,z,d,c,k=6)=>g.tube(samples(N,u=>circle(tau*u,r,z)),d,c,k,9,true)
   line(R,rail-.18,.176,enamel)
   line(R+.061*s,rail+.019,.102,iron)
   line(R,rail-1.47,.231,ceramic)
   line(R,rail-2.851,.136,pearl)
   line(R+.179*s,rail-.58,.049,gold)
   for(let i=0;i<N;i++){
    let a=tau*i/N,b=tau*(i+1)/N
    let p=circle(a,R,rail-.167),q=circle(a,R,rail-1.465)
    g.rod(p,q,.074,0x799598,6,6)
    g.rod(q,circle(b,R,rail-.167),.047,iron,6,6)
    if(i%2===0){
     const u=circle(a,radius,-33.117)
     g.rod(q,u,.137,pearl,6,7)
     if(s===1){
      g.rod(q,circle(a,32.15,-33.034),.137,enamel,6,8)
      g.rod(circle(a,28.841,rail-.69),circle(a,30.168,rail-.69),.144,iron,6,7)
     }
    }
    if(i%3===0&&s===1)g.rod(circle(a,30.235,rail-.17),circle(a,31.729,-33.031),.097,copper,6,7)
   }
  }
  // Reflective fins echo a sun dial; the two large empty arcs at the sides
  // expose the ties where the wing cores take the load.
  for(let j=0;j<96;j++){
   const a=tau*j/96
   if(abs(cos(a))<.31)continue
   let end=31.298+.469*cos(a*12)
   const mark=j%8===0
   const pin=(u,v)=>circle(a+(u-.5)*.019,mix(30.42,end,v),rail-.604-v*1.771+.296*u)
   g.grid(2,4,pin,mark?gold:j%2?pearl:enamel,6)
   if(mark){
    g.rod(pin(.5,.26),pin(.5,1),.075,light,5,8)
    let p=pin(.5,.038)
    g.ball(p.x,p.y,p.z,.16,.16,.137,gold,6,12)
   }
  }
 })
 w.chunk('towers','日轮 · 光环楣窗',g=>{
  for(let i=0;i<96;i++){
   const u=tau*i/96
   const r=(d,y,c=iron,k=6)=>g.rod(circle(u,d,-41.29),circle(u,d,y),.082,c,k,6)
   r(32.134,-33.091,i%3===1?graphite:pearl)
   for(let z of [-33.1,-41.1]){
    g.rod(circle(u,29.415,z),circle(u+tau/96,31.91,z),.059,i%4===0?gold:graphite,6,5)
    const p=circle(u,31.783,z)
    g.rod(P(p,0,0,-.187),P(p,0,0,.245),.136,copper,6,8)
   }
   if(i%3===0)r(31.2,-33.091,enamel)
  }
  for(let j=0;j<5;j++)g.tube(samples(192,v=>circle(tau*v,31.978,-40.28+j*1.58)),.054,iron,6,5,true)
 },{dist:447})
}
const U=2.301,D=1.714,gate=.338
function hull(a,y,r=1){
 let t=1-.029*y*y
 return V(U*cos(a)*t*r,y,D*sin(a)*t*r)
}
function shell(g){
 // The cabin datum is on the horizontal bearing pin, 1.6 m above its deck.
 for(let [y,r,c,k,h] of [[-1.643,.94,graphite,6,.084],[-1.602,.933,teak,4,.032],[-1.767,.894,ceramic,6,.173],[-1.918,.588,iron,6,.143],
   [1.404,.957,graphite,6,.118],[1.516,.972,enamel,6,.139],[1.614,.82,0x35516a,7,.092]]){
  g.cyl(0,y,0,U*r,h,c,k,48,U*r,D/U)
 }
 for(let [y,r,c,d,k] of [[-1.604,.972,enamel,.079,6],[-1.721,.932,gold,.08,6],
  [-1.806,.818,light,.031,5],[1.311,.967,enamel,.057,6],[1.463,.984,copper,.056,6],[1.309,.838,light,.021,5],[1.271,.59,graphite,.022,6]]){
  g.ring(0,y,0,U*r,d,c,k,48,D/U,7)
 }
 for(let i=-3;i<=3;i++){
  let a=U*.759*Math.sqrt(1-(i/3.5)**2)
  g.box(0,1.663,i*.352,2*a,.038,.033,pearl,6)
 }
 for(let i=0;i<5;i++)g.box((i-2)*.58,1.661,0,.032,.034,2.68*Math.sqrt(1-((i-2)/3)**2),pearl,6)
 const width=a=>pi*.5+gate+(tau-2*gate)*a
 for(let i=0;i<=12;i++){
  let a=width(i/12),heavy=i===0||i===12||i===6||i===3||i===9
  g.tube(samples(11,v=>hull(a,mix(-1.61,1.406,v))),heavy?.074:.034,heavy?enamel:graphite,6,8)
  if(heavy){
   g.tube(samples(11,v=>hull(a,mix(-1.61,1.407,v),1.027)),.044,ceramic,6,7)
   for(let y of [-1.238,.857])g.rod(hull(a,y,.908),hull(a,y,1.012),.023,gold,6,7)
  }
 }
 for(let [y,r,d,c] of [[-.699,.966,.034,teak],[-.704,1.003,.061,ceramic],[-.761,1,.022,gold],[-1.328,.995,.021,iron],[.98,1.002,.036,pearl]]){
  g.tube(samples(48,t=>hull(width(t),y,r)),d,c,6,7)
 }
 g.grid(47,2,(u,v)=>hull(width(u),mix(-1.568,-1.319,v)),enamel,6)
 for(let s of [-1,1]){
  const x=s*.742
  g.box(x,-.362,1.567,.118,2.523,.132,ceramic,6)
  g.box(x,-.364,1.485,.044,2.217,.021,gold,6)
  for(let j of [-1,1]){
   g.rod(V(x,-.625+j*.361,1.334),V(x,-.625+j*.361,1.531),.034,graphite,6,8)
  }
  g.rod(V(x,-1.03,1.341),V(x,-.205,1.341),.032,gold,6,10)
  const bx=.721*s
  for(let k=0;k<2;k++)g.box(bx,-1.372,-1.14+k*.323,.103,.444,.097,iron,6)
  for(let j=0;j<5;j++)g.box(bx,-1.122,-1.241+j*.111,1.396,.046,.094,teak,4)
  g.box(bx,-.84,-1.314,1.368,.364,.141,0x5b8971,28)
  g.box(bx,-.832,-1.227,1.376,.049,.021,copper,6)
  g.box(s*.324,1.302,.461,.43,.031,.074,light,5)
 }
 for(let [y,c,h] of [[-1.579,iron,.056],[.837,teak,.12],[1.079,ceramic,.43]]){
  g.box(0,y,1.568,1.552,h,.136,c,6)
 }
 g.sign('~2 日轮|HALO',0,1.062,1.64,1.314,.318,0,'#f4eed0','#23635b')
 g.sign('~2 澄屿 | HELIA',0,1.062,1.496,1.314,.318,pi,'#f4eed0','#23635b')
 // A close circular bearing can be seen over the rear bench.
 for(let [z,r,c] of [[-1.833,.662,graphite],[-1.696,.496,enamel],[-1.57,.389,iron],[-1.533,.221,gold]]){
  g.rod(V(0,0,z-.128),V(0,0,z+.044),r,c,6,27)
 }
 g.rod(V(0,0,-2.699),V(0,0,-1.56),.361,iron,6,21)
 g.cyl(0,-.016,-1.683,.085,1.744,teak,4,12)
 for(let [r,z,c] of [[.341,-1.413,ceramic],[.24,-1.391,graphite],[.093,-1.382,gold]]){
  g.rod(V(0,0,z-.08),V(0,0,z),r,c,6,36)
  g.tube(samples(36,u=>V(r*cos(tau*u),r*sin(tau*u),z)),.014,gold,6,6,true)
 }
 // Dark inner face of the bearing wheel.
 const pts=samples(36,u=>V(.332*cos(tau*u),.332*sin(tau*u),-1.41))
 for(let j=0;j<36;j++)g.tri(V(0,0,-1.41),pts[j],pts[j+1],ceramic,6)
 for(let j=0;j<12;j++){
  let a=j*pi/6
  g.rod(V(.19*cos(a),.19*sin(a),-1.38),V(.266*cos(a),.266*sin(a),-1.38),.009,gold,6,5)
 }
 for(let i=0;i<12;i++){
  let a=i*tau/12
  g.rod(V(.314*cos(a),.314*sin(a),-1.539),V(.314*cos(a),.314*sin(a),-1.474),.036,enamel,6,6)
 }
}
function bogie(g){
 for(let r of [-1,1]){
  for(let s of [-1,1]){
   const x=.887*s,y=r*.617
   const hub=(z,d,col,t)=>g.rod(V(x,y,z),V(x,y,z+t),d,col,6,14)
   hub(.265,.257,graphite,.159)
   hub(.377,.213,gold,.071)
   hub(.425,.094,iron,.121)
   g.rod(V(x,y,.522),V(s*.146,0,.66),.153,ceramic,6,8)
  }
 }
 g.box(0,0,.676,1.692,.786,.211,iron,6)
 g.rod(V(0,0,.334),V(0,0,.989),.536,gold,6,25)
 g.rod(V(0,0,.39),V(0,0,1.004),.424,ceramic,6,25)
}
function door(g){
 // Clear meeting edges of the two flush sliding panes. Keep the passenger
 // sight line clear rather than placing an upright on the horizon.
 for(let y of [-1.505,.742])g.box(0,y,0,.702,.088,.048,ceramic,6)
 for(let x of [-.348,.348])g.box(x,-.384,0,.006,2.255,.012,iron,6)
 g.box(0,-1.404,0,.691,.131,.035,ceramic,6)
 for(let x of [-.217,-.073,.073,.217])g.box(x,-1.41,.027,.083,.026,.022,pearl,6)
 g.box(0,-.794,0,.693,.027,.053,gold,6)
}
function train(w){
 const prototypes=new Map(),fleet=[]
 function part(title,fn,pane=false){
  const opts={dist:636,dynamic:true,...(pane?{mat:'pane',noShadow:true}:{})}
  const key='云舱 · '+title
  if(!prototypes.has(key)){
   const mesh=w.chunk('sky',key,fn,opts)
   prototypes.set(key,mesh)
   return mesh
  }
  return w.add(prototypes.get(key).clone(), 'sky',key,opts)
 }
 for(let k=0;k<cabins;k++){
  const body=part('窗棂和座椅',shell),truck=part('转向架',bogie)
  const pane=part('环窗',g=>{
   g.grid(46,10,(u,v)=>hull(pi*.5+gate+(tau-2*gate)*u,mix(-1.407,1.435,v)),glass,25)
  },true)
  let doors=[]
  for(let s of [-1,1]){
   const leaf=part('门扇',door),window=part('门玻璃',g=>g.quad(V(-.348,-1.371,0),V(.348,-1.371,0),V(.348,.742,0),V(-.348,.742,0),glass,25),true)
   doors.push({leaf,window,s})
  }
  fleet.push({k,body,truck,pane,doors})
 }
 const clock=w.sunwheel={fleet,time:0,session:null,shift:0}
 function turn(t){
  const at=clock.time=clock.session?clock.session.time:t+clock.shift
  clock.sceneTime=t
  const {theta,phase}=orbitAt(at)
  for(let {k,body,truck,pane,doors} of fleet){
   const a=theta+k*tau/cabins,c=circle(a,radius,depth)
   body.position.copy(c);pane.position.copy(c)
   truck.position.copy(c);truck.position.z=rail;truck.rotation.z=a
   const gate=c.y<81.604?soft((1.166-abs(phase))/.699):0
   for(let {s,leaf,window} of doors){
    const x=s*(.352+.701*gate),z=depth+1.577-.082*gate
    leaf.position.set(c.x+x,c.y,z)
    window.position.copy(leaf.position)
   }
  }
  if(clock.apron)clock.apron.position.z=-.482*soft((1.202-abs(phase))/.329)
  for(let [i,g] of (clock.gates||[]).entries())g.position.x=(i?1:-1)*soft((1.168-abs(phase))/.711)*.877
 }
 turn(0)
 w.ticks.push(turn)
 clock.update=turn
}

const gateZ=-25.046,gardenZ=-19.942
function landing(w){
 const H=base
 const l=w.lifts.find(o=>o.id==='R'&&o.levels.includes(165))
 l.levels.splice(1,0,H)
 l.landings.push(V(12.11,H,gardenZ))
 l.portal=y=>y===0?{x:27,z:-15.5,tx:27,tz:1,eye:2}:y===H?
     {x:6.438,z:-20.66,tx:.424,tz:-25.98,eye:1.317}:
     {x:6.95,z:-44.5,tx:6.95,tz:-32.5,eye:-1.6}
 // Landing beyond the moving envelope. Two diagonal box girders reach
 // back to the wing cores. The curved leading edge stays clear of the rail.
 w.chunk('sky','日轮塔 · 云舱候廊',g=>{
  g.box(0,H-.399,gardenZ,34.7,.765,10.25,enamel,0)
  g.box(0,H-.062,gardenZ,34.475,.122,10.172,0xddcdb0,23)
  g.box(0,H-.843,gardenZ,34.16,.255,9.62,ceramic,6)
  g.box(0,H-.664,-14.764,34.681,.103,.186,light,5)
  for(let i=-17;i<=17;i++)g.box(i,H-.008,gardenZ,.024,.027,10.17,0x8a7c64,6)
  for(let j=0;j<7;j++)g.box(0,H-.007,-15.452-j*1.443,34.47,.021,.024,0x817460,13)
  for(let side of [-1,1]){
   g.box(side*17.011,H-.568,-31.57,5.2,.926,18.432,enamel,0)
   g.box(side*17.011,H-1.137,-31.57,4.12,.585,18.421,ceramic,6)
   for(let v of [16,21.889,24.17]){
    const a=V(10*side,H-1.654,-v),b=V(31*side,H-7.1,-38)
    for(let c of [5,10]){
     g.cyl(side*c,H-1.229,-v,.672,.944,iron,6,10,.874)
     g.cyl(side*c,H-1.135,-v,.889,.093,gold,6,12)
    }
    g.rod(a,b,.896,enamel,6,9,.613)
    g.rod(P(a,-5*side,.048,0),P(b,0,3.424,0),.634,graphite,6,8)
   }
   // These stays pick up the front corners from the neighbouring wings.
   for(let v of [-23.4,-16.07]){
    let p=V(side*15.95,H-.186,v),anchor=V(40.68*side,99,-36.87)
    g.rod(p,anchor,.139,enamel,6,10)
    g.rod(p,P(p,side*3.6945,2.8779,(anchor.z-v)*.1494),.248,gold,6,10)
   }
   // Low brass nosing, interrupted by the two retractable gate leaves.
   for(let y of [.226,.643,1.179]){
    g.rod(V(side*.896,H+y,gateZ),V(side*17.184,H+y,gateZ),.037,y<1?iron:0xc08d45,6,8)
    g.rod(V(side*17.17,H+y,gateZ),V(side*17.17,H+y,-14.981),.046,y<1?iron:0xc08d45,6,7)
   }
   for(let j=0;j<=16;j++)g.box(side*(.903+1.013*j),H+.588,gateZ,.057,1.193,.068,iron,6)
   for(let j=0;j<10;j++)g.box(side*17.17,H+.588,-15.083-j,.055,1.193,.056,iron,6)
   for(let h of [.114,.63,1.27])g.box(side*8.58,H+h,-14.968,17.18,.064,.085,h<1?sage:teak,h<1?6:4)
   for(let i=0;i<14;i++)g.box(side*(i+.5)*1.224,H+.623,-14.973,.059,1.26,.067,iron,6)
   for(let [u,d] of [[5.21,.069],[16.42,.124]])g.box(u*side,H+.012,gardenZ,d,.018,10.119,gold,6)
   for(let j=0;j<13;j++)g.box(side*(1.664+1.112*j),H+.012,-24.389,1.074,.021,.117,0xc2934b,13)
   for(let x of [4,8.12,11.83,15.585]){
    const a=V(x*side,H,-24.605)
    g.rod(a,P(a,0,3.551,0),.086,iron,6,8)
    g.rod(P(a,0,2.419,0),P(a,0,3.712,1.961),.089,gold,6,6)
    w.block(H,a.x,a.z,.111)
   }
   // One-sided porch shelters the threshold while leaving room to see up.
   const canopy=(u,v)=>V(side*(2.44+14.417*u),H+3.542+.251*sin(u*pi)+.081*v,-24.69+2.156*v)
   g.grid(26,1,canopy,side>0?sage:0x41867c,6)
   for(let v of [0,1])g.tube(samples(26,u=>canopy(u,v)),.086,teak,4,6)
   for(let j=0;j<=30;j++)g.rod(canopy(j/30,0),canopy(j/30,1),.042,0xa96538,4,6)
   g.tube(samples(26,u=>P(canopy(u,.889),0,-.051,0)),.041,light,5,6)
  }
  g.box(0,H+.016,-24.602,1.686,.014,.301,gold,6)
  for(let s of [-1,1]){
   g.box(s*1.103,H+.653,-24.77,.301,1.314,.394,ceramic,6)
   g.box(s*1.103,H+1.322,-24.77,.265,.029,.334,gold,6)
   g.box(s*1.103,H+1.346,-24.77,.211,.021,.113,0x8bfbc8,5)
   w.block(H,s*1.103,-24.77,.184,.257)
  }
  g.box(0,H+3.142,-24.527,4.178,.103,.108,iron,6)
  g.box(0,H+3.142,-24.408,3.18,.576,.146,ceramic,6)
  g.way({title:'日轮云舱',sub:'Halo Gallery',code:'R',tone:'lift'},0,H+3.142,-24.321,3.08,.516,0,null,false)
  for(let i of [-2.04,2.04]){
   g.box(i,H+1.616,-24.411,.127,3.293,.145,iron,6)
   g.rod(V(i,H+3.449,-24.448),V(i*1.552,H+3.584,-24.572),.054,iron,6,8)
   w.block(H,i,-24.411,.109)
  }
  g.band(0,H+.021,-21.798,1.588,1.63,gold,6,53)
  g.band(0,H+.02,-21.798,1.634,1.672,sage,6,53)
  for(let i=0;i<24;i++){
   let a=tau*i/24
   g.box(1.444*cos(a),H+.023,-21.798+1.444*sin(a),i%6===0?.184:.091,.023,.044,teak,4,a)
  }
  lift(g,12.11,gardenZ,H,'R','日轮观景台','Observatory',3.094)
  // A west-facing seat, planting and raised border.
  for(let [x,z] of [[-5.857,-16.221],[-10.311,-16.221],[-15.85,-19.991]]){
   const side=x< -15
   g.box(x,H+.258,z,3.92,.452,1.025,teak,4,side?pi/2:0)
   g.box(x,H+.503,z,3.742,.104,.938,0x61763e,2,side?pi/2:0)
   for(let i=-2;i<=2;i++)w.instance('sky',i%2?'shrub':'flowers',x+(side?0:i*.734),H+.54,z+(side?i*.734:0),i%2?1.25:.89,i,{dist:293})
   w.block(H,x,z,side?.551:2.015,side?2.015:.551)
  }
  for(let x of [-9.612,-6.274]){
   w.instance('sky','bench',x,H,-17.27,1,pi,{dist:513})
   w.block(H,x,-17.27,1.361,.413)
  }
  for(let i of [-14,-2,6]){
   g.cyl(i,H+.364,-16.372,.916,.689,ceramic,6,24,1.129)
   g.cyl(i,H+.751,-16.372,1.027,.096,sage,2,23)
   w.instance('sky',i< -7?'tree1':'tree3',i,H+.811,-16.372,.516,i,{dist:558})
   w.block(H,i,-16.372,1.123)
  }
 })
 w.chunk('sky','候廊 · 向南的护栏',g=>{
  for(let i=0;i<28;i++){
   const x=(i-13.5)*1.224
   g.box(x,H+.681,-14.957,1.19,1.107,.024,0xa6c3b6,14)
  }
 },{mat:'pane',noShadow:true,dist:389})
 w.sunwheel.apron=w.chunk('sky','云舱 · 登舱踏板',g=>{
  g.box(0,H-.052,-24.711,1.438,.071,.775,graphite,6)
  for(let i=-8;i<=8;i++)g.box(i*.083,H-.013,-24.723,.014,.012,.737,i%2===0?gold:pearl,6)
 },{dynamic:true,dist:328})
 w.sunwheel.gates=[-1,1].map(s=>w.chunk('sky','云舱 · 站台门',g=>{
  const x=s*.443
  for(let y of [.135,.647,1.116])g.box(x,H+y,-24.979,.858,.097,.096,y>1?gold:ceramic,6)
  for(let k=-2;k<=2;k++)g.box(x+k*.182,H+.615,-24.979,.031,.988,.046,ceramic,6)
 },{dynamic:true,dist:347}))
 w.rect(H,0,gardenZ,33.611,9.069)
 w.block(H,12.11,gardenZ,3.473)
}
function riders(w){
 // The first car stays clear for a visitor. A pair, a single traveller, an
 // empty car. Their feet and chairs use the very same suspension transform.
 w.visits??=[]
 const clock=w.sunwheel
 const roster=clock.roster=[[1,-1,2],[1,1,12],[3,1,0],[5,-1,6],[5,1,1],[7,-1,10],[8,1,5],[9,-1,11],[9,1,12],[11,-1,8]]
 w.visits.push(({idle})=>{
  for(let [k,s,style] of roster){
   let rider={k,s,at(t,p){
    const now=clock.session?clock.session.time:t+clock.shift
    p.copy(orbitPoint(now,k));p.x+=s*.662;p.y-=1.572;p.z-=.961
    p.rot=-s*.123;p.swing=0;p.wave=t*1.422+k*1.287+s
   }}
   const p=V()
   rider.at(21,p)
   idle(p.x,p.z,p.y,p.rot,'sit',{s:style,rider,scale:.913+.046*cos(k*1.343+s),h:0,radius:61,duty:'halo'},false)
  }
 })
}
export function sunwheel(w){
 tracks(w);train(w);landing(w);riders(w);w.sunwheel.update(0)
}

// Board at the nearest dwell under a fade. A change of view advances the
// entire ring, never just the cabin/camera. The background clock is restored
// with a constant phase offset, so disembarking cannot rewind the wheel.
export function enterOrbit(w,r){
 const clock=w.sunwheel
 const n=round(clock.time/lap)*cabins
 r.title='日轮云舱'
 r.halo=true;r.duration=lap
 r.pitch=-.264
 r.session=clock.session={start:n*interval,time:n*interval,seat:(cabins-(n%cabins))%cabins}
}
export function orbitRide(body,r,yaw,pitch){
 r.turn=clamp(r.turn+yaw,-pi,pi);r.pitch=clamp(r.pitch+pitch,-1.314,1.187)
 r.session.time=r.session.start+r.elapsed
 const p=orbitPoint(r.session.time,r.session.seat)
 body.p.set(p.x-.278,p.y-1.586,p.z+.243)
 body.yaw=pi+r.turn;body.pitch=r.pitch;body.bob=0
 body.world.sunwheel.update(body.world.sunwheel.sceneTime)
}
export function exitOrbit(w){
 const c=w.sunwheel
 if(!c.session)return
 c.shift=c.session.time-c.sceneTime
 c.session=null
}
