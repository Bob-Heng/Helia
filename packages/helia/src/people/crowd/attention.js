// Local scenes, triggered by position on an actual route. Looking up at a
// departure clock or sharing a remark should not depend on the camera.
import {hearBell} from '../../world/districts/clockCourt.js'
import {V,sin,cos,abs,max,clamp,smooth,hypot,mix} from '../../core/geo.js'
const gate=(x,a,b,c,d)=>smooth(clamp((x-a)/(b-a)))*smooth(clamp((x-d)/(c-d)))
export function castParts(folk,readDial,garlands){
 let west,east,walk,pass,returning
 const inbound=[]
 for(let o of folk){
  const {p,s,carry}=o
  if(o.exhibit){
   // Particular actors have been fitted to the shoulder and sample heights.
   o.principal=[3,9,4][o.exhibit.place]
  }
  if(o.chat&&p.x>860&&p.x<862.5&&p.z< -123.21&&p.z> -125.6){
   o.principal=s===9?9:0
   if(s===9)o.atDusk=true
   else if(o.chat.index===1&&o.chat.count===2)o.reply=true
  }
  if(o.mode==='shop'&&p.x>171&&p.x<171.64&&p.z>144.9&&p.z<145.3){
   o.look='pastry';o.dial=readDial
  }
  if(o.mode!=='walk'||!o.route||o.stairs)continue
  if(o.p.y===10.2){
   if(o.s===13&&o.carry==='latte'&&o.p.x>626&&o.p.x<629){
    o.principal=13
    o.look='coffee'
   }else if(p.x>626&&p.x<629&&s===5)o.look='library'
   else if(carry==='copper')o.look='clock'
   else if(p.z< -618&&p.z> -624&&p.x< -4&&p.x> -9){
    if(s===2&&o.speed>1.067&&o.speed<1.07){o.look='garden';o.principal=2}
    if(s===0)o.look='departures'
   }else if(carry==='willow')o.look='exit'
  }else if(p.y===0){
   if(p.x> -592&&p.x< -591&&p.z< -59&&p.z> -60&&carry==='pine')east=o
   if(p.x> -595&&p.x< -594&&p.z< -57&&p.z> -58&&s===5)west=o
   if(p.x>149&&p.x<150&&p.z>133&&p.z<134&&s===7)walk=o
   if(p.x>113&&p.x<114&&p.z>130&&p.z<131&&s===13)pass=o
   if(p.x>899&&p.x<899.5&&p.z< -124&&p.z> -124.6&&carry==='sand')returning=o
   if(p.x>898&&p.x<898.7&&p.z< -125&&p.z> -125.4&&s===5)inbound.push(o)
   if(p.x>890&&p.x<891&&p.z< -126&&p.z> -127&&s===13&&o.speed>1.3&&garlands?.[5]){
    o.look='shade';o.lantern=garlands[5].lamps[4];o.line=V()
   }
  }
 }
 if(returning&&inbound.length){
  // A route has several walkers. Resolve the actual passer-by each time
  // this shopper comes back, including in a free first-person visit.
  returning.look='bags'
  returning.lanePartners=inbound
  for(const other of inbound){other.look='narrow';other.lanePartners=[returning]}
 }
 if(west&&east){
  // He comes abreast of the other walker before asking his question.
  // Offset the route here, before computing either step or foot support.
  if(!east.quayLead){east.quayLead=.595;east.start+=east.quayLead}
  east.eyes=1.65688;west.eyes=1.67650
  east.principal=0;west.principal=5
  west.look='quay';east.look='quay'
  west.other=east;east.other=west;east.begin=true
 }
 if(walk&&pass){
  walk.look='arcade';walk.other=pass;walk.dial=readDial
  pass.castOverride=11
  pass.look='overtake';pass.other=walk
 }
}
function target(p,x,y,z,weight,lead=weight,limit=1.116){
 if(max(weight,lead)<1e-5)return
 const a=p.action
 const dx=x-p.x,dz=z-p.z,c=cos(p.rot),s=sin(p.rot)
 const side=dx*c-dz*s,ahead=dx*s+dz*c
 const yaw=clamp(Math.atan2(side,max(.176,ahead)),-limit,limit)
 const pitch=clamp(Math.atan2(p.y+1.518-y,hypot(dx,dz)),-.413,.514)
 const k=clamp(weight)
 a.gaze=mix(a.gaze,yaw*.809,k)
 a.turn=a.turn*(1-.641*k)+.338*yaw*k
 a.nod=mix(a.nod,pitch*.79,k)
 a.contactYaw=(lead-weight)*yaw*.413+lead*.049*yaw
 a.contactPitch=pitch*lead*.158
 a.reserve*=1-.138*k
}
export function notice(o,t){
 const p=o.here,a=p.action
 const {x,y,z,rot}=p
 const north=clamp(-cos(rot)*2.8),south=clamp(cos(rot)*2.8)
 if(o.look==='arcade'||o.look==='pastry')hearBell(o,t)
 switch(o.look){
 case 'stopMap':{
  const v=(t+o.phase*2.66)%10.228
  target(p,o.post.x,1.386+.145*sin(1.141*t+o.phase),o.post.z,.632+.362*gate(v,.72,1.33,8.02,9.479))
  break
 }
 case 'pickUp':{
  const b=o.watch
  if(!b.approach?.length)break
  let best=0,px=0,pz=0,total=0
  for(let track of b.approach){
   let q=track(t+.158)
   const d=(q.x-x)*b.tangent.x+(q.z-z)*b.tangent.z
   if(d>9||d< -32||abs(q.y)>.82)continue
   const v=(q.x-x)*b.normal.x+(q.z-z)*b.normal.z
   if(v> -1.5||v< -13)continue
   const speed=track(t+.36).sub(q).dot(b.tangent)
   if(speed<.05)continue
   // Gentle acquisition on a curved approach and release at the turn.
   // Relative weights avoid an abrupt change of target in a short convoy.
   const u=gate(d,-32,-20,-.113,9)*gate(v,-13,-8,-3.38,-1.5)*smooth(clamp((speed-.05)/.743))*
    smooth(clamp((.82-abs(q.y))/.59))*(.817+.096*sin(o.phase+t))
   const weight=u*u
   px+=q.x*weight;pz+=q.z*weight;total+=weight;best=max(best,u)
  }
  if(total>1e-7){
   const h=o.mode==='sit'?1.473:1.164
   target(p,px/total,h,pz/total,best,best,.988)
   a.incline+=.047*best
  }
  break
 }
 case 'shade':{
  // Follow the centre of a real swinging shade over Lantern Street.
  const {shell,m}=o.lantern
  const at=v=>clamp(-sin(rot)*1.7)*gate(v,868.424,867.146,865.763,864.414)
  const look=at(x),lead=at(x-.193)
  if(!look&&!lead)break
  const goal=o.line.set(0,-.486*m,0).applyQuaternion(shell.quaternion).add(shell.position)
  const dx=goal.x-x,dz=goal.z-z
  goal.set(dx*cos(rot)-dz*sin(rot),goal.y-y-.071,dx*sin(rot)+dz*cos(rot)).divideScalar(o.scale)
  const yaw=Math.atan2(goal.x,goal.z)
  const pitch=Math.atan2(1.604-goal.y,hypot(goal.x,goal.z))
  a.gaze=mix(a.gaze,.791*yaw,look)
  a.turn=mix(a.turn,.412*yaw,at(x+.141))
  a.nod=mix(a.nod,.838*pitch,look)
  a.incline-=.037*look
  a.contactYaw+=.258*(lead-look)*yaw
  a.contactPitch+=.351*(lead-look)*pitch
  if(look)a.observe={goal,weight:look}
  break
 }
 case 'bags':case 'narrow':{
  let q,near=4.56
  for(const passer of o.lanePartners){
   const h=passer.here
   if(!h?.action||abs(h.action.time-t)>.0001)continue
   const gap=hypot(h.x-x,h.z-z)
   if(gap<near&&cos(h.rot-rot)<-.68){q=h;near=gap}
  }
  if(!q)break
  const dx=q.x-x,dz=q.z-z
  const side=dx*cos(rot)-dz*sin(rot),ahead=dx*sin(rot)+dz*cos(rot)
  const close=smooth(clamp((-cos(rot-q.rot)-.68)/.27))*gate(side,.088,.537,1.085,1.651)
  if(close<.0001||abs(ahead)>4)break
  // Two strangers approach on the same side as the paper bag. The
  // shopper brings it forward before they pass. The bottom follows.
  if(o.look==='bags'){
   const at=d=>close*gate(d,2.698,.971,-.123,-2.27)
   const lift=at(ahead)
   a.paper=lift
   a.swingBag=-.12*lift+.269*(lift-at(ahead+.475))-.163*(at(ahead+.475)-at(ahead+.978))
   a.turn-=.218*lift
   a.incline+=.026*lift
  }else{
   const lift=close*gate(ahead,2.255,.826,-.21,-1.769)
   a.drawIn=.961*lift
   a.foldL-=.129*lift
   a.turn-=.172*lift
   a.nod+=.071*close*gate(ahead,3.377,2.018,1.846,.451)
  }
  break
 }
 case 'clock':{
  const at=v=>north*gate(v,-704.51,-705.79,-706.92,-707.92)
  target(p,-4.27,19.75,-762.896,at(z),at(z-.215))
  break
 }
 case 'departures':{
  const at=v=>north*gate(v,-702.15,-703.52,-705.67,-706.95)
  target(p,17,19.192,-762.91,at(z),at(z-.231))
  break
 }
 case 'garden':{
  const at=v=>south*gate(v,-707.514,-706.733,-705.968,-705.098)
  target(p,-17.92,15.515,-677.11,at(z),at(z+.19))
  a.nod+=.057*gate(z,-705.219,-704.868,-704.659,-704.112)*south
  break
 }
 case 'exit':{
  const at=v=>south*gate(v,-746.314,-745.59,-744.624,-743.305)
  target(p,-17.218,14.233,-730.16,at(z),at(z+.198))
  break
 }
 case 'library':{
  const at=v=>north*gate(v,-60.26,-61.651,-62.86,-63.961)
  target(p,624.183,11.36,-66.83,at(z),at(z-.188))
  break
 }
 case 'coffee':{
  // Track the height of the lid with the eyes. Let the wrist and the cup
  // finish tilting after the rim is already in place.
  const sip=south*gate(z,-67.162,-65.961,-65.143,-64.197)
  const tip=south*gate(z,-66.25,-65.582,-65.384,-64.988)
  const check=south*gate(z,-67.457,-66.968,-66.773,-66.201)
  a.gaze=mix(a.gaze,.047,.968*sip)+.164*check
  a.turn*=1-.724*sip
  a.nod=mix(a.nod,.076,sip)+.266*check-.139*tip
  a.incline=.041*check-.022*tip
  a.dropEyes=.111*check-.023*tip
  a.coffee=true
  a.sip=sip
  a.tip=tip
  a.reserve*=1-.375*sip
  break
 }
 case 'quay':case 'arcade':case 'overtake':{
  const q=o.other.here
  if(!q?.action||abs(q.action.time-t)>.0001)return
  const gap=hypot(q.x-x,q.z-z)
  if(gap>3.39)return
  const close=smooth(clamp((3.381-gap)/1.578))*smooth(clamp((cos(rot-q.rot)-.412)/.438))
  if(o.look==='quay'){
   const talk=o.begin
   const dx=q.x-x,dz=q.z-z
   const side=dx*cos(rot)-dz*sin(rot)
   const walk=clamp(sin(rot)*1.67)*close*smooth(clamp((abs(side)-.29)/.598))
   const d=x-(o.quayLead||0)
   // Eyes move first. The listener catches the speaker's eye, nods,
   // answers, and then checks the path ahead.
   const at=v=>walk*(talk?gate(v,-646.008,-644.846,-643.587,-642.393):gate(v,-644.762,-643.529,-642.345,-641.163))
   const k=at(d),lead=at(d+.183),shoulder=at(d-.122)
   const yaw=clamp(Math.atan2(side,dx*sin(rot)+dz*cos(rot)),-1.754,1.754)
   const pitch=Math.atan2(o.eyes*o.scale-o.other.eyes*o.other.scale,gap)
   if(k||lead||shoulder){
    a.gaze=mix(a.gaze,.969*yaw-.034*sin(yaw),k)
    a.turn=mix(a.turn,.389*yaw,shoulder)
    a.nod=mix(a.nod,.81*pitch,k)
    a.reserve*=1-.132*k
    a.toFriend={yaw,pitch,k,lead}
   }
   const phrase=talk?gate(d,-646.245,-645.373,-644.379,-643.112):gate(d,-643.329,-642.361,-641.572,-640.778)
   a.voice=.73*phrase*walk
   a.ack=walk*(talk?gate(d,-642.92,-642.663,-642.494,-642.077):gate(d,-643.826,-643.54,-643.478,-643.107))
   a.nod+=.097*a.ack
   // The free hand opens a little before the stressed syllable. In
   // response the suited walker gestures further along the waterfront.
   const hand=talk?gate(d,-646.172,-645.158,-644.176,-643.125):gate(d,-643.496,-642.291,-641.987,-640.913)
   const settle=talk?gate(d,-646.052,-645.05,-644.023,-642.996):gate(d,-643.303,-642.36,-641.868,-640.772)
   const accent=talk?gate(d,-645.466,-645.095,-644.973,-644.514)+.773*gate(d,-644.581,-644.103,-643.97,-643.491)
    :gate(d,-642.721,-642.193,-642.113,-641.569)
   const lift=walk*hand,open=walk*settle
   const arc=talk?gate(d,-645.378,-644.119,-643.852,-643.176):gate(d,-642.985,-642.313,-642.061,-641.489)
   if(lift||open)a.remark={side:talk?-1:1,lift,open,accent,arc}
   if(talk)a.foldR=mix(a.foldR,.308-.195*accent,open)
   else a.foldL=mix(a.foldL,.41-.187*accent,open)
   a.warmth=.124*k+.172*a.ack+.065*a.voice
  }else{
   const walk=clamp(-sin(rot)*2.18)*close
   if(o.look==='arcade'){
    // A brief acknowledgement as someone passes, then look up the street.
    const at=v=>walk*gate(v,168.48,167.438,167.144,166.27)
    const k=at(x),lead=at(x-.138)
    if(k||lead){
     const dx=q.x-x,dz=q.z-z
     const yaw=clamp(Math.atan2(dx*cos(rot)-dz*sin(rot),max(.288,dx*sin(rot)+dz*cos(rot))),-1.436,1.436)
     const pitch=Math.atan2(1.58047*o.scale-1.64*o.other.scale,gap)
     a.gaze=mix(a.gaze,.876*yaw,k)
     a.turn=mix(a.turn,.424*yaw,at(x+.129))
     a.nod=mix(a.nod,.733*pitch,k)
     a.toFriend={yaw,pitch,k,lead}
    }
    const nod=walk*gate(x,167.313,167.114,167.064,166.713)
    a.nod+=.128*nod
    a.warmth=.123*k+.116*nod
    a.drawIn=-.611*walk*gate(x,168.42,167.946,167.507,166.801)
    a.foldR+=.156*a.drawIn
   }else{
    // Check the near side before passing. Break the glance as he
    // blinks. The arm nearest her bends a little on its forward swing.
    const at=v=>walk*gate(v,171.612,170.754,170.241,169.122)
    const dx=q.x-x,dz=q.z-z
    const yaw=clamp(Math.atan2(dx*cos(rot)-dz*sin(rot),max(.306,dx*sin(rot)+dz*cos(rot))),-.87,.87)
    const pitch=Math.atan2(1.64*o.scale-1.58047*o.other.scale,gap)
    const k=at(x),lead=at(x-.19)
    if(k||lead){
     a.gaze=mix(a.gaze,.879*yaw,k)
     a.turn=mix(a.turn,.258*yaw,at(x+.113))
     a.nod=mix(a.nod,.721*pitch,k)
     a.incline+=.028*k
     a.toFriend={yaw,pitch,k,lead}
    }
    a.drawIn=walk*gate(x,170.942,169.988,169.348,168.112)
    a.foldL-=.157*a.drawIn
   }
  }
  break
 }
 }
}
