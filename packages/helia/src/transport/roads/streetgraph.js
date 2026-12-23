// Junctions connect the departure and arrival lanes of each arm. The trip
// graph is directed down to individual turning movements, never a line
// snapped across the gap between two visually close ramps.
import {V,P,pi,cos,sin,hypot,mix,abs,max,min,clamp,atan2,smooth,samples} from '../../core/geo.js'
import {cityStreets,roadLevel} from './corridors.js'
import {laneWidth} from './interchange.js'
import {entryName} from './roadKey.js'

export const laybys=[
 // street, chainage fraction, direction, stop and sign
 ['Ws3',0.74682,1,'缆车街','Tram Street'],
 ['Ws9',0.43986,-1,'西埠船坞','Dry Dock'],
 ['Ws16',0.45955,-1,'灯船里','Beacon Row'],
 ['Ws19',0.24576,1,'卸货道','Freight Drive'],
 ['Ws21',0.39212,-1,'西埠南港','South Wharf'],
 ['Ns0',0.64432,1,'古堤公园','Old Seawall'],
 ['Ns6',0.80448,1,'光穹西广场','Aurora West'],
 ['Ns15',0.22993,1,'北岸金融区','Northbank'],
 ['Ns18',0.34201,1,'光穹东广场','Aurora East'],
 ['Ns28',0.56389,-1,'日暮运动场','Sundown'],
 ['Ns20',0.3497,-1,'榆林北里','Elm Park'],
 ['Es0',0.59611,-1,'国际博览会','World Expo'],
 ['Es3',0.53913,1,'灯港北','Lantern Bay'],
 ['Es6',0.46138,1,'潮候台','Tide House'],
 ['Es10',0.71571,-1,'会展站南','Expo Quay'],
 ['Es15',0.53859,1,'庭兰公社','Growers Hall'],
 ['Es17',0.47112,-1,'潮间花园','Tide Garden'],
 ['Es22',0.61935,-1,'盐生植物馆','Glasshouse'],
 ['Es28',0.51798,1,'芦苇岛','Reed Island']
]
const unit=(a,b)=>b.clone().sub(a).normalize()
const cross=(a,b)=>a.x*b.z-a.z*b.x
const clockwise=(t)=>V(-t.z,0,t.x)
export const edgeLane=l=>l.one||l.portal?0:l.width*.25
const cityTurn=(p,t,q,u,steps)=>{
 const d=p.distanceTo(q)
 const angle=Math.acos(clamp(u.dot(t),-1,1))
 const arm=d*2/(3*(1+cos(angle*.5)))
 return samples(steps||max(9,Math.ceil(d*1.35)),a=>{
  const b=1-a
  return V().addScaledVector(p,b*b*(1+2*a)).addScaledVector(q,a*a*(1+2*b))
   .addScaledVector(t,3*a*b*b*arm).addScaledVector(u,-3*b*a*a*arm)
 })
}
export function bendRadius(curve){
 let minimum=Infinity
 for(let i=1;i<curve.length-1;i++){
  const [a,b,c]=[curve[i-1],curve[i],curve[i+1]]
  const u=b.clone().sub(a),v=c.clone().sub(b)
  const d=2*abs(cross(u,v))
  if(d>1e-6)minimum=min(minimum,u.length()*v.length()*a.distanceTo(c)/d)
 }
 return minimum
}
function setbacks(joint){
 const {arms}=joint
 const list=arms.sort((a,b)=>a.angle-b.angle)
 const delta=(a,b)=>(b.angle-a.angle+2*pi)%(2*pi)
 for(let j=0;j<list.length;j++){
  const a=list[j],b=list[(j+1)%list.length],c=list[(j+list.length-1)%list.length]
  const angle=min(pi,delta(c,a),delta(a,b))
  const span=max(a.leg.width,b.leg.width,c.leg.width)
  let cut=(span*.5+3.5)/Math.tan(angle*.5)+.6
  if(list.length===2&&angle>2.69)cut=5.4
  else cut=max(cut,span*.5+7.2)
  a.cut=min(a.leg.length*.40,a.leg.portal?a.leg.flat-.65:17.25,cut)
  a.half=a.leg.width*.5
  a.tail=(s=0)=>a.at(a.cut,s)
  a.head=(s=0)=>unit(a.at(a.cut-.04,s),a.at(a.cut+.04,s))
  a.weight=a.leg.portal?5:a.leg.one?0:a.leg.width
 }
 joint.corners=[]
 for(let i=0;i<list.length;i++){
  let a=list[i],b=list[(i+1)%list.length]
  const p=a.tail(a.half),q=b.tail(-b.half)
  let t=a.head(a.half).negate(),u=b.head(-b.half)
  const turn=cityTurn(p,t,q,u,14)
  joint.corners.push({a,b,pts:turn})
 }
}
// Geometry for one recessed stopping bay. The door is always on the kerb
// side, even for a counter-direction trip. Everyone alights behind the kerb.
export const recess=2.82,platform=6.7,runIn=17.4
export function extraWidth(leg,d,s){
 let bay=leg.bay
 return bay&&bay.sign===s?recess*smooth(clamp(1-(abs(d-bay.d)-platform)/runIn)):0
}
export function servicePoints(survey){
 const sequence={W:0,E:0,N:0}
 for(let [id,t,sign,name,en] of laybys){
  const leg=survey.segments.find(s=>s.id===id)
  if(!leg||leg.one&&sign<0)throw Error('Unreachable stop '+name)
  const d=(leg.sourceLength||leg.length)*t-(leg.startAt||0)
  const frame=leg.frame(d),tangent=frame.t.clone().multiplyScalar(sign)
  const normal=clockwise(tangent),r=leg.width*.5
  const code=id[0]+String(++sequence[id[0]]).padStart(2,'0')
  const p=leg.at(d,(r+recess+1.77)*sign)
  const q=leg.at(d,(r+recess/2)*sign)
  if(min(d-leg.a.cut,leg.length-d-leg.b.cut)<runIn+platform)throw Error('Short platform '+name)
  leg.bay={id:'stop-'+code,code,name,en,d,sign,r,normal,tangent,p,q,x:p.x,z:p.z,y:0,metro:false,street:id,district:leg.region,
   zone:id[0]==='N'?'北岸':id[0]==='W'?'西埠':p.z>160?'芦湾':'东洲'}
 }
 return survey.segments.map(l=>l.bay).filter(Boolean)
}
const title=(l,sign)=>l.name
// Each entry has two independent, continuous lanes from the street to
// the corresponding through lanes. Keep the mouths and the last 32 metres
// straight. A driver arriving on either side can change before the first fork.
function entryLanes(network,leg,tags){
 const {node,connect,junctions}=network
 const {id,k,lip,length}=leg,h=laneWidth*.5
 const link={...tags,portal:id,k,into:true,role:'link'}
 const tip=length-114,end=length-48,post=(d,name)=>[-h,h].map((v,i)=>node(leg.at(d,v),id+name+(i?'右':'左')))
 const start=post(leg.a.cut,'街口'),mouth=post(lip,'洞门'),before=post(tip,'预告'),after=post(end,'确认')
 leg.a.out=start[0];leg.a.outR=start[1]
 const stops=junctions[k][0],target=[stops.main,stops.right]
 for(const i of [0,1]){
  const v=i?h:-h,t={...link,lane:i*laneWidth,title:entryName(k,i)}
  const along=(from,to,a,b,kind='联络隧道',slope=false)=>connect(from,to,leg.samples(a,b,1.18,v),
   slope?7.5:10.36,kind,{...t,layer:slope?'slope':'channel'})
  along(start[i],mouth[i],leg.a.cut,lip,'下坡',true)
  along(mouth[i],before[i],lip,tip)
  along(before[i],after[i],tip,end)
  along(after[i],target[i],end,length,'引道')
  const lane=d=>mix(v,-v,smooth(clamp((d-tip-4)/(end-tip-8))))
  const e=connect(before[i],after[1-i],leg.samples(tip,end,1.04,lane),8.32,'选道',
   {...link,layer:'channel',move:i?-1:1,title:entryName(k,1-i)})
  e.startShift=4
 }
}
// Survey stations run toward the island. On a climb, positive lateral
// offset is therefore the driver's LEFT. Leave both lanes independent at
// each end and put a single optional lane change before the last gantry.
function exitLanes(network,l,tags){
 const {node,connect,junctions}=network
 const {id,k,lip,length}=l,h=laneWidth/2
 const link={...tags,portal:id,k,into:false,role:'link',title:id+' 出口'}
 const post=(d,name)=>[h,-h].map((v,i)=>node(l.at(d,v),id+name+(i?'右':'左')))
 const {main,right}=junctions[k].at(-1)
 const begin=lip+132,end=lip+66
 const early=post(begin,'选道'),late=post(end,'确认'),mouth=post(lip,'洞门'),at=post(l.a.cut,'街口')
 ;[l.a.in,l.a.inR]=at
 for(const i of [0,1]){
  const v=i?-h:h,t={...link,lane:i*laneWidth}
  const along=(from,to,a,b,kind='联络隧道')=>connect(from,to,l.samples(a,b,1.18,v),
   kind==='上坡'?7.5:10.36,kind,{...t,layer:kind==='上坡'?'slope':'channel'})
  along(i?right:main,early[i],length,begin,'引道')
  along(early[i],late[i],begin,end)
  along(late[i],mouth[i],end,lip)
  along(mouth[i],at[i],lip,l.a.cut,'上坡')
  const lane=d=>mix(v,-v,smooth(clamp((begin-d-4)/(begin-end-8))))
  const e=connect(early[i],late[1-i],l.samples(begin,end,1.04,lane),8.32,'选道',
   {...link,layer:'channel',move:i?-1:1})
  e.startShift=4
 }
}
// At E1 the first bend feeds a one-way street. Keep both lanes through
// that bend to the actual fork so cars can depart side by side.
function landingLanes(network,l,tags){
 const {node,connect}=network
 for(const i of [0,1]){
  const v=(i-.5)*laneWidth
  const from=node(l.a.tail(v),l.name+' 起'+i),to=node(l.b.tail(-v),l.name+' 止'+i)
  l.a[i?'outR':'out']=from
  l.b[i?'inR':'in']=to
  connect(from,to,l.samples(l.a.cut,l.length-l.b.cut,1.18,v),5.45,'单行街',
   {...tags,title:l.name,sign:1,lane:i*laneWidth})
 }
}
function connectLanes(network,leg){
 const {node,connect,origins,arrivals}=network
 const tags={street:leg.id,source:leg.source||leg.id,layer:'surface',district:leg.region}
 if(leg.pair){
  if(!leg.portal)return landingLanes(network,leg,tags)
  return leg.into?entryLanes(network,leg,tags):exitLanes(network,leg,tags)
 }
 const signs=leg.portal?(leg.into?[1]:[-1]):leg.one?[1]:[1,-1]
 const off=edgeLane(leg)
 for(const sign of signs){
  const A=sign>0?leg.a:leg.b,B=sign>0?leg.b:leg.a
  const a=sign>0?leg.a.cut:leg.length-(A?.cut||0),b=sign>0?leg.length-(B?.cut||0):leg.a.cut
  const start=A?(A.out=node(A.tail(off),leg.id+' 起')):network.outgoing[leg.k]
  const dest=B?(B.in=node(B.tail(-off),leg.id+' 止')):network.incoming[leg.k]
  const samples=(d,f,s=sign*off,p=1.18)=>leg.samples(d,f,p,s)
  if(leg.portal){
   const from=leg.into
   const d=leg.lip,nodeLip=node(leg.at(d),leg.id+' 洞门')
   const data={...tags,title:leg.name+' · '+(from?'入岛':'出岛'),portal:leg.id,k:leg.k,into:from}
   const slope=from?'下坡':'上坡'
   connect(start,nodeLip,samples(a,d),from?7.5:10.36,from?slope:'引道',{...data,layer:from?'slope':'channel'})
   connect(nodeLip,dest,samples(d,b),from?10.36:7.5,from?'联络隧道':slope,{...data,layer:from?'channel':'slope'})
  }else{
   const data={...tags,title:title(leg,sign),sign,...(leg.coast?{coast:leg.coast,role:'arterial'}:{})}
   const speed=min(leg.coast?leg.coast==='petal'?8.33:11.1:leg.bridge?5.79:leg.one?5.45:leg.width>=7.5?8.33:6.94,Math.sqrt(max(6,leg.rMin-off)*2.24))
   const along=(a,b,c)=>connect(a,b,c,speed,leg.bridge?'跨河桥':leg.one?'单行街':'地面街道',data)
   const stop=leg.bay
   if(stop?.sign!==sign){along(start,dest,samples(a,b));continue}
   const {d,name,q,id}=stop
   const l=d-(platform+runIn)*sign,r=d+(platform+runIn)*sign
   const one=node(leg.at(l,sign*off),name+' 分流'),two=node(leg.at(r,sign*off),name+' 汇入')
   along(start,one,samples(a,l));along(one,two,samples(l,r));along(two,dest,samples(r,b))
   arrivals[id]=node(q,name+' 到站');origins[id]=node(q,name+' 出站')
   const bay=x=>sign*mix(off,leg.width*.5+recess/2,smooth(clamp((24.1-abs(x-d))/21.4)))
   connect(one,arrivals[id],samples(l,d,bay,.48),3.65,'进站',{...data,stop:id})
   connect(origins[id],two,samples(d,r,bay,.48),3.65,'出站',{...data,stop:id})
  }
 }
}
export function buildStreets(network,survey=cityStreets(network.wide)){
 for(const j of survey.nodes)setbacks(j)
 network.stops=servicePoints(survey)
 for(let link of survey.segments)connectLanes(network,link)
 const excluded=[]
 for(const j of survey.nodes)for(const a of j.arms)if(a.in)
  for(const b of j.arms)if(b!==a&&b.out)for(const out of b.outR?[b.out,b.outR]:[b.out]){
   const side=b.outR?(out===b.outR?1:-1)*laneWidth*.5:edgeLane(b.leg)
   let incoming=a.in
   if(a.inR){
    // Select by physical movement, not by travel time. At the N1
    // four-arm junction, straight and left share the left lane.
    const t=a.head().negate(),u=b.head(side)
    const angle=atan2(cross(t,u),t.dot(u))
    const right=b.outR?out===b.outR:angle>(a.leg.id==='W2'?-.453:.453)
    if(right)incoming=a.inR
   }
   const approach=a.inR?(incoming===a.inR?-1:1)*laneWidth/2:-edgeLane(a.leg)
   const p=incoming.p,q=out.p,t=a.head(approach).negate(),u=b.head(side)
   const curve=cityTurn(p,t,q,u)
   const r=bendRadius(curve)
   if(r<3.75){excluded.push({from:a.leg.id,to:b.leg.id,r,joint:j.name});continue}
   const theta=atan2(cross(t,u),t.dot(u))
   let action=abs(theta)<.453?'直行':theta>0?'右转':'左转'
   network.connect(incoming,out,curve,min(Math.sqrt(1.72*r),action==='直行'?5.76:4.1),action,
    {title:b.leg.name,layer:'surface',district:j.district,joint:j.name,street:b.leg.id,from:a.leg.id})
  }
 survey.excluded=excluded
 network.streetMap=survey
 network.destinations=[...network.parking,...network.stops]
 return survey
}
