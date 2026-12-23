// "Tern": a reversible, low-wash electric catamaran. One hull serves each
// leg, on opposite sides of a common cross-pier at the interchange.
import {V,P,polar,path,samples,lerp,tint,pi,tau,sin,cos,min,max,abs,mix,hypot,atan2,sqrt} from '../../core/geo.js'
import {ports,legs,berthFor,seaLevel,gangway} from './bayline.js'
import {buoy} from './berths.js'
const chalk=0xe9e8dc,glaze=0x4e898d,ink=0x173b3f,enamel=0x236c73,teak=0x9f6b42,cream=0xe9d9c0,
 gold=0xd7a85d,al=0xc2c9be,felt=0x3f5750,iron=0x3c4140,slate=0x272e32,solar=0x204663,honey=0xffdfa1

function hull(g,s,k){
 const c=k===0?0x1c6e70:0x306985
 const at=(u,v)=>{
  const x=(u-.5)*2
  const edge=Math.abs(x)
  const h=-2.486+2.46*v+.103*v*(edge**4)
  return V((10.74+1.22*v)*x,h,s*2.264+(1.13+.11*v)*Math.sign(s)*Math.pow(Math.max(0,1-edge**3),.72)*(.741+.259*v))
 }
 // Twin shells. The sharp stem meets a softer run back to the bridgedeck.
 for(let j of [-1,1]){
  const side=(u,v)=>{
   const p=at(u,v);p.z=2.264*s+(p.z-2.264*s)*j
   return p
  }
  for(let [a,b,color] of [[0,.28,slate],[.28,.386,0x385253],[.386,.582,c],[.582,.656,gold],[.656,.902,chalk],[.902,.949,ink],[.949,1,cream]]){
   g.grid(42,2,(u,v)=>side(u,mix(a,b,v)),color,6)
  }
  g.tube(samples(45,t=>side(t,.833)),.105,slate,6,7)
  g.tube(samples(45,t=>side(t,.981)),.054,al,6,6)
 }
 g.grid(30,1,(u,v)=>{
  let p=at(u,0);p.z=2.264*s+(p.z-2.264*s)*(v?1:-1)
  return p
 },iron,6)
 for(let j of [-1,1]){
  for(let l=0;l<5;l++){
   const p=at(.5+j*(.234+.032*l),.807)
   g.rod(P(p,0,0,s*.011),P(p,0,0,s*.096),.087,ink,6,10)
  }
 }
}
function baySeat(g,u,s,side,tone){
 const c=tone?0x2c6e71:0xba7747,seam=tone?0x739e8e:0xe6ac73
 // The deck is 115 mm above the vessel's datum. The seat meets the
 // underside of the thigh and turns up clear of the knee.
 const profile=[[1.497,.434],[1.224,.444],[1.181,.457],[1.164,.487],
  [1.176,.53],[1.218,.557],[1.259,.56],[1.414,.546],[1.578,.552],
  [1.638,.572],[1.684,.633],[1.709,.767],[1.753,1.019],[1.769,1.056],
  [1.822,1.082],[1.902,1.058],[1.924,1.022],[1.852,.517],[1.816,.449],[1.497,.434]]
 const pt=(i,x)=>{
  const [z,y]=profile[i]
  let a=2*x-1,edge=abs(a)**6
  return V(u+a*.353,y+edge*(i>5&&i<=9?.016:.003),s*(z-edge*(i>9&&i<14?.023:0)))
 }
 g.grid(8,profile.length-1,(x,y,i,j)=>pt(j,x),c,28)
 for(let edge of [0,1]){
  const strip=profile.map((_,i)=>pt(i,edge))
  const center=V(u+(edge-.5)*.706,.543,s*1.779)
  for(let i=1;i<strip.length;i++)g.tri(center,strip[i-1],strip[i],tint(c,.84),28)
  g.tube(strip.slice(3,17),.0067,seam,28,5)
  g.box(u+(edge-.5)*.349,.351,s*1.53,.031,.179,.349,al,6)
 }
 g.box(u,.361,s*1.551,.694,.18,.454,iron,6)
 g.box(u,.198,s*1.595,.517,.161,.29,al,6)
 g.box(u,.126,s*1.595,.616,.024,.348,iron,6)
 g.box(u,.388,s*1.312,.519,.02,.029,lightAmber,5)
 for(let i of [0,.409,-.409]){
  const a=V(u+i*.733,1.073,s*1.846)
  g.rod(P(a,0,0,.006*s),P(a,0,-.049,.035*s),.026,al,6)
 }
 for(let y of [.814,.829])g.box(u,y,1.714*s,.634,.0045,.018,seam,28)
 g.box(u,1.055,s*1.88,.714,.065,.101,teak,4)
 const x=u+side*.408
 g.tube([V(x,.404,s*1.429),V(x,.658,s*1.302),V(x,.738,s*1.355),V(x,.738,s*1.704)],.029,al,6,7)
 g.box(x,.752,s*1.505,.089,.053,.344,teak,4)
}
const lightAmber=0xffdb96
function vessel(g,k){
 const c=k===0?0x14665c:0x1c5363,accent=k===0?0xe6ac4e:0xd88242
 for(let side of [-1,1])hull(g,side,k)
 const deck=(t,v,h=0)=>{
  let x=2*t-1
  return V(11.723*x,h,(v*2-1)*(3.679-1.296*x**8))
 }
 g.grid(51,3,(t,v)=>deck(t,v,-.397),iron,6)
 g.grid(51,3,(t,v)=>deck(t,v,.115),0xb5885e,4)
 for(let d of [0,1]){
  g.grid(51,1,(u,v)=>deck(u,d,mix(-.383,.12,v)),chalk,6)
  g.tube(samples(50,t=>deck(t,d,-.218)),.157,ink,6,9)
  g.tube(samples(50,t=>deck(t,d,-.057)),.04,accent,6,7)
  const edge=d?1:-1
  g.box(0,-.049,edge*3.558,10.144,.443,.247,ink,6)
  g.box(0,.085,edge*3.725,8.493,.087,.121,al,6)
 }
 // The bridge at either end keeps the foredeck open for foot passengers.
 for(let s of [-1,1]){
  const U=(s+1)*.5
  g.quad(deck(U,0,.118),deck(U,1,.118),deck(U,1,-.39),deck(U,0,-.39),chalk,6)
  g.rod(deck(U,0,-.234),deck(U,1,-.234),.176,slate,6,9)
  g.box(11.584*s,.109,0,.188,.092,4.706,al,6)
  for(let j=-2;j<=2;j++){
   const z=j*1.124
   g.box(11.542*s,.667,z,.075,1.124,.08,al,6)
   g.box(11.544*s,.203,z,.184,.186,.152,iron,6)
  }
  for(let y of [.28,.543,.799,1.069,1.268])g.rod(V(11.527*s,y,-2.279),V(11.527*s,y,2.279),y>1.23?.066:.019,y>1.23?teak:al,y>1.23?4:6,9)
  for(let t of [-1,1]){
   const rack=v=>{
    let p=deck((1+s*(.13+.854*v))/2,(t+1)*.5)
    p.z-=.19*t
    return p
   }
   for(let j=0;j<=8;j++){
    let p=rack(j/8)
    g.rod(P(p,0,.108,0),P(p,0,1.256,0),.051,al,6,7)
    g.cyl(p.x,.19,p.z,.093,.153,iron,6,8)
   }
   for(let h of [.257,.492,.728,.988,1.254]){
    g.tube(samples(22,t=>P(rack(t),0,h,0)),h>1.22?.066:.023,h>1.22?teak:al,h>1.22?4:6,8)
   }
   if(t===1){
   g.box(s*.764,.653,3.49*t,1.478,.949,.091,c,6)
   g.box(s*.779,1.198,3.49*t,1.522,.076,.139,teak,4)
   g.box(s*.719,.758,3.545*t,1.251,.141,.035,accent,6)
   }
   // Lines and the bow bollards.
   for(let j of [-1,1]){
    const x=(10.13+.231*j)*s
    g.cyl(x,.281,1.801*t,.113,.323,iron,6,10)
    g.cyl(x,.452,1.801*t,.138,.055,al,6,10)
   }
   g.tube(samples(64,u=>V(10.121*s+.542*sin(6*pi*u),.203+.182*u,t*1.806+.207*cos(6*pi*u))),.027,0xead397,4,6)
   const p=V(6.479*s,.81,(g.w?.visitor?3.419:3.142)*t)
   buoy(g,p,t<0?0:pi)
   g.rod(P(p,0,0,.106*t),P(p,0,0,.343*t),.051,iron,6)
   g.cyl(8.421*s,.312,t*2.681,.343,.381,c,6,18)
   g.cyl(8.421*s,.51,t*2.681,.352,.061,teak,4,18)
  }
  for(let j=1;j<47;j++){
   let x=j*.24
   let r=3.641-1.271*(x/11.722)**8
   g.box(x*s,.116,0,.014,.006,2*r,0x76482b,4)
  }
 }
 // The reversible wheelhouses look over a narrow prow, away from the boarding gates.
 for(let j of [-1,1]){
  const x=4.811*j
  g.box(x,.806,0,2.632,1.377,4.237,c,6)
  g.box(x,1.441,0,2.791,.183,4.422,cream,6)
  g.box(x,2.096,0,2.641,1.263,4.066,0x225964,1)
  g.box(x,2.772,0,2.931,.287,4.481,ink,6)
  if(g.w?.visitor){
   const face=j*3.435
   g.box(face,1.638,0,.076,2.461,3.917,0xb6cec1,6)
   for(let i=-8;i<=8;i++)g.box(face-.049*j,.79,.21*i,.06,1.33,.158,teak,4)
   g.box(face-.117*j,1.432,0,.108,.041,3.83,al,6)
   g.box(face-.054*j,1.947,0,.115,.869,3.433,slate,6)
   for(let i=-2;i<=2;i++)g.box(face-.121*j,1.932,.67*i,.043,.762,.598,0x376e6f,1)
   g.box(face-.145*j,2.546,0,.074,.164,2.962,teak,4)
   for(let i=-2;i<=2;i++)g.box(face-.185*j,2.581,i*.582,.04,.035,.498,honey,5)
   g.sign('~8  TERN   0'+(k+1),face-.173*j,1.102,0,1.432,.223,pi*.5*j,'#f9edd7','#245055')
   for(let v of [-1,1]){
    g.box(x,1.791,2.171*v,2.664,1.436,.079,ink,6)
    for(let i of [-1,0,1]){
     g.box(x+i*.844,1.885,2.219*v,.757,1.095,.045,0x3d655e,1)
     g.box(x+i*.844,1.344,2.247*v,.738,.072,.037,teak,4)
    }
    g.box(x,2.478,2.271*v,2.643,.081,.128,cream,6)
    g.box(x,2.419,2.292*v,2.517,.027,.071,honey,5)
   }
  }
  // On the forward side the trapezoidal panes meet the sloping mullions.
  const wind=(h,z,d=0)=>V(j*(6.163+(h-1.49)*.113+d),h,z)
  for(let k=-2;k<=2;k++){
   const a=k*.982
   g.rod(wind(1.492,a),wind(2.713,a),.044,chalk,6,9)
   if(k===2)continue
   g.quad(wind(1.51,a),wind(2.697,a),wind(2.697,a+.98),wind(1.51,a+.98),0x3e686d,1)
   g.rod(wind(1.569,a+.136,.011),wind(1.569,a+.136,.091),.057,iron,6,9)
   g.rod(wind(1.569,a+.136,.089),wind(2.199,a+.383,.083),.018,iron,6,7)
   g.rod(wind(1.828,a+.245,.057),wind(2.512,a+.511,.052),.015,slate,6,6)
   g.rod(wind(2.199,a+.383,.048),wind(2.199,a+.383,.099),.031,iron,6,7)
   g.rod(wind(2.589,a,.004),wind(2.589,a+.962,.004),.023,al,6,6)
  }
  for(let s of [-1,1]){
   const a=wind(1.498,1.965*s),b=wind(2.711,1.965*s)
   g.quad(a,b,V(x,2.711,1.983*s),V(x,1.498,1.983*s),0x376775,1)
   for(let i=0;i<4;i++){
    let d=(.442+.137*i)*s
    g.box(j*6.154,.834,d,.087,.734,.095,0x395954,6)
   }
   for(let v of [1.148,1.657]){
    g.box(j*6.159,.791,v*s,.087,.812,.489,ink,6)
    g.box(j*6.208,.778,v*s,.048,.752,.443,0x316e68,6)
    for(let z of [v-.169,v+.169])for(let y of [.476,1.064])g.rod(V(j*6.223,y,z*s),V(j*6.252,y,z*s),.017,al,6,6)
    g.box(6.242*j,.961,v*s,.041,.052,.117,slate,6)
   }
  }
  for(let y of [.309,1.268]){
   g.box(j*6.153,y,0,.076,.066,4.173,accent,6)
   g.box(j*6.182,y+.053,0,.031,.019,4.078,cream,6)
  }
  g.box(6.234*j,1.486,0,.091,.061,4.331,ink,6)
  for(let h of [1.391,1.474])g.rod(wind(h,-2.165,.127),wind(h,2.165,.127),.029,al,6)
  // A cast bird on the door plate.
  g.box(6.157*j,.788,0,.076,.687,.798,ink,6)
  const mark=(a,y)=>V(j*6.205,y,a)
  for(let s of [-1,1])g.quad(mark(0,.671),mark(.184*s,.876),mark(.334*s,.941),mark(0,.814),accent,6)
  for(let s of [-1,1]){
   g.rod(V(x-1.193,1.082,2.17*s),V(x+1.228,1.082,2.17*s),.077,accent,6)
   for(let d=-1;d<=1;d++)g.box(x+1.239*d,2.061,2.049*s,.071,1.184,.068,chalk,6)
   g.box(x,.737,2.114*s,2.412,.551,.109,ink,6)
   for(let d=0;d<6;d++)g.box(x,.518+d*.087,s*2.193,2.367,.034,.062,0x93aaa7,6)
   // Paired indoor seats facing each other across an open bicycle aisle.
   for(let i=0;i<2;i++){
    const u=j*(1.679+i*.938)
    if(g.w?.visitor){baySeat(g,u,s,j,!!((i+k)%2));continue}
    g.box(u,.502,1.279*s,.81,.189,1.184,0xd5aa63,28)
    g.box(u,.791,1.863*s,.81,.636,.168,felt,28)
    g.box(u,.323,1.373*s,.593,.38,.682,iron,6)
    g.box(u,1.068,1.867*s,.806,.128,.204,teak,4)
    g.rod(V(u-.412,.56,1.26*s),V(u-.412,.76,1.26*s),.042,iron,6)
   }
  }
 }
 // Shallow photovoltaic shell, light diffusers and the outer service gallery.
 const shell=(x,z,h=0)=>V(x,3.483-.0431*z*z-.118*(x/6.713)**4+h,z)
 for(let j=0;j<8;j++)for(let k=0;k<6;k++){
  let u=-6.735+j*1.684,v=-3.336+k*1.112
  g.grid(2,3,(a,b)=>shell(u+1.674*a,v+1.101*b),k%3?solar:0x294860,7)
  g.grid(2,3,(a,b)=>shell(u+1.683*a,v+1.116*b,-.111),cream,0)
  if(j===0)g.rod(shell(-6.739,v,-.04),shell(6.74,v,-.04),.052,al,6)
 }
 for(let j=-4;j<=4;j++){
  let x=j*1.684
  g.tube(samples(18,t=>shell(x,t*6.65-3.325,-.035)),.065,al,6,6)
  g.tube(samples(18,t=>shell(x,t*6.65-3.325,-.192)),.118,j%2===0?chalk:teak,j%2?4:6,7)
  for(let s of [-1,1]){
   let q=shell(x,3.21*s,-.147),p=V(x*.953,.126,(g.w?.visitor?3.39:2.844)*s)
   if(j!==0&&j%2===0){
    g.rod(p,q,.077,chalk,6,9)
    g.rod(lerp(p,q,.651),shell(x*.909,2.167*s,-.198),.053,chalk,6,8)
    g.cyl(p.x,.268,p.z,.14,.287,al,6,9)
   }
  }
 }
 for(let s of [-1,1]){
  g.tube(samples(26,t=>shell(13.493*t-6.746,s*3.32,-.08)),.126,chalk,6,9)
  g.tube(samples(26,t=>shell(13.49*t-6.745,s*3.383,-.114)),.058,accent,6,8)
  g.tube(samples(18,t=>shell(13.21*t-6.605,s*2.276,-.267)),.047,honey,27,6)
  const x=5.57*s
  g.cyl(x,3.993,0,.098,1.49,iron,6,9)
  g.cyl(x,4.79,0,.114,.13,honey,5,9)
  g.box(x,4.26,0,.196,.151,1.691,al,6)
  for(let j of [-1,1]){
   const z=j*.696
   g.cyl(x,4.374,z,.113,.161,j===s?0x7faf78:0xe88b79,16,9)
   g.box(x-.241*s,3.589,z,.487,.327,.421,al,6)
   g.rod(V(x-.086*s,3.727,z),V(x-.122*s,4.51,z),.027,slate,6,6)
  }
  // At either platform the headboard faces the queue.
  g.box(0,2.724,3.218*s,2.867,.571,.146,ink,6)
  g.way({code:'F1',title:'湾线',sub:'Bay Line',tone:'ink'},0,2.733,3.306*s,2.751,.523,s===1?0:pi)
  g.box(0,2.393,3.194*s,2.667,.061,.066,honey,27)
 }
}
// The broken wake is an independent object on the water plane. No foam is carried
// into the terminal or frozen under the wharf when the double-ender is at rest.
function waves(g){
 for(let k of [-1,1]){
  for(let j=0;j<8;j++){
   const base=j<3?-2.41+j*2.527:4.89+5.951*(j-3)
   const len=j<3?28+j*3.641:6.91+1.686*j
   for(let i=0;i<3;i++){
    let o=i*.337+j*.517
    const point=(a,b)=>{
     const d=a*len+base
     let q=sin(pi*a)**.6
     const radius=j<3?3.251+d*(j===0?.069:.088)-j*.432:3.631+d*(.228+.024*i)-j*.419
     const z=radius+.187*sin(a*(j+35)+o)+i*.174+(b-.5)*q*(.258+.011*d)*(.716+.284*sin(44*a+j))
     return V(7.263-d,.025+.023*q+.034*sin(8.31*d+o)+.014*cos(64*a),k*z)
    }
    g.grid(47,1,point,i===0?0xafd8d2:0x71b7af,0)
   }
  }
  for(let j=0;j<28;j++){
   let t=j/28,d=29.76*t
   const radius=t*2.183+1.88+.458*sin(t*47)
   g.grid(5,1,(u,v)=>V(-9.3-d-u*(2.5+.56*cos(j)),.019+.023*sin(u*8+j),k*(radius+.157*u+.176*v*sin(pi*u))),0x7ebeb8,0)
  }
 }
}
export function ferries(w){
 w.ferries=legs.map((route,k)=>{
  const boat=w.chunk('offshore','湾线 · 白燕 '+(k+1),g=>vessel(g,k),{dynamic:true})
  const foam=w.chunk('offshore','湾线 · 双体尾迹 '+(k+1),waves,{dynamic:true,noShadow:true})
  const doors=[-1,1].map(s=>w.chunk('offshore','湾线 · 舷门 '+(k*2+(s<0?1:2)),g=>{
   g.box(0,.652,-3.57,1.476,.937,.091,k===1?0x1c5363:0x14665c,6)
   g.box(0,1.169,-3.571,1.497,.099,.119,teak,4)
   g.box(0,.781,-3.624,1.316,.126,.044,0xe6ac4e,6)
   for(let j of [-1,1])g.box(j*.706,.631,-3.626,.048,.967,.048,al,6)
   g.box(0,.432,-3.619,1.323,.036,.033,ink,6)
  },{dynamic:true,dist:341}))
  const plank=w.chunk('offshore','湾线 · 伸缩桥板 '+(k+1),g=>{
   g.box(0,.109,-3.51,2.832,.066,.576,0xacae9b,6)
   for(let i=-9;i<=9;i++)g.box(.147*i,.149,-3.517,.022,.023,.519,iron,6)
   for(let s of [-1,1])g.box(1.403*s,.163,-3.517,.051,.052,.57,gold,6)
  },{dynamic:true,dist:335})
  const {duration}=route
  const unit={boat,foam,doors,plank,delta:k===0?duration+25:-14,time:0,phase:0,occupied:false,now:null}
  unit.locate=phase=>{
   const {u,s}=route.scheduled(phase)
   let {p,yaw,roll,pitch,v}=unit.now=route.sample(u,s,unit.time)
   boat.position.copy(p)
   boat.rotation.set(roll,yaw,pitch,'YXZ')
   const open=unit.open=gangway(phase,k)
   const deploy=unit.deploy=gangway(phase,k,.217,.874)
   for(let [i,g] of doors.entries()){
    g.position.copy(p).addScaledVector(unit.now.T,(i===0?-1:1)*(.747+1.541*open))
    g.position.y+=pitch*(i===0?-1:1)*(.747+1.541*open)
    g.quaternion.copy(boat.quaternion)
   }
   plank.position.copy(p)
   plank.quaternion.copy(boat.quaternion)
   plank.translateZ(.622-.901*deploy)
   plank.translateY((deploy-1)*.184)
   foam.position.copy(p)
   foam.rotation.y=yaw+(s===1?0:pi)
   foam.position.y=seaLevel-.115*(1-v)+.006*sin(3.87*unit.time)
   foam.scale.x=.396+.61*v
   foam.scale.z=.812+.196*v+.027*sin(2.187*unit.time)
  }
  const tick=t=>{
   unit.time=t
   if(!unit.occupied)unit.phase=t+unit.delta
   unit.locate(unit.phase)
  }
  tick(0);w.ticks.push(tick)
  return unit
 })
}
