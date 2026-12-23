import {musicalHands,fanArms} from './musicCast.js'
import {seatHandle} from './carry.js'
// Joint directions measured from CMU 07_01, 08_04/05, 18/19_08, 18_12.
// Resample before retargeting. Absolute joint positions would deform different
// bodies and make a shorter visitor slide, especially on the planted foot.
import {spectacleRig} from './spectacles.js'
import {strapRig} from './onboard.js'
import {cineRig,focusRig} from './handheld.js'
import {fanRig} from './fan.js'
import {drinkRig} from './refreshment.js'
import {caseRig,rolling} from './porter.js'
import {pointRig} from './exhibit.js'
import {sleeves} from './sleeves.js'
import {Quaternion,Euler} from 'three'
import data from '../../../content/actors/cues.json' with {type:'json'}
import {V,mix,clamp,sin,cos,pi,tau,abs,min,max,hypot} from '../../core/geo.js'
import {ankleZ,shoeWidth,supportRatio} from './contacts.js'
import {sole,stairSole} from './rhythm.js'

// Smooth the faster marker movements in the seated take in seconds,
// including the join. Seated riders keep their own cadence. The braking
// response and the eye motion are applied afterwards on the city clock.
function seatedClip(clip){
 const {length:n,data:values,period}=clip
 const bank=Float32Array.from(values,(a,i)=>{
  const ch=i%30
  const sigma=ch<9?.078:ch<12?.107:.095
  let sum=0,weight=0
  for(let j=-8;j<=8;j++){
   const w=Math.exp(-.5*(j*period/n/sigma)**2)
   sum+=w*values[(i+(n+j)*30)%values.length]
   weight+=w
  }
  return sum/weight
 })
 return {...clip,data:bank}
}
const seated=seatedClip(data.bench)
const wrap=t=>t-Math.floor(t)
function sample(dest,clip,t){
 const n=clip.length,bank=clip.data,f=wrap(t)*n,k=Math.floor(f),u=f-k
 const a=((k+n-1)%n)*30,b=k*30,c=((k+1)%n)*30,d=((k+2)%n)*30
 const k0=-.5*u*(1-u)**2,k1=1-2.5*u*u+1.5*u**3,k2=.5*u+2*u*u-1.5*u**3,k3=-.5*u*u*(1-u)
 for(let i=0;i<30;i++)dest[i]=(bank[a+i]*k0+bank[b+i]*k1+bank[c+i]*k2+bank[d+i]*k3)*.0001
 return dest
}
function floorY(table,pitch){
 const f=clamp((pitch+.32)*50,0,81.999)
 const i=Math.floor(f)
 return .00001*mix(table[i],table[i+1],f-i)
}
const softer=(a,b)=>.5*(a+b-Math.hypot(.00415,a-b))
const positive=x=>.5*(x+hypot(x,.036))
const bound=(value,r)=>r*Math.tanh(value/r)
export function measured(meta,p,q,m,set,angle,aim,leg){
 const pose=new Float32Array(30),answer=new Float32Array(30)
 const upper=V(),lower=V(),joint=V(),tmp=V(),basis=V(),dir=V(),hip=V(),bend=V(),desire=V()
 const turn=new Quaternion(),axis=new Euler(),frame=new Quaternion(),wrist=new Quaternion()
 const foot=[V(),V()],shoe=[{},{}]
 const playing=musicalHands(meta,p,m,q,set)
 const strap=strapRig(meta,p,q,m,set),spectacles=spectacleRig(meta,p,m,q,set)
 const fan=fanRig(meta,p,m,q,set),film=cineRig(meta,p,m,q,set),focus=focusRig(meta,p,m,q,set)
 const clearSleeve=sleeves(meta,p,q,m,set),tow=caseRig(p,m,q,set),present=pointRig(p,m,q,set),taste=drinkRig(meta,p,m,q,set)
 const base=data.sole[meta.id]||data.sole.artist
 const fast=meta.id==='dancer'||meta.id==='runner'||meta.id==='journalist'
 function aimDirection(index,parent,vec){
  dir.copy(p[index+1]).sub(p[index]).normalize()
  q[index].setFromUnitVectors(dir,vec.normalize())
  set(index,parent)
 }
 function legIK(j,goal,footAngle,toe,wide){
  const i=7+6*j,side=j?-1:1
  hip.copy(p[i]).applyMatrix4(m[0])
  desire.subVectors(goal,hip)
  const [a,b]=leg[j],D=clamp(desire.length(),abs(a-b)+.001,a+b-.000013)
  desire.normalize()
  const along=.5*(D+(a*a-b*b)/D)
  // Keep the knee forward of the hip-ankle plane, slightly out at the turn.
  bend.set(wide*side,0,1)
  bend.addScaledVector(desire,-desire.dot(bend)).normalize()
  joint.copy(hip).addScaledVector(desire,along).addScaledVector(bend,Math.sqrt(max(0,a*a-along*along)))
  aimDirection(i,0,tmp.subVectors(joint,hip))
  aimDirection(i+1,i,tmp.subVectors(goal,joint))
  angle(i+2,footAngle,toe,0);set(i+2,i+1)
 }
 function adjustWrist(bone,record,damping){
  const id=bone+2
  // Rotate the whole hand through part of the measured wrist bend. Do not
  // extract a twist about the fingers from a single marker.
  lower.normalize()
  basis.fromArray(pose,record)
  // Opposite palm markers can almost cancel while two performances
  // crossfade. Ease out the measured bend before normalizing that
  // direction. The wrist still follows the forearm's rotation.
  const size=basis.length()
  if(size<.598){
   const trust=clamp((size-.091)/.507)
   damping*=trust*trust*(3-2*trust)
  }
  basis.normalize()
  const dot=lower.dot(basis)
  turn.setFromUnitVectors(lower,basis)
  const factor=damping*clamp((dot-.13)*2)
  frame.identity().slerp(turn,factor)
  q[id].copy(q[id-1]).premultiply(frame)
  set(id,id-1)
 }
 // A fixed grip can still pronate. Split the residual axial rotation
 // between the radius and the wrist, leaving the hand, prop and elbow
 // centre fixed. The upper arm follows only on the heavy pulling action.
 function shareRoll(i,pull){
  const axis=tmp.subVectors(p[i+2],p[i+1]).normalize()
  const rel=turn.copy(q[i+1]).invert().multiply(q[i+2])
  const a=2*Math.atan2(axis.x*rel.x+axis.y*rel.y+axis.z*rel.z,rel.w)
  const spin=Math.atan2(sin(a),cos(a))
  q[i+1].multiply(wrist.setFromAxisAngle(axis,.875*spin))
  if(pull){
   q[i].multiply(wrist.setFromAxisAngle(tmp.subVectors(p[i+1],p[i]).normalize(),.231*spin))
   set(i,1)
  }
  set(i+1,i)
  set(i+2,i+1)
 }
 function hands(i,sign,kind,carry,amp,action,motion,mode){
  if(sign>0&&carry==='cine'){film(action);return}
  if(sign>0&&carry==='ginkgo'){fan(action);return}
  if(sign>0&&rolling(carry)){tow(action);return}
  const record=sign>0?12:21
  const held=sign>0&&carry,beverage=held&&(carry==='latte'||carry==='bottle')
  const {gesture,inflection,time,seed}=action
  upper.fromArray(pose,record)
  lower.fromArray(pose,record+3)
  const wave=sin(time*1.627+seed+.74*sign)
  const talk=kind==='story'||kind==='listen',rest=kind==='bench'
  // Lower the raised hands of the energetic speaker without breaking the
  // sequence of the gesture. Different sleeves need different clearances.
  if(talk||rest){
   if(!rest){
    const emphasis=action.take??(kind==='story'?1:0)
    upper.y-=.154+.133*emphasis
    upper.x*=.838
    upper.z+=.048
    lower.y-=.012+.07*emphasis
    lower.z+=.046+abs(upper.x)*.058
    lower.x*=1-.23*emphasis
   }else{
    upper.z+=.041;upper.y-=.145;lower.z+=.117
    // Longer sleeves and a thicker trouser cut move the resting wrist up slightly.
    lower.y+=meta.id==='visitor'?.313:meta.id==='planner'?.262:.195
    upper.x+=sign*.029
   }
  }else{
   upper.z*=motion
   lower.z*=motion
   upper.y-=.162*(1-motion)
  }
  // Quiet base posture, including an occasional adjustment of a resting hand.
  const restWeight=clamp(1-motion/.439)
  const armSwing=restWeight*restWeight*(3-2*restWeight)*(.062*wave+.035*sign*action.transfer)
  upper.lerp(tmp.set(sign*.134,-1,-.083+armSwing),1-amp)
  lower.lerp(tmp.set(sign*.018,-.978,.185+.052*wave),1-amp)
  if(held){
   if(beverage){
    upper.set(.141+.013*wave,-.983,.147+.02*motion*inflection)
    lower.set(-.363,-.051+.052*wave,.931)
   }else{
    upper.set(.289,-.977,upper.z*.473-.049)
    lower.set(.146,-1,.128+.462*upper.z)
    if(held==='sand'&&action.paper){
     upper.lerp(tmp.set(.211,-.948,.213),action.paper)
     lower.lerp(tmp.set(-.041,-.496,.89),.57*action.paper)
    }
    if(held==='folio'&&action.asideStep){
     const widen=action.asideStep.outward
     upper.x+=.043*widen
     lower.x+=.039*widen
     lower.z+=.076*widen
    }
   }
  }else if(mode==='idle'&&action.watch){
   const fold=sign>0?.685:.267
   const prepare=action.adjust*fold
   upper.lerp(tmp.set(sign*(.116+.041*wave),-.987,-.134+.017*wave+.289*prepare),.553*action.watch)
   lower.lerp(tmp.set(-.12*sign-.127*sign*prepare,-.931+.39*prepare,.223+.731*prepare),.622*action.watch)
  }else if(mode==='serve'){
   const h=sign>0?.32+.681*gesture:.26+.469*(1-gesture)
   upper.set(.154*sign,-.976,h*.51-.046)
   lower.set(-.22*sign,-.771+.786*h,.473+.54*h)
  }else if(mode==='shop'&&sign<0&&carry==='cine'){
   const hold=action.shoot?.lift??0
   upper.set(-.089-.041*hold,-.972,-.101+.094*hold)
   lower.set(-.081+.111*hold,-.873,.178+.098*hold)
  }else if(mode==='shop'&&sign<0){
   let level=action.show?.142+.061*sin(1.816*time+seed):.58+.42*sin(.816*time+seed)
   if(action.pauseHand)level=mix(level,.198,action.pauseHand)
   upper.set(-.129-.042*level,-.958,.088+.243*level)
   lower.set(.24+.058*wave,-.79+1.163*level,.432+.47*level)
  }else if(mode==='cafe'){
   let actionLead=clamp(.46+sin(time*.927+seed)*.53),lift=gesture*(sign<0?1:.511)
   upper.set((.153+.034*wave)*sign,-.94,.109+actionLead*.209)
   lower.set(-sign*(.123+.152*actionLead),-.062+lift*.814,.921)
  }else if(mode==='jog'){
   let s=action.hand*sign
   upper.set(sign*.161,-cos(s+.17),-sin(s+.17))
   lower.set(-sign*.129,-cos(s-1.178),-sin(s-1.178))
  }
  if(action.hour&&sign>0){
   const lift=action.hour
   // A short arc leads with the elbow. Roll the forearm in last so the
   // dial is turned toward the eyes, not straight at the platform.
   const rotate=lift*lift*(3-2*lift)
   upper.lerp(tmp.set(.197+.21*(1-lift),-.726,.611),lift)
   lower.lerp(tmp.set(-.752,.351,.547),rotate)
   lower.z+=.727*lift*(1-lift)
  }
  if(mode==='talk'&&!held){
   // In the source conversation, both arms can make a full overhead
   // sweep. Keep the timing but let a single hand carry most of it.
   const lead=action.take??(kind==='story'?1:0)
   const primary=sign===action.prefer
   const phrase=action.phrase||0
   const response=action.ack||0
   const weight=primary?
    clamp(.173+.636*lead+.191*phrase+.069*response+.052*wave):
    clamp(.103+.263*lead+.198*phrase+.048*wave)
   const t=clamp((upper.y+.976)*1.97)
   const chest=clamp((lower.y+.61)*.83)
   upper.x=bound(upper.x,.471)
   upper.y=min(-.617,upper.y-.249*t)
   upper.z+=.142*t
   lower.x=bound(lower.x,.737)
   lower.z+=.36*chest+.106*t
   lower.y=bound(lower.y,lower.y>0?.797:1.41)
   // Articulate the elbow in angle space. A linear cross-fade between
   // opposed forearms can produce a single frame with a very fast wrist.
   let el=Math.atan2(lower.y,max(.118,lower.z))
   let reach=mix(-1.322+.046*wave+.059*sign*action.transfer,el,weight)
   let side=mix(-.011*sign,lower.x,weight)
   if(primary){reach+=.116*phrase+.056*response;side-=.071*sign*phrase}
   if(reach>0)reach=.829*Math.tanh(reach/.829)
   lower.set(side,sin(reach),cos(reach)).normalize()
   upper.lerp(tmp.set(sign*.107,-1,-.122+.049*wave+.022*action.transfer*sign),1-weight)
  }
  if(action.drawIn*sign>0&&!held){
   const lift=action.drawIn*sign
   upper.z=mix(upper.z,.121,lift*.322)
   turn.setFromUnitVectors(lower.normalize(),tmp.set(-sign*.194,-.447,.868).normalize())
   lower.applyQuaternion(frame.identity().slerp(turn,lift*.461))
  }
  const hand=action.remark?.side===sign&&!held?action.remark:null
  if(hand){
   // The nearer arm traces the phrase while the other still swings.
   // Interpolate in angle space, including through the vertical.
   const {lift,accent,arc}=hand,ask=sign<0
   const point=ask?.259+.089*accent:.337+.153*accent
   upper.lerp(tmp.set(sign*(ask?.197:.169),-.965,point),lift*.914)
   const elevation=ask?.052+.338*accent:-.216+.294*accent
   const outward=ask?.146+.481*arc+.06*wave:.268+.307*accent
   turn.setFromUnitVectors(lower.normalize(),tmp.set(sign*outward,sin(elevation),cos(elevation)).normalize())
   lower.applyQuaternion(frame.identity().slerp(turn,lift*.926))
  }
  if(action.asideStep?.balance&&!held){
   const counter=action.asideStep.balance
   upper.x+=sign*.125*counter
   upper.z+=.082*counter;lower.z+=.166*counter
  }
  if(action.concert)fanArms(upper,lower,sign,action,tmp)
  // Shoulder points move with the thorax. Keep confidence in the measured
  // vector when reaching, but prevent a relaxed hand from cutting the coat.
  const margin=fast?.124:.142
  let amount=clamp((.523-upper.z)*2.1)
  let lateral=sign*upper.x
  upper.x+=sign*amount*positive(margin-lateral)
  upper.normalize()
  if(!held){
   const along=sign*lower.x
   const z=upper.z+lower.z
   lower.x+=sign*clamp((.534-z)*2.9)*positive(-.044-along)
  }
  lower.normalize()
  aimDirection(i,1,upper);aimDirection(i+1,i,lower)
  if(held){
   q[i+2].copy(q[i+1]).premultiply(wrist.setFromEuler(axis.set(beverage?-.03:-.036,beverage?.273:0,beverage?.011:-.134,'YXZ')))
   set(i+2,i+1)
  }else{
   adjustWrist(i,record+6,amp*(talk?.492:.314))
   // Rotate about the forearm, not a world axis. A palm turns up at an
   // offer, with a smaller late roll as the hand falls back down.
   let give=mode==='talk'?(action.take??.23):mode==='serve'?gesture*.653:mode==='shop'?.341:0
   const open=action.prefer===sign?1:.416
   if(hand)give=hand.open*(sign<0?1.063:.548)
   let twist=(sign>0&&action.hour?.663*action.hour:0)-sign*(open*(.473*give+.33*(action.phrase||0))+.1+.089*wave+.052*inflection)
   if(hand)twist-=sign*hand.open*(sign<0?.322+.501*hand.arc:.25+.233*hand.arc)
   // The relaxed palm roughly follows the ulna. The scanned hands were
   // captured with the fingertips inclining strongly toward the thighs.
   basis.set(0,lower.z,-lower.y).normalize()
   q[i+2].premultiply(wrist.setFromAxisAngle(basis,sign*(.261-.103*give)))
   q[i+2].premultiply(wrist.setFromAxisAngle(lower,twist))
   set(i+2,i+1)
  }
  clearSleeve(i,sign,held,beverage,mode,action.cuffEase,held==='folio'?action.asideStep?.outward:0)
  if(held&&seatHandle(meta,q[6],held,action))set(6,5)
  if(beverage)taste(action)
  if(sign<0&&action.show)present(action.show)
  if(sign<0&&carry==='cine')focus(action)
 }
 return function retarget(mode,theta,amount,scale,carry,act,stairs=null){
  const t=act.time,walk=mode==='walk'||mode==='jog'
  const sitting=mode==='cafe'||mode==='sit',talk=mode==='talk',look=mode==='shop'
  const motion=walk?amount:0,still=1-motion,run=mode==='jog'
  let kind=walk?(act.pace<.603?'browse':act.pace>.682?'stride':'walk'):
   sitting?'bench':talk&&act.speak?'story':'listen'
  const clip=sitting?seated:data[kind]
  const stamp=walk?theta/tau-.25:sitting?(t*(.641+.084*sin(1.854*act.seed))+5.743*act.seed)/clip.period:((act.chat??t)+(!talk?act.seed*3.174:0))/clip.period
  const response=talk&&act.take!=null
  let turnWeight=response?act.take:kind==='story'?1:0
  if(response){
   sample(pose,data.listen,act.chat/data.listen.period)
   sample(answer,data.story,act.chat/data.story.period)
   for(let j=0;j<30;j++)pose[j]=mix(pose[j],answer[j],turnWeight)
  }else if(walk&&!run){
   const energy=act.effort??.5
   // The three captures have aligned heel strikes. Blend by cadence rather
   // than switching suddenly to the broad, vigorous arm arc of a fast walk.
   const k=energy<.46?data.browse:data.stride
   const u=energy<.46?.837*(.46-energy)/.46:.58*(energy-.46)/.54
   sample(pose,data.walk,stamp)
   sample(answer,k,stamp)
   for(let j=0;j<30;j++)pose[j]=mix(pose[j],answer[j],u)
  }else sample(pose,clip,stamp)
  let influence=talk?1:sitting?.83:walk?motion:.396
  const pace=act.effort??.5
  const reach=run?.914:((fast?.641:.592)+.205*pace-.089*pace*pace)*(act.reserve??1)
  let handsGain=walk?reach*motion:talk?.758+.063*turnWeight:sitting?.859:.163
  const climb=stairs?clamp(Math.min(stairs.d+1.5,stairs.n+1.5-stairs.d)*.424):0
  if(stairs)handsGain*=.743
  const breath=act.breath,wt=act.transfer
  // Transfer the rotation of the pelvis, rib cage and neck separately. Their
  // peaks do not occur at the same time. Preserve the phase of each track.
  const yaw0=bound(pose[3]*influence,.243)+.253*act.pelvis+.031*wt
  const side=bound(pose[5]*influence,.087)+.021*wt
  const reply=act.reply,adjust=reply||act.asideStep
  angle(0,.014*motion,yaw0+(adjust?.yaw||0),side)
  set(0,-1)
  const X=sitting?.013*wt:bound(pose[0]*influence,.044)+act.stance*.594+(.026+.024*still)*wt
  const Z=sitting?-.037:bound(pose[2]*influence,.026)+.003*breath+.31*(act.incline||0)
  const phaseDip=cos(theta*2)
  let Y=sitting?.54/scale-.5*(p[7].y+p[13].y):
   -.0013+act.bob+bound(pose[1]*influence,.016)+motion*(-.0347+.014*phaseDip)
  if(stairs)Y=-.02+.014*phaseDip+pose[1]*.36+.009*climb
  else if(run){
   // The high point of the run falls inside the flight interval.
   // During stance the pelvis drops over a flexing knee, then rises
   // before toe-off. Plan enough room for the next landing in advance.
   const duty=supportRatio(run),lead=act.pace/scale*duty-.055
   const length=leg[0][0]+leg[0][1]-.008
   const dip=p[7].y-p[9].y-Math.sqrt(max(.01,length*length-lead*lead))
   const compression=.5+.5*cos((theta-tau*(.25+duty*.5))*2)
   Y=clamp(-dip+.007,-.067,-.021)-.062*compression+.081*pose[1]
  }
  else if(motion>0){
   // Anticipate loading, instead of waiting for the knee to reach full
   // extension. The trough precedes heel contact by a fraction of a step.
   const radius=act.pace/scale*.517+.017
   const legSpan=leg[0][0]+leg[0][1]
   const low=p[7].y-p[9].y-Math.sqrt(max(.001,legSpan*legSpan-radius*radius))
   const load=.5-.5*cos(theta*2+.241)
   const baseY=-.019-min(.054,max(0,low-.061))-.047*load
   Y=mix(Y,baseY+pose[1]*.246,motion)
  }
  m[0].elements[12]+=adjust?X*(1-adjust.lock)+adjust.offset:X
  m[0].elements[14]+=adjust?Z*(1-.74*adjust.lock)+adjust.depth:Z
  if(adjust)Y-=adjust.drop
  for(let j=0;j<2;j++){
   const i=j*6+7,s=j?-1:1,side=shoe[j]
   const d=foot[j],rest=p[i+2],pace=act.pace/scale
   if(stairs)stairSole(side,stairs,j,scale)
   else sole(side,theta,s,pace,motion,run)
   let spread=stairs?shoeWidth(act.seed,1)+.018:shoeWidth(act.seed,motion)
   side.toe=s*(.111+.061*(walk?0:still)+.013*sin(act.seed+s))+(act.contact?.[j]?.yaw||0)
   if(act.asideStep){
    const moving=act.asideStep.shoe[j]
    side.lift=moving.lift;side.roll=moving.roll
    side.forward+=moving.z;spread+=s*moving.x;side.toe+=moving.toe
   }
   if(reply&&j===0){
    side.roll=reply.roll;side.lift=reply.lift
    side.toe+=reply.toe;side.forward+=reply.slide
    spread-=reply.close
   }
   if(stairs&&side.pivot){
    const a=side.pivot,w=a.blend
    side.toe+=side.yaw
    side.forward+=w*(a.z+a.c*side.heel-a.s*spread*s-side.expected)
    spread+=w*(s*(a.x+a.s*side.heel)+(a.c-1)*spread)
   }
   if(sitting){
    side.roll=0
    d.set(s*(.138+.016*cos(act.seed)),max(rest.y,p[i].y+Y-.49),.421+.046*s*cos(act.seed))
   }else{
    // A roll pivots around the heel or the toe. Add its fore-aft displacement
    // so the point in contact does not skid as the ankle rises.
    let shift=(1-cos(side.roll))*(side.roll<0?-.052:.17)+rest.y*sin(side.roll)
    const travel=side.forward+(stairs?0:ankleZ(act.seed,motion,s,run))
    const flight=side.lift
    d.set(s*spread+shift*sin(side.toe),rest.y+floorY(base,side.roll)+flight+.0029,
     shift*cos(side.toe)+travel)
    if(act.contact&&(motion>.001||act.contact[j]?.lock)){
     const a=act.contact[j]
     if(a?.lock)d.set(a.x+shift*sin(side.toe),d.y+a.y,a.z+shift*cos(side.toe))
      else if(a){d.x+=a.x;d.z+=a.z;d.y+=a.y}
    }
    hip.copy(p[i]).applyMatrix4(m[0])
    const D=leg[j][0]+leg[j][1]-.00082
    let reach=D*D-(d.x-hip.x)**2-(d.z-hip.z)**2
    const permitted=d.y+Math.sqrt(max(.021,reach))-hip.y
    Y=run?.5*(Y+permitted-hypot(.011,Y-permitted)):softer(Y,permitted)
   }
  }
  m[0].elements[13]+=Y
  for(let j=0;j<2;j++)legIK(j,foot[j],shoe[j].roll,shoe[j].toe,sitting?.157:.081)
  const pitch0=sitting?(mode==='cafe'?.13:.101):look?.083:run?.149:.017+.024*motion
  const tilt=pitch0+(act.incline||0)+climb*(stairs?.dir===1?.111:.048)+bound(pose[7]*influence,sitting?.163:.119)+.009*breath+.006*act.gesture
  const chest=bound(pose[6]*influence,.224+.064*turnWeight)+.381*act.fork+.628*act.turn+(adjust?.turn||0)
  const bank=bound(pose[8]*influence,.109)-.539*act.flex+.022*wt
  angle(1,tilt,chest,bank)
  set(1,0)
  let yawHead=bound(pose[9]*influence,.399)+act.gaze*(talk?.491:.96)+.057*wt
  let pitch=(look?.19:sitting?.082:talk?.064:.018)+bound(pose[10]*influence,.141)+act.nod-.06*(sitting?act.gesture:0)
  if(stairs){
   pitch+=climb*(stairs.dir===1?.094:.226)*(.914+.18*cos(act.seed+act.time*.769))
   yawHead*=1-.666*climb
  }
  if(talk&&act.partner){
   // The body is slightly open to the street. Finish the small adjustment
   // to a partner's eye line with the eyes, letting the head follow.
   yawHead=.766*act.goal+.361*yawHead+.261*act.gaze
   pitch=.797*act.height+.36*(pitch-.064)+act.nod*.623
   act.contactYaw=.674*(act.goal-yawHead)
   act.contactPitch=.714*(act.height-pitch)
  }
  if(act.observe){
   const {goal,weight}=act.observe
   const gaze=dir.copy(p[3]).applyMatrix4(m[1])
   gaze.y+=.036
   gaze.subVectors(goal,gaze)
   const yaw=Math.atan2(gaze.x,gaze.z)
   const lean=Math.atan2(-gaze.y,hypot(gaze.x,gaze.z))
   yawHead=mix(yawHead,yaw,.826*weight)
   pitch=mix(pitch,lean,.844*weight)
   act.contactYaw=(yaw-yawHead-.223*act.gaze)*weight
   act.contactPitch=(lean-pitch-.051*act.nod)*weight
  }
  if(act.toFriend){
   const {yaw,pitch:level,k,lead}=act.toFriend
   const settle=k*lead
   yawHead=mix(yawHead,yaw-.116*sin(yaw),.578*k*k)
   act.contactYaw=act.contactYaw*(1-k)+settle*(yaw-yawHead-.223*act.gaze)+.618*yaw*(lead-k)
   act.contactPitch=act.contactPitch*(1-k)+settle*(level-.009*sin(yaw)-pitch-.051*act.nod)
  }
  const roll=bound(pose[11]*influence,.108)+act.roll
  angle(2,.57*tilt+.347*pitch,mix(chest,yawHead,.48),mix(bank,roll,.643))
  set(2,1)
  angle(3,pitch,yawHead,roll)
  set(3,2)
  if(act.reading){
   // Project into the instantaneous head frame after the torso and neck
   // have settled. Both camera angles see the same short saccade.
   const eye=tmp.copy(p[3])
   eye.y+=.038;eye.z+=.078
   eye.applyMatrix4(m[3])
   const local=dir.subVectors(act.readGoal,eye).applyQuaternion(turn.copy(q[3]).invert())
   act.readYaw=Math.atan2(local.x,local.z)
   act.readPitch=Math.atan2(-local.y,hypot(local.x,local.z))
  }
  if(act.concert==='keys'||act.concert==='pads'){
   playing(4,1,act,scale);playing(10,-1,act,scale)
   return m
  }
  if(act.strap)strap(act)
  else hands(4,1,kind,carry,handsGain,act,mode==='jog'?1:motion,mode)
  hands(10,-1,kind,carry,handsGain,act,mode==='jog'?1:motion,mode)
  if(rolling(carry)||carry==='ginkgo'||(act.coffee&&carry==='latte'))shareRoll(4,rolling(carry))
  if(carry==='cine'){
   shareRoll(4,false)
   shareRoll(10,false)
  }
  if(spectacles&&act.rim)spectacles(act)
  return m
 }
}
