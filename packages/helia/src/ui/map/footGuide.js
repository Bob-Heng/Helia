import {planTrips} from './planTrips.js'
import {prepareTrip,followTrip,datum,tripLeg,climb,travel,metres,supportForTrip} from './footTrip.js'
import {min,max,abs,atan2,pi,sin,cos,hypot,round} from '../../core/geo.js'
import {streetPlan} from './guide.js'
import {ports,legs} from '../../transport/ferries/bayline.js'
const $=id=>document.getElementById(id)
const transit={M1:'#186451',N2:'#284f79',F1:'#09758d',S:'#a25422'}
const foot='#11715b'
const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const dest=(c,t,x,z,label,dir,W)=>{
 const width=c.measureText(label).width+26
 const left=min(W-width-7,max(7,x+dir*13-(dir<0?width:0)))
 const top=min(c.canvas.height-45,max(7,z-18))
 c.fillStyle='#fffdf2';c.beginPath();c.roundRect(left,top,width,36,11);c.fill()
 c.fillStyle=t;c.fillText(label,left+13,top+18)
 c.fillStyle='#f9f6eb';c.beginPath();c.arc(x,z,11,0,pi*2);c.fill()
 c.fillStyle=t;c.beginPath();c.arc(x,z,7,0,pi*2);c.fill()
}
function overview(canvas,w,r){
 const bounds=canvas.getBoundingClientRect()
 if(bounds.width>0&&bounds.height>0)canvas.height=round(canvas.width*bounds.height/bounds.width)
 const W=canvas.width,H=canvas.height,c=canvas.getContext('2d')
 const lines=[]
 for(let o of r.legs){
  let pts=o.path
  if(o.mode==='water'){
   const link=legs[o.leg]
   pts=[o.from]
   for(let i=0;i<=56;i++)pts.push(link.at((o.j>o.k?i:56-i)/56*link.L))
   pts.push(o.to)
  }
  if(o.id==='S'&&o.mode==='rail'&&w.highRails?.S){
   const line=w.highRails.S
   const l=w.skyRail.half
   pts=[o.from]
   for(let i=0;i<=116;i++)pts.push(line.at(l*(o.k+i/116)))
   pts.push(o.to)
  }
  lines.push([o,pts])
 }
 const list=lines.flatMap(a=>a[1])
 list.push(r.origin,r.goal)
 const ax=min(...list.map(p=>p.x)),bx=max(...list.map(p=>p.x)),az=min(...list.map(p=>p.z)),bz=max(...list.map(p=>p.z))
 const x=(ax+bx)*.5,z=(az+bz)*.5,k=min(12.14,(W-122)/(bx-ax||1),(H-122)/(bz-az||1))
 const tab=r.origin.y===r.goal.y&&r.goal.y>4?1:r.origin.y===r.goal.y&&r.goal.y<0?2:0
 streetPlan(w,c,{x,z,k},W,H,tab,false)
 const X=p=>W*.5+(p.x-x)*k,Z=p=>H*.5+(p.z-z)*k
 c.fillStyle='rgba(250,247,229,.42)';c.fillRect(0,0,W,H)
 c.lineJoin='round';c.lineCap='round'
 for(let wide of [true,false])for(let [o,pts] of lines){
  c.beginPath()
  for(let p of pts)c.lineTo(X(p),Z(p))
  c.strokeStyle=wide?'#fff8e2':travel(o)?transit[o.id]:o.mode==='lift'||climb(o)?'#974922':foot
  c.lineWidth=wide?15:travel(o)?10:7
  if(travel(o)&&o.id==='F1'&&!wide)c.setLineDash([18,14])
  c.stroke()
  c.setLineDash([])
 }
 c.textBaseline='middle';c.font='600 22px sans-serif'
 for(let o of r.legs)if(o.mode==='lift'||travel(o)){
  c.beginPath();c.arc(X(o.from),Z(o.from),10,0,2*pi)
  c.fillStyle='#fbf9ee';c.fill();c.strokeStyle='#ab6e35';c.lineWidth=5;c.stroke()
 }
 const side=X(r.origin)<=X(r.goal)?-1:1
 dest(c,'#145249',X(r.origin),Z(r.origin),'起点',side,W)
 dest(c,'#97401d',X(r.goal),Z(r.goal),'终点',-side,W)
}
function detail(w,v){
 const entries=$('tripItems'),end=v.goal.name
 entries.replaceChildren()
 function add(tag,title,desc,color,idx=-1){
  const li=document.createElement('li')
  li.style.setProperty('--dot',color)
  const code=document.createElement('b'),name=document.createElement('strong'),descEl=document.createElement('span')
  code.textContent=tag;name.textContent=title;descEl.textContent=desc
  li.append(code,name,descEl);entries.append(li)
  li.dataset.leg=idx
 }
 add('起','当前位置',datum(v.origin.y),foot)
 for(let [idx,o] of v.legs.entries()){
  const [line,note]=tripLeg(o)
  if(o.mode==='walk'&&o.length<3.375)continue
  if(o.mode==='walk')add('步',note,line,foot,idx)
  else add(travel(o)?o.id:o.mode==='lift'?'梯':o.mode==='bridge'?'桥':o.to.y>o.from.y?'上':'下',line,note,transit[o.id]||'#8d592b',idx)
 }
 add('终',end,datum(v.goal.y),'#8b4827')
 const services=v.legs.filter(travel).map(o=>o.id)
 $('tripDistance').textContent=v.walk<1.82?'已在附近':(services.length?services.join(' → ')+'　·　':'')+'步行 '+metres(v.walk)
 $('tripAdvice').textContent=v.walk<1.82?'起点和终点很近。':v.n?'按提示自行进站和上车。走出车门后，引路继续。':v.legs.some(o=>o.mode==='lift')?'走近电梯，按 E 选择提示的楼层。到站开门后自行走出。':'小地图会标出路线。沿途可自由走动，偏离路线时会重新计算。'
 overview($('tripMap'),w,v)
}
export function footGuide(b,ops){
 const search=planTrips(),w=b.world
 let active=null,suggested=null,seq=0,planMode='rail',searching=false,aim=null,rerouteSince=0
 function paint(value){
  $('pathPill').hidden=!value||!!value.hide
  document.body.classList.toggle('hasGuide',!$('pathPill').hidden)
  if(!value||value.hide){b.footLine=null;return}
  $('tripStep').textContent=value.line
  $('tripHint').textContent=value.label
  const t=value.aim,p=b.p
  b.footLine=value.path
  const turn=t?atan2(t.x-p.x,p.z-t.z)+b.yaw:0
  $('turnGuide').hidden=!t||dist(t,p)<.41
  $('turnGuide').style.transform='rotate('+turn+'rad)'
  $('pathPill').classList.toggle('noArrow',$('turnGuide').hidden)
 }
 function stop(){
  active=null;rerouteSince=0;searching=false;seq++
  paint(null)
  $('tripCurrent').hidden=true
 }
 function reset(a){
  active=a;rerouteSince=0;searching=false;seq++
  $('tripCurrent').hidden=!active
 }
 async function ask(p,mode,replan=false){
  const ticket=++seq,origin=b.p.clone(),lift=mode==='lift'
  if(!replan){
   $('tripDistance').textContent='正在寻找路线…'
   $('beginTrip').disabled=true
   $('tripAdvice').textContent=''
   $('tripItems').replaceChildren()
   $('tripMap').style.opacity=.24
   suggested=null
   for(let el of document.querySelectorAll('#footModes button'))el.setAttribute('aria-pressed',String(el.dataset.mode===mode))
  }else{searching=true;paint({line:'正在更新路线',label:p.name})}
  let result
  try{result=await search(origin,p,mode==='walk'?'walk':'rail',lift)}
  catch(ex){console.error('walk',ex);result={error:'file'}}
  if(ticket!==seq)return
  if(replan)searching=false
  if(result.error){
   const why=lift?'这两处之间有必须经过的楼梯。可试用步行或公共交通。':result.error==='file'?'路线图未能读取。请使用支持本地解压的浏览器。':'请走到附近的开阔平层，再尝试规划路线。'
   if(replan){
    stop();ops.say(why)
   }else{
    $('tripDistance').textContent='未找到合适路线'
    $('tripAdvice').textContent=why
    $('tripMap').style.opacity=0
   }
   return
  }
  const route=prepareTrip(result,origin,p,mode,lift)
  if(replan){reset(route);return}
  suggested=route
  $('tripMap').style.opacity=1
  detail(w,route)
  $('beginTrip').disabled=false
  $('beginTrip').textContent=route.walk>1.82||route.legs.length?'开始引路':'返回街景'
 }
 function open(p){
  if(!p||p.tag==='AIR'||!supportForTrip(b)){ops.say('请先回到步行区域');return}
  aim=p
  ops.show('footPanel')
  $('footTarget').textContent='去'+p.name
  $('endTrip').hidden=!active
  ask(p,active?.goal===p?active.mode:planMode)
 }
 function resume(){
  if(!active)return false
  if(supportForTrip(b))open(active.goal)
  else{
   aim=active.goal
   ops.show('footPanel')
   $('footTarget').textContent='去'+aim.name
   $('tripMap').style.opacity=1
   $('endTrip').hidden=false
   $('beginTrip').textContent='继续引路';$('beginTrip').disabled=false
   for(let el of document.querySelectorAll('#footModes button'))el.setAttribute('aria-pressed',String(el.dataset.mode===active.mode))
   suggested=active;detail(w,active)
  }
  return true
 }
 function tick(){
  if(!active||searching)return
  const u=followTrip(b,active)
  if(u.hide){paint(null);return}
  if(u.done){
   ops.say('已到达 '+active.goal.name);stop();return
  }
  if(u.repath){
   const now=performance.now()
   if(!rerouteSince)rerouteSince=now
   if(now-rerouteSince>856&&supportForTrip(b))ask(active.goal,active.mode,true)
   return
  }
  rerouteSince=0;paint(u)
 }
 $('tripCurrent').onclick=resume
 $('showTrip').onclick=resume
 $('tripCancel').onclick=stop
 $('returnAtlas').onclick=()=>ops.map()
 $('beginTrip').onclick=()=>{
  if(!suggested)return
  reset(suggested)
  ops.walk()
  tick()
 }
 $('endTrip').onclick=()=>{stop();ops.dismiss()}
 for(let btn of document.querySelectorAll('#footModes button'))btn.onclick=()=>{
  if(aim&&supportForTrip(b)){planMode=btn.dataset.mode;ask(aim,planMode)}
 }
 return {open,stop,tick,resume,get active(){return active}}
}
