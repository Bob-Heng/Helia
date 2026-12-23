import {aimForearm,neutralArm} from './wrist.js'
import {seatHandle} from './carry.js'
import {cyclist} from './cycling.js'
import {onFilm} from '../../generated/onFilm.js'
import {measured} from './direction.js'
import {Vector3,Matrix4,Quaternion,Euler} from 'three'
import {pi,tau,sin,cos,hypot,min,max,clamp,V} from '../../core/geo.js'
export function casting(o,i=0){
 if(o.principal!=null)return o.principal
 let {mode,s}=o
 if(o.wearable)return 1
 if(o.route&&o.p.y===-29&&o.bag&&(s===1||s===12))return 3
 const sitting=mode==='cafe'||mode==='sit', moving=sitting||!!o.route||!!o.commute||!!o.link
 if(moving&&[4,7,9].includes(s))s=[12,1,6,11,0,10,2][i%7]
 if(sitting&&[3,13].includes(s))s=10
 if(mode==='cycle'||mode==='jog')s=[1,11,0,2,6,12,8][i%7]
 return s
}
export const offsetGround=o=>o.h!==undefined?o.h:o.bridge?.093:o.p.y===0?.114:o.p.y===-29?.081:o.p.y<=-5?.042:.023
// Same 16 joint palette used by the first-person viewer and the offline renderer.
// Matrices are in the actor's bind space. No model-space rest pose is shown to visitors.
export function performer(meta){
 const p=meta.pivot.map(a=>new Vector3(...a)),m=p.map(()=>new Matrix4()),q=p.map(()=>new Quaternion())
 const dir=new Vector3(),dest=new Vector3(),axis=new Vector3(),e=new Euler()
 const angle=(i,x=0,y=0,z=0)=>q[i].setFromEuler(e.set(x,y,z,'YXZ'))
 function set(i,parent){
  dest.copy(p[i])
  if(parent>=0)dest.applyMatrix4(m[parent])
  dest.sub(dir.copy(p[i]).applyQuaternion(q[i]))
  m[i].makeRotationFromQuaternion(q[i]).setPosition(dest)
 }
 function aim(i,to,parent,x,y,z){
  dir.copy(p[to]).sub(p[i]).normalize()
  q[i].setFromUnitVectors(dir,axis.set(x,y,z).normalize())
  set(i,parent)
 }
 const absToe=t=>t>0?.147*t:-.05*t
 const offset=V(),wristTilt=new Quaternion()
 const leg=[4,10].map(i=>[p[i+3].distanceTo(p[i+4]),p[i+4].distanceTo(p[i+5])])
 const retarget=measured(meta,p,q,m,set,angle,aim,leg),ride=cyclist(meta,p,q,m,set,angle)
 function pose(mode,phase,amount=1,scale=1,stair=null,carry=null,action=null){
  if(action)return mode==='cycle'?ride(phase,action):retarget(mode,phase,amount,scale,carry,action,stair)
  const sit=mode==='cafe'||mode==='sit',run=mode==='jog',bike=mode==='cycle'
  const talk=mode==='talk'||mode==='serve',look=mode==='shop'
  let wave=sin(phase),cycle=cos(phase),stride=amount*wave,sway=amount*cycle
  if(sit||bike)stride=sway=0
  let tilt=sit?(mode==='cafe'?.116:.024):bike?.287:run?.151:.034*sin(phase*.433)
  // On a flight the hips follow a continuous ramp. Each shoe plants on the true riser
  // and the knee clears the next edge independently of walking speed or body height.
  const waist=stair?(-.037-.021*wave*wave)*amount:0
  if(stair){tilt+=(stair.dir>0?.124:.068)*amount;stride*=.69}
  angle(0,0,.071*stride,.018*sway);set(0,-1)
  angle(1,tilt,-.111*stride,-.021*sway)
  set(1,0)
  angle(2,.026+tilt*.5, .076*sin(.57*phase),.024*sin(.4*phase));set(2,1)
  angle(3,look?.17:talk?.068*cos(phase*2):.021*cos(phase),.124*sin(.483*phase)-.048*stride,.023*sin(phase*.632));set(3,2)
  let lower=2
  for(let j=0;j<2;j++){
   const s=j?-1:1,i=4+j*6,A=stride*s
   let swing=-.053-.348*A,knee=.092+max(0,-sway*s)*.598
   let roll=0
   // The supporting shoe travels backwards at walking speed in local space.
   // On the return step the toe lifts and the knee folds using a two-link IK solve.
   if(!sit&&!bike&&amount>0){
    const u=((phase/tau-.25+j*.5)%1+1)%1,d=u<.5?2*u:2*u-1
    const t=d*d*(3-2*d),forward=u<.5?.5-d:t-.5
    const bend=u<.5?0:sin(pi*d)**2
    const [a,b]=leg[j],L=a+b
    let step=(run?.863:.657)/scale
    let z=forward*step*amount+.015
    roll=u<.5?-.076*cos(pi*d):.29*cos(pi*d)*sin(pi*d)+.076*cos(pi*d)
    roll*=amount
    let height=L-.012-.079*amount*wave*wave-(run?.254:.106)*bend*amount
    if(stair){
     let {d:distance,tread,rise,n,dir}=stair
     // Each stance lasts exactly one tread. During the swing the leg advances by two.
     let old=Math.round(distance*dir-d)
     const level=index=>clamp(Math.floor((index+.5)*dir)+1,0,n)
     let target=level(old)
     if(u>=.5){
      const ease=x=>{let a=clamp(x);return a*a*(3-2*a)}
      // Clear each nosing before moving the shoe over it. The supporting leg
      // carries the weight until the heel of the free foot has left the tread.
      let a=dir===1?ease(d/.247):ease((d-.385)/.284)
      let b=dir===1?ease((d-.332)/.33):ease((d-.762)/.238)
      target=level(old-1)+(level(old)-level(old-1))*a+(level(old+1)-level(old))*b
     }
     const delta=(target-clamp(distance,0,n))*rise+.113*bend
     height=p[i+3].y-p[i+5].y+waist-(delta/scale)*amount
     const foot=u<.5?forward:2*t-.5-d
     z=amount*((foot*tread-.069)/scale+.008)
     roll=u>=.5?-.066*sin(pi*d):0
    }
    const span=min(L-.0007,hypot(height,z)),alpha=Math.acos(clamp((a*a+span*span-b*b)/(2*a*span),-1,1))
    swing=-Math.atan2(z,height)-alpha
    knee=alpha+Math.acos(clamp((b*b+span*span-a*a)/(2*b*span),-1,1))
   }
   if(sit){swing=-1.491+.024*s;knee=1.435+.029*s}
   if(bike){swing=-.913-.473*s*wave;knee=1.29+.721*s*wave}
   // The pose vectors point downwards. Negative X rotations bring a leg forward.
   aim(i+3,i+4,0,s*(sit?.084:.018),-cos(swing),-sin(swing))
   aim(i+4,i+5,i+3,s*(sit?.011:.032),-cos(swing+knee),-sin(swing+knee))
   let toe=roll
   angle(i+5,toe,.068*s,0)
   set(i+5,i+4)
   lower=min(lower,dir.copy(p[i+5]).applyMatrix4(m[i+5]).y-p[i+5].y-absToe(roll))
   let shoulder=neutralArm.shoulder+.318*A+.028*sin(phase*.6),elbow=neutralArm.elbow-.112*amount,L=.146+.021*cos(phase*.598)
   if(talk&&!j){shoulder=-.18-.21*wave;elbow=-.93+.42*sin(phase+.6)}
   if(look&&j){shoulder=-.159;elbow=-1.34+.159*wave}
   if(run){shoulder=.18+.54*A;elbow=-1.37}
   if(sit){shoulder=.049+.071*wave*s;elbow=mode==='cafe'?-1.567+.17*wave*s:-1.063}
   if(bike){shoulder=-.286;elbow=-.649;L=.176}
   const hold=!j&&!!carry,drink=hold&&(carry==='latte'||carry==='bottle')
   if(hold){
    shoulder=drink?-.157+.036*A:.117+.169*A
    elbow=drink?-1.385+.041*sin(phase*.637):-.205-.026*A
    L=drink?.179:.309
   }
   aim(i,i+1,1,s*L,-cos(shoulder),-sin(shoulder))
   // Roll the forearm back toward the natural plane of the thumb.
   aimForearm(q[i+1],p[i+1],p[i+2],shoulder+elbow,hold?(drink?-.367:.139):s*neutralArm.lateral)
   set(i+1,i)
   q[i+2].copy(q[i+1])
   if(hold){
    // Keep the wrist in the forearm's plane, with a slight ulnar deviation.
    q[i+2].premultiply(wristTilt.setFromEuler(e.set(drink?-.03:-.036,drink?.273:0,drink?.011:-.134,'YXZ')))
   }
   if(hold)seatHandle(meta,q[i+2],carry,{angle:phase,drive:amount})
   set(i+2,i+1)
  }
  let y=sit?.561-p[7].y:bike?.973-p[7].y:stair?waist+.008:-lower+.004
  offset.set(.018*sway,y,0)
  for(let mat of m){
   const a=mat.elements
   a[12]+=offset.x;a[13]+=offset.y
  }
  return m
 }
 return pose
}

// A trainer sole is rigid. The knitted sock and high cuff above the ankle must
// travel with the shin when it flexes, especially on the wider spiral treads.
export function fitBoot(meta,verts,indices,ids,weights){
 for(const part of meta.groups)if(/^shoes/.test(part.part)){
  for(let v of new Set(indices.subarray(part.first,part.first+part.count))){
   const idx=v*4,side=verts[v*3]>0?9:15
   const dy=verts[v*3+1]-meta.pivot[side][1]
   if(dy<=.006)continue
   // Taper the stocking beneath the trouser hem, leave the sole and laces alone.
   const t=clamp((dy-.006)/.055)
   const shrink=meta.id==='dancer'?0:clamp((dy-.012)/.042)*.611
   for(let d of [0,2]){
    let ankle=meta.pivot[side],knee=meta.pivot[side-1]
    let center=ankle[d]+(knee[d]-ankle[d])*dy/(knee[1]-ankle[1])
    verts[v*3+d]+=(center-verts[v*3+d])*shrink
   }
   let n=Math.round(255*t*t*(3-2*t))
   ids[idx]=side;ids[idx+1]=side-1;weights[idx]=255-n;weights[idx+1]=n
   weights[idx+2]=weights[idx+3]=0
  }
 }
}

export function distribute(folk){
 const profiles=[],cells=new Map()
 for(let [i,o] of folk.entries()){
  const base=casting(o,i),p=o.p
  const grid=Math.floor(p.x/18)+4096*Math.floor(p.z/18)+4194304*Math.round(p.y/4)
  let near=[]
  for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let j of cells.get(grid+a+4096*b)||[]){
   let d=folk[j].p.distanceToSquared(p)
   if(d<18*18)near.push([d,profiles[j]])
  }
  const rest=o.mode==='cafe'||o.mode==='sit'
  let pool=o.principal!=null||o.duty||o.wearable||o.route&&o.p.y===-29&&o.bag?[base]:rest?[0,1,2,5,6,8,10,11,12]:o.mode==='cycle'||o.mode==='jog'?[1,11,0,2,6,12,8]:o.route||o.commute||o.link?[0,1,2,3,5,6,8,10,11,12,13]:[0,1,2,3,4,5,6,7,8,9,10,11,12,13]
  let best=base,value=Infinity
  for(let j=0;j<pool.length;j++){
   let id=pool[(j+i*73)%pool.length]
   let score=id===base?0:.051
   for(let [d,other] of near){
    if(other===id)score+=9/(d+3)
    else if((other===1||other===12)&&(id===1||id===12))score+=1.9/(d+8)
   }
   if(score<value){best=id;value=score}
  }
  if(!cells.has(grid))cells.set(grid,[])
  cells.get(grid).push(i);profiles.push(best)
 }
 // Override the featured group after distributing the extras so changing a
 // camera never recasts an unrelated part of the neighbourhood.
 for(const id in onFilm){
  const person=folk[id],[style,scale,mode]=onFilm[id]
  if(person?.mode===mode&&Math.round(person.scale*1e6)===scale)profiles[id]=style
 }
 for(let [i,o] of folk.entries())if(o.castOverride!=null)profiles[i]=o.castOverride
 return profiles
}
