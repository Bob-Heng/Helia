import {roleOf,roadPalette,parkingName} from '../../transport/roads/roadKey.js'
import {destinationOrder} from '../../transport/roads/interchange.js'
import {gates} from './roadLook.js'
import {milestones,platformPose} from '../../transport/driving/journey.js'
import {streetPlan} from './guide.js'
import {min,max,clamp} from '../../core/geo.js'
const $=id=>document.getElementById(id)
const lines=[
 ['W01','N01','盐湾大桥','西埠 · 北岸','surface'],
 ['N05','E01','星港桥','北岸 · 东洲','surface'],
 ['W05','E05','南湾大桥','西埠 · 东洲','surface'],
 ['E07','W03','潮间 · 灯船里','镜湾路 · W2 出','fast'],
 ['N04','E05','光穹 · 庭兰','会展东路 · E3 出','fast'],
 ['W01','C2','缆车街 · 千叶市集','C区入库']
]
const ptName=(n)=>n.zone||'中央岛'
function lineMap(canvas,w,drive,a,b){
 const c=canvas.getContext('2d'),W=canvas.width=1190,H=canvas.height=730
 const path=drive.pts
 let left=1e4,right=-1e4,low=left,high=right
 for(let p of path){left=min(left,p.x);right=max(right,p.x);low=min(low,p.z);high=max(high,p.z)}
 let k=min((W-131)/(right-left+92),(H-121)/(high-low+92),2.3)
 let x=(left+right)/2,z=(low+high)/2
 streetPlan(w,c,{x,z,k},W,H,4,false)
 const xy=p=>[W/2+(p.x-x)*k,H/2+(p.z-z)*k]
 c.lineCap=c.lineJoin='round'
 function track(pts,width,col){
  c.beginPath()
  for(let p of pts)c.lineTo(...xy(p))
  c.strokeStyle=col;c.lineWidth=width;c.stroke()
 }
 track(path,15,'#fffdf4')
 for(let edge of drive.edges){
  const key=roleOf(edge)
  track(edge.curve,key==='ring'?11.2:key==='arterial'?9.6:7.8,roadPalette[key]?.day||'#096458')
 }
 for(let leg of w.streets.portals){
  if(!drive.edges.some(e=>e.portal===leg.id))continue
  let [u,v]=xy(leg.at(leg.lip))
  c.fillStyle='#1e4643';c.beginPath();c.roundRect(u-30,v-20,60,40,9);c.fill()
  c.font='bold 23px sans-serif';c.textAlign='center';c.fillStyle='white';c.fillText(leg.id,u,v+8)
 }
 c.textAlign='center'
 for(let [p,title] of [[a,'起'],[b,'终']]){
  let [u,v]=xy(p)
  c.fillStyle=title==='起'?'#106959':'#a34c23';c.strokeStyle='#fffbf0';c.lineWidth=5
  c.beginPath();c.arc(u,v,23,0,Math.PI*2);c.fill();c.stroke()
  c.font='bold 22px sans-serif';c.fillStyle='#fffef1';c.fillText(title,u,v+8)
 }
}
export function chooseLine(w,open,travel,walk,visit,cut,walker,driveCar,startGuidance){
 const showGates=gates(w,travel,visit,cut,walker)
 const set=w.network.destinations,from=$('journeyFrom'),to=$('journeyTo')
 const find=code=>set.find(v=>v.code===code)
 const label=obj=>obj.street?obj.code+'　'+obj.name:parkingName(obj)
 const ordered=[...set].sort(destinationOrder)
 for(let select of [from,to]){
  for(let key of ['西埠','北岸','东洲','芦湾','中央岛']){
   const group=document.createElement('optgroup');group.label=key==='中央岛'?'中央岛 · 地下车库':key
   for(let v of ordered)if(ptName(v)===key)group.appendChild(new Option(label(v),v.code))
   select.appendChild(group)
  }
 }
 let start,dest,drive,policy='surface',navMode=policy
 function showChoices(key,selected,available){
  const controls=$(key)
  controls.hidden=!available
  for(const b of controls.children)b.setAttribute('aria-pressed',String(b.dataset.policy===selected))
 }
 for(const b of $('journeyPolicy').children)b.onclick=()=>{policy=b.dataset.policy;update()}
 for(const b of $('evPolicy').children)b.onclick=()=>{navMode=b.dataset.policy;preview()}
 function update(){
  if(from.value===to.value)to.value=from.value==='W01'?'N01':'W01'
  start=find(from.value);dest=find(to.value)
  showChoices('journeyPolicy',policy,start.street&&dest.street)
  drive=w.network.route(start.id,dest.id,policy)
  lineMap($('journeyMap'),w,drive,start,dest)
  const total=Math.round(drive.L),min=Math.floor(total/60),sec=total%60
  $('distance').textContent=(drive.length*.001).toFixed(2)+' km  ·  '+min+' 分 '+String(sec).padStart(2,'0')+' 秒'
  const tags=$('roadLegs')
  tags.replaceChildren()
  for(let bit of milestones(drive)){
   const b=document.createElement('button');b.textContent=bit.title
   b.onclick=()=>travel(start,dest,bit.time,policy)
   tags.append(b)
  }
  $('jumpLabel').hidden=tags.children.length===0
  for(let b of $('lines').children)b.setAttribute('aria-pressed',String(b.dataset.pair===from.value+to.value&&(!b.dataset.mode||policy===b.dataset.mode)))
 }
 function pick(start,end){from.value=start;to.value=end;update()}
 for(let [a,b,name,label,mode] of lines){
  if(!find(a)||!find(b))continue
  const btn=document.createElement('button');btn.dataset.pair=a+b
  btn.innerHTML='<strong>'+name+'</strong><small>'+label+'</small>'
  if(mode)btn.dataset.mode=mode
  btn.onclick=()=>{if(mode)policy=mode;pick(a,b)};$('lines').appendChild(btn)
 }
 from.onchange=to.onchange=update
 $('reverse').onclick=()=>pick(to.value,from.value)
 $('rideNow').onclick=()=>travel(start,dest,0,policy)
 $('driveNow').onclick=()=>driveCar(start,dest,policy)
 $('tideLift').onclick=()=>driveCar(find('B3'))
 const destination=$('evTarget')
 destination.replaceChildren(...Array.from(to.childNodes,c=>c.cloneNode(true)))
 function preview(){
  const u=walker.motor,goal=find(destination.value)
  if(!u||!goal)return
  const g=u.g,e=u.edge||g.bays.get(u.site?.id)
  showChoices('evPolicy',navMode,goal.street&&e&&e.layer==='surface')
  const edges=e?g.allFrom(e,g.routeTo(goal,navMode)).slice():[]
  if(edges[0]&&u.near){
   let item=edges[0],d=u.near.s
   const curve=[u.p,...item.sections.filter(v=>v.start>d+.1).map(v=>v.p),item.curve.at(-1)]
   edges[0]={...item,curve,len:max(0,item.len-d)}
  }
  const legs=edges.reduce((a,b)=>a+b.len,0)
  if(edges.length)lineMap($('routeSheet'),w,{edges,pts:edges.flatMap(e=>e.curve)},u.p,goal)
  $('routeSheet').hidden=!edges.length
  $('navLength').textContent=legs?'当前车位　→　'+goal.name+'　·　'+(legs*.001).toFixed(2)+' km':u.p.y===-16.5||u.p.y===-21?'请先乘车辆升降机返回 P1 出库层':'请先驶入行车道'
  $('navApply').disabled=!u.near
 }
 destination.onchange=preview
 $('navApply').onclick=()=>{policy=navMode;startGuidance(find(destination.value),navMode)}
 $('navClear').onclick=()=>startGuidance(null)
 $('walkStop').onclick=()=>walk(start)
 $('skyStop').onclick=()=>walk(dest,true)
 return (code,target,gate)=>{
  if(walker.motor?.carriage)return
  if(walker.motor&&!code&&!target&&!gate){
   const u=walker.motor
   navMode=u.routePolicy||policy
   destination.value=u.goal?.code||(u.site?.code==='W01'?'C2':'W01')
   preview();open('navPanel')
   return
  }
  showGates(gate)
  pick(find(code)?code:from.value||'W01',find(target)?target:to.value||'N01')
  open('drivePanel')
 }
}
export function stopPose(s,above=false){
 if(above)return {x:s.x-22,y:121,z:s.z+99,tx:s.x,ty:0,tz:s.z,tag:'AIR'}
 return platformPose(s)
}
export function drivingStatus(r,p){
 const note=Math.ceil(r.duration-r.elapsed)+' 秒'
 if(!r.drive)return '内环'
 let leg=r.drive.segment(r.elapsed),e=leg.edge
 let stage=leg.layer==='surface'?'地面':e.portal?e.portal:leg.kind==='换层匝道'?'匝道':e.k%2?'B2':'B1'
 const label=leg.title||leg.kind
 return (label.startsWith(stage+' ')?'':stage+'　')+label+'　·　'+note
}
