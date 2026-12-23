import {measure} from '../animation/musicCast.js'
import {trading} from './mallPeople.js'
import {addPassengers} from '../../transport/rail/continuousRail.js'
import {gulls} from '../../world/waterfront/gulls.js'
import {yardVisitors} from './yardVisitors.js'
import {curbCast} from './curbCast.js'
import {bicycleAt,cycleways} from './cycleways.js'
import {giveWay,passerby} from './courtesy.js'
import {Walker} from '../../transport/walking/walk.js'
import {steer,encounters} from './encounters.js'
import {plant} from '../animation/contacts.js'
import {movement,sole,strideLength} from '../animation/rhythm.js'
import {rolling,cabinCase,rollCase} from '../animation/porter.js'
import {cameraShell,taking} from '../animation/handheld.js'
import {paperFan} from '../animation/fan.js'
import {carry,drink,luggage} from '../animation/carry.js'
import {castParts,notice} from './attention.js'
import {showing} from '../animation/exhibit.js'
import {rideResponse,distantStrap} from '../animation/onboard.js'
import {aisleDistance,commuteAt,linePosition,lookForTrain} from '../../transport/rail/platform.js'
import {population} from './people.js'
import {bicycles} from './bicycles.js'
import {cycle,pedalTilt,atBar} from '../animation/cycling.js'
import * as T from 'three'
import {V,Batch,P,polar,rng,lerp,path,samples,S,white,cream,shell,brass,teal,glass,pine,leaf,lime,wood,steel,gold,deep,tint,pi,tau,cos,sin,mix,abs,min,max,clamp,round,floor,hypot,sqrt,smooth} from '../../core/geo.js'
import {axis,nodes} from '../../world/layout/plan.js'

const fashions=[
 [0xe9973a,0x24485c,0xdda474,0x332e2a],
 [0x197b79,0xeee4c2,0xb1714b,0x332721],
 [0xef7151,0x345054,0x864832,0x251d21],
 [0xffeedc,0x526f99,0xf4b88d,0x74432c],
 [0x60874e,0x483f49,0xd99774,0x1d1821],
 [0x333b4a,0x222531,0xffc393,0x282422],
 [0xb95f43,0xeddab6,0xe3a178,0x4c2e25],
 [0xd2c698,0xb4a782,0xb6855b,0x403329],
 [0x417599,0x253038,0x805038,0x251e1f],
 [0xf0eada,0x754837,0xe6ae88,0xa77d4d],
 [0x214656,0x27282e,0xd69873,0x2d211f],
 [0x7d91a7,0x36414c,0xdb9f70,0xc8c0ab],
 [0xd59294,0x5b414a,0xefbc94,0x31201e],
 [0x947843,0x293133,0xba8465,0x2a2621]
]
// Joined profile rings keep the shoulder and neck continuous and round the silhouette at street scale.
function garment(g,rows,col,n=12,k=28){
 g.grid(n,rows.length-1,(u,v,i,j)=>{
  const [y,rx,rz,z=0]=rows[j]
  return V(cos(u*tau)*rx,y,z+sin(u*tau)*rz)
 },(u,v,i,j)=>tint(col,rows[j][4]||1),k,true)
}
function person(g,style,face,body=g){
 const [coat,pants,skin,hair]=fashions[style],slim=[3,4,6,7,9,12].includes(style),w=slim?.91:1
 let hips=slim?.167:.175
 garment(g,[[.837,.142,.104,-.021,.79],[.901,hips,.123,-.015,.88],[.998,.142*w,.117,-.008],[1.041,.157*w,.121,0,.91],[1.071,.15*w,.122,0,.98],[1.184,.159*w,.119,.008],[1.29,.179*w,.128,0],[1.343,.194*w,.103,0],[1.391,.177*w,.091,-.012],[1.428,.091,.07,-.009],[1.423,.064,.062,0,.75]],coat,14)
 garment(g,[[1.39,.056,.056,0,.75],[1.473,.048,.053,.002,.91],[1.533,.059,.063,.01,.76]],skin,9)
 g=face
 // Jaw, cheekbones, temples and forehead in a 23 cm face.
 garment(g,[[1.481,.024,.035,.066,.71],[1.491,.052,.073,.031,.83],[1.533,.077,.091,.014],[1.574,.086,.097,.011],[1.606,.091,.101,.003],[1.64,.086,.096,-.003,.941],[1.675,.07,.081,-.008],[1.715,.025,.027,-.011]],skin,13,28)
 let a0=style%4
 g.grid(14,6,(u,v)=>{
  const a=tau*u,b=1.34+.932*(1-sin(a))*.51+.077*cos(5*a+style)
  const dx=.103*max(.009,sin(v*b)),dz=.117*max(.009,sin(v*b))
  return V(dx*cos(a)+.019*(a0-1)*(1-v),1.608+.133*cos(v*b)+.011*cos(3*a+style),-.014+dz*sin(a))
 },(u,v)=>tint(hair,1.126-.19*v+.127*cos(u*tau*6)),28,true)
 for(let s of [-1,1]){
  g.ball(.085*s,1.567,-.003,.017,.028,.023,skin,28,5,4)
  g.ball(.036*s,1.582,.099,.013,.006,.005,0x362520,28,6,3)
  g.rod(V(.02*s,1.599,.105),V(.059*s,1.602,.085),.005,hair,28,4,.003)
 }
 g.ball(0,1.558,.107,.012,.021,.014,skin,28,6,4)
 g.box(0,1.526,.105,.034,.005,.009,0x914e3e,28)
 if([5,8,10,11].includes(style)){
  for(let s of [-1,1]){
   g.ball(.041*s,1.583,.106,.036,.023,.012,0x282929,6,8,4)
   g.rod(V(.078*s,1.588,.103),V(.092*s,1.593,-.006),.005,0x382922,6,4)
  }
  g.box(0,1.588,.109,.026,.009,.01,0x3b3021)
 }
 if([3,6,12].includes(style)){
  g.ball(0,1.532,-.081,.104,.141,.069,hair,28,9,5)
  for(let t of [-1,1])g.ball(t*.076,1.558,-.032,.04,.127,.064,hair,28,7,5)
 }
 g=body
 if([5,10,11].includes(style)){
  g.cyl(0,1.429,0,.101,.061,white,0,9,.089,.83)
  g.tri(V(-.079,1.416,.077),V(.079,1.416,.077),V(0,1.18,.147),white)
  g.box(0,1.26,.139,.033,.26,.027,style===10?0x884537:0x245774,0)
  for(let j=0;j<3;j++)g.box(0,1.131-j*.076,.121,.016,.012,.019,0xceb787,6)
  g.cyl(0,.936,0,.161,.061,0x2d2923,4,10,.159,.821)
 }else if(style===7||style===12||style===4){
  g.cyl(0,.854,0,.219,.317,coat,28,12,.151,.817)
  g.rod(V(-.16,1.385,.072),V(.136,.952,.149),.021,0x462f23,4,6)
  g.box(.147,.911,.118,.173,.166,.076,0x9f6a3e,4)
 }else if(style===13||style===0||style===9){
  g.cyl(0,1.192,0,.173,.038,0xf4cb8c,0,10,.179,.742)
  g.cyl(0,1.112,0,.163,.042,0x314149,0,10,.169,.768)
 }
 g=face
 if(style===8||style===13){
  g.ball(0,1.696,.008,.107,.061,.124,coat,0,8,6)
  g.ball(0,1.681,.107,.095,.021,.103,coat,0,8,4)
 }
 if(style===0||style===2){
  g.cyl(0,1.687,0,.194,.022,cream,4,14)
  g.cyl(0,1.734,0,.13,.083,cream,4,12,.111)
  g.cyl(0,1.722,0,.133,.034,teal,0,12)
 }
 if(style===1||style===3||style===8){
  g.ball(0,1.202,-.149,.161,.217,.084,style===1?0xb66a38:0x1b5651,0,9,6)
  g.box(0,1.16,-.23,.178,.126,.042,cream)
  for(let s of [-1,1])g.rod(V(.11*s,1.413,.05),V(.164*s,1.105,.03),.025,wood,0,6)
 }
 if(style===4||style===2)g.ball(.014,1.666,-.131,.071,.077,.076,hair,0,8,5)
}
function limb(g,style,i){
 let [coat,pants,skin]=fashions[style]
 if(i===0){
  garment(g,[[-.427,.061,.066,0,.76],[-.336,.068,.073,0],[-.175,.082,.091,-.01],[-.092,.086,.108,-.012],[.009,.091,.116,-.013],[.049,.069,.086]],pants,9)
 }else if(i===1){
  garment(g,[[-.386,.048,.059,0,.811],[-.367,.061,.064,0],[-.226,.058,.061,0],[-.154,.067,.071,-.013],[-.047,.065,.069,-.002],[.026,.061,.068]],pants,8)
  g.ball(0,0,0,.073,.068,.073,pants,0,7,4)
  g.ball(0,-.379,0,.048,.047,.048,pants,0,6,4)
 }else if(i===4){
  if(g.w?.visitor){
   const sole=style%3===0?0x423933:0x1b2929,upper=style%2===0?0xe9e1d3:0x373a3d
   garment(g,[[-.061,.047,.113,.042],[-.055,.063,.131,.055],[-.041,.067,.137,.056],[-.028,.066,.134,.056]],sole,11,0)
   garment(g,[[-.033,.065,.131,.055],[-.008,.064,.127,.048],[.018,.052,.084,.01],[.043,.045,.054,-.013]],upper,11,28)
   return
  }
  g.ball(0,-.006,.05,.064,.053,.124,white,0,8,4)
  g.box(0,-.051,.039,.123,.021,.215,deep)
 }else if(i===2){
  let long=[5,7,10,11,13].includes(style)
  garment(g,[[-.306,.045,.044],[-.25,.054,.048],[-.08,.055,.061]],long?coat:skin,8)
  garment(g,[[long?-.301:-.192,.061,.061,0,.81],[-.166,.063,.066],[-.067,.071,.072],[.011,.064,.063],[.048,.049,.051],[.063,.027,.032],[.066,.002,.003]],coat,9)
 }else{
  g.cyl(0,-.126,0,.034,.268,[5,7,10,11,13].includes(style)?coat:skin,0,7,.055)
  g.ball(0,0,0,.051,.054,.053,[5,7,10,11,13].includes(style)?coat:skin,28,6,4)
  g.ball(0,-.288,0,.033,.073,.046,skin,28,7,4)
 }
}

import {onShuttle,shuttleLook} from '../../transport/rail/islandService.js'
function locate(person,t,result){
 if(person.circuit)return bicycleAt(person,t,result)
 if(person.link)return onShuttle(person,t,result)
 if(person.rider)return person.rider.at(t,result)
 if(person.sailor)return person.sailor.at(t,result)
 if(person.commute)return commuteAt(person,t,result)
 let {p,a,start,speed,route,travel:l,loop,phase}=person
 if(!route){
  result.copy(p)
  if(person.saloon)result.x=linePosition(t,person.saloon.s).x+person.saloon.d
  result.rot=a;result.swing=0;result.wave=phase+t*1.81
  return
 }
 const along=person.island?aisleDistance(person,t):speed*t+start
 let u=(along%(l*(loop?1:2))+l*(loop?1:2))%(l*(loop?1:2)),v=u<=l?u:2*l-u
 // Slow into a turn while there is room for an outside step. The path is
 // C2 across the tangent and through the apex, including a change of lap.
 const returning=v<l*.5,near=returning?v:l-v
 let landing=false,cap=0
 if(person.stairs){
  const end=returning?route[0]:route.at(-1),r=person.stairs
  cap=(end.x-r.x)*r.dx+(end.z-r.z)*r.dz
  landing=cap< -2.92||cap>r.len+2.92
 }
 const turnSpan=loop||person.stairs&&!landing||person.mode==='cycle'?0:min(.451*l,1.016*speed)
 const qTurn=near<turnSpan?near/turnSpan:1
 const dir=sin(phase*1.711+person.s) < 0?-1:1
 if(qTurn<1){
  const narrowed=turnSpan*(1/3+qTurn*qTurn*(1-qTurn/3))
  v=returning?narrowed:l-narrowed
 }
 let i=0,j=route.length-1
 while(i+1<j){
  let k=(i+j)>>1
  if(route[k].d<v)i=k
  else j=k
 }
 let q=route[i],r=route[j],d=max(.001,r.d-q.d)
 result.lerpVectors(q,r,(v-q.d)/d)
 let m=route[max(0,i-1)],n=route[min(route.length-1,j+1)]
 // Blend the tangents about a corner. Reading just the current chord
 // made the crown and a carried cup snap whenever the path changed segment.
 const r0=Math.atan2(r.x-m.x,r.z-m.z),r1=Math.atan2(n.x-q.x,n.z-q.z)
 const heading=r0+Math.atan2(sin(r1-r0),cos(r1-r0))*clamp((v-q.d)/d)
 let rot=heading+(u>l?pi:0),brake=loop||turnSpan?1:clamp(min(v,l-v)/.842)
 result.pivot=0
 if(qTurn<1){
  // The signed parameter advances from -1 to +1. Eyes lead the head,
  // then the trunk, and finally the planted feet turn on separate beats.
  const h=(u<=l?1:-1)*(returning?1:-1)*qTurn
  const pulse=.5+.5*cos(pi*h)
  const cross=(returning?-1:1)*dir*.237*sin(pi*h)*(1-h*h)**2
  result.x+=cos(heading)*cross;result.z-=sin(heading)*cross
  rot=heading+(returning?pi:0)+dir*pi*smooth((h+1)*.5)
  brake=1-.518*pulse
  result.pivot=dir*(1-h*h)**2*(.85-.527*h)
 }else if(brake<1)rot+=(v<.842?u<=l?-1:1:u<=l?1:-1)*(1-brake)*pi*.5
 result.rot=rot;result.swing=brake;result.wave=along*(person.mode==='cycle'?1.13:pi/strideLength(person))+phase
 if(person.stairs){
  let f=person.stairs,state=result.stair||(result.stair={})
  state.n=round((f.y2-f.y)/.16667)
  state.rise=(f.y2-f.y)/state.n
  state.tread=f.len/state.n
  state.d=((result.x-f.x)*f.dx+(result.z-f.z)*f.dz)/state.tread
  state.dir=(n.x-m.x)*f.dx+(n.z-m.z)*f.dz>0?1:-1
  state.dir*=u>l?-1:1
  state.clock=state.d*state.dir
  state.anchors=null
  if(landing&&near<2.501){
   // A half stride ends at an integer index on either side of a U-turn.
   // The landing absorbs fractions of the last tread over several steps.
   const end=cap/state.tread,approach=(u<=l?1:-1)*(returning?1:-1)
   state.clock=state.dir*(end+(round(end)-end)*smooth(clamp((2.3-near)/1.16)))+approach*near/state.tread
   if(result!==landingSample)anchorLanding(person,result,t)
  }
  result.wave=state.clock*pi+pi*.5
  result.y=f.y+clamp(state.d,0,state.n)*state.rise
 }
}
const sampleRoot=V(),landingSample=V()
function anchorLanding(o,p,time){
 const stair=p.stair,interval=stair.tread/o.speed,U=stair.clock
 const anchors=stair.cache??=[{},{}]
 const ax=cos(p.rot),az=sin(p.rot)
 const drift=.057*sin(o.phase)
 for(let j=0;j<2;j++){
  let u=U+j-2*Math.floor(.5*(U+j))
  if(u>1.5)u-=2
  const q=anchors[j]
  q.blend=smooth(clamp((.5+u)*2))*smooth(clamp((1.5-u)*2))
  const mid=U+.5-u
  let at=time+(.5-u)*interval
  // Sample the same absolute support event before and after the turn.
  for(let k=0;k<6;k++){
   locate(o,at,landingSample)
   const err=mid-landingSample.stair.clock
   const miss=err-2*round(err*.5)
   if(abs(miss)<.000001)break
   at+=miss*interval
  }
  const a=landingSample.rot-p.rot
  q.c=cos(a);q.s=sin(a);q.yaw=Math.atan2(q.s,q.c)
  const x=landingSample.x-p.x,z=landingSample.z-p.z
  q.x=(x*ax-z*az+(q.c-1)*drift)/o.scale
  q.z=(x*az+z*ax-q.s*drift)/o.scale
 }
 stair.anchors=anchors
}
function drift(o,t,p){
 if(o.circuit)return
 // A flight has fixed walking lanes. Any lateral shift here would move
 // a planted shoe sideways on the tread. The pelvis still transfers weight.
 const off=o.stairs?.057*sin(o.phase):o.island?.023*sin(.781*t+o.phase):.089*sin(.477*t+o.phase)+.041*sin(.856*t)
 p.x+=cos(p.rot)*off;p.z-=sin(p.rot)*off
}
function forecast(o,t,p){
 locate(o,t,p)
 drift(o,t,p)
 steer(o,p,t)
}
export function guideStep(o,p,ground=null,base=p.y){
 const time=p.action.time
 plant(o,p,dt=>{
  if(o.link||o.commute||o.stationTrip!==undefined)locate(o,time+dt,sampleRoot)
  else{
   forecast(o,time+dt,sampleRoot)
   giveWay(o,sampleRoot,time+dt)
  }
  if(o.commute)sampleRoot.y+=sampleRoot.sillY
   else if(ground)sampleRoot.y=ground(o,sampleRoot)
  return sampleRoot
 },base)
}
export function nearSkyRoom(p){
 return abs(p.y-96.58)<2.52&&abs(p.x+72)<27&&abs(p.z-216)<17||
        abs(p.y-65.48)<2.42&&abs(p.x-72)<27&&abs(p.z-72)<27||
        abs(p.y-81.6)<1.122&&abs(p.x)<13.1&&abs(p.z+24)<5.93||
        p.y>79&&p.y<142&&abs(p.x)<32&&abs(p.z+26.98)<3.677
}
export function neighbours(swarm,camera,t,range,panorama=false,visitor=null){
 const queue=[],cells=new Map(),r2=range*range
 for(let o of swarm){
  if(camera){
   if((o.commute||o.saloon)&&camera.y> -17)continue
   if(!panorama&&!o.rider&&(camera.y>125||abs(camera.y-o.p.y)>64))continue
   if(panorama&&o.p.y<-.01)continue
   if(camera.y<-.41&&o.p.y>2&&abs(camera.y-o.p.y)>8||camera.y>2&&o.p.y< -5.1)continue
   if(camera.distanceToSquared(o.p)>(range+(o.radius||0))**2)continue
  }
  // A partner may refer to .here later in this same frame. Publish a new
  // sample only after it has its associated movement and gesture data.
  let p=o.here||(o.pendingPose??=V())
  const local=o.railService?t-o.railService.delay+(o.railShift||0):t
  locate(o,local,p)
  // Trains, cycles and boats have long routes. Their anchor can be close
  // while the moving passenger is several stations away.
  if(camera&&camera.distanceToSquared(p)>r2)continue
  movement(o,p,local)
  o.here=p
  if(o.link)shuttleLook(o,p,t)
  if(o.saloon||o.commute)rideResponse(o,p,local)
  if(o.platform)lookForTrain(o,p,local)
  if(o.exhibit)showing(o,p,t)
  if(o.scout)taking(o,p,t)
  if(o.concert)measure(o,p,t)
  let d=o.mode==='cycle'?.55:.293
  o.clearance=d
  if(o.route){
   drift(o,t,p)
   // Keep authored offline takes deterministic on random access.
   if(!visitor&&camera&&abs(p.y-camera.y+1.65)<.63){
    let dx=p.x-camera.x,dz=p.z-camera.z,l=hypot(dx,dz)
    if(l<1.13){
     let a=clamp((1.13-l)/.82)*.66
     let side=dx*cos(p.rot)-dz*sin(p.rot)
     p.x+=cos(p.rot)*(side<0?-a:a);p.z-=sin(p.rot)*(side<0?-a:a)
    }
   }
  }
  let tag=floor(p.x/4.2)+floor(p.z/4.2)*4096
  if(!cells.has(tag))cells.set(tag,[])
  cells.get(tag).push(o)
  queue.push(o)
 }
 encounters(queue,cells,t,locate,drift)
 if(camera&&visitor&&!panorama)visitor(queue,camera,t,forecast)
 for(let o of queue)if(o.look)notice(o,t)
 return queue
}
function ensemble(w,folk){
 const make=(name,geo,count,mat='main')=>{
  const obj=new T.InstancedMesh(geo,w.material(mat),count)
  obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage)
  w.add(obj,'people',name,{mat,noShadow:true,dynamic:true,citizen:true})
  return obj
 }
 const parts=[]
 const N=folk.length
 for(let s=0;s<fashions.length;s++){
  let count=folk.filter(d=>d.s===s).length,group=[]
  const head=new Batch(w)
  for(let i=-1;i<6;i++){
   let g=i===5?head:new Batch(w)
   if(i===-1)person(g,s,head);else if(i!==5)limb(g,s,i)
   group.push(make('城市居民 '+s+' · '+(i<0?'躯干':'关节 '+i),g.geo(),count*(i<0||i===5?1:2)))
  }
  parts.push(group)
 }
 let f=new Batch(w)
 f.quad(V(-.528,0,-.51),V(.528,0,-.51),V(.528,0,.51),V(-.528,0,.51),deep,17)
 f.quad(V(-.536,0,0),V(.536,0,0),V(.536,0,1.865),V(-.536,0,1.865),deep,30)
 const blobs=make('脚下投影',f.geo(),N,'shade')
 const bikes=bicycles(w,make,max(1,folk.filter(o=>o.mode==='cycle').length))
 const farHold=distantStrap(),deltaMatrix=new T.Matrix4(),grip=V()
 const base=new T.Matrix4(),yaw=new T.Matrix4(),euler=new T.Euler(),ankle=V(),shoe={}
 const handLoads=new Map()
 for(let [idx,design] of luggage.entries()){
  let g=new Batch(w)
  if(design==='cine')cameraShell(g,true)
  else if(design==='ginkgo')paperFan(g,true)
  else if(rolling(design))cabinCase(g,design,true)
  else if(drink(design)){
   let bottle=design==='bottle'
   g.cyl(0,0,0,.037,bottle?.21:.124,bottle?0x406863:0xdeb883,0,7)
   g.cyl(0,bottle?.11:.064,0,.038,.018,bottle?0x172424:white,0,7)
  }else{
   let d=design==='folio',y=d?.101:.164
   let c=[0xd5a069,0x114e4b,0x334c76,0x754128,0,0,0xb34f25][idx]
   g.box(0,-y-.139,0,d?.086:.12,.278,d?.389:.29,c)
   for(let s of [-1,1])g.rod(V(),V(0,-y,s*.087),.011,tint(c,.65),0,4)
  }
  let o=make('随身 · '+design,g.geo(),max(1,folk.filter(o=>o.carry===design).length))
  handLoads.set(design,o)
 }
 const counts=new Int32Array(parts.length)
 const V0=V(),sc=V(),mat=new T.Matrix4(),arm=new T.Matrix4(),fore=new T.Matrix4(),shape=new T.Matrix4(),temp=new T.Matrix4()
 const pivot=(base,x,y,z,a,out)=>out.multiplyMatrices(base,shape.makeRotationX(a).setPosition(x,y,z))
 const update=(o,n)=>{
  o.count=n
  if(n!==0){
   o.instanceMatrix.clearUpdateRanges()
   o.instanceMatrix.addUpdateRange(0,16*n)
   o.instanceMatrix.needsUpdate=true
  }
 }

 // Keep the original cast order for encounters. The candidate list covers
 // an extra 12 m in every direction, so a turn never invalidates it and a
 // fast trip only rebuilds it after crossing the guard band.
 const local=[]
 const origin=V()
 let buffered=0,cast=null
 function residents(swarm,eye,range){
  if(!eye||!w.visitor)return swarm
  if(cast===swarm&&range<=buffered&&eye.distanceToSquared(origin)<=(buffered-range)**2)return local
  cast=swarm;origin.copy(eye);buffered=range+12;local.length=0
  for(const o of swarm)if(origin.distanceToSquared(o.p)<=(buffered+(o.radius||0))**2)local.push(o)
  return local
 }

 const distant=folk.filter((o,i)=>i%4===2||o.rider||o.sailor||o.mode==='cycle')
 let entrance
 const waiting=w.waitingPeople=[]
 const wide=folk.filter((o,i)=>i%2||o.rider||o.sailor||o.mode==='cycle')
 function fill(t,selection=null){
  counts.fill(0)
  let shadows=0,cycling=0
  for(let b of handLoads.values())b.count=0
  const camera=selection?null:w.viewer
  const aerial=!!camera&&camera.y>54&&camera.y<296&&!nearSkyRoom(camera)
  const group=aerial?(camera.y<109?wide:distant):folk
  const range=aerial?min(450,camera.y*1.19+151)*max(.69,min(1.04,w.lod||1)):139*(w.lod||1)
  if(camera&&!aerial)entrance??=passerby(new Walker(w))
  const queue=selection||neighbours(residents(group,camera,range),camera,t,range,aerial,entrance)
  if(camera){
   w.observeCrowd?.(queue)
   waiting.length=0
   for(let o of queue)if(!o.route&&!o.rider&&!o.link&&!o.commute&&!o.sailor&&!o.saloon&&
      camera.distanceToSquared(o.here)<25)waiting.push(o.here)
  }
  // Only the island express presents a separate train for the cab view.
  if(w.shuttle?.mounted)for(let i=queue.length-1;i>=0;i--)if(queue[i].link)queue.splice(i,1)
  // A visitor can walk right up to a queue or a seated passenger. Do not let
  // a near clipping plane reveal the reverse side of the skin or the eyes.
  if(camera)for(let i=queue.length-1;i>=0;i--){
   const o=queue[i],p=o.here
   const dy=camera.y-p.y-(o.h||0),dx=p.x-camera.x,dz=p.z-camera.z
   if(dy>-.117&&dy<2.21*o.scale&&dx*dx+dz*dz<.196)queue.splice(i,1)
  }
  if(!selection&&w.closeResidents)w.closeResidents(queue)
  if(camera)w.streetSounds=queue
  for(let o of queue){
   let {s,scale,mode,p,carry:bag,here}=o
   if(camera&&camera.distanceToSquared(here)<.2)continue
   let {x,y,z,wave:phase,swing:l,rot}=here
   const sitting=mode==='sit'||mode==='cafe',bike=mode==='cycle',running=mode==='jog',talk=mode==='talk'||mode==='serve'
   if(!selection&&o.close)y=o.groundY
   else if(!selection&&w.walkSurface&&camera&&camera.distanceToSquared(here)<45*45)y=w.walkSurface(o,here)
   else if(o.curb)y+=o.crossing&&w.streetTest?.(x,z)?.h>0?.164:.232
   else if(o.commute)y+=here.sillY
   else if(o.h!==undefined)y+=o.h
   else y+=o.bridge?.093:y===0?.128:y===-29?.083:y<=-5?.042:.023
   let group=parts[s]
   mat.makeRotationY(rot).scale(sc.setScalar(scale)).setPosition(x,y+.019,z)
   blobs.setMatrixAt(shadows++,mat)
   if(bike)bikes.put(cycling++,mat.setPosition(x,y,z),here,o.close&&!selection)
   if(o.close&&!selection)continue
   // Only skip the distant figure mesh. Footfalls, queues, conversations,
   // luggage ownership, bicycles and shadows have already advanced.
   if(camera&&!selection&&w.visibility&&!w.visibility.people(x,y,z,scale))continue

   const act=here.action
   let i=counts[s]++
   const wave=sin(phase),weight=act.transfer,b=act.breath
   const dx=bike?-.013*cos(phase-.36):sitting?.013*weight:act.stance+.042*weight
   const lean=bike?.347:running?.147:.04*l+(sitting?.11+.082*act.gesture:talk?.049*act.gesture:.012)+.011*b
   const twist=bike?.039*sin(phase+.9):act.turn+act.fork
   // The body is expressed about the pelvis; the head can acquire a target
   // independently of the trunk, even on the distant, instanced figures.
   const pelvisY=bike?.997:sitting?.538/scale:.843+.007+(.028*cos(phase*2)-.044)*l+act.bob
   const pelvisZ=bike?cycle.saddle:sitting?-.031:.014
   const leanSide=bike?-.037*wave:-act.flex+.038*weight
   const parent=base.copy(mat).setPosition(x,y,z)
   shape.makeRotationFromEuler(euler.set(lean,twist,leanSide,'YXZ')).setPosition(dx,pelvisY,pelvisZ)
   mat.multiplyMatrices(parent,shape).multiply(shape.makeTranslation(0,-.843,0))
   group[0].setMatrixAt(i,mat)
   shape.makeRotationFromEuler(euler.set(act.nod+(mode==='shop'?.222:bike?-.267:-lean*.67),act.gaze-.741*act.fork,act.roll-leanSide*.526,'YXZ'))
   shape.setPosition(0,1.481,0)
   temp.multiplyMatrices(mat,shape).multiply(shape.makeTranslation(0,-1.481,0))
   group[6].setMatrixAt(i,temp)
   for(let j=0;j<2;j++){
    let k=i*2+j,side=j?1:-1,sw=act.hand*side
    const target=sole(shoe,phase,side,act.pace/scale,l,running)
    const pitch=sitting?0:bike?pedalTilt(phase,side):target.roll
    const lift=sitting||bike?0:target.lift+.143*max(sin(pitch),0)+.061*max(-sin(pitch),0)
    const footY=bike?cycle.hub+cycle.crank*cos(phase)*side+.079*cos(pitch)+.082*sin(pitch):sitting?pelvisY-.422:.061+lift
    const footZ=bike?cycle.crank*wave*side-.082*cos(pitch)+.079*sin(pitch):sitting?.467-.069*side:target.forward+(running?-.058:.013)+(.053*side+.029*sin(act.seed))*(1-l)
    const y0=pelvisY-.017*side*act.transfer,z0=pelvisZ-.095*side*act.pelvis
    const spread=bike?cycle.pin:sitting?.137:.088+.036*(1-l)
    const ax=dx+side*.094
    const across=side*spread-ax,down=y0-footY,reach=footZ-z0
    // IK to the ankle; the toe and heel have their own pitch, so the shoe
    // stays horizontal on the pavement while the lower leg arcs forward.
    const a=.407,c=.39,D=clamp(hypot(down,reach,across),.001,a+c-.00031)
    const delta=Math.acos(clamp((a*a+D*D-c*c)/(2*a*D),-1,1))
    const knee=delta+Math.acos(clamp((c*c+D*D-a*a)/(2*c*D),-1,1))
    const thigh=-Math.atan2(reach,hypot(down,across))-delta
    const bank=Math.atan2(across,down)
    shape.makeRotationFromEuler(euler.set(thigh,0,bank,'ZXY')).setPosition(ax,y0,z0)
    arm.multiplyMatrices(parent,shape)
    group[1].setMatrixAt(k,arm)
    pivot(arm,0,-a,0,knee,fore)
    group[2].setMatrixAt(k,fore)
    shape.makeRotationFromEuler(euler.set(pitch,side*.071,0,'YXZ'))
    ankle.set(0,-c,0).applyMatrix4(fore)
    if(bike){
     shape.premultiply(parent)
     shape.setPosition(ankle)
    }else shape.scale(sc.setScalar(scale)).premultiply(yaw.makeRotationY(rot)).setPosition(ankle)
    group[5].setMatrixAt(k,shape)
    let forward=sw+.123+.047*side*weight,elbow=-.287-.13*l-.102*sw
    let item=bag&&j===1,beverage=item&&(drink(bag)||bag==='ginkgo'||bag==='cine')
    const talker=act.gesture
    if(item){
     forward=beverage?-.179:.121+.519*sw;elbow=beverage?-1.367:-.22
    }else if(talk){
     const f=j?.183+talker*.936:talker*.39
     forward=.107-f*(.39+.084*act.inflection);elbow=-.298-f*(.788-.198*act.inflection)
    }else if(sitting){
     forward=-.111+.062*wave*side-.166*talker;elbow=mode==='sit'?-1.019-side*.132:-1.366-.291*talker*side
    }else if(bike){forward=-.382;elbow=-.446}
    else if(running){forward=sw+.182;elbow=-1.319+.189*sw}
    else if(mode==='shop'&&j===0){forward=-.371;elbow=-1.044+.227*wave}
    if(act.concert==='pads'||act.concert==='keys'){
     forward=-.12-.054*cos(act.metre+side)
     elbow=-1.569+.147*sin(act.metre*2+side)
    }else if(act.cheer&&j===1){
     forward=mix(forward,-1.47+.29*sin(.5*act.metre),act.cheer)
     elbow=mix(elbow,-1.23,act.cheer)
    }
    const shoulder=([3,4,6,7,9,12].includes(s)?.164:.181)*side
    if(j===1&&act.strap){
     farHold(mat,parent,act,shoulder,arm,fore)
     group[3].setMatrixAt(k,arm);group[4].setMatrixAt(k,fore)
     continue
    }
    if(bike){
     // Both hands stay on the grips while the rider leans over the bars.
     deltaMatrix.copy(mat).invert().multiply(parent)
     atBar(grip,here.bar,side).applyMatrix4(deltaMatrix)
     const across=grip.x-shoulder,drop=1.323-grip.y
     const F=.295,B=.292,L=clamp(hypot(across,drop,grip.z),.02,F+B-.0003)
     const alpha=Math.acos(clamp((F*F+L*L-B*B)/(2*F*L),-1,1))
     const elbowFlex=Math.acos(clamp((B*B+L*L-F*F)/(2*B*L),-1,1))
     const angle=-Math.atan2(grip.z,hypot(drop,across))+alpha
     shape.makeRotationFromEuler(euler.set(angle,0,Math.atan2(across,drop),'ZXY')).setPosition(shoulder,1.323,0)
     arm.multiplyMatrices(mat,shape);group[3].setMatrixAt(k,arm)
     pivot(arm,0,-F,0,-alpha-elbowFlex,fore);group[4].setMatrixAt(k,fore)
     continue
    }
    pivot(mat,shoulder,1.323,0,forward,arm)
    arm.multiply(shape.makeRotationZ(item?(beverage?.108:.204):side*(.138+.027*wave+.15*talker)))
    group[3].setMatrixAt(k,arm)
    pivot(arm,0,-.295,0,elbow,fore)
    group[4].setMatrixAt(k,fore)
    if(item){
     pivot(fore,beverage?-.067:-.017,-.306,0,-elbow-forward-lean-(beverage?0:.219*sw),temp)
     const b=handLoads.get(bag)
     if(bag==='ginkgo')temp.multiply(shape.makeRotationX(-.137+.316*sin(t*6.7)))
     else if(rolling(bag)){
      // Preserve tyre contact in the lower-detail crowd as well.
      temp.multiplyMatrices(parent,rollCase(grip.set(.331,.849,-.069)))
     }
     b.setMatrixAt(b.count++,temp)
    }
   }
  }
  parts.forEach((group,s)=>group.forEach((o,i)=>update(o,counts[s]*(i&&i!==6?2:1))))
  update(blobs,shadows);bikes.flush(update,cycling);for(let b of handLoads.values())update(b,b.count)
  w.activePeople=shadows
 }
 w.ticks.push(t=>fill(t))
 const members=[...parts.flat(),...bikes.pieces,...handLoads.values()]
 // Fixed membership for a whole take avoids newcomers popping into the frame.
 w.streetCast=(people,t)=>{
  fill(t,people)
  return members.filter(m=>m.count>0)
 }
}
export function life(w){
 const folk=population(w)
 cycleways(w,folk)
 w.folk=folk
 for(let [i,o] of folk.entries()){o.carry=carry(o,i);o.walkId=i}
 w.performers=()=>{
  curbCast(w)
  if(w.visitor){
   const n=folk.length
   addPassengers(w,folk)
   for(let j=n;j<folk.length;j++){folk[j].walkId=j;folk[j].carry=null}
   trading(w,folk)
   yardVisitors(w)
  }
  castParts(folk,()=>w.dial,w.festoons)
  ensemble(w,folk)
 }
 gulls(w)
}