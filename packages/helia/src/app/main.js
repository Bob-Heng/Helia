import {legend,parkingName} from '../transport/roads/roadKey.js'
import {roadNames,locate,ringOffset} from '../transport/roads/interchange.js'
import {mallFloor} from '../world/layout/mallPlan.js'
import {footGuide} from '../ui/map/footGuide.js'
import {sitAtBay,ferryLabel} from '../transport/ferries/waterbus.js'
import {wheelControl,podTime,podCaption} from '../transport/walking/haloRide.js'
import {waitingFor,tapWait,passageTime} from '../transport/walking/timeLapse.js'
import {sitHigh,highStatus} from '../transport/rail/elevatedLine.js'
import {deckBrowser,stationContext} from '../ui/map/stationChart.js'
import {showCar,walkToCar,offerCar,boardCar,carAction,carLabel,navigation} from '../transport/driving/selfDrive.js'
import {atFlight,stationPose} from '../transport/rail/stationMap.js'
import {requestFloor,labelAt} from '../transport/walking/elevators.js'
import {railStatus,stationClock,sitInCar,leaveGuide} from '../transport/rail/continuousRail.js'
import {notebook} from '../ui/notebook/notebook.js'
import {chooseLine,stopPose,drivingStatus} from '../ui/map/motorway.js'
import {angleFor} from '../world/venues/journal.js'
import {streetMoment} from '../cinema/moments.js'
import {carAtFrame,arriveByFilm,trainAtFrame} from '../cinema/bookmarks.js'
import {createDetail} from '../rendering/gallery.js'
import {media} from '../rendering/media.js'
import {makeRenderer} from '../rendering/render.js'
import {buildVisitorWorld} from '../world/world.js'
import {grade,initialGrade,rememberGrade,yieldUI} from '../rendering/quality.js'
import {levels} from '../world/layout/plan.js'
import {places,stationAt,metroIds} from '../world/layout/destinations.js'
import {V,clamp,mix,sin,cos,pi,hypot,abs,max,min,round} from '../core/geo.js'
import {Walker,levelName} from '../transport/walking/walk.js'
import {drawMap,minimap,mapLevel} from '../ui/map/guide.js'
import {soundscape} from '../audio/audio.js'
const $=id=>document.getElementById(id),all=s=>Array.from(document.querySelectorAll(s))
const icons={
 play:'M5 4q0-1 1.4-.52l13 7.62q1.3.9 0 1.8l-13 7.62Q5 21 5 20z',
 route:'M5 4h13a3 3 0 0 1 0 6H7a4 4 0 0 0 0 8h12m-4-4 4 4-4 4',
 arrow:'M3 12h17m-7-7 7 7-7 7',back:'M21 12H4m7-7-7 7 7 7',
 map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
 fly:'M3 11 21 3l-8 18-2-8-8-2Z M11 13 21 3',walk:'M14 5a1.5 1.5 0 1 0-.1 0M7 13l1-4 4-2 3 5 4 1M12 8l-1 6 4 3 1 5m-6-8-1 4-4 3',
 sun:'M12 7a5 5 0 1 0 .01 0M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5',
 dusk:'M3 18h18M6 21h12M6 15a6 6 0 1 1 12 0M12 3v3M3 7l2 2m16-2-2 2M1 14h2m18 0h2',
 moon:'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z',
 expand:'M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6',settings:'M3 6h9m5 0h4M3 18h4m5 0h9M3 12h2m5 0h11M12 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M5 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M7 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 sound:'M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14',mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
 x:'M6 6l12 12M6 18 18 6',up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7'
}
function icon(el,i){el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[i]+'"/></svg>'}
all('[data-icon]').forEach(el=>icon(el,el.dataset.icon))
let qa=new URLSearchParams(location.search).has('qa')
const canvas=$('city')
let selected=initialGrade(),assets=null,storeOK=true,applyGrade=null
let interrupted=false,restoreView=null,resetInput=null,contextLost=false,lossId=0
function progress(value,label){
 if(label&&$('status').textContent!==label)$('status').textContent=label
 $('loadbar').style.setProperty('--fraction',Math.max(.014,Math.min(value,1)))
 $('loadbar').setAttribute('aria-valuenow',Math.round(value*100))
}
function syncGrade(){
 for(const button of all('[data-start],[data-q]')){
  const on=+(button.dataset.start??button.dataset.q)===selected.q
  button.classList.toggle('active',on)
  button.setAttribute('aria-pressed',String(on))
 }
 const note=(assets&&assets!==selected?' 贴图精度在下次打开时更新。':'')+(storeOK?'':' 这次选择仅在当前页面生效。')
 $('qualityHint').textContent=selected.hint+note
 $('bootHint').textContent=selected.hint+note
}
function choose(q){
 selected=grade(q)
 storeOK=rememberGrade(selected)
 syncGrade()
 applyGrade?.(selected)
}
syncGrade()
all('[data-start],[data-q]').forEach(e=>e.onclick=()=>choose(+(e.dataset.start??e.dataset.q)))
$('restartLow').onclick=()=>{
 const url=new URL(location.href)
 if(rememberGrade(grade('low')))url.searchParams.delete('quality')
 else url.searchParams.set('quality','low')
 if(url.href===location.href)location.reload()
 else location.replace(url.href)
}
function block(message,loading=false){
 interrupted=true;resetInput?.()
 $('fade').style.opacity='0'
 $('loading').classList.remove('done')
 $('bootOptions').hidden=true
 $('loadbar').hidden=!loading
 $('restartLow').hidden=loading
 $('status').textContent=message
}
function fail(e){
 console.error(e)
 block('三维画面暂时无法显示。可用低画质重试，或在启用硬件加速的 Chrome 或 Edge 中打开。')
}
function done(){
 interrupted=false
 if($('loading').contains(document.activeElement))document.activeElement.blur()
 progress(1)
 $('loading').classList.add('done')
}
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault()
 contextLost=true;lossId++
 block('显卡连接中断。正在等待恢复，当前位置已保留。')
})
canvas.addEventListener('webglcontextrestored',()=>{
 contextLost=false
 const token=lossId
 // Three must finish reinitialising its own GL state before any uploads.
 setTimeout(()=>{
  if(token!==lossId||!restoreView)return
  restoreView(token).catch(err=>{if(token===lossId)fail(err)})
 },0)
})
async function boot(){
 const check=()=>{if(lossId||contextLost)throw Error('WebGL context was lost at startup')}
 let stamp=0
 const stage=async(value,label,force=false)=>{
  check()
  if(!force&&performance.now()-stamp<22)return
  progress(value,label)
  await yieldUI(true)
  stamp=performance.now()
 }
 await stage(.013,'铺设街巷与花园',true)
 const w=await buildVisitorWorld(n=>stage(.39*n,n<.32?'铺设街巷与花园':n<.7?'连接海湾与车站':'布置商场与街区'))
 assets=selected
 await stage(.4,'载入石材、木纹与天空',true)
 const maps=await media(assets,n=>progress(.4+.055*n))
 await stage(.46,'整理街道与建筑轮廓',true)
 const view=makeRenderer(w,canvas,maps,{profile:assets,staged:true}),cam=view.camera,b=new Walker(w),audio=soundscape(),body=document.body
 applyGrade=p=>{if(!interrupted)view.resize(innerWidth,innerHeight,p.q)}
 applyGrade(selected)
 let detail=null,decoding=null
 function hydrate(report){
  if(detail||decoding)return decoding
  decoding=createDetail(w,view,report).then(value=>{
   detail=value
   if(detail&&!view.profile.people)detail.release()
  }).catch(error=>console.warn('近景模型载入失败，保留基础模型',error)).finally(()=>{decoding=null})
  return decoding
 }
 await stage(.54,'布置橱窗与街头居民',true)
 await hydrate(f=>stage(.54+.078*f))
 await stage(.62,'绘制街牌与站内导视',true)
 await view.prepare(f=>stage(.62+.34*f,f>.73?'准备街景光影':'绘制街牌与站内导视'))
 await stage(.97,'打开城市',true)
 check()
 let lensEntry=null
 let mode='cover',section=0,slide=0,light=0,paused=qa,clock=0,last=performance.now(),secTheta=.44,secPhi=.69,secDist=670,secCentre=V(0,-10,0),oldMode='cover'
 let hintTime=0,toastTimer,timer,showing=false,map,actionKey='',lastDraw=0,lastHUD=0,turn=0,tilt=0,drag=null,keys={},joystick={x:0,z:0,y:0},sensitivity=1,dirty=true,coverT=0
 const timeLabels=['晴昼','霞光','夜幕']
 function toast(msg){
  clearTimeout(toastTimer);$('toast').textContent=msg;$('toast').classList.add('show')
  toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2350)
 }
 function hints(msg){
  $('hints').textContent=msg;$('hints').style.opacity=1;hintTime=clock+8
 }
 function release(){
  if(document.pointerLockElement)document.exitPointerLock()
  keys={};drag=null;fingers.clear();turn=tilt=0
  joystick.x=joystick.y=joystick.z=0;$('joystick').firstElementChild.style.transform=''
 }
 function state(m){
  if(m!=='walking')b.lapse=null
  mode=m;body.className=m;dirty=true;release()
  clearTimeout(toastTimer);$('toast').classList.remove('show')
  body.classList.toggle('flying',b.mode==='fly')
  body.classList.toggle('riding',b.mode==='ride')
  body.classList.toggle('onRoad',m==='walking'&&(b.ride?.type==='road'||!!b.motor))
  body.classList.toggle('motor',m==='walking'&&!!b.motor)
  body.classList.toggle('onTrain',m==='walking'&&b.ride?.type==='metro')
  body.classList.toggle('seated',m==='walking'&&!!(b.ride?.desk||b.ride?.recital))
  body.classList.toggle('observing',m==='walking'&&!!b.ride?.scope)
  if(m!=='section')section=0
  if(m==='cover'){coverT=0;clock=0}
  icon($('fly').firstElementChild,b.mode==='fly'?'walk':'fly')
  const verb=b.mode==='fly'?'落地':'飞行'
  $('fly').querySelector('span').textContent=verb
  $('fly').title=verb+' (F)';$('fly').setAttribute('aria-label',verb)
  actionKey='';$('actions').replaceChildren()
 }
 let bookRoom
 function dismissBook(){
  if(showing&&!$('notebook').hidden){
   bookRoom?.leave()
   audio.screening(false)
   $('notebook').hidden=true
   $('chrome').inert=false
  }
 }
 function close(){
  dismissBook()
  $('dialog').hidden=true;showing=false;release();dirty=true
 }
 function dialog(id){
  if(id==='notebook'){audio.screening(true);$('chrome').inert=true}
  else dismissBook()
  body.classList.remove('hiddenUI');showing=true;release()
  for(let p of all('.panel'))p.hidden=p.id!==id
  $('dialog').hidden=false;$(id).scrollTop=0
  $('dialog').querySelector('.panel:not([hidden]) .close').focus({preventScroll:true})
 }
 function fade(fn){
  if(qa){fn();return}
  clearTimeout(timer)
  $('fade').style.opacity='1'
  timer=setTimeout(()=>{
   try{fn();dirty=true}
   catch(e){fault(e)}
   finally{timer=setTimeout(()=>$('fade').style.opacity='0',90)}
  },175)
 }
 function focusWalk(){
  state('walking')
  hints(b.mode==='fly'?'WASD 飞行　·　空格升高　·　C 降低　·　F 落地':'WASD 移动　·　拖动环视　·　点击锁定鼠标　·　H 隐藏界面')
 }
 function settle(take,base=false,framed=false){
  lensEntry=null
  if(!take)return
  clock=take.t
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
  if(base)lensEntry={start:clock,fov:take.lens,hold:take.hold,base:b.p.clone()}
  else if(framed&&cam.aspect>1.16)lensEntry={start:clock,fov:take.lens}
 }
 function warp(p){
  foot.stop()
  close();fade(()=>{
   b.go(p)
   const story=p?.moment?streetMoment(b,p.moment):null
   settle(story,true)
   if(story)changeLight(story.light)
   focusWalk()
   refreshHUD()
  })
 }
 function openStation(){
  const context=mode==='walking'&&stationContext(b)
  if(!context){openMap();return}
  const {p,level,gate}=context
  $('stationTitle').textContent=w.metro.stops[p.k].name+'站'
  dialog('stationPanel')
  deckBrowser($('stationPlanner'),w,p,level,gate,b)
 }
 function openMap(){
  const tab=mode==='cover'?0:mode==='section'?[0,2,4,3][section]:mapLevel(b)
  $('hereStation').hidden=!(mode==='walking'&&stationContext(b))
  dialog('mapPanel');map.show(tab)
 }
 const foot=footGuide(b,{show:dialog,say:toast,dismiss:close,map:openMap,walk:()=>{
   close()
   if(mode!=='walking')state('walking')
   hintTime=0;dirty=true;refreshHUD()
 }})
 map=drawMap(b,warp,foot.open)
 function changeLight(v){
  light=v;view.time(v);dirty=true;icon($('day'),['sun','dusk','moon'][v])
  all('[data-light]').forEach(e=>e.classList.toggle('active',+e.dataset.light===v))
 }
 function settings(){
  syncGrade()
  all('[data-light]').forEach(e=>e.classList.toggle('active',+e.dataset.light===light))
  dialog('preferences')
 }
 let fullRoad=false,showPins=true,roadPins=[]
 function fitRoad(full){
  fullRoad=full
  secTheta=full?.02:.16;secPhi=full?1.46:1.264
  const aspect=max(1.07,cam.aspect)
  secDist=full?max(innerHeight<540?2210:1880,2320/aspect):max(793,982/aspect)
  secCentre.set(0,-13,full?-139:0)
  $('fitRoad').textContent=full?'中央岛':'全路网'
  dirty=true
 }
 $('fitRoad').onclick=()=>fitRoad(!fullRoad)
 $('tagRoad').onclick=()=>{
  showPins=!showPins
  $('tagRoad').setAttribute('aria-pressed',String(showPins));dirty=true
 }
 function projectPins(){
  const box=$('roadPins')
  box.hidden=!showPins
  if(!showPins)return
  if(!roadPins.length){
   const add=(name,pos,role)=>{
    const el=document.createElement('span'),stem=document.createElement('i')
    el.textContent=name;el.className=role;box.append(stem,el)
    roadPins.push({el,pos,role,stem})
   }
   for(const m of w.streets.portals)add(m.id+(m.into?' 入':' 出'),m.at(m.lip,0,0),m.into?'inlet':'outlet')
   for(const l of w.streets.spans)add(l.name,l.at(l.length*.5,0,1),'span')
   for(const p of w.network.parking)add(parkingName(p),V(p.x,-8,p.z),'bay')
   for(const z of ['A','B','C','D']){
    const rows=w.network.parking.filter(p=>p.code[0]===z)
    add(z+'区',V(rows.reduce((t,p)=>t+p.x,0)/rows.length,-8,rows[0].z),'zone')
   }
   add('内环',locate(0,0,ringOffset+19),'ring')
   for(const [i,name] of roadNames.entries())add(name,locate(i,i%2?-216:-266,-19),'arterial')
  }
  const used=[],q=V(),W=innerWidth,H=innerHeight
  const controls=all('#home,header nav,#sectionTitle,.cutbar,#roadScope').map(e=>e.getBoundingClientRect())
  // Prefer the geographic anchor. If it is occupied, use a short leader
  // to a free space, keeping both the marker and the buttons legible.
  const offsets=[[0,0],[0,-24],[0,24],[-38,-22],[38,-22],[-38,22],[38,22],[0,-46],[0,46],[-56,0],[56,0],[-55,-38],[55,-38],[-55,38],[55,38]]
  const compact=secDist>1210||(W<592||H<438)&&secDist>660
  for(const {el,pos,role,stem} of roadPins){
   q.copy(pos).project(cam)
   const x=(q.x+1)*W*.5,y=(1-q.y)*H*.5
   const small=role==='bay',route=role==='ring'||role==='arterial'
   const gap=small?el.textContent.length*11.7+8:role==='zone'?32:role==='span'?65:route?role==='ring'?38:69:50
   const omit=q.z>1||q.z< -1||x<2||x>W-2||y<3||y>H-3||
    (role==='zone'&&!compact)||(route&&(secDist>1330||secDist<320||W<590))||(small&&compact)
   let at
   if(!omit)for(const [dx,dy] of offsets){
    const X=round(x+dx),Y=round(y+dy)
    if(X<gap*.55||X>W-gap*.55||Y<16||Y>H-16)continue
    if(controls.some(r=>X+gap*.5>r.left-5&&X-gap*.5<r.right+5&&Y>r.top-15&&Y<r.bottom+15))continue
    if(used.some(([u,v,w,r])=>abs(X-u)<(gap+w)*.5+4&&abs(Y-v)<(r==='zone'&&role==='zone'?18:22)))continue
    at=[X,Y,gap,role];break
   }
   el.hidden=!at
   stem.hidden=!at||abs(x-at[0])+abs(y-at[1])<2
   if(!at)continue
   used.push(at)
   el.style.transform='translate('+at[0]+'px,'+at[1]+'px) translate(-50%,-50%)'
   if(!stem.hidden){
    const dx=at[0]-x,dy=at[1]-y
    stem.style.width=Math.hypot(dx,dy)+'px'
    stem.style.transform='translate('+round(x)+'px,'+round(y)+'px) rotate('+Math.atan2(dy,dx)+'rad)'
   }
  }
 }
 function cut(n){
  close()
  if(mode!=='section')oldMode=mode
  state('section');section=n;secTheta=n===3?.13:.5;secPhi=.89;secDist=n===3?1040:n===1?790:1015;secCentre.set(n===3?0:21,[0,-5,-13,-29][n],n===3?72:37)
  $('roadPins').hidden=$('roadScope').hidden=n!==2
  if(n===2)fitRoad(false)
  $('where').textContent=['','商业夹层','道路与车库','潮汐线'][n];$('elevation').textContent='剖视  /  '+['','−5 m','−12 m  ·  −20 m','−29 m'][n]
  const title=$('sectionTitle')
  title.classList.remove('routeLegend')
  const help=matchMedia('(pointer:coarse)').matches?'双指缩放':'拖动旋转，滚轮缩放'
  if(n===2){
   legend(title,true)
   const hint=document.createElement('small')
   hint.textContent=help;title.append(hint)
  }else title.textContent=(n===1?'四个露天采光庭院贯通商街':'六座车站连接西埠、中央岛与东洲')+'　·　'+help
  all('[data-cut]').forEach(e=>e.classList.toggle('active',+e.dataset.cut===n))
 }
 function leaveCut(){state(oldMode);if(oldMode==='walking')refreshHUD()}
 function fly(){
  if(b.motor||b.elevatorRun||b.mode==='ride'||mode!=='walking')return
  b.fly();focusWalk()
 }
 function takeWheel(unit,dest,policy){
  lensEntry=null
  if(!boardCar(b,unit,dest,policy)){toast('走近岛行车的侧门，按 E 上车');return}
  audio.chime();state('walking');refreshHUD()
 }
 function doAction(a){
  if(!a)return
  if(a.type==='seed'){w.seedBox.move(a.amt,clock);dirty=true;refreshHUD();return}
  if(a.type==='wheel'){takeWheel(a.unit);return}
  if(a.type==='guideCar'){openRoad();return}
  if(b.motor&&carAction(b,a.type)){dirty=true;refreshHUD();return}
  if(a.type==='leaveGuide'){
   const tm=leaveGuide(b)
   if(tm!==undefined){clock=tm;lensEntry=null;state('walking');refreshHUD()}
   return
  }
  if(a.type?.startsWith('pod')){wheelControl(b,a);refreshHUD();return}
  if(a.type==='skipWait'){const msg=tapWait(b);if(msg)toast(msg);refreshHUD();return}
  if(a.type==='deckSeat'){sitAtBay(b,a);refreshHUD();return}
  if(a.type==='highSeat'){sitHigh(b,a);refreshHUD();return}
  if(a.type==='coachSeat'){sitInCar(b,a);refreshHUD();return}
  if(a.type==='lift'){
   const l=a.l
   $('choiceName').textContent=l.name+' · 电梯'
   $('choices').replaceChildren()
   for(let y of l.levels){
    const level=l.directory?.find(o=>o.y===y)||levels.find(o=>o.y===y),btn=document.createElement('button')
    btn.innerHTML='<b>'+level.code+'</b>'+level.title+'<small>'+(y===b.p.y?'当前层':(y>0?'+':'')+y+' m')+'</small>'
    btn.disabled=y===b.p.y;btn.onclick=()=>{
     close()
     if(!requestFloor(b,l,y)){toast('请走近电梯门，再选择楼层');return}
     lensEntry=null;audio.chime();state('walking');refreshHUD();hintTime=0
    }
    $('choices').appendChild(btn)
   }
   dialog('choice')
  }else if(a.type==='pattern'){
   const pattern=w.swatch.advance(a.direction,clock)
   if(pattern)toast('春水染坊　·　'+pattern)
   dirty=true;refreshHUD()
  }else if(a.type==='tide'||a.type==='tideReset'){
   let q=w.tideGauge
   if(a.type==='tideReset')q.reset()
   else{
    if(q.start===null)toast('24 秒看一次潮汐　浮标带动纸筒上的记录笔')
    q.play(clock)
   }
   dirty=true;refreshHUD()
  }else if(a.type==='directory'){
   dialog('mapPanel')
   $('hereStation').hidden=!stationContext(b)
   map.directory(a.q)
  }else if(a.type==='dispatch'){
   openRoad(a.start.code)
  }else if(a.type==='nextRoad'){
   let r=b.ride,next=r?.landmarks?.find(p=>p.time>r.elapsed+1)
   if(!r?.drive)return
   if(!next)next={time:0,title:r.title}
   fade(()=>{if(b.ride!==r)return;r.elapsed=next.time;r.turn=0;r.pitch=0;b.reserveRoad(r);b.advance(0);refreshHUD();toast(next.title)})
  }else if(a.type==='windshield'&&b.ride?.type==='road'){
   b.ride.panorama=!b.ride.panorama
   b.ride.turn=b.ride.pitch=0;b.advance(0);dirty=true;refreshHUD()
  }else if(a.type==='read'){
   b.ride.read=!b.ride.read;dirty=true;refreshHUD()
   if(b.ride.read&&cam.aspect<1.12){
    b.ride.pan=-1;toast('左右拖动，查看图文两页')
   }
  }else if(a.type==='page'){
   b.ride.desk.turn(b.ride.elapsed);dirty=true
  }else if(a.type==='recital'){
   audio.prepare()
   close();fade(()=>{b.startRide(a);w.recital.seek(clock);state('walking');refreshHUD()})
  }else if(a.type==='replay'){
   audio.prepare()
   b.ride.serial++;w.recital.seek(clock);dirty=true
  }else if(a.type==='keys'){
   fade(()=>{
    const r=b.ride
    if(!r?.recital)return
    r.closeup=!r.closeup;r.turn=0;r.pitch=0;b.advance(0);refreshHUD();dirty=true
   })
  }else if(a.type==='scope'||a.type==='desk'){
   close();fade(()=>{b.startRide(a);state('walking');refreshHUD()})
  }else if(a.type==='aim'||a.type==='zoom'){
   b.observe(a.type);dirty=true;refreshHUD()
  }else if(a.type==='apex'||a.type==='bayView'){
   fade(()=>{
    let r=b.ride
    if(!r?.halo)return
    if(a.type==='apex')r.elapsed=r.duration*.5
    r.turn=0;r.pitch=-.296;b.advance(0);refreshHUD();dirty=true
   })
  }else if(a.type==='carView'){
   fade(()=>{
    if(b.ride?.type!=='metro')return
    b.ride.switchView();b.advance(0);refreshHUD();dirty=true
   })
  }else if(a.type==='exit'&&(b.ride?.halo||b.ride?.recital)){
   fade(()=>{b.stopRide();focusWalk();refreshHUD()})
  }else if(a.type==='arrive'){
   fade(()=>{
    if(b.ride?.type==='metro')clock=b.ride.originTime+b.ride.duration
    b.stopRide(true);focusWalk();refreshHUD();audio.chime();toast(b.location()+'　已到达')
   })
  }else if(a.type==='exit'){
   b.stopRide();focusWalk();refreshHUD()
  }else{
   close();audio.chime()
   fade(()=>{
    b.startRide(a)
    if(a.type==='metro')clock=b.ride.originTime
    state('walking');refreshHUD()
   })
  }
 }
 function refreshHUD(){
  if(mode!=='walking')return
  foot.tick()
  const acts=b.actions(),id=acts.map(v=>v.title).join('_')
  if(actionKey!==id){
   $('actions').replaceChildren();actionKey=id
   acts.forEach((a,i)=>{
    const btn=document.createElement('button')
    btn.innerHTML='<kbd>'+['E','R','X','C'][i]+'</kbd>'+a.title
    btn.onclick=()=>doAction(a)
    $('actions').appendChild(btn)
   })
  }
  $('where').textContent=b.location()
  const compass=stationContext(b)?'本站平面图':'城市导览'
  if($('compass').title!==compass){$('compass').title=compass;$('compass').setAttribute('aria-label',compass)}
  if(b.motor){$('elevation').textContent=carLabel(b.motor);minimap(b);return}
  let y=b.p.y,l=b.onSpan()?'桥上步道':b.p.x< -417&&y<0&&y>-.8?'浮桥':y===6&&b.p.x>1000?'观潮平台':y===6&&b.p.x>700?'观鸟平台':y===18&&b.location()==='琥珀环庭'?'环庭 · 运动':mallFloor(b.p)||levelName(y)
  body.classList.toggle('onTrain',!!b.pod||!!b.coach||!!b.highCar||b.ride?.type==='metro')
  body.classList.toggle('atPlatform',(y===-29&&!b.coach||y===-12||acts.some(a=>a.type==='dispatch'))&&b.mode==='walk')
  body.classList.toggle('atParking',y===-12&&b.mode==='walk')
  const onSteps=!b.elevatorRun&&b.mode==='walk'?atFlight(w,b.p.x,b.p.z,b.p.y):null
  const service=!onSteps&&(y===25||y===9)?'S · 中间平台':onSteps?.q.upper||onSteps?.q.shop?onSteps.q.line+' · '+onSteps.q.key:onSteps?'M1 · '+['地面 / 夹层','夹层 / 站厅','站厅 / 站台'][onSteps.q.i]:b.elevatorRun?b.elevatorRun.stage+' · '+labelAt(b.elevatorRun.l,b.elevatorRun.to.y).code:y===-29?'M1 · 0'+(stationAt(b.p.x)+1):y===32?'S · '+(b.p.z>0?'01':'02'):l
  $('elevation').textContent=(b.mode==='fly'?'空中':b.ride?.scope?b.ride.power[b.ride.step]+'×':b.ride?.recital?'海上音台':b.ride?.desk?'阅览厅':b.mode==='ride'?'乘坐中':service)+'  /  '+(y>0?'+':'')+(Math.round(y*10)/10)+' m'
  $('hints').style.opacity=clock<hintTime&&!id&&!b.pod&&y!==80&&!b.voyage&&!(y===0&&b.p.z>337&&waitingFor(b))&&!b.highCar&&!b.coach&&y!==32&&y!==10.2?1:0
  if(b.ride&&!b.ride.scope&&!b.ride.desk&&!b.ride.recital){
   let r=b.ride
   $('ride').querySelector('span').textContent=r.halo?(r.elapsed<72?'上行':'下行')+'　·　'+Math.ceil(r.duration-r.elapsed)+' 秒后返回候廊':r.ferry?r.destination+'　·　'+Math.ceil(r.duration-r.elapsed)+' 秒后靠岸':r.type==='road'?drivingStatus(r,b.p):'下一站  '+(r.destination?r.destination:r.type==='sky'?(r.s>0?'海环北站':'海环南站'):w.metro.stops[r.idx+r.s].name)
   if(r.type==='metro'){
    const at=r.service?.stop??-1,here=at===r.idx,arrived=at===r.idx+r.s
    const station=here||arrived?at:r.idx+r.s
    const place=w.metro.stops[station]
    $('elevation').textContent='M1 '+String(station+1).padStart(2,'0')+'  ·  '+(here?'停靠 ':arrived?'到站 ':'下一站 ')+place.name
    $('home').style.setProperty('--trip',String(Math.min(1,r.elapsed/r.duration)))
   }else if(r.type==='road'){
    const ground=y+.41,road=Math.abs(ground-.154)<.01?'地面':Math.round(ground*10)/10+' m'
    const stage=drivingStatus(r,b.p).replace(/^[^　]+　+/,'').replace(/　·　/,' · ')
    $('elevation').textContent=road+'　'+stage
    $('home').style.setProperty('--trip',String(Math.min(1,r.elapsed/r.duration)))
   }else $('progress').style.width=(100*r.elapsed/r.duration)+'%'
  }
  const local=!b.coach&&highStatus(b)
  const berth=b.p.y===0&&!b.voyage?waitingFor(b):null
  const halo=podCaption(b)
  if(halo){
   $('elevation').textContent=halo
   if(b.pod)$('home').style.setProperty('--trip',String(clamp(b.pod.elapsed/144)))
   else minimap(b)
  }else if(b.voyage||berth?.line==='F1'){
   $('elevation').textContent=ferryLabel(b)||berth.label
   minimap(b)
  }else if(local){
   $('elevation').textContent=local.caption
   if(b.highCar)$('home').style.setProperty('--trip',String(local.progress))
   else minimap(b)
  }else if(b.coach){
   $('elevation').textContent=railStatus(b)
   $('home').style.setProperty('--trip',String(clamp((b.coach.state.clock-7.35)/13.65)))
  }else if(b.ride?.type!=='metro'){
   if(y===-29&&!b.elevatorRun){const platform=stationClock(b);if(platform)$('elevation').textContent=platform}
   minimap(b)
  }
 }
 function changeSlide(d){
  fade(()=>{slide=(slide+d+3)%3;coverT=0;$('slide').innerHTML='0'+(slide+1)+' <em>/</em> 03';dirty=true})
 }
 function coverPose(){
  const s=sin(coverT*.063),aspect=cam.aspect
  let [x,y,z,a,h,f,angle]=[
   [37+8*s,79,343,-82,92,-9,55],
   [-204,129+6*s,357,67,52,-28,54],
   [21+3*s,7.8,111,-35,33,-29,71]
  ][slide]
  if(aspect<1.12){x*=.5;a=-8;h-=31;angle+=13}
  if(aspect<.67){x=11+3*s;a=0;h=26;angle=77}
  setCamera(x,y,z,a,h,f,angle)
 }
 function setCamera(x,y,z,a,b,c,fov){
  cam.position.set(x,y,z);cam.lookAt(a,b,c)
  if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 }
 function frame(t){
  if(paused||document.hidden||showing&&!$('notebook').hidden)return
  if(mode==='section'&&section===2&&!dirty&&!turn&&!tilt)return
  const target=showing?245:mode==='cover'?33:14
  if(t-lastDraw<target&&!dirty)return
  let dt=clamp((t-last)/1000,.001,.095)
  last=t;lastDraw=t
  if(!showing&&!(mode==='section'&&section===2)){
   const moving=keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||joystick.x||joystick.z
   clock+=mode!=='walking'?dt:b.pod?podTime(b,dt,moving):b.lapse?passageTime(b,dt,moving):dt
   coverT+=dt
  }
  if(mode==='cover')coverPose()
  if(mode==='walking'&&!showing){
   if(b.ride?.type==='metro'&&(keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD||joystick.x||joystick.z)){
    clock=leaveGuide(b)+dt;lensEntry=null
    const saved={...keys},axes={...joystick}
    state('walking');Object.assign(keys,saved);Object.assign(joystick,axes);refreshHUD()
   }
   let hor=((+!!keys.ArrowLeft)-(+!!keys.ArrowRight))*dt*1.83
   let ver=((+!!keys.ArrowUp)-(+!!keys.ArrowDown))*dt*1.47
   let arrive=b.tick(dt,(+!!keys.KeyD)-(+!!keys.KeyA)+joystick.x,(+!!keys.KeyW)-(+!!keys.KeyS)+joystick.z,(+!!keys.Space)-(+!!keys.KeyC)+joystick.y,keys.ShiftLeft||keys.ShiftRight,hor+turn,ver+tilt,clock,keys.KeyQ)
   if(b.motorStop){b.motorStop=false;state('walking');refreshHUD();audio.chime()}
   if(b.motor?.notice){toast(b.motor.notice);b.motor.notice='';dirty=true}
   if(b.liftBell){audio.chime();b.liftBell=false}
   if(b.liftNotice){toast(b.liftNotice);b.liftNotice='';dirty=true}
   if(b.railNotice){toast(b.railNotice);b.railNotice='';dirty=true}
   if(arrive){
    state('walking');audio.chime()
    if(b.coach){clock=w.metro.platformTime;toast(w.metro.stops[b.coach.state.stop]?.name+'站　·　请从车门走出')}
    else toast(b.location()+'　已到达')
   }
   b.look(cam)
   let fov=b.motor?b.motor.exterior?67:cam.aspect<1?86:75:b.ride?.recital?(b.ride.closeup?Math.min(92,Math.max(44,73/cam.aspect)):cam.aspect<1.11?71:54):b.ride?.desk?angleFor(b.ride,cam.aspect):b.ride?.scope?b.ride.fov/Math.min(1,cam.aspect):b.mode==='fly'?67:b.ride?.type==='metro'&&b.ride.cabin!==2?cam.aspect>1.161?62:78:b.mode==='ride'?75:cam.aspect<.85?81:72
   if(lensEntry){
    const d=clock-lensEntry.start,hold=lensEntry.hold||.245
    const stepped=lensEntry.base&&b.p.distanceToSquared(lensEntry.base)>.015
    if(d>hold+1.175||d<0||b.ride||hor||ver||tilt||turn||stepped)lensEntry=null
    else{
     const a=clamp((d-hold)/1.175)
     const f=360/pi*Math.atan(Math.tan(pi*lensEntry.fov/360)*clamp((lensEntry.base?16/9:64/27)/cam.aspect,.89,lensEntry.base?1.627:1.237))
     fov=mix(min(f,fov),fov,a*a*(3-2*a))
    }
   }
   if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
   if(t-lastHUD>118||dirty){refreshHUD();lastHUD=t}
  }
  if(mode==='section'){
   secTheta+=turn;secPhi=clamp(secPhi-tilt,.1,1.55)
   // Preserve horizontal framing on tall screens by opening the vertical
   // lens instead of moving the camera past the far plane.
   const k=secDist,fov=cam.aspect>=1.07?54:360/pi*Math.atan(Math.tan(27*pi/180)*1.07/cam.aspect)
   setCamera(secCentre.x+k*sin(secTheta)*cos(secPhi),secCentre.y+k*sin(secPhi),secCentre.z+k*cos(secTheta)*cos(secPhi),secCentre.x,secCentre.y,secCentre.z,fov)
  }
  if(!Number.isFinite(cam.position.x+cam.position.y+cam.position.z+cam.quaternion.x+cam.quaternion.w+cam.fov))throw Error('Invalid viewpoint')
  turn=tilt=0
  if(mode==='section'&&section===2){
   view.draw(clock,2,false,secDist)
   projectPins();dirty=false
   return
  }
  if(b.ride?.type==='metro')clock=b.ride.originTime+b.ride.elapsed
  w.isNight=light===2
  audio.update(clock,b)
  if(b.ride?.error&&!b.ride.reported){b.ride.reported=true;toast('音频未能播放，按 R 重试')}
  for(let tick of w.ticks)tick(clock)
  audio.contacts(clock,b,mode==='walking'&&!showing?w.streetSounds:null)
  b.syncVehicles()
  showCar(b,clock,mode==='walking')
  view.draw(clock,section);dirty=false
 }
 function lighter(){
  selected=grade('low')
  syncGrade()
  if(view.quality!==selected.q){
   view.resize(innerWidth,innerHeight,selected.q)
   detail?.release()
  }
  dirty=true
 }
 let lastError=-Infinity,failures=0
 function fault(e){
  if(contextLost||interrupted)return
  console.error(e)
  $('fade').style.opacity='0'
  clearTimeout(timer);release()
  const now=performance.now()
  failures=now-lastError>10000?1:failures+1;lastError=now
  try{
   if(failures>=3){fail(e);return}
   if(failures===1){
    lighter()
    toast('画面中断，已切换到低画质重试')
   }else{
    close();foot.stop();b.go(0);lensEntry=null;state('walking')
    toast('已回到虹桥水庭，可以继续漫游')
   }
  }catch(error){fail(error)}
 }
 function loop(t){
  requestAnimationFrame(loop)
  if(interrupted)return
  try{frame(t)}catch(e){fault(e)}
 }
 function resize(){
  if(!interrupted)view.resize()
  map.resize();dirty=true
 }
 let resizeToken=0
 addEventListener('resize',()=>{
  cancelAnimationFrame(resizeToken)
  resizeToken=requestAnimationFrame(resize)
 })
 document.addEventListener('visibilitychange',()=>{
  last=performance.now()
  if(document.hidden)release()
  else if(!interrupted)resize()
 })
 addEventListener('blur',release)
 addEventListener('keydown',e=>{
  if(interrupted)return
  const k=e.code
  if(k==='Escape'){
   if(showing)close()
   else if(mode==='section')leaveCut()
   else if(b.mode==='ride'){b.stopRide();state('walking')}
   else body.classList.remove('hiddenUI')
   return
  }
  if(e.ctrlKey||e.metaKey||e.altKey)return
  if(showing&&!$('notebook').hidden){bookRoom.key(e);return}
  if(k==='KeyP'&&!e.repeat){showing?close():settings();return}
  if(k==='KeyB'&&!e.repeat){bookRoom.show();return}
  if(k==='KeyV'&&!e.repeat){showing?close():openRoad();return}
  if(k==='KeyN'&&!e.repeat&&foot.active){showing?close():foot.resume();return}
  if(k==='KeyM'&&!e.repeat){showing?close():openMap();return}
  if(showing)return
  if(k.startsWith('Arrow')||k==='Space')e.preventDefault()
  keys[k]=true
  if(e.repeat)return
  if(k==='Enter'&&document.activeElement?.tagName==='BUTTON')return
  if(k==='KeyT')return $('day').click()
  if(k==='KeyH'){body.classList.toggle('hiddenUI');return}
  if(k==='KeyG')return warp(0)
  if(mode==='cover'){
   if(k==='Enter'||k==='Space'||k==='KeyW')warp(0)
   if(k==='ArrowLeft'||k==='ArrowRight')changeSlide(k==='ArrowLeft'?-1:1)
   return
  }
  if(mode==='section'){
   if(k==='Digit1'||k==='Digit2'||k==='Digit3')cut(+k.at(-1))
   return
  }
  if(k==='KeyC'&&b.motor)doAction({type:'viewCar'})
  if(k==='KeyC'&&b.ride?.type==='road')doAction({type:'windshield'})
  if(k==='KeyF')fly()
  if(['KeyE','KeyR','KeyX'].includes(k))doAction(b.actions()[['KeyE','KeyR','KeyX'].indexOf(k)])
 })
 addEventListener('keyup',e=>keys[e.code]=false)
 const fingers=new Map()
 const pinch=()=>{let [a,b]=fingers.values();return Math.max(1,hypot(a.x-b.x,a.y-b.y))}
 canvas.addEventListener('pointercancel',e=>{fingers.delete(e.pointerId);drag=null})
 canvas.addEventListener('pointerdown',e=>{
  if(mode==='cover'||showing||document.pointerLockElement)return
  canvas.setPointerCapture(e.pointerId)
  if(mode==='section'&&e.pointerType==='touch'){
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(fingers.size>=2){drag=null;return}
  }
  drag={x:e.clientX,y:e.clientY,d:0,id:e.pointerId,pan:e.button===2}
 })
 function look(dx,dy,f){
  turn-=dx*f*sensitivity;tilt-=dy*f*sensitivity
 }
 canvas.addEventListener('pointermove',e=>{
  if(mode==='section'&&fingers.has(e.pointerId)){
   let before=fingers.size===2?pinch():0
   fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(before){secDist=clamp(secDist*before/pinch(),32,2400);dirty=true;return}
  }
  if(!drag||e.pointerId!==drag.id||document.pointerLockElement)return
  let dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.d+=hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY
  if(mode==='section'&&drag.pan){
   dirty=true
   secCentre.x+=(-dx*cos(secTheta)-dy*sin(secTheta))*secDist/900
   secCentre.z+=(dx*sin(secTheta)-dy*cos(secTheta))*secDist/900
  }else look(dx,dy,e.pointerType==='touch'?.0055:.0048)
 })
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('pointerup',e=>{
  fingers.delete(e.pointerId)
  if(!drag||drag.id!==e.pointerId)return
  if(mode==='walking'&&drag.d<4&&e.pointerType==='mouse'&&!document.pointerLockElement&&canvas.requestPointerLock){
   try{canvas.requestPointerLock()?.catch(()=>hints('按住鼠标拖动，也可以使用方向键环视'))}catch{}
  }
  drag=null
 })
 canvas.addEventListener('wheel',e=>{
  if(mode==='section'){secDist=clamp(secDist*Math.exp(e.deltaY*.001),32,2400);dirty=true}
  if(mode==='walking'&&b.mode==='fly')b.p.y=clamp(b.p.y-e.deltaY*.076,1,534)
 },{passive:true})
 document.addEventListener('mousemove',e=>{
  if(document.pointerLockElement===canvas&&!showing)look(e.movementX,e.movementY,.00208)
 })
 document.addEventListener('pointerlockchange',()=>{
  if(document.pointerLockElement)hints('Esc 释放鼠标　·　E 互动　·　M 打开导览')
 })
 let joy=$('joystick'),jid=null
 const updateJoy=e=>{
  if(e.pointerId!==jid)return
  let rect=joy.getBoundingClientRect(),x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
  let scale=max(33,hypot(x,y));joystick.x=x/scale;joystick.z=-y/scale
  joy.firstElementChild.style.transform='translate('+joystick.x*31+'px,'+(-joystick.z*31)+'px)'
 }
 joy.onpointerdown=e=>{jid=e.pointerId;joy.setPointerCapture(jid);updateJoy(e)}
 joy.onpointermove=updateJoy
 joy.onpointerup=joy.onpointercancel=()=>{jid=null;joystick.x=joystick.z=0;joy.firstElementChild.style.transform=''}
 for(let [id,n] of [['up',1],['down',-1]]){
  $(id).onpointerdown=e=>{$(id).setPointerCapture(e.pointerId);joystick.y=n}
  $(id).onpointerup=$(id).onpointercancel=()=>joystick.y=0
 }
 $('pedal').onpointerdown=e=>{$('pedal').setPointerCapture(e.pointerId);joystick.y=1}
 $('pedal').onpointerup=$('pedal').onpointercancel=()=>{joystick.y=0}
 $('sensitivity').oninput=e=>sensitivity=+e.target.value
 $('mapbutton').onclick=$('guide').onclick=$('wholeMap').onclick=openMap
 $('hereStation').onclick=$('compass').onclick=openStation
 $('start').onclick=()=>warp(0)
 const openRoad=chooseLine(w,dialog,(start,target,at,policy)=>{
  close();audio.chime()
  fade(()=>{
   lensEntry=null;b.go(stopPose(start))
   b.startRide({type:'road',start,target,at,policy})
   state('walking');refreshHUD()
   hints('拖动环视　·　R 下一节点　·　X 直达终点　·　C 全景　·　V 选线')
  })
 },(s,air)=>warp(air?stopPose(s,true):walkToCar(b,s)),warp,cut,b,(start,dest,policy)=>{
  close()
  const near=offerCar(b)
  if(near?.unit.site===start){takeWheel(near.unit,dest,policy);return}
  fade(()=>{
   w.motorPool.park=null
   b.go(walkToCar(b,start))
   const found=w.motorPool.stands.find(s=>s.site===start)
   takeWheel(found,dest,policy)
  })
 },(target,policy)=>{
  close()
  if(!b.motor)return
  navigation(b.motor,target,policy)
  refreshHUD();toast(target?'已导航至 '+target.name+'　按 R 可辅助转向':'导航已关闭，可以自由驾驶')
 })
 bookRoom=notebook(w,dialog,goTo,openRoad)
 $('filmOpen').onclick=()=>bookRoom.show('cinema')
 $('visitBook').onclick=()=>bookRoom.show()
 $('streetMenu').onclick=$('roadReopen').onclick=()=>openRoad()
 $('prev').onclick=()=>changeSlide(-1);$('next').onclick=()=>changeSlide(1)
 $('fly').onclick=fly;$('home').onclick=()=>{foot.stop();b.stopRide();fade(()=>state('cover'))}
 $('day').onclick=()=>{changeLight((light+1)%3);toast(timeLabels[light])}
 $('sound').onclick=()=>{let on=audio.toggle();icon($('sound'),on?'sound':'mute');$('sound').title=on?'关闭环境声':'开启环境声';toast('环境声已'+(on?'开启':'关闭'))}
 $('help').onclick=settings
 $('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('请按 F11 切换全屏')}}
 $('dialog').onclick=e=>{if(e.target===$('dialog'))close()}
 all('.close').forEach(e=>e.onclick=close);$('resume').onclick=close
 all('[data-light]').forEach(e=>e.onclick=()=>changeLight(+e.dataset.light))
 all('[data-cut]').forEach(e=>e.onclick=()=>cut(+e.dataset.cut))
 $('return').onclick=leaveCut
 function pose(x,y,z,tx,ty,tz,fov=58,sec=0,tm=21){
  setCamera(x,y,z,tx,ty,tz,fov)
  for(let fn of w.ticks)fn(tm)
  view.draw(tm,sec,true)
  return view.renderer.info.render
 }
 function spot(i){
  let a=places[i];return pose(a.x,a.y+1.67,a.z,a.tx,a.ty,a.tz,72)
 }
 function render(){
  let p=paused;paused=false;dirty=true
  try{frame(performance.now())}finally{paused=p}
 }
 function goTo(params){
  close()
  fade(()=>{
   b.stopRide()
   entry(new URLSearchParams(params))
  })
 }
 function entry(link){
 foot.stop()
 if(link.has('shot')||link.has('moment')||link.has('rail'))w.metro.delay=0
 const access=stationPose(Number(link.get('station'))-1,link.get('entrance')||'A',link.get('deck')||'G')
 if(access){
  lensEntry=null;b.go(access);focusWalk();refreshHUD()
  hints('楼梯居中　·　右侧扶梯自动载人　·　过闸后找站台标志')
  return
 }
 const mark=Number(link.get('visit'))
 const board=Number(link.get('platform'))-1,alight=Number(link.get('alight'))-1
 if(Number.isInteger(board)&&Number.isInteger(alight)&&metroIds[board]!=null&&metroIds[alight]!=null&&board!==alight){
  lensEntry=null;b.go(metroIds[board])
  b.startRide({type:'metro',idx:board,s:Math.sign(alight-board),at:clock,alight})
  clock=b.ride.originTime
  state('walking');refreshHUD()
  return
 }
 const drive=link.get('drive')&&w.network.destinations.find(s=>s.code===link.get('drive'))
 if(drive){
  w.motorPool.park=null
  b.go(walkToCar(b,drive))
  takeWheel(w.motorPool.stands.find(s=>s.site===drive),w.network.destinations.find(s=>s.code===link.get('to')))
  return
 }
 const bay=link.get('stop')&&w.network.stops.find(s=>s.code===link.get('stop'))
 const stand=w.directories[Number(link.get('directory'))-1]
 const moment=streetMoment(b,link.get('moment'),link.has('frame')?Number(link.get('frame')):null)
 const train=link.has('rail')&&!moment&&!stand?trainAtFrame(b,Number(link.get('rail')),link.get('car')==='M1'):null
 const take=train||moment||arriveByFilm(b,Number(link.get('shot')),Number(link.get('frame')))
 settle(take,!!(moment||train),link.has('frame'))
 const coach=train?train.inside:link.get('car')==='M1'&&!stand&&!moment&&carAtFrame(b,take)
 if(take&&light!==take.light)changeLight(take.light)
 if(coach){
  lensEntry=null
  state('walking');refreshHUD()
  hints('已登上地铁　·　拖动环视　·　R 切换视角　·　X 直达下一站')
 }else if(bay){
  b.go(stopPose(bay))
  focusWalk();refreshHUD()
 }else if(stand){
  b.mode='walk';b.bob=0
  b.p.set(stand.x-1.22*sin(stand.a),0,stand.z+1.22*cos(stand.a));b.lastSafe=b.p.clone()
  b.face(stand.x,1.357,stand.z);focusWalk();refreshHUD()
 }else if(take||(Number.isInteger(mark)&&mark>=1&&mark<=places.length)){
  if(!take)b.go(mark-1)
  const illumination=['0','1','2'].includes(link.get('light'))?Number(link.get('light')):(take?.light??light)
  if(illumination!==light)changeLight(illumination)
  focusWalk();refreshHUD()
 }
 if(link.has('road')||link.has('gate'))openRoad(link.get('road'),link.get('to'),link.get('gate'))
 else if(link.has('room'))bookRoom.show(link.get('room'))
 }
 resetInput=()=>{clearTimeout(timer);release()}
 applyGrade=p=>{
  if(interrupted||p.q===view.quality)return
  try{
   view.resize(innerWidth,innerHeight,p.q)
   if(!p.people)detail?.release()
   else if(!detail)hydrate().then(()=>{dirty=true})
   dirty=true
  }catch(e){fault(e)}
 }
 restoreView=async token=>{
  block('正在以低画质恢复街景',true)
  progress(.02)
  lighter()
  await view.prepare(async f=>{
   if(token!==lossId||contextLost)throw Error('WebGL context interrupted during restore')
   progress(.02+.94*f)
   await yieldUI()
  })
  if(token!==lossId||contextLost)return
  last=performance.now()
  view.resize()
  render()
  done()
  toast('画面已恢复，本次暂用低画质')
 }
 if(view.profile.people&&!detail&&!decoding)hydrate().then(()=>{dirty=true})
 clock=0
 entry(new URLSearchParams(location.search))
 render()
 check()
 done()
 window.helia={ready:true,foot,w,view,pose,spot,places,b,warp,render,cut,changeLight,doAction,close,openMap,openRoad,showRoom:bookRoom.show,changeSlide,frame,
  get mode(){return mode},get clock(){return clock},set clock(t){clock=t},
  set pause(v){paused=v;last=performance.now()},get pause(){return paused}}
 requestAnimationFrame(loop)
}
requestAnimationFrame(()=>requestAnimationFrame(()=>{boot().catch(fail)}))