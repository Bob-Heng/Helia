// 8.9 m centreboard training boats. The same hull form is built in stages
// across the basin. The upper part of the course keeps clear of the crane.
import * as T from 'three'
import {V,P,lerp,polar,samples,rng,sin,cos,abs,min,max,mix,pi,tau,atan2,hypot,tint} from '../../core/geo.js'
import {yawl} from './skiff.js'
import {seaLevel} from '../../transport/ferries/bayline.js'
const white=0xf4e8cf,amber=0xe39735,red=0xb94827,teal=0x16655e,iron=0x263337,
 ash=0xc69255,oak=0x845436,brass=0xb58448,cord=0x76614a
const R=10.624,run=72,leg=run+pi*R,period=2*leg,turnRate=2.27
export const lessonDuration=period/turnRate
const mastX=1.259,blockY=2.167,peak=8.265
function course(d){
 let s=((d%period)+period)%period,a=s%leg,f=s<leg?1:-1
 const t=max(0,a-run)/R
 return V(-591+f*(min(a,run)-run*.5+R*sin(t)),seaLevel-.273,144.811+f*R*cos(t))
}
// Slightly slow before the turn, preserving the fixed separation of each crew.
export function passage(i,t){
 let u=turnRate*(t-38.554)+(i?49.62:18.24),a=tau*(u-run*.5)/leg
 let s=u+3.571*sin(a)
 let front=course(s+2.879),aft=course(s-2.879)
 let p=course(s).multiplyScalar(.6).addScaledVector(front,.2).addScaledVector(aft,.2)
 let yaw=-atan2(front.z-aft.z,front.x-aft.x)
 let gust=.784+.146*sin(.776*t)+.07*cos(1.838*t)
 let side=Math.tanh(4.6*cos(yaw))
 let trim=side*(.833-.357*sin(yaw))*(.941+.059*gust)
 let heel=cos(yaw)*gust*.084+.017*sin(1.771*t+i)
 let tilt=.008*sin(1.373*t-i)
 p.y+=.028*sin(t*1.568+i)+.019*cos(t*.941)
 let axis=new T.Quaternion().setFromEuler(new T.Euler(heel,yaw,tilt,'YXZ'))
 let foot=V(mastX,0,0).applyQuaternion(axis).add(p)
 let rig=axis.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),trim))
 return {p,yaw,heel,tilt,trim,axis,rig,foot}
}
function spars(g,c){
 // A battened high-peaked sail, its gaff and boom all turn on the mast.
 const at=(u,v)=>{
  let z=mix(.064,.018,v)+sin(pi*u)*(.18+.11*sin(pi*v))*(1-v*.511)
  return V(-.096-(4.414-2.959*v)*u,blockY+.159+.263*u+v*(5.393+.119*u),z)
 }
 for(let j=0;j<10;j++){
  let p=(u,v,d=0)=>P(at(u,(j+v)/10),0,0,d)
  const ink=j===0||j===7?c:j===8?tint(c,1.164):white
  g.grid(17,3,(u,v)=>p(u,v),ink,28)
  if(j)g.tube(samples(16,t=>p(t,0)),.009,0xc9b69d,28,5)
  if(j%3===1){
   g.tube(samples(9,t=>p(1-.552*t,.006)),.013,ash,4,6)
   g.tube(samples(9,t=>p(1-.552*t,.009,-.018)),.012,ash,4,6)
  }
  if(j===4||j===5){
   // Small harlequin diamonds denote the municipal boat school.
   for(let side of [-1,1]){
    const signal=(u,v)=>p(.27+.418*u,v,.0061*side)
    g.grid(16,6,(u,v)=>signal(.5+(u-.5)*(j===4?v:1-v),v),j===4?0xd08d40:c,28)
   }
  }
  for(let i of [0,1])g.tube(samples(4,t=>p(i,t)),.014,cord,4,6)
 }
 for(let v of [0,1]){
  let a=at(0,v),b=at(1,v)
  g.rod(P(a,.058,v?.052:-.181,-.061),P(b,-.197,v?.041:-.179,-.065),v?.031:.061,ash,4,9)
  for(let j=0;j<7;j++){
   let p=at(j/6,v)
   g.rod(p,P(p,0,v?.065:-.21,-.063),.012,oak,4,6)
  }
 }
 g.rod(V(0,peak-.085,0),P(at(1,0),0,-.147,-.077),.011,cord,4,5)
 g.rod(V(0,peak-.186,0),P(at(.62,1),0,.036,0),.012,cord,4,5)
 g.rod(P(at(1,0),.16,-.15,0),V(0,.964,0),.009,white,28,5)
 for(let j=0;j<4;j++){
  let p=V(-3.949-.032*j,2.418+.003*j,.016)
  g.rod(P(p,0,0,-.059),P(p,0,0,.057),.019,iron,6,5)
 }
}
function shell(g,i){
 let c=i===0?0xbd4e31:teal
 yawl(g,c,3)
 const foot=V(mastX,.198,0),top=V(mastX,peak,0)
 g.rod(foot,top,.083,oak,4,12,.048)
 for(let y of [1.08,2.13,2.29,7.728,7.933,peak])g.cyl(mastX,y,0,y<4?.092:.061,.078,brass,6,12)
 g.ball(mastX,peak+.063,0,.076,.093,.076,brass,6,9,6)
 for(let side of [-1,1]){
  const fair=V(mastX,4.762,.453*side)
  g.rod(V(mastX,4.762,0),fair,.027,ash,4,6)
  g.rod(fair,top,.012,cord,4,5)
  g.rod(fair,V(.686,.821,.927*side),.012,cord,4,5)
  for(let j=1;j<=3;j++)g.box(3.417,.754+j*.042,side*.134,.593,.042,.154,c,28)
 }
 g.rod(V(4.115,.886,0),top,.018,iron,6,6)
 // A furled staysail follows the headstay. The auxiliary electric drive
 // carries the boats through the head-to-wind section at the east mark.
 g.rod(V(4.059,1.007,0),V(mastX+.145,peak-.363,0),.039,white,28,7,.021)
 g.rod(V(-4.545,.929,0),V(-4.991,-.539,0),.081,iron,6,7)
 g.box(-4.787,-.023,0,.397,.863,.117,oak,4,-.013)
 g.box(-4.267,.887,0,.978,.088,.088,ash,4)
 g.rod(V(-4.131,.897,0),V(-1.811,.803,.341),.034,oak,4,6)
 g.cyl(-3.413,.761,0,.166,.11,iron,6,13)
 g.cyl(-3.413,.856,0,.211,.067,c,6,13)
 for(let n=0;n<4;n++)g.ring(-3.413,.932+.024*n,0,.139,.014,white,28,18,1,6)
 for(let x of [2.091,-2.624]){
  g.box(x,.449,0,.609,.294,.558,0x7c4e2d,4)
  g.box(x,.602,0,.633,.031,.563,0x26475b,7)
  for(let t of [-1,1])g.box(x+.271*t,.597,0,.041,.091,.585,brass,6)
 }
}
function wake(g){
 // Broken foam reflects the sky at both shoulders, thinning towards the stern.
 const r=rng(62516)
 for(let side of [-1,1]){
  let path=t=>V(3.294-10.281*t,.016+.009*sin(8*t),side*(.526+.596*sin(pi*t)+1.081*t))
  const wave=(u,v)=>P(path(v),0,.013*cos(u*pi),side*.108*sin(pi*v)*u)
  g.grid(3,22,wave,0x95cfc9,11)
  for(let j=0;j<86;j++){
   let d=r(.139,1.03),p=path(d)
   p.z+=side*r(-.141,.302)
   const t=r(.023,.166)
   g.tri(P(p,-t,0,-.044*side),P(p,t,.007,0),P(p,-t*.978,.011,.036*side),j%6===0?0xe3eade:0x91c3bc,0)
  }
 }
}
function lifeVest(g,i){
 const c=0xeb6024,trim=0xe7deb9
 const shape=(u,v,d=0)=>{
  let a=tau*u,r=(i?.167:.177)+.02*v
  return V((r+d)*cos(a),.695+.372*v,.004+(.161+d)*sin(a))
 }
 g.grid(28,6,(u,v)=>shape(u,v),c,28,true)
 for(let h of [.138,.407]){
  g.grid(28,1,(u,v)=>shape(u,h+v*.083,.007),iron,28,true)
  g.box(0,.717+.372*h,.172,.087,.038,.028,brass,6)
 }
 for(let s of [-1,1]){
  g.tube(samples(22,t=>V(.109*s,.909+.207*sin(t*pi),.138*cos(pi*t))),.052,c,28,8)
  g.box(.089*s,1.025,.142,.059,.044,.024,trim,28)
 }
}
function crewPosition(i,q,out){
 const p=V(-1.298,.162,i?-.22:.217).applyQuaternion(q.axis).add(q.p)
 out.copy(p);out.rot=q.yaw+pi*.5+(i?-.207:.207)
 return out
}
export function sailSchool(w){
 w.sailSchool=[]
 for(let i of [0,1]){
  const part=(name,draw,dist=534)=>w.chunk('park','西埠 · 实习帆艇 '+(i+1)+' '+name,draw,{dynamic:true,dist})
  const hull=part('壳板',g=>shell(g,i))
  const sail=part('前帆与横桁',g=>spars(g,i?teal:red))
  const foam=part('尾流',wake,282)
  const vest=part('浮力衣',g=>lifeVest(g,i),136)
  const start=passage(i,21)
  const sailor={
   at(t,result){
    const q=passage(i,t)
    crewPosition(i,q,result)
    result.wave=t*1.319+i;result.swing=0
   }
  }
  w.sailSchool.push({i,hull,sail,foam,vest,sailor})
  w.visits.push(({idle})=>{
   idle(start.p.x,start.p.z,0,0,'sit',{scale:.984,s:i?12:8,h:0,sailor,radius:109,duty:'sail'},false)
  })
  w.ticks.push(t=>{
   const pose=passage(i,t),{p,axis,foot,rig,yaw}=pose
   hull.position.copy(p);hull.quaternion.copy(axis)
   sail.position.copy(foot);sail.quaternion.copy(rig)
   foam.position.set(p.x,seaLevel,p.z);foam.rotation.y=yaw
   let human=crewPosition(i,pose,V())
   vest.position.copy(human);vest.rotation.y=human.rot
  })
 }
}
