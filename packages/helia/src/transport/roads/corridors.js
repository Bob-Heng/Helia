// Centreline survey and horizontal/vertical control. Consecutive line
// elements meet circular curves at common tangents. Stations refer to
// plan distance so all edges, markings, vehicles and inverts agree.
import {V,P,pi,cos,sin,hypot,mix,abs,max,min,clamp,atan2} from '../../core/geo.js'
import {locate,ends,levels,grade,laneWidth} from './interchange.js'
import {districts} from '../../world/layout/avenues.js'

export const roadLevel=.154
const cw=(t)=>V(-t.z,0,t.x)
const initial=([x,z])=>V(x,0,z)
const sqr=(x)=>x*x
const delta=(a,b)=>b.clone().sub(a).normalize()
const same=(a,b)=>a.distanceToSquared(b)<1e-8
const rect=p=>[p.x,p.z]
export function smoothLine(list,defaultRadius=32){
 let v=list.map(initial),segs=[],length=0
 const turns=[]
 for(let i=1;i<v.length-1;i++){
  const a=v[i-1],m=v[i],b=v[i+1],t=delta(a,m),s=delta(m,b)
  const cross=t.x*s.z-t.z*s.x,angle=atan2(cross,t.dot(s)),h=Math.tan(abs(angle)/2)
  if(abs(angle)>3.084||same(a,m)||same(m,b))throw Error('Folded alignment '+JSON.stringify(list))
  turns[i]={m,t,s,angle,h,d:h*(list[i][2]||defaultRadius)}
 }
 for(let i=0;i<v.length-1;i++){
  const a=turns[i],b=turns[i+1],d=(a?.d||0)+(b?.d||0)
  const len=v[i].distanceTo(v[i+1])-.05
  if(d>len){
   if(a)a.d*=len/d
   if(b)b.d*=len/d
  }
 }
 const add=(L,p,t,r=Infinity)=>{if(L<1e-6)return;segs.push({p,t,r,start:length,L});length+=L}
 let prev=v[0]
 function straight(pt){
  const origin=prev,T=delta(origin,pt)
  add(pt.distanceTo(origin),d=>origin.clone().addScaledVector(T,d),()=>T)
  prev=pt
 }
 let rMin=Infinity
 for(let item of turns){
  if(!item||item.h<.00001)continue
  let {m,d,h,angle,t,s}=item
  const start=m.clone().addScaledVector(t,-d),r=d/h,sign=Math.sign(angle)
  const normal=cw(t),centre=start.clone().addScaledVector(normal,r*sign)
  straight(start)
  const tangent=u=>t.clone().multiplyScalar(cos(u/r)).addScaledVector(normal,sign*sin(u/r))
  const at=u=>centre.clone().addScaledVector(cw(tangent(u)),-r*sign)
  add(abs(angle)*r,at,tangent,r)
  prev=m.clone().addScaledVector(s,d);rMin=min(rMin,r)
 }
 straight(v.at(-1))
 function frame(d){
  const m=clamp(d,0,length)
  const seg=segs.find(s=>s.L+s.start>=m)||segs.at(-1),u=m-seg.start
  const p=seg.p(u),t=seg.t(u)
  return {p,t,n:cw(t),r:seg.r}
 }
 return {segs,length,rMin,frame}
}
function corridor(id,region,pts,name,en,width,custom={}){
 const axis=smoothLine(pts,custom.r||34)
 const start=pts[0],end=pts.at(-1)
 const feature={...axis,id,region,name,en,width,pts,start,end,...custom}
 feature.at=(d,s=0,h=0)=>{
  let {p,n}=axis.frame(d)
  p.addScaledVector(n,s)
  p.y=feature.profile(d)+h
  return p
 }
 feature.profile=d=>{
  if(!feature.bridge)return roadLevel
  const u=clamp((d-14)/(axis.length-28))
  return roadLevel+feature.rise*sin(pi*u)**2
 }
 feature.samples=(a=0,b=axis.length,interval=1.35,side=0,h=0)=>{
  const N=max(1,Math.ceil(abs(b-a)/interval))
  return Array.from({length:N+1},(_,i)=>{const d=mix(a,b,i/N);return feature.at(d,typeof side==='function'?side(d):side,h)})
 }
 return feature
}
function attach(segments,leg,A,B){
 function arm(point,sign){
  if(!point)return
  const distance=sign===1?0:leg.length
  let t=leg.frame(distance).t.clone().multiplyScalar(sign),r=cw(t)
  const a={leg,t,r,angle:atan2(t.z,t.x),sign,joint:point,cut:0}
  a.at=(d,s=0,h=0)=>leg.at(sign===1?d:leg.length-d,sign*s,h)
  point.arms.push(a)
  return a
 }
 leg.a=arm(A,1);leg.b=arm(B,-1)
 segments.push(leg)
}
function streets(zone,through){
 const {district,prefix,nodes,roads,portals}=zone
 const points=new Map(Object.entries(nodes).map(([name,xy])=>[name,{name,xy,p:initial(xy),arms:[],district,prefix}]))
 const segments=[],ramps=[]
 for(let [name,en,width,...course] of roads){
  let a,pts=[],params={}
  if(typeof course.at(-1)==='object'&&!Array.isArray(course.at(-1)))params=course.pop()
  if(typeof course.at(-1)!=='string'||typeof course[0]!=='string')throw Error('Unlinked '+name)
  for(let p of course){
   if(Array.isArray(p)){pts.push(p);continue}
   let b=points.get(p)
   if(!b)throw Error('Unknown junction '+p)
   if(a){
    const id=prefix+'s'+segments.length
    const pair=through&&!!params.landing
    let l=corridor(id,district,[a.xy,...pts,b.xy],name,en,pair?5.4+laneWidth:width,{...params,pair,r:width>7?49:27})
    attach(segments,l,a,b)
   }
   a=b;pts=[]
  }
 }
 for(let spec of portals){
  const {id,from,into,via,k,title,en}=spec
  const a=points.get(from)
  const offset=through?laneWidth*.5:0
  const deep=locate(k,ends(k)*(into?-1:1),offset)
  // Leave the street axis in place. Move the final tangent to the centre
  // of both main lanes, including its circular transition into the tunnel.
  const control=via.map(p=>p.slice())
  if(through)control.at(-1)[k%2?0:1]=k%2?deep.x:deep.z
  const l=corridor(id,district,[a.xy,...control,rect(deep)],title,en,5.4+2*offset,{r:80,portal:true,pair:through,...spec,via:control})
  const flat=spec.flat??18,drop=roadLevel-levels(k),run=spec.run??(k%2?342:206)
  const profile=d=>roadLevel-grade(d-flat,run,20)*drop
  let lip=flat+run
  for(let i=1;i<=run;i++)if(profile(flat+i)<-5.612){lip=flat+i;break}
  l.profile=profile;l.flat=flat;l.run=run;l.lip=lip
  if(abs(profile(l.length)-deep.y)>.000001)throw Error('Too short '+id)
  ramps.push(l);attach(segments,l,a,null)
 }
 return {district,prefix,segments,ramps,points}
}

// Three independent surface routes. Insert the new intersections by distance
// along the original survey so kerbs, stops and the curves either side stay put.
const parts=[
 ['Ws21',105,'盐仓口',true],['Ns20',657,'星弦南口',false],
 ['Es0',338,'会展北门',true],['Es16',375,'稻香西口',false]
]
function openJunction(g,id,d,name,keepEnd){
 const index=g.segments.findIndex(l=>l.id===id),l=g.segments[index]
 const {p}=l.frame(d),xy=[p.x,p.z]
 const a=l.a.joint,b=l.b.joint
 const point={name,xy,p,arms:[],district:g.district,prefix:g.prefix}
 g.points.set(name,point)
 for(const joint of [a,b])joint.arms=joint.arms.filter(e=>e.leg!==l)
 const bits=[]
 for(const end of [false,true]){
  const startAt=end?d:0,len=end?l.length-d:d
  const leg={...l,id:id+(end===keepEnd?'':'b'),length:len,startAt,source:id,sourceLength:l.length,
   start:end?xy:a.xy,end:end?b.xy:xy,
   frame:m=>l.frame(m+startAt),at:(m,...args)=>l.at(m+startAt,...args),
   samples:(u,v,t,r,h)=>l.samples(u+startAt,v+startAt,t,typeof r==='function'?m=>r(m-startAt):r,h)}
  attach(bits,leg,end?point:a,end?b:point)
 }
 g.segments.splice(index,1,...bits)
 return point
}
function coastalSpans(groups){
 const [w,n,e]=groups
 const [echo,star,expo,field]=parts.map(([id,...args])=>openJunction(groups.find(g=>g.prefix===id[0]),id,...args))
 const spans=[]
 const join=(id,name,en,width,A,B,points,style,rise,ramp,ends)=>{
  const l=corridor(id,'海湾',[A.xy,...points,B.xy],name,en,width,{bridge:true,coast:style,rise,ends})
  // Tangent landings allow pedestrians and turning traffic to cross at
  // grade. The southern shipping span needs a sustained elevated deck.
  const pad=style==='petal'?13.6:17.51
  const run=min(ramp,l.length*.5-pad)
  l.profile=d=>roadLevel+rise*grade(min(d,l.length-d)-pad,run,run*.138)
  attach(spans,l,A,B)
 }
 join('WX','盐湾大桥','Salt Bay Bridge',8.3,w.points.get('lab'),n.points.get('arch'),
  [[-669,-443,156],[-609,-590,85]],'truss',6.6,137,['西埠','北岸'])
 join('NX','星港桥','Starlight Bridge',8.26,star,expo,
  [[547,-478,58],[568,-442,54]],'petal',1.729,33,['北岸','东洲'])
 join('EX','南湾大桥','South Bay Bridge',8.54,echo,field,
  [[-607,417,128],[-504,534,150],[-264,578,290],[-48,581,328],[174,514,313],[285,337,146],[359,311.2,83]],
  'harp',14.22,236,['西埠','东洲'])
 return spans
}
export function cityStreets(through=false){
 const groups=districts.map(d=>streets(d,through))
 const spans=through?coastalSpans(groups):[]
 const segments=[...groups.flatMap(g=>g.segments),...spans]
 const portals=groups.flatMap(g=>g.ramps)
 const nodes=groups.flatMap(g=>Array.from(g.points.values()))
 return {groups,segments,portals,nodes,spans}
}
