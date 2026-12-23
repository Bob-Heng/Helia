// First-person traffic. A visitor can change direction or stop between
// neighbouring support beats. Commit to a passing side before contact,
// then let the old step finish even if the visitor turns away.
import {V,sin,cos,hypot,min,max,abs,clamp,smooth} from '../../core/geo.js'
const ease=t=>smooth(clamp(t))
const shape=(q,t)=>{
 const d=t-q.at
 return ease((d+q.lead)/(q.lead-.125))*ease((q.tail-d)/(q.tail-.185))
}
export function giveWay(o,p,t,look=false){
 const q=o.passing
 if(!q)return
 const s=shape(q,t)
 if(s<=0)return
 const d=t-q.at,rise=d<0?q.lead-.125:.185-q.tail
 const v=clamp(d<0?(d+q.lead)/rise:(d-q.tail)/rise)
 const turn=6*v*(1-v)/rise
 const side=q.x*cos(p.rot)-q.z*sin(p.rot)
 p.x+=s*q.x;p.z+=s*q.z
 p.rot+=.376*Math.tanh(side*turn/o.speed)
 if(look){
  // A short look towards the other person precedes the adjustment.
  const a=p.action
  a.gaze=clamp(a.gaze-.271*side*shape(q,t+.22)*ease((q.at+.16-t)/.49),-.661,.661)
  a.turn+=.084*side*s
  a.roll-=.021*turn*side
 }
}

export function passerby(space=null){
 const pos=V(),root=V()
 let last=-1e9,vx=0,vz=0,epoch=0
 function enter(queue,eye,t,nominal){
  const dt=t-last,delta=pos.distanceTo(eye)
  if(dt<0||dt>.35||delta>dt*12.7+.41){
   // Arrival at a bookmark, a seek in the film, or a lift.
   epoch++
   vx=vz=0
  }else if(dt>1e-5){
   let mix=1-Math.exp(-dt*15)
   vx+=mix*((eye.x-pos.x)/dt-vx)
   vz+=mix*((eye.z-pos.z)/dt-vz)
  }
  last=t;pos.copy(eye)
  const speed=Math.min(10,hypot(vx,vz))
  for(let o of queue){
   if(!o.route||o.stairs)continue
   const p=o.here
   let q=o.passing
   if(q&&(q.epoch!==epoch||q.at+q.tail<t))q=o.passing=null
   if(!q&&abs(eye.y-p.y-1.64)<.57&&p.swing>.56){
    const dx=p.x-eye.x,dz=p.z-eye.z
    if(dx*dx+dz*dz<(1.14+2.37*(o.speed+speed))**2){
     // Project the actual route, including the other members of the
     // crowd. Solve the closest approach to the visitor's bearing.
     const bike=o.mode==='cycle'
     const clearance=bike?1.13:.856+(o.carry?.081:0)
     let eta=.868,x,z,dist,sx,sz
     for(let step=0;step<3;step++){
      nominal(o,t+eta,root)
      const mx=(root.x-p.x)/eta-vx,mz=(root.z-p.z)/eta-vz
      dist=hypot(mx,mz)
      if(dist<.326)break
      sx=mz/dist;sz=-mx/dist
      const at=-(dx*mx+dz*mz)/(dist*dist)
      eta=clamp(at,.08,2.61)
      x=dx+eta*mx;z=dz+eta*mz
      if(at<-.04||at>2.57){dist=0;break}
     }
     // Stretch the movement if it changes walking speed as well as
     // heading. Keep a more gradual recovery behind the passer-by.
     const along=abs(sx*sin(p.rot)+sz*cos(p.rot))
     const lead=(bike?1.367:1.206)+.897*along
     if(dist>.326&&eta<lead+.208&&hypot(x,z)<clearance&&abs(eye.y-root.y-1.64)<.57){
      const cross=x*sx+z*sz
      const sign=cross<-.034?-1:1
      let amount=clamp(sign*clearance-cross,-1.056,1.056)
      const room=a=>!space||space.valid(root.x+sx*a,root.z+sz*a,root.y)!==null
      if(!room(amount)){
       // Avoid stepping through the edge of a platform, planter or shop.
       const other=-sign*clearance-cross
       if(abs(other)<1.134&&room(other))amount=other
       else for(let j=0;j<4&&!room(amount);j++)amount*=.63
      }
      if(abs(amount)>.009){
       q=o.passing={x:sx*amount,z:sz*amount,at:t+eta,lead,tail:lead*1.105,epoch}
      }
     }
    }
   }
   if(q)giveWay(o,p,t,true)
  }
 }
 return enter
}
