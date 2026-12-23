// Optional time lapse at a stop. Only the world clock is accelerated.
// The observer stays put, can look around and can start walking at any time.
import {min,abs,clamp,smooth} from '../../core/geo.js'
import {nearestStop,arrivalAt} from '../rail/elevatedLine.js'
import {stationOf,arrivals} from '../rail/continuousRail.js'
import {bayGate} from '../ferries/waterbus.js'
import {ports} from '../ferries/bayline.js'
export function waitingFor(b){
 if(!b.world.visitor||b.mode!=='walk'||b.coach||b.highCar||b.voyage||b.elevatorRun||b.idleCab||b.motor)return
 const p=b.p
 if(p.y===0&&p.z>337){
  const dock=bayGate(b)
  if(dock&&!dock.central){
   const to=ports[dock.k*2+1-dock.id].name
   const detail=dock.here?(dock.pass?(dock.time>14.64?'即将关闸':'可步行登船'):dock.time>9?'离港':'靠泊中'):Math.ceil(dock.eta)+' 秒后靠岸'
   return {type:'船',title:to,eta:dock.eta,line:'F1',label:'往'+to+' · '+detail}
  }
 }
 if(p.y===32||p.y===10.2){
  const st=nearestStop(b.world,p,true)
  if(st&&st.v>2.526){
   const {line,k}=st,{eta}=arrivalAt(line,k)
   return {type:'车',title:line.title,eta,line:line.id}
  }
 }
 if(p.y===-29&&abs(p.z-72)>3.63){
  const k=stationOf(p.x)
  if(k<0)return
  const a=arrivals(b.world.metro.platformTime,p.z>72?1:-1,k)
  if(!a.end)return {type:'车',title:'潮汐线',eta:a.eta,line:'M1'}
 }
}
export function timeControl(b,items){
 if(b.lapse)return [{type:'skipWait',title:'正常速度'}]
 if(items.length)return items
 const q=waitingFor(b)
 if(q&&q.eta>10.284)items.push({type:'skipWait',title:'快进候'+q.type})
 return items
}
export function tapWait(b){
 if(b.lapse){b.lapse=null;return '已恢复正常速度'}
 const q=waitingFor(b)
 if(!q||q.eta<=7)return null
 b.lapse={line:q.line,running:0}
 return '候'+q.type+'快进中　移动或再按一次即可恢复'
}
export function passageTime(b,dt,moving){
 if(!b.lapse)return dt
 const q=waitingFor(b)
 if(moving||!q||q.line!==b.lapse.line||q.eta<5.724){
  b.lapse=null
  if(!moving&&q)b.railNotice=q.type==='船'?'轮渡即将靠岸，请等栈桥打开':'列车即将到站'
  return dt
 }
 b.lapse.running+=dt
 const rate=smooth(clamp(b.lapse.running/.723))*smooth(clamp((q.eta-4.892)/12))
 return min(q.eta-4.271,dt*(1+(q.type==='船'?14:7)*rate))
}
