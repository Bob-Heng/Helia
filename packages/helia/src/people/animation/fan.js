// A souvenir from the arcade. Print the horizon, islands and setting sun
// on the folded paper itself. The handle is the axis of the closed palm.
import {Matrix4,Quaternion,Euler} from 'three'
import {V,sin,cos,tau,pi,clamp,smooth,max} from '../../core/geo.js'
import {wrist} from './wrist.js'

const tea=0x245d57,paper=0xf4e5bc,cedar=0x8e5d38,honey=0xc99146,sun=0xd55e32
export function paperFan(g,low=false){
 const count=low?12:32,spread=1.098,point=(j,r,z=0)=>{
  const angle=(j*2/count-1)*spread
  const odd=1-Math.abs(j%2-1)
  return V(sin(angle)*r,.067+cos(angle)*r,z+(odd-.5)*.039*r)
 }
 const tile=(j,l,r,a,b,c,d,col)=>g.quad(point(j+l,a),point(j+r,b),point(j+r,d),point(j+l,c),col)
 const bands=t=>[.086,.092,.099,.129+.012*sin(t*.44)+.003*cos(t*2.01),.151+.004*sin(t*.72),.219,.222,.227]
 const shades=[cedar,paper,tea,0x6c9984,paper,honey,tea]
 for(let j=0;j<count;j++){
  if(low){
   tile(j,0,1,.079,.079,.171,.171,tea)
   tile(j,0,1,.171,.171,.226,.226,paper)
  }else{
   // Each paper facet is divided along the printed sun. The two roots
   // of a ray through the disk give a continuous edge over the creases.
   const segment=(i,a,b,col)=>{
    const at=t=>{
     const d=.182*sin((2*t/count-1)*spread-.307),h=.182*cos((2*t/count-1)*spread-.307)
     const k=Math.sqrt(max(0,.026**2-d*d))
     const [lo,hi]=[bands(t)[i],bands(t)[i+1]]
     return [lo,clamp(h-k,lo,hi),clamp(h+k,lo,hi),hi]
    }
    const q=at(j+a),u=at(j+b)
    for(let m=0;m<3;m++){
     if(q[m]===q[m+1]&&u[m]===u[m+1])continue
     if(q[m]===q[m+1]||u[m]===u[m+1]){
      const A=point(j+a,q[m]),B=point(j+b,u[m])
      g.tri(A,B,q[m]===q[m+1]?point(j+b,u[m+1]):point(j+a,q[m+1]),m===1?sun:col,0)
     }else tile(j,a,b,q[m],u[m],q[m+1],u[m+1],m===1?sun:col)
    }
   }
   const a=bands(j),b=bands(j+1)
   for(let k=0;k<7;k++){
    if(k===4&&j>=18&&j<=23)for(let n=0;n<6;n++)segment(4,n/6,(n+1)/6,shades[4])
    else tile(j,0,1,a[k],b[k],a[k+1],b[k+1],shades[k])
   }
  }
  if(j%2===0)g.rod(V(0,.065,0),point(j,.091),.00227,honey,4,5,.00153)
 }
 for(let t of [0,count])g.rod(V(0,.065,0),point(t,.229),.00434,cedar,4,7,.00271)
 g.rod(V(0,-.077,0),V(0,.073,0),.01478,cedar,4,17,.01478)
 for(let k of [-.071,-.062,.066])g.rod(V(0,k-.002,0),V(0,k+.002,0),.01556,honey,6,16)
 if(!low){
  g.rod(V(0,.071,-.015),V(0,.071,.015),.00571,honey,6,9)
  g.rod(V(0,.071,-.0156),V(0,.071,.0156),.00289,tea,6,8)
 }
}

export function fanRig(meta,p,m,q,set){
 const A=p[4].distanceTo(p[5]),B=p[5].distanceTo(p[6])
 const shoulder=V(),goal=V(),hand=V(),elbow=V(),v=V(),axis=V(),pole=V()
 const rot=new Quaternion(),grip=new Quaternion(),tmp=new Quaternion(),e=new Euler()
 const bone=(i,vector)=>{
  q[i].setFromUnitVectors(v.subVectors(p[i+1],p[i]).normalize(),vector.normalize())
  set(i,i===4?1:4)
 }
 return function sweep(a){
  // Quicken the first strokes, check the wrist, drop the hand and answer.
  // Keep the phase continuous when the listener picks the movement up again.
  const t=a.time,cycle=(t-22.411)/6.392,h=cycle-Math.floor(cycle)
  const gate=(lo,hi)=>smooth(clamp((h-lo)/(hi-lo)))
  const lift=gate(.016,.141)*gate(.523,.354)+.835*gate(.617,.748)*gate(.997,.867)
  const phase=8*tau*cycle+.318*sin(3*tau*cycle)+.141*sin(2.93*t)
  const beat=sin(phase+.297*sin(phase)),lead=sin(phase+.891)
  const strength=lift*(.913+.087*sin(3.645*t))
  const yaw=1.047+.107*cos(t*1.93)+.092*a.turn-.06*lift
  const tilt=.936-1.045*lift+strength*.413*beat
  const roll=-.119+.164*lift+.054*strength*cos(phase)-.054*a.transfer
  rot.setFromEuler(e.set(tilt,yaw,roll,'YXZ'))
  // Keep the thumb above the forefinger. Rotation around the handle is
  // locked to the palm. The whole fan tips out as the arm comes down.
  const {marker,r}=wrist(meta)
  shoulder.copy(p[4]).applyMatrix4(m[1])
  goal.set(.144+.062*lift+.025*a.transfer+.036*strength*sin(phase+.51),-.407+.251*lift+.027*strength*lead,
   .314+.051*lift+.025*strength*sin(phase+.66)+.009*a.breath).add(shoulder)
  const steer=-.612
  grip.copy(rot).multiply(tmp.setFromEuler(e.set(-pi/2,steer,0,'YXZ'))).multiply(tmp.setFromRotationMatrix(r))
  hand.copy(goal).sub(v.subVectors(marker,p[6]).applyQuaternion(grip))
  axis.subVectors(hand,shoulder)
  const length=clamp(axis.length(),.076,A+B-.004)
  axis.normalize();hand.copy(shoulder).addScaledVector(axis,length)
  const along=.5*(length+(A*A-B*B)/length)
  pole.set(.542-.055*lift,-1,-.31).normalize()
  pole.addScaledVector(axis,-axis.dot(pole)).normalize()
  elbow.copy(shoulder).addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(max(0,A*A-along*along)))
  bone(4,axis.subVectors(elbow,shoulder));bone(5,axis.subVectors(hand,elbow))
  q[6].copy(grip);set(6,5)
  a.fanFrame??=new Matrix4()
  a.fanFrame.makeRotationFromQuaternion(rot).setPosition(v.copy(marker).applyMatrix4(m[6]))
 }
}
