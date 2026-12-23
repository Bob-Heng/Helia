// Local wind, rail and bird synthesis, plus an original offline piano solo.
import {soundcheck} from './soundcheck.js'
import {transitSound} from './travelSound.js'
import {doorTone} from './doorTone.js'
import {groundSound} from './localSounds.js'
export function soundscape(){
 let screening=false,live
 let ctx,master,field,motion,filter,rumble,wind,rail,noiseSrc,on=false,lastCall=0
 function init(){
  ctx=new AudioContext()
  document.addEventListener('visibilitychange',()=>{
   if(document.hidden||screening)ctx.suspend().catch(()=>{})
   else ctx.resume().catch(()=>{})
  })
  master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination)
  const buf=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate)
  let a=buf.getChannelData(0),prev=0
  for(let i=0;i<a.length;i++){prev=.75*prev+(Math.random()-.5)*.25;a[i]=prev}
  noiseSrc=ctx.createBufferSource();noiseSrc.buffer=buf;noiseSrc.loop=true
  filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=600
  wind=ctx.createGain();wind.gain.value=.22
  noiseSrc.connect(filter).connect(wind).connect(master);noiseSrc.start()
  live=soundcheck(ctx,master)
  field=groundSound(ctx,master,noiseSrc)
  motion=transitSound(ctx,master,noiseSrc,tone)
  rail=ctx.createOscillator();rail.type='sine';rail.frequency.value=71
  rumble=ctx.createGain();rumble.gain.value=0;rail.connect(rumble).connect(master);rail.start()
 }
 // Decode once, on the first explicit request for a seat. The source's
 // sample clock also drives the key hinges, even on a low frame rate display.
 let buffer,loading,current,active,error
 function prepare(){
  if(!ctx)init()
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
  if(loading)return
  const str=atob(__HELIA_PIANO__),data=new Uint8Array(str.length)
  for(let i=0;i<str.length;i++)data[i]=str.charCodeAt(i)
  loading=ctx.decodeAudioData(data.buffer).then(q=>{buffer=q;error=null}).catch(e=>{error=e;loading=null})
 }
 function release(){
  if(!current)return
  const now=ctx.currentTime,{src,output}=current
  output.gain.cancelScheduledValues(now)
  output.gain.setTargetAtTime(.00001,now,.049)
  src.stop(now+.329)
  active=null;current=null
 }
 function listen(t,w){
  const r=w.ride?.recital?w.ride:null
  if(current&&(r!==active||current.serial!==r?.serial))release()
  if(!r)return
  if(!buffer){
   if(error){r.error=true;r.audioTime=(r.audioTime+.016)%r.recital.duration}
   return
  }
  const now=ctx.currentTime
  if(!current){
   const src=ctx.createBufferSource(),output=ctx.createGain()
   const length=Math.min(r.recital.duration,buffer.duration)
   src.buffer=buffer;src.loop=true;src.loopEnd=length
   src.connect(output).connect(ctx.destination)
   output.gain.setValueAtTime(0,now)
   output.gain.linearRampToValueAtTime(.769,now+.176)
   current={src,output,serial:r.serial,start:now+.027,length}
   active=r;src.start(current.start)
   r.channels=buffer.numberOfChannels;r.error=false
  }
  r.audioTime=Math.max(0,now-current.start-(ctx.outputLatency||0))%current.length
 }
 function tone(hz,duration,gain,delay=0,to=hz){
  if(!ctx||!on)return
  let osc=ctx.createOscillator(),g=ctx.createGain(),now=ctx.currentTime+delay
  osc.type='sine';osc.frequency.setValueAtTime(hz,now);osc.frequency.linearRampToValueAtTime(to,now+duration*.8)
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(gain,now+.029);g.gain.exponentialRampToValueAtTime(.0001,now+duration)
  osc.connect(g).connect(master);osc.start(now);osc.stop(now+duration+.01)
 }
 function chime(){tone(783,.8,.07);tone(987,.97,.064,.136);tone(1175,.92,.048,.26)}
 function update(t,w){
  listen(t,w)
  if(!on)return
  live.mix(t,w)
  if(w.ride?.type==='metro')doorTone(w,tone)
  let q=field.update(t,w)
  motion.update(t,w)
  let h=w.p.y,ride=q.transit||w.ride?.type==='road'||!!w.motor,now=ctx.currentTime
  filter.frequency.setTargetAtTime(ride?495:h< -1?330:680+90*Math.sin(t*.63),now,.5)
  wind.gain.setTargetAtTime((w.motor?.042+Math.min(.343,Math.abs(w.motor.speed)*.024):ride?.421:q.hover?.38:h< -1?.124:.227+.048*Math.cos(t*.7))*q.room,now,.5)
  rumble.gain.setTargetAtTime((w.motor?.002+Math.min(.022,Math.abs(w.motor.speed)*.00128):ride?.021:w.ride?.ferry?.016:h< -6?.008:0)*q.room,now,.28)
  if(q.birds&&now-lastCall>(q.waves>.63?6.32:10.42)&&!w.world?.isNight){
   lastCall=now;let f=(q.waves>.54?1498:1831)+Math.random()*804
   tone(f,.22,.022,0,f*1.33);tone(f*1.21,.21,.016,.26,f*.91);tone(f,.19,.013,.47,f*1.32)
  }
 }
 function contacts(t,b,queue){
  if(on)field.contacts(t,b,queue)
 }
 return {update,contacts,chime,prepare,screening(state){
  if(state===screening)return
  screening=state
  if(!ctx)return
  if(state||document.hidden)ctx.suspend().catch(()=>{})
  else ctx.resume().catch(()=>{})
 },toggle(){
  if(!ctx)init();ctx.resume();on=!on
  master.gain.setTargetAtTime(on?.62:0,ctx.currentTime,.11)
  if(!on)live.leave()
  if(on){field.reset();motion.reset();chime()}
  return on
 }}
}
