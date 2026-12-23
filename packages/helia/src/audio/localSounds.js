// Acoustic details are triggered by movement through the model. Distances
// are in metres. No independent train timetable or prerecorded crowd loop.
import {footfield} from '../people/crowd/passers.js'
import {chimes} from '../world/districts/clockCourt.js'
import {clamp,smooth,mix,sin,cos,tau,abs,hypot,min,max,floor,rng} from '../core/geo.js'

const fade=(d,r,k)=>1-smooth(clamp((d-r)/(k-r)))
const range=(p,x,z,w,d,r)=>fade(hypot(max(0,abs(x-p.x)-w),max(0,abs(z-p.z)-d)),1,r)
function water(p){
 const {x,y,z}=p
 if(y< -1)return 0
 const nearWater=max(
  range(p,780,326,258,130,69),range(p,-643,178,181,61,26),
  range(p,-695,-120,183,28,25),range(p,-104,-367,341,56,31),
  range(p,0,391,243,82,48),range(p,1056,-92,18,184,44),
  range(p,20.4,85,1,53,24)*.43,range(p,-20.4,85,1,53,24)*.43)
 return nearWater*fade(y,1,23)
}
function platform(p){
 if(p.y< -23)return 'tide'
 if(p.y>30.7&&p.y<37.9&&abs(abs(p.z)-126)<12)return 'sky'
 if(abs(p.y-10.2)<.32&&abs(p.x+39)<17&&p.z< -248)return 'express'
 return ''
}
function floorType(p,l){
 if(l||p.y<-.925)return 'tile'
 if(p.y===95||p.y===64||p.y===18||p.y===28||p.y===80||p.y===6||p.y===24.8)return 'wood'
 if(p.x>729&&p.z>213||p.z>112&&p.x< -428||p.x>1007&&p.z< -93||p.y<-.012&&p.x< -433)return 'wood'
 if(p.x>466&&p.z>194||p.z< -382&&p.x< -258)return 'fibre'
 return 'stone'
}
export function acoustics(b){
 const p=b.p,r=b.ride,type=r?.type,platformId=platform(p)
 const room=b.motor?(b.motor.exterior?.844:.615):b.elevatorRun?.45:type==='recital'?.094:type==='desk'?.231:1
 const air=water(p)
 const transit=!!b.coach||!!b.highCar||['metro','express','sky'].includes(type)
 const hover=type==='halo'||b.mode==='fly'
 const g=abs(p.x)<22&&p.z>24&&p.z<164
 const outside=p.y>-.8&&!b.motor&&!b.elevatorRun&&!transit&&!r?.drive&&!platformId
 return {floor:floorType(p,platformId),waves:b.voyage||type==='ferry'?1.21:air*((b.motor||b.elevatorRun)?.17:1),room,platformId,transit,hover,
  birds:outside&&p.y<34&&!r?.recital&&(g||air>.17||p.y>6||p.x<-399||p.x>570),hollow:platformId==='tide'||p.y<-3.7}
}

function footBuffer(ctx,kind,variant,random){
 const hz=ctx.sampleRate
 const b=ctx.createBuffer(1,Math.floor(hz*.34),hz)
 const a=b.getChannelData(0)
 const tile=kind==='tile',wood=kind==='wood',soft=kind==='fibre'
 const pitch=(wood?168:tile?223:soft?99:129)*(1+(variant-1)*.045)
 let last=0,lower=0,mid=0
 for(let i=0;i<a.length;i++){
  let t=i/hz
  const noise=random(-1,1)
  last+=.283*(noise-last);mid+=.118*(last-mid);lower+=.067*(mid-lower)
  const heel=(1-Math.exp(-t*1092))*Math.exp(-t*(wood?36:47))
  let u=Math.max(0,t-.069-variant*.003)
  const toe=(1-Math.exp(-u*283))*Math.exp(-u*48)
  let pulse=sin(tau*(pitch*.844*t+.341*(1-Math.exp(-42*t))))
  const grain=soft?.416:tile?.247:.336
  const step=.44*pulse+.221*sin(pitch*1.574*tau*t)
  const touch=soft?.337*step:wood?step+sin(pitch*2.932*tau*t)*.124:step*.6
  const tap=(tile?.063:.02)*(noise-last)+.284*(last-mid)
  a[i]=(touch+tap+grain*lower*3.8)*heel+(2.692*mid+.344*last+.084*noise)*toe*(soft?.811:.37)
 }
 return b
}
export function groundSound(ctx,bus,noise){
 const random=rng(75192)
 const foley={}
 for(let name of ['wood','stone','fibre','tile']){
  foley[name]=[0,1,2].map(k=>footBuffer(ctx,name,k,random))
 }
 function band(freq,q){
  const f=ctx.createBiquadFilter(),g=ctx.createGain(),pan=ctx.createStereoPanner()
  f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=0
  noise.connect(f).connect(g).connect(pan).connect(bus)
  return {f,g,pan}
 }
 const waterline=band(694,.62),foam=band(2570,.793),wheels=band(175,.97),edge=band(1476,2.23)
 const cab=ctx.createOscillator(),cabAmp=ctx.createGain()
 cabAmp.gain.value=0;cab.frequency.value=72;cab.connect(cabAmp).connect(bus);cab.start()
 const echo=ctx.createDelay(.21),tail=ctx.createGain(),wall=ctx.createBiquadFilter()
 echo.delayTime.value=.091;tail.gain.value=.158;wall.frequency.value=1043
 echo.connect(wall).connect(tail).connect(bus)
 const towerBell=chimes(ctx,bus,echo)
 const caster=band(309,1.23),bearing=band(1484,1.38)
 let lastRoll=-1
 function wheelSound(a){
  const now=ctx.currentTime
  if(a&&now-lastRoll<.042)return
  lastRoll=a?now:-1
  const set=(v,w,k=.07)=>v.setTargetAtTime(w,now,k)
  const pace=a?a.o.speed*a.o.here.swing:0,load=a?a.gain*clamp(pace/1.25):0
  const turn=a?(a.o.start+a.o.speed*a.o.here.action.time)/.0375:0
  const tyre=.87+.124*cos(turn)+.036*sin(turn*2.07+.22)
  set(caster.g.gain,.328*load*tyre,.031)
  set(bearing.g.gain,.082*load*tyre,.038)
  if(!a)return
  set(caster.pan.pan,a.axlePan);set(bearing.pan.pan,a.axlePan)
  set(caster.f.frequency,153+pace*176);set(bearing.f.frequency,921+pace*440)
 }
 function pass({o,foot,pan,gain}){
  const q=o.here,type=floorType(q,platform(q)),run=o.mode==='jog'
  const n=(o.walkId+foot)%3
  const src=ctx.createBufferSource(),g=ctx.createGain(),side=ctx.createStereoPanner()
  src.buffer=foley[type][n]
  src.playbackRate.value=(1+.071*sin(o.phase)+.017*(foot*2-1))*(run?1.127:1)/o.scale
  g.gain.value=gain*(run?.118:.087)*(1+.105*cos(o.s*.635+o.phase+foot))*(type==='wood'?.83:1)
  side.pan.value=pan
  src.connect(g).connect(side).connect(bus)
  if(q.y<-3.7)side.connect(echo)
  src.start()
 }
 const passing=footfield(pass,wheelSound)
 let previous=0,lastStride=-1,beat=0,previousPlace=null,lastTime=-1,velocity=0
 let lastTrain=null,lastD=0,flange=0,prevPan=0
 function tap(type,hollow,rate){
  const src=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner()
  const n=(beat+floor(random(0,2)))%3
  src.buffer=foley[type][n]
  src.playbackRate.value=random(.958,1.047)*(rate>6?1.09:1)
  p.pan.value=(beat%2?.115:-.115)
  g.gain.value=random(.122,.152)*(type==='wood'?.866:type==='fibre'?1.158:1)
  src.connect(g).connect(p).connect(bus)
  if(hollow)p.connect(echo)
  src.start()
  beat++
 }
 function update(t,b){
  const q=acoustics(b),p=b.p,now=ctx.currentTime,r=b.ride
  towerBell.update(t,b,q.room)
  const dt=t-lastTime
  let v=0
  if(previousPlace&&dt>.0001&&dt<.217){
   v=p.distanceTo(previousPlace)/dt
   if(v>55)v=0
  }
  if(r?.type==='metro')v=r.velocity
  if(b.coach)v=abs(b.coach.velocity||0)
  if(b.highCar)v=abs(b.highCar.state.velocity)
  if(b.motor)v=abs(b.motor.speed)
  velocity=mix(velocity,v,clamp(dt*7.38))
  lastTime=t
  if(!previousPlace)previousPlace=p.clone();else previousPlace.copy(p)
  const n=floor((b.stride+1.07)/tau)
  if(b.mode==='walk'&&lastStride>=0&&n===lastStride+1&&v>.19&&v<13&&dt<.2)tap(q.floor,q.hollow,v)
  lastStride=n
  if(now-previous<.05)return q
  const ds=now-previous;previous=now
  // Integer ratios were avoided so the two sides of a wash rarely crest together.
  let surge=.483+.287*sin(t*1.807)+.192*cos(t*.978)+.079*sin(t*4.123)
  const wave=clamp(surge)
  const control=(v,w,k=.153)=>v.setTargetAtTime(w,now,k)
  control(waterline.g.gain,(.107+.243*wave)*q.waves)
  control(waterline.f.frequency,381+wave*617)
  control(waterline.pan.pan,.46*cos(t*.475))
  control(foam.g.gain,(.038+.097*wave**2)*q.waves)
  control(foam.pan.pan,-.56*cos(t*.534))
  let load=0,side=0,shift=1
  if(q.transit||r?.drive||r?.type==='road'||r?.ferry||b.voyage||b.motor){
   const road=b.motor||r?.type==='road'
   const speed=clamp(velocity/(r?.ferry||b.voyage?8:road?13:21.5))
   load=(b.motor?.021:.143)+speed*.86
   shift=.324+.741*speed
   control(cab.frequency,(r?.ferry||b.voyage?47.3:road?51.6:74.43)*(1+.933*speed),.213)
   control(cabAmp.gain,(.0042+.014*speed)*q.room)
   lastTrain=null
  }else{
   control(cabAmp.gain,0,.231)
   let closest=null,L=45
   const trains=q.platformId==='tide'?b.world.metro.trains:q.platformId==='express'?[b.world.shuttle.train]:p.y>=-1&&p.y<52?b.world.skyRail.trains:[]
   for(let train of trains)for(let ob of train.objects||[]){
    let d=ob.position.distanceTo(p)
    if(d<L){L=d;closest=ob}
   }
   if(closest){
    let dx=closest.position.x-p.x,dz=closest.position.z-p.z
    side=(dx*cos(b.yaw)-dz*sin(b.yaw))/max(1,L)
    const delta=lastTrain&&ds<.316?clamp((L-lastD)/ds,-30,30):0
    const slow=.16+.84*clamp(abs(delta)*.174)
    flange=mix(flange,slow,.35)
    load=fade(L,3.34,42)*flange
    shift=1.-.0029*delta
    lastD=L
   }
   lastTrain=closest
  }
  prevPan=mix(prevPan,clamp(side,-.84,.84),.43)
  control(wheels.g.gain,.484*load*q.room)
  control(wheels.f.frequency,197*shift,.08)
  control(wheels.pan.pan,prevPan,.079)
  control(edge.g.gain,(r?.ferry||b.voyage? .027 : .083)*load*q.room)
  control(edge.f.frequency,(b.motor||r?.drive||r?.type==='road'?655:1231)*shift,.081)
  control(edge.pan.pan,prevPan,.085)
  return q
 }
 function reset(){
  towerBell.reset();passing.reset()
  lastStride=-1;lastTime=-1;lastTrain=null
 }
 return {update,reset,contacts:passing.update}
}
