// The hands, audible strike and the brief glances in the department
// store street all follow this dial. Seconds use the local scene clock.
import {V,clamp,sin,cos,hypot,mix,smooth} from '../../core/geo.js'
export const tower={x:51,z:119.2,H:38,start:17.28}
export const dialAt=(t,base=36000)=>base+t-tower.start
export const towerDelay=p=>hypot(p.x-tower.x,p.y-tower.H,p.z-tower.z)/343
export function sinceHour(t,base,p){
 const s=dialAt(t,base)-towerDelay(p)
 return s-3600*Math.floor(s/3600)
}
const gate=(x,a,b,c,d)=>smooth(clamp((x-a)/(b-a)))*smooth(clamp((x-d)/(c-d)))
export function hearBell(o,t){
 const p=o.here,a=p.action,s=sinceHour(t,o.dial?.(),p)
 if(s>4.92)return
 const still=o.mode==='shop'
 // The shop visitor first stills her hand. The shoulders come round
 // later and hardly move in the walker's case. Neither changes course.
 if(!still&&(p.x<113||p.x>192||sin(p.rot)>-.734))return
 const eyes=still?gate(s,.225,.385,1.769,2.162):gate(s,.108,.233,.839,1.109)
 const look=still?gate(s,.326,1.137,1.914,2.769):gate(s,.186,.614,.904,1.328)
 const shoulder=still?gate(s,.418,1.346,2.086,2.918):gate(s,.321,.791,.958,1.357)
 const pause=still?gate(s,.165,1.027,2.251,3.142):0
 if(!look&&!eyes&&!shoulder&&!pause)return
 const c=cos(p.rot),b=sin(p.rot),dx=tower.x+6.54-p.x,dz=tower.z-p.z
 const goal=V(dx*c-dz*b,tower.H-p.y,dx*b+dz*c).divideScalar(o.scale)
 const yaw=Math.atan2(goal.x,goal.z)
 const elevation=Math.atan2(1.543-goal.y,hypot(goal.x,goal.z))
 a.turn=mix(a.turn,.59*yaw,shoulder)
 a.gaze=mix(a.gaze,(still?.701:.795)*yaw,look)
 a.nod=mix(a.nod,.817*elevation-(still?.19:0),look)
 a.incline-=(still?.124:.045)*shoulder
 a.transfer=mix(a.transfer,-.566,pause)
 a.foldR=mix(a.foldR,.589,pause)
 a.contactYaw+=.271*(eyes-look)*yaw
 a.contactPitch+=.361*(eyes-look)*(elevation-(still?.19:0))
 if(look)a.observe={goal,weight:look}
 a.pauseHand=pause
}

// Synthesize a bronze bell's low hum, prime, strike and diminishing
// partials. Feed the same wall return as the arcade footsteps.
export function chimes(ctx,bus,wall){
 let last=-1,phase=null
 function reset(){last=-1;phase=null}
 function update(t,b,room){
  const p=b.p
  const s=sinceHour(t,b.world?.dial,p),dt=t-last,before=phase
  phase=s;last=t
  if(before==null||dt<=0||dt>.37||p.y< -1.1||b.ride?.recital)return
  const d=towerDelay(p)*343
  if(d>273||s>2.51)return
  const arrival=s<before?before-3600:before
  if(Math.abs(s-arrival-dt)>.102)return
  for(const [at,frequency,gain] of [[0,293.665,.126],[2.113,220,.057]]){
   if(!(arrival<at&&at<=s))continue
   const start=ctx.currentTime+.003
   const pan=ctx.createStereoPanner(),yaw=b.yaw
   pan.pan.value=clamp(((tower.x-p.x)*cos(yaw)-(tower.z-p.z)*sin(yaw))/Math.max(d,1),-.837,.837)
   pan.connect(bus);pan.connect(wall)
   const g=gain*room*(1-smooth(clamp((d-57)/216)))/(1+.0084*d)
   for(const [pitch,amp,duration] of [[.5,.59,4.29],[1,1,3.82],[1.0023,.31,3.26],[2.013,.416,2.67],[2.998,.285,2.13],[4.113,.126,1.39],[5.337,.054,.77]]){
    const osc=ctx.createOscillator(),a=ctx.createGain()
    const length=frequency>250?duration:duration*.803
    osc.frequency.value=frequency*pitch
    a.gain.setValueAtTime(0,start)
    a.gain.linearRampToValueAtTime(amp*g,start+.006)
    a.gain.exponentialRampToValueAtTime(.000002,start+length)
    a.gain.linearRampToValueAtTime(0,start+length+.012)
    osc.connect(a).connect(pan);osc.start(start);osc.stop(start+length+.024)
   }
  }
 }
 return {update,reset}
}
