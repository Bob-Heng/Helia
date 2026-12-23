import {roadPalette,gatewayArea,roleOf,parkingName,zoneOf,returnGroup,exitTurns} from '../../transport/roads/roadKey.js'
import {roadNames,garageEntry} from '../../transport/roads/interchange.js'
import {entryDirectory,viaRoad} from '../../transport/roads/tunnelGuide.js'
import {panelFace} from '../signage/wayfinding.js'
import {streetPlan} from './guide.js'
import {min,atan2,cos,sin,pi,hypot} from '../../core/geo.js'
const $=id=>document.getElementById(id)
const runs={W1:['W01','E02'],E1:['W01','E02'],W2:['E07','W03'],E2:['E07','W03'],W3:['W03','N01'],N1:['W03','N01'],N2:['N04','E05'],E3:['N04','E05']}
const area=l=>gatewayArea(l.id)
function overview(canvas,w,active,pick,trip=null){
 const W=canvas.width,H=canvas.height,c=canvas.getContext('2d')
 let k=min((W-96)/2170,(H-67)/1490),cx=W*.492,cz=H*.59
 const exit=trip?.policy.outlet
 const legs=exit?trip.route.edges.slice(trip.route.edges.findIndex(e=>e.portal===exit)):
  trip?.route.edges.filter(e=>e.layer!=='surface')
 if(exit){
  // Fit the actual exit and the streets to the drop-off, leaving room
  // for gate and destination labels on the short Northbank approaches.
  let x=Infinity,z=Infinity,r=-Infinity,b=-Infinity
  for(const e of legs)for(const p of e.curve){
   x=Math.min(x,p.x);z=Math.min(z,p.z);r=Math.max(r,p.x);b=Math.max(b,p.z)
  }
  k=min(2.85,(W-216)/(r-x),(H-162)/(b-z))
  cx=W/2-(x+r)*k/2;cz=H/2-(z+b)*k/2
 }
 streetPlan(w,c,{x:(W/2-cx)/k,z:(H/2-cz)/k,k},W,H,4,false)
 const xy=p=>[cx+k*p.x,cz+k*p.z]
 const line=(pts,col,sz)=>{
  c.beginPath()
  for(let p of pts)c.lineTo(...xy(p))
  c.strokeStyle=col;c.lineWidth=sz;c.stroke()
 }
 const arrow=(a,b,col,sz)=>{
  let [x,y]=xy(b),u=atan2(b.z-a.z,b.x-a.x)
  c.save();c.translate(x,y);c.rotate(u)
  c.beginPath();c.moveTo(sz,0);c.lineTo(-sz,-.625*sz);c.lineTo(-.47*sz,0);c.lineTo(-sz,.625*sz);c.closePath()
  c.lineWidth=2.7;c.strokeStyle='#fefdf3';c.stroke();c.fillStyle=col;c.fill();c.restore()
 }
 c.lineCap='round';c.lineJoin='round'
 const list=w.streets.portals
 const color=l=>l.into?'#216c66':'#915020'
 const sites=[]
 for(let l of list){
  if(trip||!l.into||l.k!==active.k)continue
  const track=list.filter(q=>q.k===l.k)
  const path=w.network.shortest(w.network.incoming[l.k],w.network.outgoing[l.k],e=>e.layer==='tunnel'&&e.kind==='主路')
  for(const q of track){
   const pts=q.samples(0,q.length,2.65)
   line(pts,'#fffdf4',11);line(pts,roadPalette.link.day,6.2)
  }
  for(const e of path)line(e.curve,roadPalette.arterial.day,9)
 }
 if(trip){
  line(legs.flatMap(e=>e.curve),'#fffdf4',exit?17:13)
  for(const e of legs)line(e.curve,e.layer==='surface'?'#236c60':roadPalette[roleOf(e)].day,exit?10:8)
  for(const e of legs)if(e.kind==='换层匝道'){
   const i=Math.floor(e.curve.length*.52)
   arrow(e.curve[i-1],e.curve[i],roadPalette.ring.day,11)
  }
  if(exit){
   const turn=legs.find(e=>e.id===trip.policy.branch)
   const i=turn.curve.length-1
   arrow(turn.curve[i-2],turn.curve[i],'#165548',16)
  }
  const [x,y]=xy(trip.dest)
  line([legs.at(-1).curve.at(-1),trip.dest],'#136552',5)
  c.fillStyle='#115844';c.beginPath();c.roundRect(x-19,y-19,38,38,9);c.fill()
  c.lineWidth=3;c.strokeStyle='#fffdf2';c.stroke()
  c.font='bold 26px Arial';c.textAlign='center';c.fillStyle='white';c.fillText(exit?'终':'P',x,y+9)
 }
 for(let l of list){
  if(exit?l!==active:trip&&!l.into)continue
  let q=l.lip+(l.length-l.lip)*.37
  if(l.k===active.k)arrow(l.at(q),l.at(q+(l.into?3:-3)),color(l),17)
 }
 for(let l of list){
  let [x,y]=xy(l.at(exit?l.lip:l.flat))
  if(exit&&(x<44||y<36||x>W-44||y>H-36))continue
  const selected=l.id===active.id
  const size=selected?30:24,col=color(l)
  c.beginPath();c.roundRect(x-size*1.21,y-size,size*2.42,size*2,11);c.fillStyle=selected?col:'#fffef7';c.fill()
  c.lineWidth=3.5;c.strokeStyle=selected?'#fffef7':col;c.stroke()
  c.font='bold '+(selected?28:23)+'px Arial';c.textAlign='center';c.fillStyle=selected?'white':col
  c.fillText(l.id,x,y+(selected?10:8))
  sites.push({x,y,l})
 }
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height
  const v=sites.find(v=>hypot(v.x-x,v.y-y)<44)
  if(v)pick(v.l)
 }
}
export function gatePosition(l,air=false,walker=null){
 const {t,n}=l.frame(0),centre=l.at((l.flat+l.lip)/2)
 if(air){
  // Place the camera above the clear track, sighting down the open cut.
  const [distance,across,height]={
   W1:[-62,-25,54],W2:[-66,22,58],W3:[-71,8,62],N1:[-65,-6,66],
   N2:[-64,19,68],E1:[-62,6,62],E2:[-68,22,57],E3:[-61,-31,59]
  }[l.id]||[-71,0,68]
  return {x:centre.x+distance*t.x+across*n.x,y:height,z:centre.z+distance*t.z+across*n.z,tx:centre.x-9*t.x,ty:-1.3,tz:centre.z-9*t.z,tag:'AIR'}
 }
 for(let d of [-12,-16,-9,2,8,14])for(let s of [1,-1]){
  const p=l.at(l.flat+d,(l.width*.5+1.624)*s),q=l.at(l.flat+9,0)
  if(walker?.valid(p.x,p.z,0)===null)continue
  return {x:p.x,y:0,z:p.z,tx:q.x,ty:1.622,tz:q.z}
 }
 return gatePosition(l,true)
}
function displayLanes(w,l){
 const canvas=$('lanePreview'),ctx=canvas.getContext('2d')
 const board=w.roadSigns.find(s=>s.stage===(l.into?'inlet':'exit-preview')&&s.label.startsWith(l.id+' '))
 canvas.previousElementSibling.textContent=l.into?'入地后首块选道牌':'出地前选道牌'
 $('directoryMode').hidden=!l.into
 $('parkRouteHint').textContent=l.into?'点楼名预览路线':'点路名试选出地车道'
 if(!board){$('gateDirections').hidden=true;return}
 $('gateDirections').hidden=false
 ctx.setTransform(2,0,0,2,0,0)
 panelFace(ctx,board.board,board.width/board.h)
 canvas.setAttribute('aria-label',board.board.lanes.map(({title,zones,caption,note},i)=>
  (i?'右车道 ':'左车道 ')+(title||zones)+' '+(caption||note)).join('，'))
}
// Each selectable road is a real turn. Complete the ride at a downstream
// stop on this island, keeping the two lanes separate through the fork.
function displayExit(w,l,preview){
 displayLanes(w,l)
 const list=$('zoneDirectory'),buttons=[],net=w.network
 list.replaceChildren()
 const source=net.stops.find(s=>s.code===runs[l.id][0])
 for(const [i,turns] of exitTurns(l).entries()){
  const row=document.createElement('div'),tag=document.createElement('b')
  const lane=i?'右车道':'左车道'
  tag.textContent=lane
  row.append(tag)
  for(const {turn,branch} of turns){
   const btn=document.createElement('button')
   btn.type='button'
   const dir=branch.kind+branch.title
   btn.textContent=dir
   btn.setAttribute('aria-pressed','false')
   const policy={outlet:l.id,branch:branch.id}
   btn.onclick=()=>{
    for(const el of buttons)el.setAttribute('aria-pressed',String(el===btn))
    const stops=net.stops.filter(s=>s.code[0]===l.id[0])
    const cost=s=>net.shortest(branch.b,net.arrivals[s.id],e=>e.layer==='surface'&&!e.coast)
     .reduce((d,e)=>d+e.cost,0)
    const dest=stops.map(s=>({s,t:cost(s)})).sort((u,v)=>u.t-v.t)[0].s
    const route=net.route(source.id,dest.id,policy)
    const ramp=route.itinerary.find(q=>q.edge.portal===l.id)
    const tip=turn===branch?'沿'+lane+'出地，在坡顶路口'+dir+'。':
      '两车道并排左转进入'+turn.title+'。保持'+lane+'，在下一个路口'+dir+'。'
    preview({source,dest,policy,route,at:ramp.start},lane,branch.title,tip)
   }
   buttons.push(btn)
   row.append(btn)
  }
  list.append(row)
 }
 buttons[0].click()
}
function displayFork(w,a,b,preview){
 displayLanes(w,a)
 const list=$('zoneDirectory'),choices=[...$('directoryMode').children]
 function show(via){
  list.replaceChildren()
  const items=[]
  for(const [i,button] of choices.entries())button.setAttribute('aria-pressed',String(i===+via))
  for(const {zone,names} of entryDirectory(a.k,via)){
   const row=document.createElement('div'),tag=document.createElement('b')
   tag.textContent=zone
   const label=document.createElement('span')
   for(const [j,name] of names.entries()){
    const btn=document.createElement('button')
    btn.type='button';btn.textContent=name;btn.setAttribute('aria-pressed','false')
    btn.title='查看从 '+a.id+' 到'+name+'的入库路线'
    const site=w.network.parking.find(s=>s.name===name&&zoneOf(s)===zone)
    items.push(btn)
    btn.onclick=()=>{
     const on=btn.getAttribute('aria-pressed')!=='true'
     for(const q of items)q.setAttribute('aria-pressed',String(on&&q===btn))
     preview(on?site:null,on?j+1:0,tip)
    }
    if(j)label.append('、')
    label.append(btn)
   }
   row.append(tag,label)
   list.append(row)
  }
  const to=viaRoad(a.k)
  const tip=via?
   '走右车道接内环。沿内环到第 '+((to-a.k+4)%4)+' 个出口，向左驶入'+roadNames[to]+'，再靠右进入车库分区。':
   a.k%2?'去车库先走右车道接内环，按分区驶出。左车道直行从 '+b.id+' 到'+area(b)+'。':
   '左车道可在第一处分流。去其他分区请继续直行，留意内环预告。'
  preview(null,0,tip)
 }
 for(const [i,button] of choices.entries())button.onclick=()=>show(!!i)
 show(false)
}
export function gates(w,travel,visit,cut,walker){
 const list=w.streets.portals
 let current=list[0],trip=null
 function pick(l){
  current=l
  const other=list.find(q=>q!==l&&q.k===l.k)
  const a=l.into?l:other,b=l.into?other:l
  if(!l.into){
   displayExit(w,l,(ride,lane,street,tip)=>{
    trip=ride
    $('gateTitle').textContent=l.id+' 双车道出口　→　'+street
    $('gateStreet').textContent=area(l)+' · '+lane+'　终点 '+ride.dest.name
    $('gateDrive').textContent='乘车出地'
    $('gateTip').textContent=tip
    for(const el of $('gateList').children)el.setAttribute('aria-pressed',el.dataset.gate===l.id)
    overview($('gateSheet'),w,l,pick,ride)
   })
   return
  }
  displayFork(w,a,b,(dest,order,tip)=>{
   trip=null
   if(dest){
    const source=w.network.stops.find(s=>s.code===runs[a.id][0])
    const policy={gate:a.id},route=w.network.route(source.id,dest.id,policy)
    const enter=route.itinerary.find(q=>q.edge.portal===a.id&&q.layer==='slope')
    const turns=route.edges.filter(e=>e.kind==='换层匝道').length
    const {k,inside}=garageEntry(dest),zone=zoneOf(dest)
    const length=route.edges.reduce((d,e)=>d+(e.layer==='surface'?0:e.len),0)
    trip={source,dest,route,policy,at:Math.max(0,enter.start-7.4)}
    $('gateTitle').textContent=a.id+' 入口　→　'+parkingName(dest)
    $('gateStreet').textContent=roadNames[a.k]+(turns?' · 内环 · '+roadNames[k]:'')+'　'+(length*.001).toFixed(2)+' km'
    const join=turns?'右道接内环，在第 '+turns+' 个出口向左驶入'+roadNames[k]+'。':''
    const approach=inside?'靠右进入 '+zone:turns?'靠右进入 '+returnGroup(k)+' 区，穿过该区后汇回主路，向左进入 '+zone:'从左车道分流到 '+zone
    tip=join+approach+'，在第 '+order+' 个车库'+(inside?'右':'左')+'转入库。'
   }else{
    $('gateTitle').textContent=a.id+' 入口　→　'+b.id+' 出口'
    $('gateStreet').textContent=roadNames[l.k]+'　'+area(a)+' 至 '+area(b)+' · 全程双车道'
   }
   $('gateTip').textContent=tip
   $('gateDrive').textContent=dest?'乘车入库':'乘车通过'
   const active=trip?a:l
   for(const el of $('gateList').children)el.setAttribute('aria-pressed',el.dataset.gate===active.id)
   overview($('gateSheet'),w,active,pick,trip)
  })
 }
 for(let l of list){
  const b=document.createElement('button')
  b.dataset.gate=l.id
  if(l.k%2)b.dataset.north='1'
  b.innerHTML='<b>'+l.id+'</b><strong>'+l.name+'</strong><small>'+area(l)+' · '+(l.into?'入岛':'出地')+'</small>'
  b.onclick=()=>pick(l);$('gateList').appendChild(b)
 }
 const activeGate=()=>trip?.policy.gate?list.find(l=>l.id===trip.policy.gate):current
 $('gateWalk').onclick=()=>visit(gatePosition(activeGate(),false,walker))
 $('gateFly').onclick=()=>visit(gatePosition(activeGate(),true))
 $('gateCut').onclick=()=>cut(2)
 $('gateDrive').onclick=()=>{
  if(trip){travel(trip.source,trip.dest,trip.at,trip.policy);return}
  const [a,b]=runs[current.id].map(code=>w.network.destinations.find(v=>v.code===code))
  const route=w.network.route(a.id,b.id,'portal')
  const on=route.itinerary.find(p=>p.edge.portal===current.id&&p.layer==='slope')
  travel(a,b,Math.max(0,(on?.start??0)-(current.into?7.4:5.8)),'portal')
 }
 function show(id){
  const on=!!id
  $('journey').hidden=on;$('gateLayout').hidden=!on
  $('toGates').textContent=on?'回到选线':'查看出入口'
  $('toGates').setAttribute('aria-expanded',on)
  if(on)pick(list.find(l=>l.id===id)||current)
 }
 $('toGates').onclick=()=>show($('gateLayout').hidden)
 return show
}
