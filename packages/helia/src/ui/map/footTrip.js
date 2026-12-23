// The guide follows the visitor. Entering or leaving a vehicle is always a
// physical action handled by the ordinary station, cabin and vehicle code.
import {mallFloor} from '../../world/layout/mallPlan.js'
import {atFlight} from '../../transport/rail/stationMap.js'
import {abs,min,max,clamp,pi,atan2,hypot,round} from '../../core/geo.js'
const gap=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const match=(p,q,r=.065)=>abs(p.y-q.y)<r
const copy=v=>({x:v.x,y:v.y,z:v.z})
export const metres=v=>v<1000?max(1,round(v))+' m':(v/1000).toFixed(1)+' km'
export const datum=(y,p)=>mallFloor(p)||({
 '0':'花园地面','-5':'M 商街','-12':'B1 车库','-18.4':'地铁站厅','-20':'B2 观览廊','-29':'地铁站台','-21':'P3','-16.5':'P2',
 '10.2':'10.2 m 步道','18':'云上连廊','32':'32 m 站台','80':'云舱候廊','165':'日轮观景台','95':'海上音台',
 '64':'阅览厅','24.8':'康复花园','28':'四季菜园'
}[y]||y+' m')
export const travel=o=>o.mode==='rail'||o.mode==='water'
export const climb=o=>['steps','belt','stairs'].includes(o.mode)
export const direction=o=>o.to.y>o.from.y?'上行':'下行'
export function tripLeg(o){
 if(o.mode==='walk')return [datum(o.path[0].y,o.path[0]), '步行 '+metres(o.length)]
 if(o.mode==='bridge')return [o.title||'过桥','沿桥面步行 '+metres(o.length)]
 if(o.mode==='lift')return [o.title+(o.id==='E2'?'':' · '+o.id+' 梯'),'电梯至 '+datum(o.to.y,o.to)]
 if(travel(o))return [o.id+' '+o.title,o.origin+' → '+o.target]
 return [o.title+(o.mode==='steps'?'':o.deck===0?' · '+o.key+'口':o.deck>=3?' · '+o.key:''),
  (o.mode==='belt'?'扶梯':'楼梯')+direction(o)+'至 '+datum(o.to.y,o.to)]
}
export function prepareTrip(plan,origin,goal,mode,accessible){
 const legs=plan.legs
 let walk=0,taxi=0,n=0
 for(let o of legs){
  if(!o.path)o.path=[o.from,...o.via,o.to]
  if(!o.path.length)continue
  o.from=o.path[0];o.to=o.path[o.path.length-1]
  o.span=[0]
  let len=0
  for(let i=1;i<o.path.length;i++){
   len+=gap(o.path[i-1],o.path[i])
   o.span.push(len)
  }
  o.length=len
  if(!travel(o)&&o.mode!=='lift')walk+=len
  if(travel(o)){n++;taxi+=Math.round(o.s)}
 }
 return {legs,origin:copy(origin),goal,mode,accessible,walk,taxi,n,cursor:0,delta:0,last:0}
}
function nearest(o,p){
 let best=1e13,k=0,along=0
 for(let i=0;i<o.path.length-1;i++){
  const a=o.path[i],z=o.path[i+1],dx=z.x-a.x,dz=z.z-a.z
  const t=clamp(((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1))
  const d=(p.x-a.x-t*dx)**2+(p.z-a.z-t*dz)**2
  if(d<best){
   k=i;best=d
   along=o.span[i]+t*(o.span[i+1]-o.span[i])
  }
 }
 return {d:Math.sqrt(best),k,along,remain:o.length-along}
}
function pointAlong(o,position){
 const k=o.span.findIndex(a=>a>=position)
 if(k<0)return o.to
 if(k===0)return o.from
 const a=o.path[k-1],b=o.path[k],m=(position-o.span[k-1])/(o.span[k]-o.span[k-1]||1)
 return {x:a.x+m*(b.x-a.x),y:a.y+m*(b.y-a.y),z:a.z+m*(b.z-a.z)}
}
function vehicle(b){
 if(b.coach)return {name:'M1',stop:b.coach.state.stop}
 if(b.highCar){
  const r=b.highCar
  return {name:r.line.id,stop:r.state.time<r.line.window?r.state.end:-1}
 }
 if(b.voyage){
  const r=b.voyage
  return {name:'F1',leg:r.k,stop:r.f.open>.49?r.k+(r.n.s===1?0:1):-1}
 }
 return null
}
export const platformed=b=>!b.motor&&!b.coach&&!b.highCar&&!b.voyage&&!b.pod&&!b.elevatorRun&&!b.idleCab&&b.mode==='walk'
export function supportForTrip(b){
 if(!platformed(b)||atFlight(b.world,b.p.x,b.p.z,b.p.y))return false
 return b.world.floors.some(q=>q.y===b.p.y)
}
function brief(o,goal){
 if(!o)return goal.name
 if(o.mode==='lift')return o.title+(o.id==='E2'?'':' · '+o.id+' 梯')
 if(travel(o))return o.id+' 往'+o.target
 if(o.mode==='bridge')return o.title||'步行过桥'
 if(o.mode==='walk')return goal.name
 return o.title+(o.mode==='belt'?' · 扶梯':' · 楼梯')
}
const nearExit=(p,o)=>match(p,o.to,.088)&&gap(p,o.to)<(o.mode==='bridge'?2.11:1.768)
export function followTrip(b,t){
 const p=b.p,r=t.legs,c=vehicle(b),dest=t.goal
 let i=t.cursor,o=r[i],f=atFlight(b.world,p.x,p.z,p.y,.16)
 const nudge=(line,label,aim=null,remain=0,path=null)=>{
  t.delta=0;t.last=i
  return {line,label,aim,remain,path,step:i}
 }
 const off=()=>{
  if(!supportForTrip(b))return nudge('引路暂候','走到平层后继续')
  return {repath:true,line:'更新路线',label:dest.name,step:i}
 }
 if(b.motor||b.pod||b.mode!=='walk')return {hide:true}
 if(!b.elevatorRun&&!c&&!b.idleCab&&match(p,dest,.14)&&gap(p,dest)<1.98)return {done:true}
 if(c){
  if(o?.mode==='walk'&&travel(r[i+1]||{}))o=r[++i]
  if(!o||!travel(o)||o.id!==c.name)return nudge('乘坐中','离开后重新引路')
  t.cursor=i;t.aboard=true
  if(c.stop===o.j)return nudge('已到 '+o.target,'等门开后走出'+(o.id==='F1'?'船舱':'车厢'))
  if(c.name==='M1'&&b.coach.s!==o.dir)return nudge('当前为反方向','请在下一站下车换向')
  return nudge(o.id+' 乘坐中','在 '+o.target+' 下'+(o.id==='F1'?'船':'车'))
 }
 if(t.aboard){
  t.aboard=false
  if(o&&travel(o)){
   if(gap(p,o.to)>43.02||!match(p,o.to))return off()
   t.cursor=++i;o=r[i]
  }
 }
 if(b.elevatorRun){
  const l=b.elevatorRun
  if(o?.mode==='walk'&&r[i+1]?.mode==='lift')o=r[++i]
  if(o?.mode==='lift'&&l.l.id===o.id){t.cursor=i;t.inLift=true}
  return nudge(l.l.name+' · '+l.stage,'目的层 '+datum(l.to.y,l.to))
 }
 if(t.inLift&&b.idleCab){
  if(o?.mode==='lift'&&match(p,o.to)){
   const q=b.idleCab.q
   if((p.z-q.z)*q.c-(p.x-q.x)*q.s<.814)return nudge('请走出电梯',datum(o.to.y,o.to),{x:q.x-q.s*2.282,y:p.y,z:q.z+q.c*2.282})
  }
 }
 if(t.inLift){
  t.inLift=false
  if(o?.mode==='lift'){
   if(!match(p,o.to,.18))return off()
   t.cursor=++i;o=r[i]
  }
 }
 for(let j=0;j<7&&o;j++){
  const after=r[i+1]
  if(o.mode==='walk'){
   const a=nearest(o,p)
   if(gap(p,o.to)<(after?.mode==='lift'?1.913:after?1.182:1.807)&&match(p,o.to,.215)||
    after&&climb(after)&&(f||!match(p,o.to))&&gap(p,after.from)<6.2&&abs(p.y-after.from.y)<4.432||
    after?.mode==='bridge'&&gap(p,after.from)<5.884&&p.y>0&&p.y<3.33||
    after?.mode==='lift'&&b.idleCab?.l.id===after.id){
    t.cursor=++i;o=after;continue
   }
   if(abs(o.from.y-p.y)>.579||a.d>(o.from.y===0?6.12:3.11))return off()
   const lead=pointAlong(o,a.along+(a.d>1.64?.924:min(5.338,max(1.81,a.remain*.387))))
   const remain=a.remain+a.d
   const q=[lead,...o.path.filter((v,k)=>o.span[k]>a.along+4.66)]
   const zebra=o.roads?.includes(a.k)
   const detail=zebra?'沿横道通过，留意来车':remain>8?'沿线步行  '+metres(remain):'前方 '+metres(remain)
   return nudge(brief(after,dest),detail,lead,remain,q)
  }
  if(o.mode==='lift'){
   if(match(p,o.to)&&gap(p,o.to)<11.241){t.cursor=++i;o=after;continue}
   if(!match(p,o.from)||gap(p,o.from)>10.141)return off()
   return nudge(brief(o,dest),'选层 '+datum(o.to.y,o.to)+' · 按 E',o.from,0,[o.from])
  }
  if(travel(o)){
   if(!match(p,o.from)||gap(p,o.from)>34)return off()
   const near=gap(p,o.from)<2.168
   const door=o.id==='F1'?'栈桥':'车门'
   return nudge(o.id+'  往'+o.target,near?'等'+door+'开启后走入':'到'+(o.id==='F1'?'登船口':'候车区')+'等候',o.from,0,[o.from])
  }
  if(nearExit(p,o)){t.cursor=++i;o=after;continue}
  const a=nearest(o,p)
  if(a.d>6.222)return off()
  if(o.mode==='bridge'){
   const lead=pointAlong(o,a.along+4.822)
   return nudge(o.title||'步行过桥',metres(a.remain)+' · '+brief(after?.mode==='walk'?r[i+2]:after,dest),lead,a.remain,[lead,...o.path.filter((v,k)=>o.span[k]>a.along+4.822)])
  }
  if(p.y<min(o.from.y,o.to.y)-.52||p.y>max(o.from.y,o.to.y)+.52)return off()
  if(match(p,o.to)&&a.remain<6.349&&a.d<5.482){t.cursor=++i;o=after;continue}
  const toward=datum(o.to.y,o.to)
  const side=f?.track===0?'楼梯':f?'扶梯':o.mode==='belt'?'右侧扶梯':'楼梯'
  const start=!f&&match(p,o.from,.055)&&a.along<1.066&&a.d>.585
  const aim=start?o.from:o.to
  const note=f?.track&&Math.sign(f.track)!==Math.sign(o.from.y-o.to.y)?'扶梯反向，请换另一侧':toward
  return nudge(side+direction(o),note,aim,a.remain,[aim,o.to])
 }
 if(gap(p,dest)<2.416&&match(p,dest,.11))return {done:true}
 return off()
}
