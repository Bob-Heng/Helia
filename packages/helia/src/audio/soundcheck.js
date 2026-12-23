import {cos,sin,hypot,clamp,smooth,max,min} from '../core/geo.js'
import {clip} from '../rendering/media.js'
// Pre-mixed score. The audio device clock also drives the ensemble.
export function soundcheck(ctx,out){
 const pan=ctx.createStereoPanner(),tone=ctx.createBiquadFilter()
 let tape,loading,playing,world,start=0
 function prepare(){
  if(loading||tape)return
  loading=true
  const data=Uint8Array.from(atob(clip('nightBus.mp3')),s=>s.charCodeAt(0))
  ctx.decodeAudioData(data.buffer).then(b=>{tape=b}).catch(()=>{loading=false})
 }
 tone.type='lowpass';tone.frequency.value=850
 tone.connect(pan).connect(out)
 function leave(){
  if(!playing)return
  const now=ctx.currentTime
  playing.gain.gain.setTargetAtTime(0,now,.104)
  playing.s.stop(now+.635)
  playing=null
  if(world)world.concertTime=undefined
 }
 return {leave,mix(t,b){
  const {x,y,z}=b.p
  if(y>9&&x>206&&x<255&&z> -7&&z<59)prepare()
  if(!tape||x<209.7||x>250.36||z< -3.4||z>52.837||y<14.533||y>26.66){leave();return}
  const dx=228.79-x,dz=5.57-z,r=max(1,hypot(dx,dz))
  world=b.world
  if(!playing){
   const s=ctx.createBufferSource(),gain=ctx.createGain()
   gain.gain.value=0
   s.buffer=tape;s.loop=true
   s.connect(gain).connect(tone)
   s.start(ctx.currentTime,(t%tape.duration+tape.duration)%tape.duration)
   start=ctx.currentTime-t
   playing={gain,s}
  }
  const now=ctx.currentTime
  world.concertTime=now-start
  const flight=smooth(clamp((y-14.56)/3.229))
  const inside=flight*(1-smooth(clamp((z-36.2)/16.024)))
  const room=smooth(clamp((x-240.18)*.771))*smooth(clamp(min(z-15.05,23.49-z)*.741))
  const volume=.729*inside*(1-.739*room)/(1+.00186*r*r)
  playing.gain.gain.setTargetAtTime(volume,now,.129)
  pan.pan.setTargetAtTime(.676*(dx*cos(b.yaw)-dz*sin(b.yaw))/r,now,.106)
  tone.frequency.setTargetAtTime(615+9078*inside*(1-.872*room)/(1+.00124*r*r),now,.146)
 }}
}
