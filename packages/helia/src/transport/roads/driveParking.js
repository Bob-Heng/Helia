// Signs at decision points and road paint use the same radius as the turn
// into the collector. Keep the lift-to-car route free of new posts.
import {V,P,pi,mix,samples,cos,sin} from '../../core/geo.js'
const ivory=0xefece0,paint=0xdcb866,steel=0x5d7274,ink=0x355352
export function pickupMarkings(w,stands){
 for(let {p,a,site} of stands){
  const u=cos(a),v=sin(a),at=(x,y,z)=>P(p,u*x-v*z,y,v*x+u*z)
  if(!site.street){
   const leaving=-Math.sign(site.z)*Math.sign(u)
   w.chunk('garage',site.code+' · 共享车位与出口',g=>{
    const curve=(q=0,h=.053)=>samples(29,t=>at(4.445+(5.025-q)*sin(t*pi/2),h,leaving*(5.025-(5.025-q)*cos(t*pi/2))))
    const pos=(x,y,z,l,d,b,c,k=0)=>{const r=at(x,y,z);g.box(r.x,r.y,r.z,l,d,b,c,k,a)}
    const span=(x1,x2,y,z,h,w,c)=>pos((x1+x2)*.5,y,z,x2-x1,h,w,c)
    for(let s of [-1,1]){
     const q=curve(s*1.476)
     g.strip(q,.098,ivory)
     g.strip(q.map(x=>V(2*p.x-x.x,x.y,x.z)),.091,ivory)
     span(-4.445,4.445,.047,s*1.476,.012,.099,ivory)
     for(let k of [-1,1])pos(k*2.53,.05,s*1.181,.089,.015,.458,paint)
     for(let t of [0,1,2,3,4])pos(9.47+s*1.46,.05,leaving*(5.47+1.27*t),.106,.014,.693,ivory)
    }
    for(let k of [-1,1]){
     const x=4.129*k
     g.strip([at(x-.876,.053,0),at(x+.176,.053,0)],.168,paint)
     g.tri(at(x+.054,.057,-.469),at(x+.054,.057,.469),at(x+.923,.057,0),paint)
    }
    g.strip(curve(0,.052).slice(4,24),.142,paint)
    g.tri(at(8.754,.062,leaving*3.57),at(9.75,.062,leaving*3.42),at(9.54,.062,leaving*4.73),paint)
    const board=(x,y,z,rot,data,width=2.587,height=.591)=>{
     const r=at(x,y,z)
     g.way(data,r.x,r.y,r.z,width,height,rot)
     for(let k of [-1,1]){
      const pt=P(r,k*width*.393*cos(rot),height*.5,k*width*.393*sin(rot))
      g.rod(pt,P(pt,0,4.74-height*.5-y,0),.024,steel,6)
     }
    }
    if(site.id===6)board(8.83,2.974,2.785,pi*.5+a,{title:'车辆升降机',dir:'up',icon:'carLift',tone:'ink',sub:'Vehicle lift'},3.277)
    board(8.83,2.974,site.id===6?-.308:-leaving*.38,pi*.5+a,{title:'出口',sub:'Exit',tone:'exit',dir:leaving>0?'right':'left'})
    board(0,2.837,-leaving*1.61,site.z<0?pi:0,{title:'共享汽车',sub:'Car share',code:'EV',tone:'ink'},2.413,.522)
    for(let j of [-2,-1,0,1,2]){
     pos(j*7.543,4.147,0,1.126,.085,.282,ink,6)
     pos(j*7.543,4.096,0,.912,.031,.178,ivory,5)
     for(let k of [-1,1])pos(j*7.543+k*.473,4.505,0,.026,.65,.031,steel,6)
    }
   },{dist:84})
  }else{
   w.chunk('park',site.name+' · 共享车候车点',g=>{
    const frame=site.tangent,normal=site.normal
    const q=site.p.clone().addScaledVector(frame,2.49).addScaledVector(normal,1.119)
    g.way({title:'共享汽车',sub:'Car share',code:'EV',tone:'ink'},q.x,1.371,q.z,1.133,.315,a+pi)
    for(let d of [-1,1]){
     let z=at(-.16,.036,d*1.117)
     g.strip([P(z,-u*1.914,0,-v*1.914),P(z,u*1.914,0,v*1.914)],.049,ivory)
    }
   },{street:true,dist:72})
  }
 }
}
