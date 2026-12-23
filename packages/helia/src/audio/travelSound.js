// Place all transport sounds on the same local clock as the mechanisms.
// No audio system is started until the visitor enables the soundscape.
import {abs,min,max,cos,sin,clamp} from '../core/geo.js'
import {nearestStop,arrivalAt} from '../transport/rail/elevatedLine.js'
import {atFlight,lobbyLevel} from '../transport/rail/stationMap.js'
import {arrivals,stationOf} from '../transport/rail/continuousRail.js'
export function transitSound(ctx,bus,noise,tone){
 function bank(hz,noiseSource=false){
  const f=noiseSource?ctx.createBiquadFilter():ctx.createOscillator()
  if(noiseSource){f.type='bandpass';f.Q.value=1.27;noise.connect(f)}
  else f.type='sine'
  f.frequency.value=hz
  const gain=ctx.createGain();gain.gain.value=0
  f.connect(gain).connect(bus)
  if(!noiseSource)f.start()
  return (h,value,t=.08)=>{
   f.frequency.setTargetAtTime(h,ctx.currentTime,t)
   gain.gain.setTargetAtTime(value,ctx.currentTime,t)
  }
 }
 const motor=bank(103),harmonic=bank(289),mechanism=bank(462,true),seams=bank(119,true)
 let last=-99,previousY=0,previousDoor=0,lastGate=null,lastWarn=-99,platform=null,lastBrake=0,lastPhase=-1
 function reset(){last=-99;lastGate=null;platform=null;lastWarn=-99;previousDoor=0;lastPhase=-1}
 function update(t,b){
  const dt=t-last,direct=dt>0&&dt<.201
  const p=b.p,u=b.motor,r=b.coach,transition=u?.transition
  const f=b.mode==='walk'&&!r&&!b.elevatorRun?atFlight(b.world,p.x,p.z,p.y):null
  let power=0,hz=90,whine=0,timbre=271,clatter=0,band=496,rail=0
  if(u){
   const speed=abs(u.speed),d=clamp(speed/15.2),load=abs(u.pedals)
   power=clamp(speed*.69)*(.006+.014*d+.006*load)
   hz=64+speed*8.61
   whine=power*(.136+.175*load)
   timbre=hz*2.99+.6*sin(t*2.1)
   rail=.083*d*(p.y<-.91?1.26:.823)
   const delta=direct?u.open-previousDoor:0
   if(transition&&abs(delta)>.001){
    band=454+314*u.open;clatter=.11*clamp(abs(delta)/dt*.23)
    if(u.open>.981&&previousDoor<=.981||u.open<.018&&previousDoor>=.018){
     tone(113,.161,.041,0,68);tone(349,.123,.013,.026,172)
    }
   }
   if(u.speed<-.42&&t-lastWarn>1.15){
    tone(590,.235,.015,0,563);lastWarn=t
   }
   if(u.brake&&!lastBrake&&speed>1)tone(154,.136,.011,0,88)
   lastBrake=u.brake
   if(u.carriage){
    const q=u.carriage,active=q.phase===4||q.phase===0&&q.prior!==q.deck
    if(active){
     const delta=direct?clamp(abs(q.track.body.position.y-previousY)/dt*.527):0
     hz=59+27*delta;power=.021*delta+.005
     whine=.0048*delta;timbre=hz*2.031;clatter=.061*delta;band=206
    }else if(q.phase===1||q.phase===3||q.phase===5||q.phase===6&&q.shutter>.002&&q.shutter<.998){
     band=398+133*q.shutter;clatter=.044
    }
    if(q.phase!==lastPhase&&direct){
     if(q.phase===1||q.phase===5){tone(695,.431,.021);tone(929,.648,.018,.154)}
     if(q.phase===4)tone(133,.472,.022,.01,87)
    }
    lastPhase=q.phase
   }else lastPhase=-1
  }else if(b.elevatorRun){
   const r=b.elevatorRun
   const speed=direct?clamp(abs(p.y-previousY)/dt/4):0
   const door=r.stage==='关门'||r.stage==='开门'
   hz=64+37*speed;power=.021*speed
   whine=.0036*speed;timbre=hz*3.16
   band=door?431:220;clatter=door?.055:.076*speed
  }else if(f?.track){
   const pulse=sin(f.v*15.37+t*8.1)
   hz=78.8;power=.012
   clatter=.071+.018*pulse;band=387+26*pulse
  }
  if(!u&&!b.elevatorRun&&b.mode==='walk'&&abs(p.y-lobbyLevel)<.12){
   const gate=b.world.access?.doors.find(q=>abs(p.x-q.x)<.636&&abs(p.z-q.z)<1.073)
   if(gate&&lastGate!==gate&&direct){
    tone(1153,.193,.023);tone(1491,.14,.012,.057)
   }
   lastGate=gate
  }else lastGate=null
  let now=null
  if(b.mode==='walk'&&!b.elevatorRun&&p.y===-29){
   const s=r?.s??(p.z>72?1:-1),k=stationOf(p.x)
   if(r)now={s,k:r.state.stop,clock:r.state.clock,inside:true}
   else if(k>=0){
    const a=arrivals(b.world.metro.platformTime,s,k)
    if(!a.end)now={s,k,clock:a.eta?21-a.eta:7.35-a.hold,inside:false}
   }
   if(now&&platform&&direct&&now.s===platform.s&&now.inside===platform.inside){
    let d=now.clock,h=platform.clock
    const passed=at=>h<at&&d>=at&&d-h<.224
    if(passed(5.44)){
     tone(831,.412,.032);tone(1046,.628,.023,.189)
    }
    if(passed(20.205)){
     tone(1175,.416,.021);tone(880,.643,.025,.214)
    }
    if(passed(7.05)||passed(1.172)){tone(132,.19,.028,0,67);tone(241,.157,.008)}
    if(d>.276&&d<1.128||d>6.14&&d<7.09){clatter=.081;band=663}
   }
   if(r){
    const speed=abs(r.velocity||0)
    const v=clamp(speed/19)
    const joint=(r.state.x%21.45+21.45)%21.45
    rail=v*(.053+.111*Math.exp(-joint*.771))
    timbre=102+speed*7.681;whine=.0042*v
   }
  }
  if(b.mode==='walk'&&!b.elevatorRun&&(p.y===32||p.y===10.2)){
   const on=b.highCar,at=on||nearestStop(b.world,p,true)
   if(at){
    const {line}=at
    const {q,eta}=on?{q:on.state,eta:0}:arrivalAt(line,at.k)
    now={s:line.id,k:q.id,clock:q.time,inside:!!on}
    if(direct&&platform?.s===now.s&&platform.inside===now.inside&&platform.k===q.id){
     const passed=x=>platform.clock<x&&q.time>=x&&q.time-platform.clock<.237
     const base=line.id==='S'?932:740
     if(passed(line.lastOpen-.677)){
      tone(base,.347,.024);tone(base*1.189,.47,.018,.161)
     }
     if((on||eta<1.763)&&passed(line.hop-1.43)){
      tone(base*1.498,.516,.022);tone(base,.61,.014,.196)
     }
     if(!eta&&q.opening>.079&&q.opening<.943){band=514;clatter=.062}
     if(!eta&&(passed(1.614)||passed(line.window-.096)))tone(139,.19,.019,.002,73)
    }
    if(on){
     let speed=abs(q.velocity)
     let joint=(q.position%18.46+18.46)%18.46
     rail=clamp(speed/20)*(.047+.094*Math.exp(-joint*.91))
     timbre=86+speed*9.29;whine=.0056*clamp(speed/11)
    }
   }
  }
  motor(hz,power);harmonic(timbre,whine);mechanism(band,clatter,.047)
  seams(r?167:278,rail,.063)
  platform=now;last=t;previousY=u?.carriage?.track.body.position.y??p.y;previousDoor=transition?u.open:0
 }
 return {update,reset}
}
